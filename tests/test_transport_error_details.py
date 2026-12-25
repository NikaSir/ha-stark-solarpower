"""Transport errors should be useful without exposing signed request URLs."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
from email.utils import format_datetime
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

    def __init__(self, status: int, headers=None) -> None:
        self.status = status
        self.headers = headers or {}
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


    def test_timeout_updates_ordinary_not_protected_clock(self):
        client = API.StarkSolarPowerApi(FakeSession(FakeResponse(TimeoutError())), "user", "password")
        client._probe_last_fault_at = client._probe_last_protected_fault_at = 0.0
        with patch.object(API.time, "monotonic", return_value=1000.0):
            with self.assertRaises(API.SolarPowerConnectionError):
                asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertEqual(client._probe_last_fault_at, 1000.0)
        self.assertEqual(client._probe_last_protected_fault_at, 0.0)

    def test_http_and_unknown_failures_are_protected(self):
        for error in (ClientResponseError(401), ClientResponseError(403),
                      ClientResponseError(429), ClientResponseError(503),
                      ClientConnectorError("network"), ValueError("invalid JSON")):
            with self.subTest(error=type(error).__name__):
                client = API.StarkSolarPowerApi(FakeSession(FakeResponse(error)), "user", "password")
                client._probe_last_protected_fault_at = 0.0
                with patch.object(API.time, "monotonic", return_value=1000.0):
                    with self.assertRaises(API.SolarPowerConnectionError):
                        asyncio.run(client._get_json_from_url(SECRET_URL))
                self.assertEqual(client._probe_last_protected_fault_at, 1000.0)

    def test_vendor_error_payload_is_protected(self):
        for code in (13, 16, 6000, 999):
            client = API.StarkSolarPowerApi(FakeSession(FakeResponse(payload={"err": code})), "user", "password")
            client._probe_last_protected_fault_at = 0.0
            with patch.object(API.time, "monotonic", return_value=1000.0):
                result = asyncio.run(client._get_json_from_url(SECRET_URL))
            self.assertEqual(result["err"], code)
            self.assertEqual(client._probe_last_protected_fault_at, 1000.0)

    def test_http_retry_after_is_monotonic_and_never_shortened(self):
        error = ClientResponseError(429, {"Retry-After": "1800"})
        client = API.StarkSolarPowerApi(FakeSession(FakeResponse(error)), "user", "password")
        with patch.object(API.time, "monotonic", return_value=1000.0):
            with self.assertRaises(API.SolarPowerConnectionError):
                asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertEqual(client._probe_retry_not_before, 2800.0)
        client._session.response.error = ClientResponseError(503, {"Retry-After": "10"})
        with patch.object(API.time, "monotonic", return_value=1100.0):
            with self.assertRaises(API.SolarPowerConnectionError):
                asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertEqual(client._probe_retry_not_before, 2800.0)
        self.assertEqual(client._probe_last_protected_fault_at, 1100.0)

    def test_retry_after_http_date(self):
        header = format_datetime(datetime.now(UTC) + timedelta(seconds=1800), usegmt=True)
        client = API.StarkSolarPowerApi(
            FakeSession(FakeResponse(ClientResponseError(429, {"Retry-After": header}))),
            "user", "password",
        )
        with patch.object(API.time, "monotonic", return_value=1000.0):
            with self.assertRaises(API.SolarPowerConnectionError):
                asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertGreater(client._probe_retry_not_before, 2798.0)
        self.assertLessEqual(client._probe_retry_not_before, 2800.0)

    def test_later_timeout_does_not_erase_prior_protection(self):
        client = API.StarkSolarPowerApi(FakeSession(FakeResponse(TimeoutError())), "user", "password")
        client._probe_last_protected_fault_at = 1000.0
        client._probe_retry_not_before = 2800.0
        with patch.object(API.time, "monotonic", return_value=1100.0):
            with self.assertRaises(API.SolarPowerConnectionError):
                asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertEqual(client._probe_last_fault_at, 1100.0)
        self.assertEqual(client._probe_last_protected_fault_at, 1000.0)
        self.assertEqual(client._probe_retry_not_before, 2800.0)

    def test_non_object_and_session_invalidation_are_protected(self):
        client = API.StarkSolarPowerApi(FakeSession(FakeResponse(payload=[])), "user", "password")
        client._probe_last_protected_fault_at = 0.0
        with patch.object(API.time, "monotonic", return_value=1000.0):
            with self.assertRaises(API.SolarPowerConnectionError):
                asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertEqual(client._probe_last_protected_fault_at, 1000.0)
        with patch.object(API.time, "monotonic", return_value=1100.0):
            client.invalidate_session()
        self.assertEqual(client._probe_last_protected_fault_at, 1100.0)
        self.assertIsNone(client._token)

    def test_invalid_retry_after_does_not_break_normal_error_translation(self):
        error = ClientResponseError(429, {"Retry-After": "unknown"})
        client = API.StarkSolarPowerApi(FakeSession(FakeResponse(error)), "user", "password")
        with self.assertRaisesRegex(API.SolarPowerConnectionError, "HTTP 429"):
            asyncio.run(client._get_json_from_url(SECRET_URL))
        self.assertGreater(client._probe_last_protected_fault_at, 0.0)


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
