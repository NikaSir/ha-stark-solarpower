"""D005: isolated, bounded and last-known cloud diagnostics in Hybrid."""
from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
from pathlib import Path
import subprocess
import sys
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import AsyncMock, patch

from test_local_transport_d002 import api, coord, helpers, nut, observed, settings, cloud_sample
from test_local_transport_d002 import supplement, extended
CloudSupplement = supplement.CloudSupplement
SUPPLEMENT_FIELDS = supplement.SUPPLEMENT_FIELDS
async_get_extended_values = extended.async_get_extended_values


class CacheTests(unittest.TestCase):
    def test_strict_whitelist_partial_updates_and_restore(self):
        cache = CloudSupplement({"a", "b"})
        first = datetime.now(UTC) - timedelta(days=8)
        cache.begin("a", first)
        cache.accept("a", {
            "positive_bus_voltage": 350, "negative_bus_voltage": -350,
            "input_relay": False, "pfc": "ON", "protocol_id": "PI01",
            "battery_group_number": 0, "temperature1_pfc_ntc": 45,
            "temperature": 100, "battery_capacity": 123,
            "battery_remain_time": 99, "output_current": 3,
            "ups_firmware": "not-local", "bt_mains_voltage": 123,
            "secret": "not-allowed",
        }, first)
        fields = cache.panel("a")["values"]
        self.assertEqual(set(fields), {"positive_bus_voltage", "negative_bus_voltage",
            "input_relay_status", "pfc_status", "protocol_id", "battery_group_number", "pfc_temperature"})
        self.assertIs(fields["input_relay_status"]["value"], False)
        self.assertEqual(fields["battery_group_number"]["value"], 0)
        self.assertEqual(cache.panel("b")["values"], {})
        second = datetime.now(UTC)
        cache.begin("a", second)
        cache.accept("a", {"positive_bus_voltage": 351, "negative_bus_voltage": None,
                            "protocol_id": "<script>", "temperature1_pfc_ntc": float("nan")}, second)
        self.assertEqual(cache.panel("a")["values"]["negative_bus_voltage"]["received_at"], first.isoformat())
        self.assertEqual(cache.panel("a")["values"]["positive_bus_voltage"]["value"], 351)
        cache.begin("a", second)
        cache.accept("a", {"output_current": 123}, second)
        self.assertEqual(cache.panel("a")["error"], "no_supported_fields")
        raw = cache.dump()
        raw["a"]["values"]["battery_capacity"] = {"value": 99, "received_at": second.isoformat()}
        raw["a"]["values"]["inverter_status"] = {"value": "ON", "received_at": (second+timedelta(days=1)).isoformat()}
        restored = CloudSupplement({"a", "b"})
        restored.restore(raw, second)
        self.assertEqual(restored.panel("a"), cache.panel("a"))
        self.assertEqual(restored.panel("b")["values"], {})

    def test_whitelist_matches_ui(self):
        source = (Path(__file__).parents[1] / "custom_components/stark_solarpower/frontend/stark-solarpower-panel.js").read_text()
        block = source.split("const CLOUD_SUPPLEMENT_UNITS = {")[1].split("};")[0]
        import re
        self.assertEqual(set(re.findall(r"(\w+):", block)), set(SUPPLEMENT_FIELDS))


class CoordinatorTests(unittest.IsolatedAsyncioTestCase):
    def make(self, mode="hybrid"):
        backend = SimpleNamespace(poll=AsyncMock(side_effect=lambda: {"a": observed("a"), "b": observed("b")}))
        cloud = SimpleNamespace(
            _async_request=AsyncMock(side_effect=lambda action, params: {
                "dat": [{"title": "Positive Bus Voltage", "val": 300 if params[0][1] == "a" else 310},
                        {"title": "Output Current", "val": 3}]}),
            async_get_snapshot=AsyncMock(side_effect=lambda device: cloud_sample(device.pn)),
        )
        return coord.StarkLocalCoordinator(None, None, settings(mode), backend,
                                           cloud if mode == "hybrid" else None), cloud

    async def test_hourly_aux_nonblocking_no_live_merge_or_peer_mix(self):
        c, cloud = self.make()
        try:
            initial = await c._async_update_data()
            await c._supplement_task
            self.assertEqual(cloud._async_request.await_count, 2)
            self.assertEqual([call.args[0] for call in cloud._async_request.call_args_list], ["queryDeviceLastData"]*2)
            self.assertEqual(c.supplement.panel("a")["values"]["positive_bus_voltage"]["value"], 300)
            self.assertEqual(c.supplement.panel("b")["values"]["positive_bus_voltage"]["value"], 310)
            for _ in range(4):
                result = await c._async_update_data()
                self.assertEqual(result["a"].values, initial["a"].values)
                self.assertIsNone(helpers.cloud_connection(result["a"]))
                self.assertFalse(helpers.is_data_stale(result["a"]))
                self.assertEqual(c.extended_values, {})
            self.assertEqual(cloud._async_request.await_count, 2)
            self.assertEqual(cloud.async_get_snapshot.await_count, 0)
            old = c.supplement.panel("a")["values"]
            c._supplement_due["a"] = 0
            cloud._async_request.side_effect = api.SolarPowerConnectionError("private URL")
            await c._async_update_data()
            await c._supplement_task
            self.assertEqual(cloud._async_request.await_count, 3)
            self.assertEqual(c.supplement.panel("a")["values"], old)
            self.assertEqual(c.supplement.panel("a")["error"], "request_failed")
            self.assertNotIn("private", str(c.supplement.dump()))
        finally:
            await c.async_stop_supplement()

    async def test_pending_detail_cancelled_before_fallback_and_preserved_cache(self):
        c, cloud = self.make()
        started = asyncio.Event()
        cancelled = asyncio.Event()
        async def slow(action, params):
            started.set()
            try:
                await asyncio.Event().wait()
            finally:
                cancelled.set()
        cloud._async_request.side_effect = slow
        try:
            c.supplement.accept("a", {"positive_bus_voltage": 321}, datetime.now(UTC))
            first = await asyncio.wait_for(c._async_update_data(), timeout=0.2)
            self.assertEqual(first["a"].source, "local")
            await asyncio.wait_for(started.wait(), timeout=0.2)
            async def fallback(device):
                self.assertTrue(cancelled.is_set())
                return cloud_sample(device.pn)
            cloud.async_get_snapshot.side_effect = fallback
            c.backend.poll.side_effect = None
            c.backend.poll.return_value = {"a": nut.NutPollResult(error="timeout"), "b": observed("b")}
            result = await c._async_update_data()
            self.assertEqual(result["a"].source, "cloud")
            self.assertEqual(result["b"].source, "local")
            self.assertEqual(cloud.async_get_snapshot.await_count, 1)
            self.assertEqual(c.supplement.panel("a")["values"]["positive_bus_voltage"]["value"], 321)
            self.assertEqual(c.supplement.panel("a")["error"], "interrupted")
            self.assertIsNone(c._supplement_task)
        finally:
            await c.async_stop_supplement()

    async def test_local_mode_never_schedules_cloud(self):
        c, cloud = self.make("local")
        await c._async_update_data()
        self.assertIsNone(c._supplement_task)
        self.assertEqual(cloud._async_request.await_count, 0)

    async def test_restore_keeps_hourly_gate_and_expired_receipts(self):
        c, cloud = self.make()
        start = datetime.now(UTC) - timedelta(minutes=10)
        old = CloudSupplement({"a", "b"})
        for pn in ("a", "b"):
            old.begin(pn, start)
            old.accept(pn, {"positive_bus_voltage": 320}, start)
        store = SimpleNamespace(async_load=AsyncMock(return_value=old.dump()),
                                async_save=AsyncMock(), async_delay_save=lambda *args: None)
        mod = ModuleType("homeassistant.helpers.storage")
        mod.Store = lambda *args: store
        c._entry = SimpleNamespace(entry_id="fake")
        with patch.dict(sys.modules, {"homeassistant.helpers.storage": mod}):
            await c.async_load_supplement()
        self.assertEqual(c.supplement.panel("a"), old.panel("a"))
        now = coord.time.monotonic()
        self.assertGreater(c._supplement_due["a"], now+2990)
        self.assertLessEqual(c._supplement_due["a"], now+3000)
        await c._async_update_data()
        self.assertIsNone(c._supplement_task)
        self.assertEqual(cloud._async_request.await_count, 0)
        await c.async_stop_supplement()
        store.async_save.assert_awaited_once()

    async def test_unload_stops_future_schedule(self):
        c, cloud = self.make()
        await c._async_update_data()
        await c.async_stop_supplement()
        await c._async_update_data()
        self.assertIsNone(c._supplement_task)

    async def test_detail_vendor_alias(self):
        cloud = SimpleNamespace(_async_request=AsyncMock(return_value={"dat":[
            {"title":"Battery Group NNumber","val":"2"},
            {"title":"Positive Bus Voltage","val":"320"}]}))
        device = settings("hybrid").devices[0].device
        raw = await async_get_extended_values(cloud, device)
        self.assertEqual(raw["battery_group_number"], 2)


class PanelTests(unittest.TestCase):
    def test_production_bundle(self):
        subprocess.run(["node", str(Path(__file__).with_name("stark_cloud_supplement_beta019.mjs"))], check=True)
