"""Integration boundaries with the real transport/snapshot, stubbed HA scheduler."""
from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
import importlib
from pathlib import Path
from types import ModuleType, SimpleNamespace
import sys
import unittest
from unittest.mock import patch, AsyncMock

PACKAGE = Path(__file__).resolve().parents[1] / "custom_components" / "stark_solarpower"


def load():
    modules = {}
    for name in ("stark_d002_test", "homeassistant", "homeassistant.config_entries",
                 "homeassistant.core", "homeassistant.helpers",
                 "homeassistant.helpers.update_coordinator", "aiohttp"):
        modules[name] = ModuleType(name)
        modules[name].__path__ = []
    modules["stark_d002_test"].__path__ = [str(PACKAGE)]
    modules["homeassistant.config_entries"].ConfigEntry = object
    modules["homeassistant.core"].HomeAssistant = object

    class Coordinator:
        def __class_getitem__(cls, item):
            return cls
        def __init__(self, *args, **kwargs):
            self.update_interval = kwargs["update_interval"]
        async def async_request_refresh(self):
            self.data = await self._async_update_data()

    modules["homeassistant.helpers.update_coordinator"].DataUpdateCoordinator = Coordinator
    for name in ("ClientError", "ClientResponseError", "ClientSession"):
        setattr(modules["aiohttp"], name, type(name, (Exception,), {}))
    with patch.dict(sys.modules, modules):
        return tuple(importlib.import_module("stark_d002_test." + name)
                     for name in ("api", "transport_config", "local_nut", "local_coordinator", "helpers", "cloud_supplement", "extended"))

api, cfg, nut, coord, helpers, supplement, extended = load()


def mapped(pn):
    return cfg.MappedDevice(api.StarkDeviceInfo(pn, "UPS " + pn, "cloud-" + pn, 1, 2),
                            nut.NutBinding(pn, pn, serial="physical-" + pn))


def settings(mode="local"):
    return cfg.TransportSettings.create(mode, "192.168.10.2", 3493, [mapped("a"), mapped("b")])


def observed(pn, at=None, **values):
    return nut.NutPollResult(nut.NutObservation(
        pn, at or datetime.now(UTC), "serial", "OL",
        values or {"bt_mains_voltage": 230.0, "bt_output_load_percent": 0.0, "bt_model": "Line Mode"},
        {"battery.runtime": 7200, "battery.charge": 100},
    ))


def cloud_sample(pn, at=None):
    now = datetime.now(UTC)
    return api.StarkDeviceSnapshot(mapped(pn).device,
        {"bt_model": "Line Mode", "bt_battery_capacity": 98}, at or now, now)


class ConfigTests(unittest.TestCase):
    def test_default_and_reversible_roundtrip(self):
        self.assertEqual(cfg.TransportSettings.from_options({}).mode, "cloud")
        model = settings("hybrid")
        saved = model.as_options({"unrelated": True})
        self.assertEqual(cfg.TransportSettings.from_options(saved), model)
        rolled = cfg.TransportSettings().as_options(saved)
        self.assertEqual(cfg.TransportSettings.from_options(rolled).mode, "cloud")
        self.assertEqual(rolled[cfg.CONF_BINDINGS], saved[cfg.CONF_BINDINGS])
        self.assertTrue(rolled["unrelated"])

    def test_invalid_is_not_silent_cloud_fallback(self):
        for options in ({cfg.CONF_MODE: "local"}, {cfg.CONF_MODE: "bad"}):
            with self.assertRaises(ValueError):
                cfg.TransportSettings.from_options(options)

    def test_duplicate_and_remote_rejected(self):
        for host in ("https://example.com", "8.8.8.8", "example.com"):
            with self.assertRaises(ValueError):
                cfg.TransportSettings.create("local", host, 3493, [mapped("a")])
        with self.assertRaises(ValueError):
            cfg.TransportSettings.create("local", "192.168.1.1", 3493, [mapped("a"), mapped("a")])


class CoordinatorTests(unittest.IsolatedAsyncioTestCase):
    def make(self, mode, responses, cloud=None):
        backend = SimpleNamespace(poll=AsyncMock(side_effect=responses))
        return coord.StarkLocalCoordinator(None, None, settings(mode), backend, cloud)

    async def test_cold_start_offline_and_peer_independence(self):
        c = self.make("local", [{}, {"a": observed("a"), "b": nut.NutPollResult(error="identity_mismatch")}])
        first = await c._async_update_data()
        self.assertEqual(set(first), {"a", "b"})
        self.assertTrue(all(not s.available and s.source == "none" for s in first.values()))
        self.assertIsNone(helpers.last_successful_exchange(first["a"]))
        second = await c._async_update_data()
        a, b = second["a"], second["b"]
        self.assertIsNone(c.api)
        self.assertEqual(a.device, mapped("a").device)
        self.assertEqual(a.values["bt_output_load_percent"], 0)
        self.assertIsNone(a.cloud_timestamp)
        self.assertIsNone(helpers.data_age_seconds(a))
        self.assertTrue(helpers.is_live_sample(a))
        self.assertIsNone(helpers.cloud_connection(a))
        self.assertEqual(a.local_diagnostics["battery.runtime"], 7200)
        self.assertNotIn("bt_battery_capacity", a.values)
        self.assertEqual(b.values, {})
        self.assertFalse(helpers.is_live_sample(b))
        self.assertEqual(b.local_error, "identity_mismatch")

    async def test_expired_future_wrong_pn_and_failure_never_replay(self):
        now = datetime.now(UTC)
        c = self.make("local", [
            {"a": observed("a"), "b": observed("b")},
            {"a": observed("a", now-timedelta(seconds=31)), "b": observed("b", now+timedelta(seconds=30))},
            {"a": observed("b"), "b": nut.NutPollResult(error="timeout")},
        ])
        self.assertTrue(all(s.available for s in (await c._async_update_data()).values()))
        for _ in range(2):
            snapshots = await c._async_update_data()
            for s in snapshots.values():
                self.assertEqual(s.source, "none")
                self.assertEqual(s.values, {})
                self.assertTrue(helpers.is_data_stale(s))
                self.assertIsNotNone(s.local_observed_at)

    async def test_hybrid_only_failed_peer_throttled_and_no_mixing(self):
        failure = nut.NutPollResult(error="timeout")
        cloud = SimpleNamespace(async_get_snapshot=AsyncMock(side_effect=lambda dev: cloud_sample(dev.pn)))
        c = self.make("hybrid", [
            {"a": observed("a"), "b": failure},
            {"a": observed("a"), "b": failure},
            {"a": observed("a"), "b": observed("b")},
            {"a": observed("a"), "b": failure},
        ], cloud)
        first = await c._async_update_data()
        self.assertEqual(first["a"].source, "local")
        self.assertEqual(first["b"].source, "cloud")
        self.assertNotIn("bt_output_load_percent", first["b"].values)
        self.assertEqual(cloud.async_get_snapshot.call_args.args[0].pn, "b")
        self.assertEqual((await c._async_update_data())["b"].source, "cloud")
        self.assertEqual((await c._async_update_data())["b"].source, "local")
        self.assertEqual((await c._async_update_data())["b"].source, "none")
        self.assertEqual(cloud.async_get_snapshot.await_count, 1)

    async def test_hybrid_rejects_older_cloud_and_auth_backoff_account(self):
        failure = nut.NutPollResult(error="timeout")
        cloud = SimpleNamespace(async_get_snapshot=AsyncMock(side_effect=[
            cloud_sample("a", datetime.now(UTC)-timedelta(seconds=10)),
            api.SolarPowerAuthError("do not expose"),
        ]))
        c = self.make("hybrid", [
            {"a": observed("a"), "b": observed("b")},
            {"a": failure, "b": observed("b")},
            {"a": failure, "b": failure},
            {"a": failure, "b": failure},
        ], cloud)
        await c._async_update_data()
        stale = (await c._async_update_data())["a"]
        self.assertEqual(stale.source, "none")
        self.assertTrue(stale.cloud_connected)
        c._cloud_due["a"] = 0
        await c._async_update_data()
        snapshots = await c._async_update_data()
        self.assertEqual(cloud.async_get_snapshot.await_count, 2)
        self.assertTrue(all(not s.available for s in snapshots.values()))

    def test_local_rejects_cloud_client_and_hybrid_requires_it(self):
        for mode, client in (("local", object()), ("hybrid", None)):
            with self.assertRaises(ValueError):
                coord.StarkLocalCoordinator(None, None, settings(mode), object(), client)
