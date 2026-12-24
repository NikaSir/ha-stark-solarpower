"""Transport errors should be useful without exposing signed request URLs."""

from __future__ import annotations

import asyncio
import importlib
from pathlib import Path
import sys
import time
from types import ModuleType
import unittest
from unittest.mock import patch


PACKAGE = Path(__file__).resolve().parents[1] / "custom_components" / "stark_solarpower"
SECRET_URL = "https://example.test/api?token=private-token&sign=private-signature"


class ClientError(Exception):
    """Stand-in for aiohttp's transport error base class."""


class ClientResponseError(ClientError):
    """Stand-in for an HTTP error whose text includes the signed URL."""

    def __init__(self, status: int) -> None:
        self.status = status
        super().__init__(f"HTTP {status} at {SECRET_URL}")


class ClientConnectorError(ClientError):
    """Stand-in for a connection failure whose text includes the URL."""


class FakeResponse:
    def __init__(self, error: Exception | None = None, payload=None) -> None:
        self.error = error
        self.payload = payload if payload is not None else {"err": 0}

    async def __aenter__(self):
        if isinstance(self.error, TimeoutError):
            raise self.error
        return self

    async def __aexit__(self, *args):
        return False

    def raise_for_status(self) -> None:
        if isinstance(self.error, ClientError):
            raise self.error

    async def json(self, *, content_type=None):
        if isinstance(self.error, ValueError):
            raise self.error
        return self.payload


class FakeSession:
    def __init__(self, response: FakeResponse) -> None:
        self.response = response

    def get(self, url: str) -> FakeResponse:
        return self.response


def load_api():
    package = ModuleType("stark_transport_test")
    package.__path__ = [str(PACKAGE)]
    aiohttp = ModuleType("aiohttp")
    aiohttp.ClientError = ClientError
    aiohttp.ClientResponseError = ClientResponseError
    aiohttp.ClientSession = FakeSession
    with patch.dict(sys.modules, {"stark_transport_test": package, "aiohttp": aiohttp}):
        return importlib.import_module("stark_transport_test.api")


API = load_api()


class TransportErrorDetailsTests(unittest.TestCase):
    def assert_safe_error(self, error: Exception, expected: str) -> None:
        client = API.StarkSolarPowerApi(FakeSession(FakeResponse(error)), "user", "password")
        with self.assertRaises(API.SolarPowerConnectionError) as raised:
            asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertIn(expected, str(raised.exception))
        self.assertNotIn("private-token", str(raised.exception))
        self.assertNotIn("private-signature", str(raised.exception))

    def test_timeout_identifies_expired_request(self):
        self.assert_safe_error(TimeoutError(), "timed out")

    def test_http_error_reports_status_without_signed_url(self):
        self.assert_safe_error(ClientResponseError(503), "HTTP 503")

    def test_connection_error_reports_type_without_signed_url(self):
        self.assert_safe_error(
            ClientConnectorError(f"Connection failed at {SECRET_URL}"),
            "ClientConnectorError",
        )

    def test_invalid_json_is_identified_without_response_body(self):
        self.assert_safe_error(ValueError(f"Invalid JSON at {SECRET_URL}"), "invalid JSON")


class ScriptedAuthenticationClient(API.StarkSolarPowerApi):
    """Simulate a cloud account with a single active shared token."""

    def __init__(self) -> None:
        super().__init__(FakeSession(FakeResponse()), "user", "password")
        self.login_calls = 0
        self.signed_requests: list[str] = []
        self.reject_old_token = False

    async def async_login(self) -> None:
        self.login_calls += 1
        await asyncio.sleep(0)  # Deliberately allow simultaneous login attempts.
        self._token = f"session-{self.login_calls}"
        self._secret = "vendor-secret"
        self._token_valid_until = time.monotonic() + 3600

    async def _get_json(self, query: str):
        self.signed_requests.append(query)
        await asyncio.sleep(0)
        if self.reject_old_token and "token=session-1" in query:
            return {"err": 16, "desc": "TOKEN EXPIRED"}
        return {"err": 0, "dat": {}}


class SharedTokenRaceTests(unittest.TestCase):
    def test_simultaneous_ups_requests_only_login_once(self):
        client = ScriptedAuthenticationClient()

        async def run():
            await asyncio.gather(
                client._async_request("querySPDeviceLastData", [("pn", "UPS-1")]),
                client._async_request("querySPDeviceLastData", [("pn", "UPS-2")]),
            )

        asyncio.run(run())
        self.assertEqual(client.login_calls, 1)
        self.assertEqual(len(client.signed_requests), 2)
        self.assertTrue(all("token=session-1" in req for req in client.signed_requests))

    def test_simultaneous_expired_token_retries_only_one_login(self):
        client = ScriptedAuthenticationClient()

        async def run():
            await client._async_request("initial")
            client.reject_old_token = True
            await asyncio.gather(
                client._async_request("querySPDeviceLastData", [("pn", "UPS-1")]),
                client._async_request("queryDeviceLastData", [("pn", "UPS-2")]),
            )

        asyncio.run(run())
        self.assertEqual(client.login_calls, 2)
        self.assertTrue(any("token=session-2" in req for req in client.signed_requests))

    def test_cloud_session_invalidation_keeps_https_selected(self):
        client = ScriptedAuthenticationClient()
        client._api_url = "https://android.shinemonitor.com/public/"

        async def run():
            await client._async_request("initial")
            client.invalidate_session()
            self.assertIsNone(client._token)
            self.assertEqual(client.transport_scheme, "https")
            await client._async_request("after_renewal")

        asyncio.run(run())
        self.assertEqual(client.login_calls, 2)


if __name__ == "__main__":
    unittest.main()


class SequenceSession:
    """Fake transport recording actual HTTP attempts, never touching the cloud."""
    def __init__(self, responses):
        self.responses = iter(responses)
        self.requests = []
        self.starts = []

    def get(self, url):
        self.starts.append(time.monotonic())
        self.requests.append(url)
        return next(self.responses)


def login_response():
    return FakeResponse(payload={"err": 0, "dat": {
        "token": "test-token", "secret": "test-secret", "expire": 3600,
    }})


class AccountRateLimitTests(unittest.IsolatedAsyncioTestCase):
    async def test_vendor_limit_stops_other_requests_without_reauth(self):
        rejected = FakeResponse(payload={"err": 13, "desc": "ERR_OVER_LIMITED"})
        session = SequenceSession([login_response(), rejected, login_response(), FakeResponse()])
        client = API.StarkSolarPowerApi(session, "user", "password")
        for _ in range(2):
            with self.assertRaises(API.SolarPowerError):
                await client._async_request("querySPDeviceLastData")
        self.assertEqual(len(session.requests), 2)
        self.assertEqual(client.request_metrics["rate_limited"], 1)
        self.assertEqual(client.request_metrics["cooldown_skipped"], 1)
        self.assertEqual(client.request_metrics["login_requests"], 1)
        self.assertEqual(client.request_metrics["primary_requests"], 1)
        self.assertEqual(client.request_metrics["extended_requests"], 0)

    async def test_http_429_retry_after_is_shared_and_does_not_fallback(self):
        rejected = FakeResponse(error=ClientResponseError(429))
        rejected.status = 429
        rejected.headers = {"Retry-After": "120"}
        session = SequenceSession([rejected, login_response(), FakeResponse(), FakeResponse()])
        client = API.StarkSolarPowerApi(session, "user", "password")
        clock = [100.0]
        from types import SimpleNamespace
        with patch.object(API, "time", SimpleNamespace(monotonic=lambda: clock[0], time=time.time)):
            for tick in (100, 219):
                clock[0] = tick
                with self.assertRaises(API.SolarPowerError):
                    await client._async_request("querySPDeviceLastData")
            self.assertEqual(len(session.requests), 1)
            self.assertGreater(client.request_metrics["cooldown_remaining_seconds"], 0)
            clock[0] = 220
            await client.async_login()
            self.assertEqual(len(session.requests), 2)
            self.assertEqual(client.transport_scheme, "https")

    async def test_no_record_not_treated_as_auth_failure(self):
        session = SequenceSession([
            login_response(), FakeResponse(payload={"err": 12, "desc": "ERR_NO_RECORD"}),
            login_response(), FakeResponse(),
        ])
        client = API.StarkSolarPowerApi(session, "user", "password")
        with self.assertRaises(API.SolarPowerApiError):
            await client._async_request("querySPDeviceLastData")
        self.assertEqual(len(session.requests), 2)

    async def test_parallel_http_requests_are_serialized(self):
        active = 0
        high_water = 0
        class Response(FakeResponse):
            async def __aenter__(self):
                nonlocal active, high_water
                active += 1
                high_water = max(high_water, active)
                await asyncio.sleep(0)
                return self
            async def __aexit__(self, *args):
                nonlocal active
                active -= 1
                return False
        session = SequenceSession([login_response(), Response(), Response()])
        client = API.StarkSolarPowerApi(session, "user", "password")
        await asyncio.gather(client._async_request("one"), client._async_request("two"))
        self.assertEqual(high_water, 1)
        self.assertEqual(len(session.requests), 3)
        self.assertTrue(all(b - a >= 0.99 for a, b in zip(session.starts, session.starts[1:])))

    async def test_vendor_limit_during_login_is_not_invalid_auth(self):
        rejected = FakeResponse(payload={"err": 13, "desc": "ERR_OVER_LIMITED"})
        session = SequenceSession([rejected, login_response()])
        client = API.StarkSolarPowerApi(session, "user", "password")
        with self.assertRaises(API.SolarPowerRateLimitError):
            await client.async_login()
        self.assertEqual(len(session.requests), 1)
        self.assertGreaterEqual(client.request_metrics["cooldown_remaining_seconds"], 299)
        self.assertEqual(client.request_metrics["reauth_requests"], 0)

    async def test_http_retry_after_date(self):
        from datetime import UTC, datetime, timedelta
        from email.utils import format_datetime
        rejected = FakeResponse(error=ClientResponseError(429))
        rejected.status = 429
        rejected.headers = {"Retry-After": format_datetime(datetime.now(UTC) + timedelta(seconds=120))}
        session = SequenceSession([rejected])
        client = API.StarkSolarPowerApi(session, "user", "password")
        with self.assertRaises(API.SolarPowerRateLimitError):
            await client.async_login()
        self.assertLessEqual(client.request_metrics["cooldown_remaining_seconds"], 120)
        self.assertGreaterEqual(client.request_metrics["cooldown_remaining_seconds"], 118)

    async def test_concurrent_peer_is_suppressed_on_vendor_limit(self):
        rejected = FakeResponse(payload={"err": 13, "desc": "ERR_OVER_LIMITED"})
        session = SequenceSession([login_response(), rejected, FakeResponse()])
        client = API.StarkSolarPowerApi(session, "user", "password")
        results = await asyncio.gather(
            client._async_request("querySPDeviceLastData"),
            client._async_request("queryDeviceLastData"),
            return_exceptions=True,
        )
        self.assertTrue(all(isinstance(result, API.SolarPowerRateLimitError) for result in results))
        self.assertEqual(len(session.requests), 2)
        self.assertEqual(client.request_metrics["reauth_requests"], 0)
        self.assertEqual(client.request_metrics["cooldown_skipped"], 1)
