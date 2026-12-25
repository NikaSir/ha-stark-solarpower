"""Offline regression: no requests to vendor or any other network endpoint."""
from __future__ import annotations

import asyncio
from copy import deepcopy
from datetime import UTC, datetime, timedelta, timezone
import importlib
import json
from pathlib import Path
import sys
import time
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs

PACKAGE = Path(__file__).resolve().parents[1] / "custom_components" / "stark_solarpower"
package = ModuleType("stark_batch_candidate")
package.__path__ = [str(PACKAGE)]
sys.modules[package.__name__] = package
P = importlib.import_module("stark_batch_candidate.batch_probe")
G = importlib.import_module("stark_batch_candidate.batch_probe_guard")
A = importlib.import_module("stark_batch_candidate.api")

NOW = datetime.now(UTC).replace(microsecond=0)
DS = [
    P.SelectedDevice("MOCK-A", 512, 1, "000001", 10800, "Mock Internet"),
    P.SelectedDevice("MOCK-B", 512, 2, "000002", 10800, "Mock Boiler"),
]
MOCK_TOKEN = "dummy-token-private"
MOCK_SECRET = "dummy-secret-private"


def fields(device, timestamp=NOW):
    values = {key: ("0", next(iter(unit))) if unit is not None else ("On-line", None)
              for key, (_, unit) in P.PRIMARY.items()}
    values["model"] = ("Line Mode", None)
    values["firmware_version"] = ("02345.0000", None)
    for key in P.EXTRA:
        values[key] = ("0", None)
    values["protocol_id"] = ("PI01", None)
    result = [
        {"title": "ID", "val": "measurement-" + device.pn},
        {"title": "Timestamp", "val": timestamp.astimezone(timezone(timedelta(seconds=device.offset))).strftime("%Y-%m-%d %H:%M:%S")},
        {"title": "SN", "val": device.sn},
    ]
    for key, (value, unit) in values.items():
        result.append({"title": key, "val": value, **({"unit": unit} if unit else {})})
    return result


def group(device, timestamp=NOW):
    return {"pn": device.pn, "sn": device.sn, "devcode": device.devcode,
            "devaddr": device.devaddr, "dat": fields(device, timestamp)}


def payload():
    return {"err": 0, "dat": {"device": [group(DS[1], NOW - timedelta(seconds=17)), group(DS[0])]}}


def inspect(body, snapshots=None):
    return P.inspect_payload(body, DS, NOW + timedelta(seconds=2), snapshots or {}, (MOCK_TOKEN, MOCK_SECRET))


class ResponseTests(unittest.TestCase):
    def test_complete_reordered_groups_and_distinct_times(self):
        r = inspect(payload())
        self.assertEqual(r["verdict"], "two_complete_records_candidate")
        self.assertEqual([x["device"] for x in r["records"]], ["Mock Boiler", "Mock Internet"])
        self.assertNotEqual(r["records"][0]["device_timestamp_utc"], r["records"][1]["device_timestamp_utc"])
        self.assertEqual(r["records"][0]["primary_valid"], 16)
        self.assertEqual(r["records"][0]["expected_present"], 45)
        self.assertEqual(r["records"][0]["fields"]["output_current"]["value"], 0)
        self.assertEqual(r["records"][0]["fields"]["output_current"]["unit"], "a")
        self.assertNotIn(DS[0].sn, json.dumps(r))

    def test_flat_single_device_is_not_success(self):
        r = inspect({"err": 0, "dat": fields(DS[0])})
        self.assertEqual(r["verdict"], "incomplete_or_unvalidated")
        self.assertEqual(len(r["records"]), 1)

    def test_distinct_group_arrays_by_unique_serial(self):
        r = inspect({"err": 0, "dat": [fields(d) for d in DS]})
        self.assertEqual(r["verdict"], "two_complete_records_candidate")
        self.assertEqual(r["records"][0]["identity"], "unique_raw_serial")

    def test_unknown_response_layout_is_not_guessed(self):
        r = inspect({"err": 0, "dat": {"arbitrary": []}})
        self.assertEqual(r["verdict"], "unrecognized_or_incomplete_layout")

    def test_duplicate_device_is_not_success(self):
        r = inspect({"err": 0, "dat": [fields(DS[0]), fields(DS[0])]})
        self.assertIn("duplicate_device", r["issues"])

    def test_duplicate_measurement_id_is_not_success(self):
        b = payload()
        b["dat"]["device"][0]["dat"][0]["val"] = b["dat"]["device"][1]["dat"][0]["val"]
        r = inspect(b)
        self.assertIn("duplicate_measurement_id", r["issues"])

    def test_leading_zero_must_not_be_coerced(self):
        b = payload()
        b["dat"]["device"][1]["dat"][2]["val"] = 1
        self.assertIn("unmatched_serial", inspect(b)["issues"])

    def test_wrong_envelope_identity_not_matched_by_position(self):
        b = payload()
        b["dat"]["device"][1]["pn"] = "MOCK-B"
        self.assertIn("conflicting_envelope_identity", inspect(b)["issues"])

    def test_wrong_unit_and_zero_are_distinguished(self):
        b = payload()
        next(x for x in b["dat"]["device"][1]["dat"] if x["title"] == "output_current")["unit"] = "kA"
        r = inspect(b)
        self.assertIn("output_current", r["records"][1]["wrong_units"])
        self.assertEqual(r["records"][1]["fields"]["output_current"]["value"], 0)

    def test_missing_unit_is_not_inferred(self):
        b = payload()
        next(x for x in b["dat"]["device"][0]["dat"] if x["title"] == "battery_voltage").pop("unit")
        self.assertIn("battery_voltage", inspect(b)["records"][0]["wrong_units"])

    def test_missing_extended_parameter_fails_full(self):
        b = payload()
        b["dat"]["device"][0]["dat"] = [x for x in b["dat"]["device"][0]["dat"] if x["title"] != "temperature"]
        self.assertIn("temperature", inspect(b)["records"][0]["missing_fields"])

    def test_duplicate_primary_is_not_silently_overwritten(self):
        b = payload()
        b["dat"]["device"][0]["dat"].append({"title":"battery_voltage","unit":"V","val":"99"})
        self.assertIn("battery_voltage", inspect(b)["records"][0]["duplicate_fields"])

    def test_future_and_stale_device_fail_independently(self):
        b = {"err": 0, "dat": [group(DS[0], NOW + timedelta(seconds=60)), group(DS[1], NOW - timedelta(seconds=361))]}
        r = inspect(b)
        self.assertEqual(len(r["records"]), 2)
        for rec in r["records"]:
            self.assertIn("stale_or_future_measurement", rec["issues"])

    def test_missing_timestamp_not_filled_by_http_time(self):
        b = payload()
        b["dat"]["device"][0]["dat"].pop(1)
        self.assertIsNone(inspect(b)["records"][0]["device_timestamp_utc"])

    def test_vendor_rate_limit_and_error_text_redaction(self):
        r = inspect({"err": 13, "desc": MOCK_SECRET})
        self.assertEqual(r["verdict"], "rate_limit_or_auth_stop")
        self.assertNotIn(MOCK_SECRET, json.dumps(r))

    def test_unknown_field_or_secret_value_not_returned(self):
        b = payload()
        b["dat"]["device"][0]["dat"].append({"title": MOCK_TOKEN, "val": MOCK_SECRET})
        next(x for x in b["dat"]["device"][0]["dat"] if x["title"] == "temperature")["val"] = MOCK_SECRET
        r = inspect(b)
        self.assertEqual(r["records"][0]["unknown_item_count"], 1)
        self.assertNotIn(MOCK_SECRET, json.dumps(r))
        self.assertNotIn(MOCK_TOKEN, json.dumps(r))

    def test_cache_comparison_same_second_only(self):
        complete = inspect(payload())
        primary = {}
        values = complete["records"][1]["fields"]
        for key, (old, _) in P.PRIMARY.items():
            primary[old] = values[key]["value"]
        snapshots = {DS[0].pn: SimpleNamespace(cloud_timestamp=NOW + timedelta(milliseconds=930), values=primary),
                     DS[1].pn: SimpleNamespace(cloud_timestamp=NOW, values=primary)}
        r = inspect(payload(), snapshots)
        self.assertEqual(r["records"][1]["cache_comparison"]["matched"], 16)
        self.assertEqual(r["records"][0]["cache_comparison"]["status"], "different_or_missing_cached_measurement")
        primary["bt_battery_voltage"] = 99
        self.assertIn("cached_primary_mismatch", inspect(payload(), snapshots)["records"][1]["issues"])

    def test_invalid_nonfinite_numeric(self):
        b = payload()
        next(x for x in b["dat"]["device"][0]["dat"] if x["title"] == "output_current")["val"] = "NaN"
        self.assertIn("output_current", inspect(b)["records"][0]["invalid_values"])


class GuardTests(unittest.TestCase):
    def test_clean_window_requires_five_minutes_and_six_cycles(self):
        w = G.BatchProbeWindow()
        for i in range(5):
            w.observe(True, i * 60)
        # 299 seconds is not enough even if a sixth healthy cycle completed.
        w.observe(True, 299)
        self.assertIn("stable_window_too_short", w.reasons(299))
        self.assertEqual(w.reasons(300), [])
        self.assertIn("not_immediately_after_normal_poll", w.reasons(310))

    def test_five_cycles_are_not_enough_even_at_300_seconds(self):
        w = G.BatchProbeWindow()
        for i in range(5):
            w.observe(True, i * 75)
        self.assertIn("stable_window_too_short", w.reasons(300))
        w.observe(True, 375)
        self.assertEqual(w.reasons(375), [])

    def test_failure_breaks_window(self):
        w = G.BatchProbeWindow()
        for i in range(16):
            w.observe(True, i * 60)
        w.observe(False, 901)
        self.assertIn("no_healthy_window", w.reasons(902))

    def test_long_gap_resets(self):
        w = G.BatchProbeWindow()
        w.observe(True, 0)
        w.observe(True, 200)
        self.assertEqual(w.cycles, 1)
        self.assertIn("stable_window_too_short", w.reasons(200))


class FakeContent:
    def __init__(self, raw):
        self.raw = raw
    async def iter_chunked(self, size):
        for i in range(0, len(self.raw), size):
            yield self.raw[i:i+size]


class FakeResponse:
    def __init__(self, status=200, raw=None, headers=None):
        self.status = status
        self.headers = headers or {}
        self.content = FakeContent(json.dumps(payload()).encode() if raw is None else raw)


class FakeSession:
    def __init__(self, shared, middleware, response, error=None):
        self.connector = shared.connector
        self.connector_owner = False
        self._retry_connection = True
        self.trust_env = shared.trust_env
        self._middlewares = (middleware,)
        self.middleware = middleware
        self.response = response
        self.error = error
        self.detached = False
        self.calls = 0
        self.raw_params = None

    def get(self, url, **kw):
        assert self._retry_connection is False
        assert kw["allow_redirects"] is False
        assert kw["ssl"] is True
        assert kw["headers"]["Accept-Encoding"] == "identity"
        self.calls += 1
        self.raw_params = parse_qs(url.raw_query_string)
        outer = self
        class Context:
            async def __aenter__(self):
                async def handler(_):
                    if outer.error:
                        raise outer.error
                    return outer.response
                return await outer.middleware(SimpleNamespace(method="GET", url=url), handler)
            async def __aexit__(self, *_):
                return False
        return Context()

    def detach(self):
        self.detached = True


def coordinator():
    shared = SimpleNamespace(connector=object(), trust_env=False, _default_proxy=None)
    api = A.StarkSolarPowerApi(shared, "mock-user", "mock-pass")
    api._api_url = P.HTTPS_URL
    api._token = MOCK_TOKEN
    api._secret = MOCK_SECRET
    t = time.monotonic()
    api._token_valid_until = t + 120
    api._probe_last_fault_at = api._probe_last_protected_fault_at = api._probe_last_login_at = t - 1000
    devices = {d.pn: A.StarkDeviceInfo(d.pn,d.label,d.sn,d.devcode,d.devaddr,d.offset) for d in DS}
    c = SimpleNamespace(
        api=api, devices=devices,
        data={pn: A.StarkDeviceSnapshot(device, {"bt_model":"Line Mode"}, NOW, NOW) for pn,device in devices.items()},
        last_update_success=True,
        _force_primary_refresh=False, _force_extended_refresh=False,
        _primary_failures={}, _extended_failures={}, extended_errors={pn:None for pn in devices},
        extended_values={d.pn:{"temperature":0,"sn":d.sn,"model":"Line Mode",
                                  "timestamp":NOW.astimezone(timezone(timedelta(seconds=d.offset))).strftime("%Y-%m-%d %H:%M:%S")} for d in DS},
        extended_fetched_at={pn:NOW for pn in devices},
        _batch_probe_gate=asyncio.Lock(), _batch_probe_active=False,
        _batch_probe_window=G.BatchProbeWindow(t-301,t,6),
    )
    return c


class ProbeTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.c = coordinator()
        self.latch = P.ProbeLatch()
        self.sessions = []

    def factory(self, response=None, error=None):
        def create(middleware):
            session = FakeSession(self.c.api._session, middleware, response or FakeResponse(), error)
            self.sessions.append(session)
            return session
        return create

    async def test_check_only_no_session_no_network(self):
        r = await P.async_probe(self.c, self.latch, False, self.factory())
        self.assertEqual(r["verdict"], "ready_check_only")
        self.assertEqual(r["attempts"], 0)
        self.assertFalse(self.latch.used)
        self.assertFalse(self.sessions)

    async def test_one_request_for_two_devices_latched_and_no_mutation(self):
        before = dict(self.c.data)
        with patch.object(self.c.api, "async_login", side_effect=AssertionError("login called")),              patch.object(self.c.api, "_async_request", side_effect=AssertionError("normal request called")):
            r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertEqual(r["attempts"], 1)
        self.assertEqual(r["verdict"], "two_complete_records_candidate")
        self.assertTrue(self.latch.used)
        self.assertEqual(self.sessions[0].calls, 1)
        self.assertEqual(self.sessions[0].raw_params["action"], [P.ACTION])
        self.assertEqual(self.sessions[0].raw_params["device"], ["MOCK-A,512,1,000001;MOCK-B,512,2,000002"])
        self.assertTrue(self.sessions[0].detached)
        self.assertFalse(self.c._batch_probe_active)
        self.assertEqual(before, self.c.data)
        self.assertEqual(self.c.api._token, MOCK_TOKEN)
        r2 = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertEqual(r2["attempts"], 0)
        self.assertEqual(len(self.sessions), 1)

    async def test_busy_ordinary_poll_no_queue(self):
        async with self.c._batch_probe_gate:
            r = await asyncio.wait_for(P.async_probe(self.c, self.latch, True, self.factory()), 0.1)
        self.assertIn("ordinary_poll_or_probe_in_progress", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_expired_session_zero_calls(self):
        self.c.api._token_valid_until = time.monotonic() + 1
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("authorization_absent_or_near_expiry", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_recent_ordinary_cloud_fault_zero_calls(self):
        self.c.api._probe_last_fault_at = time.monotonic() - 299
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("recent_ordinary_cloud_error", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_ordinary_timeout_older_than_five_minutes_allows_check_only(self):
        self.c.api._probe_last_fault_at = time.monotonic() - 301
        r = await P.async_probe(self.c, self.latch, False, self.factory())
        self.assertEqual(r["verdict"], "ready_check_only")
        self.assertEqual(r["attempts"], 0)
        self.assertFalse(self.sessions)
        self.assertFalse(self.latch.used)

    async def test_protected_error_still_requires_fifteen_minutes(self):
        self.c.api._probe_last_protected_fault_at = time.monotonic() - 899
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("recent_cloud_error_or_login", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_recent_login_still_requires_fifteen_minutes(self):
        self.c.api._probe_last_login_at = time.monotonic() - 899
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("recent_cloud_error_or_login", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_retry_after_longer_than_fifteen_minutes_still_blocks(self):
        self.c.api._probe_retry_not_before = time.monotonic() + 1
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("retry_after_active", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_protected_cooldown_and_retry_after_elapsed_allows_check_only(self):
        t = time.monotonic()
        self.c.api._probe_last_fault_at = t - 301
        self.c.api._probe_last_login_at = t - 901
        self.c.api._probe_last_protected_fault_at = t - 901
        self.c.api._probe_retry_not_before = t - 1
        r = await P.async_probe(self.c, self.latch, False, self.factory())
        self.assertEqual(r["verdict"], "ready_check_only")
        self.assertEqual(r["attempts"], 0)
        self.assertFalse(self.sessions)

    async def test_old_detail_timestamp_despite_recent_fetch_blocks(self):
        self.c.extended_values[DS[0].pn]["timestamp"] = "2020-01-01 12:00:00"
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("ordinary_detail_sample_not_fresh_or_identified", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_ordinary_battery_mode_blocks_probe(self):
        from dataclasses import replace
        self.c.data[DS[0].pn] = replace(self.c.data[DS[0].pn], values={"bt_model":"Battery Mode"})
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("ordinary_telemetry_not_healthy", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_http_fallback_blocked(self):
        self.c.api._api_url = "http://android.shinemonitor.com/public/"
        r = await P.async_probe(self.c, self.latch, True, self.factory())
        self.assertIn("https_not_established", r["reasons"])
        self.assertFalse(self.sessions)

    async def test_429_no_retry_or_reauth(self):
        r = await P.async_probe(self.c, self.latch, True, self.factory(FakeResponse(429, headers={"Retry-After":"120"})))
        self.assertEqual(r["verdict"], "rate_limit_stop")
        self.assertEqual(r["retry_after_seconds"], 120)
        self.assertEqual(r["attempts"], 1)
        self.assertTrue(self.latch.used)

    async def test_403_no_retry(self):
        r = await P.async_probe(self.c, self.latch, True, self.factory(FakeResponse(403)))
        self.assertEqual(r["verdict"], "http_error_stop")
        self.assertEqual(r["attempts"], 1)

    async def test_redirect_is_not_followed(self):
        r = await P.async_probe(self.c, self.latch, True, self.factory(FakeResponse(302, headers={"Location":"https://other.invalid/private"})))
        self.assertEqual(r["http_status"], 302)
        self.assertEqual(r["attempts"], 1)
        self.assertEqual(self.sessions[0].calls, 1)

    async def test_timeout_consumes_budget(self):
        r = await P.async_probe(self.c, self.latch, True, self.factory(error=TimeoutError()))
        self.assertEqual(r["verdict"], "timeout_stop")
        self.assertTrue(self.latch.used)
        self.assertEqual(r["attempts"], 1)

    async def test_error_text_cannot_leak_signed_url(self):
        r = await P.async_probe(self.c, self.latch, True, self.factory(error=RuntimeError(MOCK_SECRET)))
        self.assertEqual(r["verdict"], "transport_or_runtime_error_stop")
        self.assertNotIn(MOCK_SECRET, json.dumps(r))

    async def test_invalid_json_duplicate_is_rejected(self):
        r = await P.async_probe(self.c,self.latch,True,self.factory(FakeResponse(raw=b'{"err":0,"err":13}')))
        self.assertEqual(r["verdict"], "invalid_response_stop")

    async def test_large_body_does_not_read_full_payload(self):
        r = await P.async_probe(self.c,self.latch,True,self.factory(FakeResponse(raw=b'x'*(P.MAX_BYTES+5))))
        self.assertEqual(r["verdict"], "response_size_limit")

    async def test_retry_middleware_blocks_second_send(self):
        a = P.Attempt()
        from yarl import URL
        req = SimpleNamespace(method="GET",url=URL(P.HTTPS_URL))
        calls = 0
        async def handler(_):
            nonlocal calls
            calls += 1
            return 1
        self.assertEqual(await a.middleware(req, handler), 1)
        with self.assertRaises(RuntimeError):
            await a.middleware(req, handler)
        self.assertEqual(calls, 1)

    async def test_unsafe_isolation_refuses_request(self):
        def create(mw):
            s = FakeSession(self.c.api._session, mw, FakeResponse())
            s.connector = object()
            self.sessions.append(s)
            return s
        r = await P.async_probe(self.c, self.latch, True, create)
        self.assertEqual(r["attempts"], 0)
        self.assertEqual(r["verdict"], "session_isolation_not_verified")
        self.assertTrue(self.sessions[0].detached)

    async def test_real_aiohttp_session_isolation_without_network(self):
        import aiohttp
        guard = P.Attempt()
        async with aiohttp.ClientSession() as shared:
            private = aiohttp.ClientSession(
                connector=shared.connector, connector_owner=False,
                cookie_jar=aiohttp.DummyCookieJar(), auto_decompress=False,
                trust_env=shared.trust_env, middlewares=(guard.middleware,),
            )
            try:
                self.assertIs(private.connector, shared.connector)
                self.assertFalse(private.connector_owner)
                self.assertIs(type(private._retry_connection), bool)
                self.assertIn(guard.middleware, private._middlewares)
                old = shared._retry_connection
                private._retry_connection = False
                self.assertEqual(shared._retry_connection, old)
                self.assertEqual(guard.attempts, 0)
            finally:
                private.detach()
            self.assertFalse(shared.closed)
            self.assertFalse(shared.connector.closed)

    async def test_cancelled_attempt_is_consumed_and_gate_released(self):
        r = self.factory(error=asyncio.CancelledError())
        with self.assertRaises(asyncio.CancelledError):
            await P.async_probe(self.c, self.latch, True, r)
        self.assertTrue(self.latch.used)
        self.assertFalse(self.c._batch_probe_gate.locked())
        self.assertFalse(self.c._batch_probe_active)
        self.assertEqual(self.latch.last_result["verdict"], "cancelled_stop")

    async def test_concurrent_explicit_calls_do_not_double_send(self):
        a,b = await asyncio.gather(P.async_probe(self.c,self.latch,True,self.factory()),
                                   P.async_probe(self.c,self.latch,True,self.factory()))
        self.assertEqual(sum(r["attempts"] for r in (a,b)), 1)
        self.assertEqual(len(self.sessions), 1)


if __name__ == "__main__":
    unittest.main()
