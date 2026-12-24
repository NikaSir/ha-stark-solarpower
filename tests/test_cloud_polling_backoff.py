"""Behavioral tests for UPS cloud polling during an outage."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, replace
from datetime import UTC, datetime, timedelta
import importlib
from pathlib import Path
import sys
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "custom_components" / "stark_solarpower"


def _module(name: str) -> ModuleType:
    module = ModuleType(name)
    module.__path__ = []  # type: ignore[attr-defined]
    sys.modules[name] = module
    return module


def _load_coordinator():
    package = _module("custom_components.stark_solarpower")
    package.__path__ = [str(PACKAGE)]
    _module("homeassistant")
    entries = _module("homeassistant.config_entries")
    entries.ConfigEntry = type("ConfigEntry", (), {})
    core = _module("homeassistant.core")
    core.HomeAssistant = type("HomeAssistant", (), {})
    exceptions = _module("homeassistant.exceptions")
    exceptions.ConfigEntryAuthFailed = type("ConfigEntryAuthFailed", (Exception,), {})
    _module("homeassistant.helpers")
    update = _module("homeassistant.helpers.update_coordinator")

    class DataUpdateCoordinator:
        def __class_getitem__(cls, item):
            return cls

        def __init__(self, hass, logger, **kwargs):
            self.data = None
            self.last_update_success = True
            self.update_interval = kwargs["update_interval"]

        async def async_request_refresh(self):
            self.data = await self._async_update_data()

    update.DataUpdateCoordinator = DataUpdateCoordinator
    update.UpdateFailed = type("UpdateFailed", (Exception,), {})

    api = ModuleType("custom_components.stark_solarpower.api")
    api.SolarPowerAuthError = type("SolarPowerAuthError", (Exception,), {})
    api.SolarPowerError = type("SolarPowerError", (Exception,), {})
    api.SolarPowerRateLimitError = type("SolarPowerRateLimitError", (api.SolarPowerError,), {})

    @dataclass(frozen=True)
    class StarkDeviceInfo:
        pn: str
        name: str

    @dataclass(frozen=True)
    class StarkDeviceSnapshot:
        device: StarkDeviceInfo
        values: dict
        cloud_timestamp: datetime | None
        fetched_at: datetime
        available: bool = True
        error: str | None = None
        interrupted_sample_at: datetime | None = None

    api.StarkDeviceInfo = StarkDeviceInfo
    api.StarkDeviceSnapshot = StarkDeviceSnapshot
    api.StarkSolarPowerApi = type("StarkSolarPowerApi", (), {})
    sys.modules[api.__name__] = api
    extended = ModuleType("custom_components.stark_solarpower.extended")

    async def async_get_extended_values(api, device):
        api.extended_calls += 1
        return {}

    extended.async_get_extended_values = async_get_extended_values
    sys.modules[extended.__name__] = extended
    sys.modules.pop("custom_components.stark_solarpower.coordinator", None)
    coordinator = importlib.import_module("custom_components.stark_solarpower.coordinator")
    return coordinator, StarkDeviceInfo, StarkDeviceSnapshot


COORDINATOR, Device, Snapshot = _load_coordinator()


class ScriptedCloud:
    def __init__(self, device, results):
        self.device = device
        self.results = iter(results)
        self.calls = 0
        self.extended_calls = 0
        self.session_invalidations = 0

    def invalidate_session(self):
        self.session_invalidations += 1

    async def async_get_snapshot(self, device):
        self.calls += 1
        result = next(self.results)
        if isinstance(result, Exception):
            raise result
        return result


def snapshot(device, mode="Line Mode"):
    return Snapshot(device, {"bt_model": mode}, datetime.now(UTC), datetime.now(UTC))


class CloudPollingBackoffTests(unittest.TestCase):
    def test_link_recovery_retains_interruption_until_new_sample(self):
        device = Device("UPS-1", "Test UPS")
        first = replace(snapshot(device), cloud_timestamp=datetime(2026, 11, 14, 17, 11, tzinfo=UTC))
        later = replace(first, cloud_timestamp=datetime(2026, 11, 14, 17, 16, tzinfo=UTC))
        api = ScriptedCloud(device, [OSError("cloud down"), first, OSError("cloud down"), later])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: first}

        async def run():
            for (linked, waiting) in ((False, True), (True, True), (False, True), (True, False)):
                coordinator._force_primary_refresh = True
                coordinator.data = await coordinator._async_update_data()
                current = coordinator.data[device.pn]
                self.assertEqual(current.available, linked)
                self.assertEqual(current.interrupted_sample_at is not None, waiting)

        asyncio.run(run())

    def test_invalid_future_at_fetch_cannot_clear_interruption_later(self):
        device = Device("UPS-1", "Test UPS")
        now = datetime.now(UTC)
        first = replace(snapshot(device), cloud_timestamp=now-timedelta(seconds=40))
        invalid = replace(first, cloud_timestamp=now-timedelta(seconds=5),
                          fetched_at=now-timedelta(seconds=10))
        fresh = snapshot(device)
        api = ScriptedCloud(device, [OSError("cloud down"), invalid, fresh])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: first}

        async def run():
            for expected in (first.cloud_timestamp, first.cloud_timestamp, None):
                coordinator._force_primary_refresh = True
                coordinator.data = await coordinator._async_update_data()
                self.assertEqual(coordinator.data[device.pn].interrupted_sample_at, expected)

        asyncio.run(run())

    def test_future_timestamp_does_not_block_recovery_after_outage(self):
        device = Device("UPS-1", "Test UPS")
        first = replace(snapshot(device), cloud_timestamp=datetime.now(UTC) + timedelta(minutes=10))
        fresh = snapshot(device)
        api = ScriptedCloud(device, [OSError("cloud down"), fresh])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: first}

        async def run():
            coordinator._force_primary_refresh = True
            coordinator.data = await coordinator._async_update_data()
            self.assertFalse(coordinator.data[device.pn].available)
            self.assertIsNone(coordinator.data[device.pn].interrupted_sample_at)
            coordinator._force_primary_refresh = True
            coordinator.data = await coordinator._async_update_data()
            result = coordinator.data[device.pn]
            self.assertTrue(result.available)
            self.assertEqual(result.cloud_timestamp, fresh.cloud_timestamp)
            self.assertIsNone(result.interrupted_sample_at)

        asyncio.run(run())

    def test_global_failure_does_not_revive_same_sample(self):
        device = Device("UPS-1", "Test UPS")
        first = replace(snapshot(device), cloud_timestamp=datetime.now(UTC) - timedelta(seconds=20))
        fresh = snapshot(device)
        api = ScriptedCloud(device, [COORDINATOR.SolarPowerAuthError("auth failed"), first, fresh])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: first}

        async def run():
            coordinator._force_primary_refresh = True
            with self.assertRaises(COORDINATOR.ConfigEntryAuthFailed):
                await coordinator._async_update_data()
            # HA retains the previously delivered data when a coordinator
            # update raises and marks the update unsuccessful.
            coordinator.last_update_success = False
            coordinator._force_primary_refresh = True
            coordinator.data = await coordinator._async_update_data()
            self.assertTrue(coordinator.data[device.pn].available)
            self.assertEqual(coordinator.data[device.pn].interrupted_sample_at, first.cloud_timestamp)
            coordinator.last_update_success = True
            coordinator._force_primary_refresh = True
            coordinator.data = await coordinator._async_update_data()
            self.assertEqual(coordinator.data[device.pn].cloud_timestamp, fresh.cloud_timestamp)
            self.assertIsNone(coordinator.data[device.pn].interrupted_sample_at)

        asyncio.run(run())

    def test_recovery_refreshes_old_extended_values_before_reusing_them(self):
        device = Device("UPS-1", "UPS Интернет")
        api = ScriptedCloud(device, [OSError("cloud down"), snapshot(device)])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: snapshot(device)}
        coordinator._force_extended_refresh = False
        coordinator._extended_due_at[device.pn] = 400.0
        coordinator.extended_values[device.pn] = {"positive_bus_voltage": 300}
        coordinator.extended_errors[device.pn] = None
        clock = [160.0]

        async def run():
            with patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]):
                with self.assertLogs(COORDINATOR._LOGGER, level="INFO"):
                    coordinator.data = await coordinator._async_update_data()
                    clock[0] = 220.0
                    coordinator.data = await coordinator._async_update_data()
                self.assertEqual(api.extended_calls, 1)
                self.assertNotIn(
                    "ext_positive_bus_voltage", coordinator.data[device.pn].values
                )

        asyncio.run(run())

    def test_repeated_failure_backs_off_without_repeated_warnings_and_recovers(self):
        device = Device("UPS-1", "UPS Интернет")
        api = ScriptedCloud(device, [OSError("cloud down")] * 3 + [snapshot(device)] * 2)
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: snapshot(device)}
        clock = [100.0]

        async def run():
            with patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]):
                with self.assertLogs(COORDINATOR._LOGGER, level="INFO") as logged:
                    for moment, expected_calls in (
                        (100, 1), (160, 2), (220, 2),
                        (280, 3), (340, 3), (520, 4), (580, 4),
                    ):
                        clock[0] = moment
                        coordinator.data = await coordinator._async_update_data()
                        self.assertEqual(api.calls, expected_calls, f"at t={moment}")
                        self.assertEqual(
                            coordinator.data[device.pn].available,
                            moment >= 520,
                        )
                    warnings = [r for r in logged.records if r.levelname == "WARNING"]
                    self.assertEqual(len(warnings), 1)
                    self.assertIn("UPS Интернет", warnings[0].getMessage())
                    self.assertTrue(any("restored" in r.getMessage().lower() for r in logged.records))
                self.assertEqual(api.extended_calls, 1)  # Only when primary data recovers.

        asyncio.run(run())

    def test_battery_mode_keeps_one_minute_attempts_during_outage(self):
        device = Device("UPS-1", "UPS Котёл")
        api = ScriptedCloud(device, [OSError("cloud down")] * 3)
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: snapshot(device, "Battery Mode")}
        clock = [100.0]

        async def run():
            with patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]):
                with self.assertLogs(COORDINATOR._LOGGER, level="WARNING") as logged:
                    for moment in (100, 160, 220):
                        clock[0] = moment
                        coordinator.data = await coordinator._async_update_data()
                    self.assertEqual(api.calls, 3)
                    self.assertEqual(len(logged.records), 1)

        asyncio.run(run())

    def test_manual_refresh_bypasses_backoff_and_restores_data(self):
        device = Device("UPS-1", "UPS Интернет")
        api = ScriptedCloud(device, [OSError("cloud down"), snapshot(device)])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        coordinator.data = {device.pn: snapshot(device)}
        clock = [100.0]

        async def run():
            with patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]):
                with self.assertLogs(COORDINATOR._LOGGER, level="INFO"):
                    coordinator.data = await coordinator._async_update_data()
                    clock[0] = 120.0
                    self.assertTrue(await coordinator.async_manual_refresh())
                    self.assertTrue(coordinator.data[device.pn].available)
                    self.assertEqual(api.calls, 2)

        asyncio.run(run())


    def test_detailed_poll_renews_session_after_three_failures_and_recovers(self):
        """A stalled detailed endpoint recovers without unloading the integration."""
        device = Device("UPS-1", "UPS Интернет")
        api = ScriptedCloud(device, [snapshot(device)] * 5)
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        clock = [100.0]

        async def flaky_extended(client, device):
            client.extended_calls += 1
            if client.extended_calls <= 3:
                raise COORDINATOR.SolarPowerError("request timed out after 15 seconds")
            return {"positive_bus_voltage": 374}

        async def run():
            with (
                patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]),
                patch.object(COORDINATOR, "async_get_extended_values", flaky_extended),
                self.assertLogs(COORDINATOR._LOGGER, level="INFO") as logs,
            ):
                for tick in (100, 160, 220, 280):
                    clock[0] = tick
                    coordinator.data = await coordinator._async_update_data()
                    self.assertTrue(coordinator.data[device.pn].available)
                    if tick < 280:
                        self.assertNotIn(
                            "ext_positive_bus_voltage",
                            coordinator.data[device.pn].values,
                        )
                self.assertEqual(api.session_invalidations, 1)
                self.assertEqual(api.extended_calls, 4)
                self.assertEqual(coordinator._extended_failures.get(device.pn, 0), 0)
                self.assertIsNone(coordinator.extended_errors[device.pn])
                self.assertEqual(
                    coordinator.data[device.pn].values["ext_positive_bus_voltage"],
                    374,
                )
                messages = "\n".join(record.getMessage() for record in logs.records)
                self.assertIn("Cannot update extended telemetry", messages)
                self.assertIn("Extended telemetry restored", messages)
                self.assertIn("renewing the cloud session", messages)

        asyncio.run(run())

    def test_two_failed_ups_trigger_one_account_session_renewal(self):
        devices = [Device("UPS-1", "UPS Интернет"), Device("UPS-2", "UPS Котел")]
        results = [snapshot(device) for _ in range(4) for device in devices]
        api = ScriptedCloud(devices[0], results)
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device for device in devices}
        clock = [100.0]

        async def unavailable_extended(client, device):
            client.extended_calls += 1
            raise COORDINATOR.SolarPowerError("vendor endpoint unavailable")

        async def run():
            with (
                patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]),
                patch.object(COORDINATOR, "async_get_extended_values", unavailable_extended),
                self.assertLogs(COORDINATOR._LOGGER, level="WARNING"),
            ):
                for tick in (100, 160, 220, 280):
                    clock[0] = tick
                    coordinator.data = await coordinator._async_update_data()
                self.assertEqual(api.session_invalidations, 1)
                self.assertEqual(api.extended_calls, 8)
                for device in devices:
                    self.assertEqual(coordinator._extended_failures[device.pn], 4)
                    self.assertFalse(any(
                        key.startswith("ext_")
                        for key in coordinator.data[device.pn].values
                    ))

        asyncio.run(run())

    def test_ten_hour_detailed_outage_retries_without_restart_and_is_throttled(self):
        device = Device("UPS-1", "UPS Интернет")
        api = ScriptedCloud(device, [snapshot(device)] * 602)
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        clock = [100.0]

        async def long_outage(client, device):
            client.extended_calls += 1
            if client.extended_calls <= 600:
                raise COORDINATOR.SolarPowerError("detailed endpoint timed out")
            return {"positive_bus_voltage": 375}

        async def run():
            with (
                patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]),
                patch.object(COORDINATOR, "async_get_extended_values", long_outage),
                self.assertLogs(COORDINATOR._LOGGER, level="WARNING"),
            ):
                for minute in range(601):
                    clock[0] = 100.0 + minute * 60
                    coordinator.data = await coordinator._async_update_data()
                self.assertEqual(api.extended_calls, 601)
                self.assertGreater(api.session_invalidations, 0)
                self.assertLessEqual(api.session_invalidations, 21)
                self.assertEqual(
                    coordinator.data[device.pn].values.get("ext_positive_bus_voltage"), 375
                )
                self.assertIsNone(coordinator.extended_errors.get(device.pn))

        asyncio.run(run())

    def test_unexpected_extended_exception_never_exposes_signed_urls(self):
        device = Device("UPS-1", "UPS Интернет")
        api = ScriptedCloud(device, [snapshot(device)])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}

        async def dangerous_error(client, device):
            raise RuntimeError("https://vendor.invalid/?token=do-not-log&sign=private")

        async def run():
            with (
                patch.object(COORDINATOR, "async_get_extended_values", dangerous_error),
                self.assertLogs(COORDINATOR._LOGGER, level="WARNING") as logs,
            ):
                coordinator.data = await coordinator._async_update_data()
                self.assertEqual(coordinator.extended_errors[device.pn], "RuntimeError")
                self.assertNotIn(
                    "do-not-log",
                    "\n".join(record.getMessage() for record in logs.records),
                )

        asyncio.run(run())


if __name__ == "__main__":
    unittest.main()


class LastSnapshotOverviewTests(unittest.TestCase):
    def test_retains_finite_readings_without_claiming_live_availability(self):
        spec = importlib.util.spec_from_file_location(
            "custom_components.stark_solarpower._real_overview_helpers",
            PACKAGE / "helpers.py",
        )
        helpers = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(helpers)
        now = datetime.now(tz=UTC)
        raw = {
            "bt_mains_voltage": 0,
            "bt_output_voltage": 228.5,
            "bt_battery_capacity": float("inf"),
            "bt_battery_voltage": False,
            "bt_output_load_percent": "not a number",
            "bt_model": "battery_mode",
        }
        device = Device("test", "Test UPS")
        retained = Snapshot(device, raw, now, now, available=False)
        self.assertEqual(
            helpers.last_snapshot_readings(retained),
            {"input_voltage": 0, "output_voltage": 228.5},
        )
        self.assertEqual(
            helpers.last_snapshot_readings(Snapshot(device, raw, None, now)), {}
        )
        self.assertFalse(retained.available)


class OptimizedPollingTests(unittest.TestCase):
    def test_idle_primary_polling_is_three_minutes_without_false_outage(self):
        device = Device("UPS-1", "Test UPS")
        first = snapshot(device)
        second = snapshot(device)
        api = ScriptedCloud(device, [first, second, second, second, second, second])
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        clock = [100.0]

        async def run():
            with patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]):
                for tick, primary, detailed in (
                    (100, 1, 1), (160, 1, 1), (220, 1, 1),
                    (280, 2, 1), (340, 2, 1), (400, 2, 2),
                ):
                    clock[0] = tick
                    coordinator.data = await coordinator._async_update_data()
                    outcome = coordinator.data[device.pn]
                    self.assertTrue(outcome.available)
                    self.assertIsNone(outcome.interrupted_sample_at)
                    self.assertEqual(api.calls, primary, f"primary at {tick}")
                    self.assertEqual(api.extended_calls, detailed, f"detailed at {tick}")
                    self.assertEqual(outcome.fetched_at, (first if primary == 1 else second).fetched_at)

        asyncio.run(run())

    def test_known_battery_ups_polls_each_minute_without_accelerating_peer(self):
        line = Device("UPS-1", "Line UPS")
        battery = Device("UPS-2", "Battery UPS")
        class Cloud:
            def __init__(self):
                self.primary = []
                self.extended = []
            async def async_get_snapshot(self, device):
                self.primary.append(device.pn)
                return snapshot(device, "Battery Mode" if device == battery else "Line Mode")
        api = Cloud()
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {line.pn: line, battery.pn: battery}
        clock = [100.0]

        async def detail(client, device):
            client.extended.append(device.pn)
            return {}

        async def run():
            with (
                patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]),
                patch.object(COORDINATOR, "async_get_extended_values", detail),
            ):
                for tick in (100, 160, 220):
                    clock[0] = tick
                    coordinator.data = await coordinator._async_update_data()
                self.assertEqual(api.primary, [line.pn, battery.pn, battery.pn, battery.pn])
                self.assertEqual(api.extended, [line.pn, battery.pn, battery.pn, battery.pn])
                self.assertTrue(coordinator.data[line.pn].available)

        asyncio.run(run())


    def test_rate_limited_extended_endpoint_does_not_invalidate_session(self):
        device = Device("UPS-1", "Test UPS")
        api = ScriptedCloud(device, [snapshot(device)] * 5)
        coordinator = COORDINATOR.StarkSolarPowerCoordinator(None, None, api)
        coordinator.devices = {device.pn: device}
        clock = [100.0]

        async def detail(client, device):
            client.extended_calls += 1
            raise COORDINATOR.SolarPowerRateLimitError("account cooldown")

        async def run():
            with (
                patch.object(COORDINATOR.time, "monotonic", side_effect=lambda: clock[0]),
                patch.object(COORDINATOR, "async_get_extended_values", detail),
                self.assertLogs(COORDINATOR._LOGGER, level="WARNING"),
            ):
                for tick in (100, 160, 220, 280):
                    clock[0] = tick
                    coordinator.data = await coordinator._async_update_data()
                self.assertEqual(api.session_invalidations, 0)
                self.assertTrue(coordinator.data[device.pn].available)

        asyncio.run(run())
