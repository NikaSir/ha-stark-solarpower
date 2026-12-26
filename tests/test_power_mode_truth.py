from __future__ import annotations

import asyncio
from dataclasses import dataclass, field, replace
from datetime import UTC, datetime, timedelta
import importlib
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace
import unittest


ROOT = Path(__file__).resolve().parents[1]
PACKAGE_DIR = ROOT / "custom_components" / "stark_solarpower"


def _module(name: str) -> ModuleType:
    module = ModuleType(name)
    module.__path__ = []  # type: ignore[attr-defined]
    sys.modules[name] = module
    return module


def _install_import_stubs() -> None:
    """Provide the small HA surface needed to execute the real platforms."""
    custom_components = _module("custom_components")
    package = _module("custom_components.stark_solarpower")
    custom_components.stark_solarpower = package
    package.__path__ = [str(PACKAGE_DIR)]

    homeassistant = _module("homeassistant")
    components = _module("homeassistant.components")
    homeassistant.components = components

    binary_sensor = _module("homeassistant.components.binary_sensor")
    components.binary_sensor = binary_sensor

    @dataclass(frozen=True, kw_only=True)
    class BinarySensorEntityDescription:
        key: str
        translation_key: str | None = None
        device_class: object | None = None

    class BinarySensorDeviceClass:
        CONNECTIVITY = "connectivity"
        PROBLEM = "problem"

    binary_sensor.BinarySensorDeviceClass = BinarySensorDeviceClass
    binary_sensor.BinarySensorEntity = type("BinarySensorEntity", (), {})
    binary_sensor.BinarySensorEntityDescription = BinarySensorEntityDescription

    sensor = _module("homeassistant.components.sensor")
    components.sensor = sensor

    @dataclass(frozen=True, kw_only=True)
    class SensorEntityDescription:
        key: str
        translation_key: str | None = None
        device_class: object | None = None
        state_class: object | None = None
        native_unit_of_measurement: object | None = None
        suggested_unit_of_measurement: object | None = None
        suggested_display_precision: int | None = None
        entity_category: object | None = None
        entity_registry_enabled_default: bool = True

    sensor.SensorEntityDescription = SensorEntityDescription
    sensor.SensorEntity = type("SensorEntity", (), {})
    sensor.SensorDeviceClass = SimpleNamespace(
        **{key: key for key in ("ENUM", "VOLTAGE", "FREQUENCY", "CURRENT",
            "BATTERY", "TEMPERATURE", "TIMESTAMP", "DURATION")}
    )
    sensor.SensorStateClass = SimpleNamespace(MEASUREMENT="measurement")

    event = _module("homeassistant.components.event")
    components.event = event

    @dataclass(frozen=True, kw_only=True)
    class EventEntityDescription:
        key: str
        translation_key: str | None = None
        event_types: list[str] | None = None
        entity_category: object | None = None
        entity_registry_enabled_default: bool = True

    class EventEntity:
        def _trigger_event(self, event_type: str) -> None:
            self._events.append(event_type)

    event.EventEntity = EventEntity
    event.EventEntityDescription = EventEntityDescription

    config_entries = _module("homeassistant.config_entries")
    config_entries.ConfigEntry = type("ConfigEntry", (), {})

    core = _module("homeassistant.core")
    core.HomeAssistant = type("HomeAssistant", (), {})
    core.callback = lambda func: func

    const = _module("homeassistant.const")
    const.EntityCategory = type("EntityCategory", (), {"DIAGNOSTIC": "diagnostic"})
    const.PERCENTAGE = "%"
    const.UnitOfElectricCurrent = SimpleNamespace(AMPERE="A")
    const.UnitOfElectricPotential = SimpleNamespace(VOLT="V")
    const.UnitOfFrequency = SimpleNamespace(HERTZ="Hz")
    const.UnitOfTemperature = SimpleNamespace(CELSIUS="°C")
    const.UnitOfTime = SimpleNamespace(SECONDS="s", MINUTES="min")

    helpers = _module("homeassistant.helpers")
    entity_platform = _module("homeassistant.helpers.entity_platform")
    helpers.entity_platform = entity_platform
    entity_platform.AddEntitiesCallback = object

    api = ModuleType("custom_components.stark_solarpower.api")

    @dataclass(frozen=True)
    class StarkDeviceSnapshot:
        values: dict[str, object]
        cloud_timestamp: datetime | None = field(default_factory=lambda: datetime.now(UTC))
        fetched_at: datetime = field(default_factory=lambda: datetime.now(UTC))
        available: bool = True
        error: str | None = None
        interrupted_sample_at: datetime | None = None
        device: object = None
        source: str = "cloud"
        local_observed_at: datetime | None = None

    api.StarkDeviceSnapshot = StarkDeviceSnapshot
    sys.modules[api.__name__] = api

    coordinator = ModuleType("custom_components.stark_solarpower.coordinator")
    coordinator.StarkSolarPowerCoordinator = type(
        "StarkSolarPowerCoordinator", (), {}
    )
    sys.modules[coordinator.__name__] = coordinator

    entity_module = ModuleType("custom_components.stark_solarpower.entity")

    class StarkSolarPowerEntity:
        def __init__(self, coordinator, device, entity_key: str) -> None:
            self.coordinator = coordinator
            self.device = device
            self.entity_key = entity_key
            self._events: list[str] = []
            self.write_count = 0

        @property
        def snapshot(self):
            return (self.coordinator.data or {}).get(self.device.pn)

        async def async_added_to_hass(self) -> None:
            return None

        def async_write_ha_state(self) -> None:
            self.write_count += 1

    entity_module.StarkSolarPowerEntity = StarkSolarPowerEntity
    sys.modules[entity_module.__name__] = entity_module

    # Exercise the actual time/freshness helpers, not a preconfigured stale flag.
    sys.modules.pop("custom_components.stark_solarpower.helpers", None)


_install_import_stubs()
constants = importlib.import_module("custom_components.stark_solarpower.const")
mode = importlib.import_module("custom_components.stark_solarpower.mode")
helpers = importlib.import_module("custom_components.stark_solarpower.helpers")
sensor_platform = importlib.import_module("custom_components.stark_solarpower.sensor")
binary_platform = importlib.import_module(
    "custom_components.stark_solarpower.binary_sensor"
)
event_platform = importlib.import_module("custom_components.stark_solarpower.event")
Snapshot = sys.modules[
    "custom_components.stark_solarpower.api"
].StarkDeviceSnapshot


def _description(platform, key: str):
    return next(item for item in platform if item.key == key)


class PowerModeTruthTests(unittest.TestCase):
    def test_known_modes_remain_boolean_facts(self) -> None:
        matrix = {
            "Battery Mode": (True, False),
            "Line Mode": (False, False),
            "Standby Mode": (False, False),
            "Bypass Mode": (False, False),
            "Fault Mode": (False, True),
            "Shutdown Mode": (False, False),
        }
        for raw, expected in matrix.items():
            with self.subTest(raw=raw):
                self.assertEqual(
                    (
                        mode.mode_is(raw, constants.MODE_BATTERY),
                        mode.mode_is(raw, constants.MODE_FAULT),
                    ),
                    expected,
                )

    def test_missing_null_and_unknown_modes_remain_unknown(self) -> None:
        for raw in (None, "", "   ", "Unknown", "Eco Mode", 0, False):
            with self.subTest(raw=raw):
                self.assertIsNone(mode.mode_is(raw, constants.MODE_BATTERY))
                self.assertIsNone(mode.mode_is(raw, constants.MODE_FAULT))

    def test_on_battery_sensor_is_unavailable_when_mode_is_unknown(self) -> None:
        description = _description(binary_platform.BINARY_SENSORS, "on_battery")
        device = SimpleNamespace(pn="UPS-1")
        coordinator = SimpleNamespace(data={}, last_update_success=True)
        entity = binary_platform.StarkSolarPowerBinarySensor(
            coordinator, device, description
        )

        for values in ({}, {"bt_model": None}, {"bt_model": "Eco Mode"}):
            with self.subTest(values=values):
                coordinator.data = {device.pn: Snapshot(values)}
                self.assertIsNone(entity.is_on)
                self.assertFalse(entity.available)

        coordinator.data = {
            device.pn: Snapshot({"bt_model": "Line Mode"})
        }
        self.assertIs(entity.is_on, False)
        self.assertTrue(entity.available)

        coordinator.data = {
            device.pn: Snapshot({"bt_model": "Battery Mode"})
        }
        self.assertIs(entity.is_on, True)
        self.assertTrue(entity.available)

    def test_partial_snapshot_does_not_reuse_or_negate_previous_mode(self) -> None:
        description = _description(binary_platform.BINARY_SENSORS, "on_battery")
        device = SimpleNamespace(pn="UPS-1")
        coordinator = SimpleNamespace(
            data={device.pn: Snapshot({"bt_model": "Battery Mode"})},
            last_update_success=True,
        )
        entity = binary_platform.StarkSolarPowerBinarySensor(
            coordinator, device, description
        )
        self.assertIs(entity.is_on, True)

        coordinator.data = {device.pn: Snapshot({"bt_output_load_percent": 18})}
        self.assertIsNone(entity.is_on)
        self.assertFalse(entity.available)

    def _platform_entities(self, snapshot, key="on_battery"):
        device = SimpleNamespace(pn="UPS-1")
        coordinator = SimpleNamespace(
            data={device.pn: snapshot}, last_update_success=True,
            extended_errors={}, extended_values={},
        )
        sensor = sensor_platform.StarkSolarPowerSensor(
            coordinator, device, _description(sensor_platform.SENSORS, "input_voltage")
        )
        binary = binary_platform.StarkSolarPowerBinarySensor(
            coordinator, device, _description(binary_platform.BINARY_SENSORS, key)
        )
        return coordinator, device, sensor, binary

    def test_live_entities_require_valid_primary_sample(self):
        now = datetime.now(UTC)
        current = Snapshot({"bt_model": "Line Mode", "bt_mains_voltage": 230},
                           cloud_timestamp=now - timedelta(seconds=10))
        coordinator, device, sensor, binary = self._platform_entities(current)
        self.assertTrue(sensor.available)
        self.assertTrue(binary.available)
        self.assertEqual(sensor.native_value, 230)
        self.assertIs(binary.is_on, False)
        for label, bad in (
            ("offline", replace(current, available=False)),
            ("waiting for new measurement", replace(current, interrupted_sample_at=current.cloud_timestamp)),
            ("stale", replace(current, cloud_timestamp=now - timedelta(minutes=7))),
            ("future", replace(current, cloud_timestamp=now + timedelta(minutes=10))),
            ("missing", replace(current, cloud_timestamp=None)),
        ):
            with self.subTest(label=label):
                coordinator.data[device.pn] = bad
                self.assertFalse(sensor.available)
                self.assertFalse(binary.available)
                self.assertIsNone(sensor.native_value)
                self.assertIsNone(binary.is_on)
        coordinator.data[device.pn] = current
        coordinator.last_update_success = False
        self.assertFalse(sensor.available)
        self.assertFalse(binary.available)
        coordinator.last_update_success = True
        self.assertTrue(sensor.available)
        self.assertTrue(binary.available)

    def test_age_does_not_turn_future_timestamp_into_zero(self):
        now = datetime.now(UTC)
        future = Snapshot({}, cloud_timestamp=now + timedelta(seconds=1), fetched_at=now)
        # Merely waiting for the clock to catch up cannot validate an invalid
        # measurement from an earlier response.
        self.assertIsNone(helpers.data_age_seconds(future, now=now + timedelta(seconds=2)))
        self.assertTrue(helpers.is_data_stale(future, now=now + timedelta(seconds=2)))
        self.assertEqual(helpers.data_age_seconds(
            replace(future, fetched_at=now + timedelta(seconds=2)),
            now=now + timedelta(seconds=2)), 1)
        self.assertIsNone(helpers.data_age_seconds(future, now=now))
        self.assertTrue(helpers.is_data_stale(future, now=now))
        self.assertEqual(helpers.last_snapshot_readings(
            replace(future, values={"bt_mains_voltage": 230})
        ), {})
        missing = replace(future, cloud_timestamp=None)
        self.assertIsNone(helpers.data_age_seconds(missing, now=now))
        self.assertTrue(helpers.is_data_stale(missing, now=now))
        exactly_now = replace(future, cloud_timestamp=now)
        self.assertEqual(helpers.data_age_seconds(exactly_now, now=now), 0)
        self.assertFalse(helpers.is_data_stale(exactly_now, now=now))
        limit = replace(future, cloud_timestamp=now - timedelta(minutes=6))
        self.assertFalse(helpers.is_data_stale(limit, now=now))
        self.assertTrue(helpers.is_data_stale(replace(limit, cloud_timestamp=limit.cloud_timestamp - timedelta(microseconds=1)), now=now))

    def test_diagnostics_and_extended_payload_remain_separate_from_primary_trust(self):
        now = datetime.now(UTC)
        snapshot = Snapshot({"bt_model": "Line Mode", "bt_mains_voltage": 230,
                             "ext_temperature": 35, "ext_battery_piece_number": 2},
                            cloud_timestamp=now - timedelta(seconds=10),
                            interrupted_sample_at=now - timedelta(seconds=10))
        coordinator, device, sensor, binary = self._platform_entities(snapshot)
        def diagnostic(key):
            return sensor_platform.StarkSolarPowerSensor(
                coordinator, device, _description(sensor_platform.SENSORS, key)
            )
        def status(key):
            return binary_platform.StarkSolarPowerBinarySensor(
                coordinator, device, _description(binary_platform.BINARY_SENSORS, key)
            )
        self.assertTrue(status("cloud_connected").available)
        self.assertIs(status("cloud_connected").is_on, True)
        self.assertIs(status("data_stale").is_on, False)
        timestamp = diagnostic("data_timestamp")
        self.assertTrue(timestamp.available)
        self.assertTrue(timestamp.extra_state_attributes["awaiting_new_sample"])
        self.assertEqual(timestamp.extra_state_attributes["last_snapshot_readings"], {"input_voltage": 230})
        self.assertFalse(diagnostic("ups_temperature").available)
        self.assertTrue(diagnostic("battery_piece_number").available)
        coordinator.data[device.pn] = replace(snapshot, interrupted_sample_at=None)
        self.assertTrue(diagnostic("ups_temperature").available)
        self.assertIsNone(timestamp.extra_state_attributes.get("awaiting_new_sample"))
        coordinator.data[device.pn] = replace(snapshot, interrupted_sample_at=None, values={"bt_model": "Line Mode"})
        self.assertFalse(diagnostic("ups_temperature").available)

    def test_unconfirmed_samples_do_not_change_battery_or_fault_events(self):
        now = datetime.now(UTC)
        for key, active_mode, inactive_event in (
            ("battery_mode_events", "Battery Mode", "battery_mode_exited"),
            ("fault_mode_events", "Fault Mode", "fault_mode_cleared"),
        ):
            with self.subTest(key=key):
                active = Snapshot({"bt_model": active_mode},
                                  cloud_timestamp=now - timedelta(seconds=20))
                line = replace(active, values={"bt_model": "Line Mode"})
                for label, sample, succeeded in (
                    ("lost", replace(line, available=False), True),
                    ("same timestamp after link restored", replace(line, interrupted_sample_at=active.cloud_timestamp), True),
                    ("stale", replace(line, cloud_timestamp=now - timedelta(minutes=7)), True),
                    ("future", replace(line, cloud_timestamp=now + timedelta(minutes=1)), True),
                    ("missing timestamp", replace(line, cloud_timestamp=None), True),
                    ("missing mode", replace(line, values={}), True),
                    ("unknown mode", replace(line, values={"bt_model": "Unknown"}), True),
                    ("failed coordinator", line, False),
                ):
                    with self.subTest(label=label):
                        coordinator, device, _, _ = self._platform_entities(active)
                        event = event_platform.StarkSolarPowerEvent(
                            coordinator, device, _description(event_platform.EVENTS, key)
                        )
                        asyncio.run(event.async_added_to_hass())
                        event._handle_coordinator_update()  # startup baseline
                        coordinator.last_update_success = succeeded
                        coordinator.data[device.pn] = sample
                        event._handle_coordinator_update()
                        self.assertEqual(event._events, [])
                        coordinator.last_update_success = True
                        # First *new, trustworthy* opposite sample proves the change.
                        coordinator.data[device.pn] = replace(line, cloud_timestamp=now)
                        event._handle_coordinator_update()
                        event._handle_coordinator_update()
                        self.assertEqual(event._events, [inactive_event])

    def test_transport_switch_seeds_mode_baseline_including_unknown_fault(self):
        for key, active_mode, inactive_event in (
            ("battery_mode_events", "Battery Mode", "battery_mode_exited"),
            ("fault_mode_events", "Fault Mode", "fault_mode_cleared"),
        ):
            active = Snapshot({"bt_model": active_mode})
            coordinator, device, _, _ = self._platform_entities(active)
            event = event_platform.StarkSolarPowerEvent(
                coordinator, device, _description(event_platform.EVENTS, key)
            )
            asyncio.run(event.async_added_to_hass())
            event._handle_coordinator_update()
            local = replace(active, source="local", cloud_timestamp=None,
                            local_observed_at=datetime.now(UTC),
                            values={"bt_model": "Line Mode"})
            coordinator.data[device.pn] = local
            event._handle_coordinator_update()
            coordinator.data[device.pn] = replace(active, values={"bt_model": "Line Mode"})
            event._handle_coordinator_update()
            self.assertEqual(event._events, [])
            coordinator.data[device.pn] = active
            event._handle_coordinator_update()
            coordinator.data[device.pn] = replace(active, values={"bt_model": "Line Mode"})
            event._handle_coordinator_update()
            self.assertEqual(event._events[-1], inactive_event)

    def test_same_confirmed_mode_after_gap_does_not_duplicate_event(self):
        now = datetime.now(UTC)
        active = Snapshot({"bt_model": "Battery Mode"}, cloud_timestamp=now-timedelta(seconds=20))
        coordinator, device, _, _ = self._platform_entities(active)
        event = event_platform.StarkSolarPowerEvent(
            coordinator, device, _description(event_platform.EVENTS, "battery_mode_events")
        )
        asyncio.run(event.async_added_to_hass())
        event._handle_coordinator_update()
        coordinator.data[device.pn] = replace(active, available=False)
        event._handle_coordinator_update()
        coordinator.data[device.pn] = replace(active, interrupted_sample_at=active.cloud_timestamp)
        event._handle_coordinator_update()
        coordinator.data[device.pn] = replace(active, cloud_timestamp=now)
        event._handle_coordinator_update()
        event._handle_coordinator_update()
        self.assertEqual(event._events, [])

    def test_first_confirmed_sample_after_unknown_start_only_seeds_baseline(self):
        now = datetime.now(UTC)
        unknown = Snapshot({}, cloud_timestamp=None)
        coordinator, device, _, _ = self._platform_entities(unknown)
        event = event_platform.StarkSolarPowerEvent(
            coordinator, device, _description(event_platform.EVENTS, "battery_mode_events")
        )
        asyncio.run(event.async_added_to_hass())
        event._handle_coordinator_update()
        coordinator.data[device.pn] = Snapshot({"bt_model": "Battery Mode"}, cloud_timestamp=now)
        event._handle_coordinator_update()
        event._handle_coordinator_update()
        self.assertEqual(event._events, [])
        coordinator.data[device.pn] = Snapshot({"bt_model": "Line Mode"}, cloud_timestamp=now)
        event._handle_coordinator_update()
        self.assertEqual(event._events, ["battery_mode_exited"])

    def test_two_ups_and_link_events_remain_independent(self):
        now = datetime.now(UTC)
        active = Snapshot({"bt_model": "Battery Mode"}, cloud_timestamp=now-timedelta(seconds=10))
        coordinator, first, _, _ = self._platform_entities(active)
        second = SimpleNamespace(pn="UPS-2")
        coordinator.data[second.pn] = active
        desc = _description(event_platform.EVENTS, "battery_mode_events")
        one = event_platform.StarkSolarPowerEvent(coordinator, first, desc)
        two = event_platform.StarkSolarPowerEvent(coordinator, second, desc)
        link = event_platform.StarkSolarPowerEvent(
            coordinator, first, _description(event_platform.EVENTS, "cloud_telemetry_events"))
        for event in (one, two, link):
            asyncio.run(event.async_added_to_hass())
            event._handle_coordinator_update()
        coordinator.data[first.pn] = replace(active, available=False)
        for event in (one, two, link):
            event._handle_coordinator_update()
        self.assertEqual(link._events, ["telemetry_lost"])
        coordinator.data[first.pn] = replace(active, values={"bt_model": "Line Mode"},
                                             interrupted_sample_at=active.cloud_timestamp)
        for event in (one, two, link):
            event._handle_coordinator_update()
        self.assertEqual(link._events, ["telemetry_lost", "telemetry_restored"])
        self.assertEqual(one._events, [])
        self.assertEqual(two._events, [])
        coordinator.data[first.pn] = replace(active, values={"bt_model": "Line Mode"}, cloud_timestamp=now)
        for event in (one, two, link):
            event._handle_coordinator_update()
        self.assertEqual(one._events, ["battery_mode_exited"])
        self.assertEqual(two._events, [])


if __name__ == "__main__":
    unittest.main()
