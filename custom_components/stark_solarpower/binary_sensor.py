"""Binary sensor platform for Stark SolarPower."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .api import StarkDeviceSnapshot
from .const import MODE_BATTERY
from .coordinator import StarkSolarPowerCoordinator
from .entity import StarkSolarPowerEntity
from .helpers import cloud_connection, local_connection, is_data_stale, is_live_sample, local_panel_values
from .const import LOCAL_STALE_AFTER
from .mode import mode_is


@dataclass(frozen=True, kw_only=True)
class StarkSolarPowerBinarySensorDescription(BinarySensorEntityDescription):
    """Binary sensor description with a snapshot value extractor."""

    value_fn: Callable[[StarkDeviceSnapshot], bool | None]
    requires_live_data: bool = False


BINARY_SENSORS: tuple[StarkSolarPowerBinarySensorDescription, ...] = (
    StarkSolarPowerBinarySensorDescription(
        key="on_battery",
        translation_key="on_battery",
        value_fn=lambda snapshot: mode_is(
            snapshot.values.get("bt_model"), MODE_BATTERY
        ),
        requires_live_data=True,
    ),
    StarkSolarPowerBinarySensorDescription(
        key="cloud_connected",
        translation_key="cloud_connected",
        device_class=BinarySensorDeviceClass.CONNECTIVITY,
        value_fn=cloud_connection,
    ),
    StarkSolarPowerBinarySensorDescription(
        key="data_stale",
        translation_key="data_stale",
        device_class=BinarySensorDeviceClass.PROBLEM,
        value_fn=is_data_stale,
    ),
)


LOCAL_CONNECTED = StarkSolarPowerBinarySensorDescription(
    key="local_connected",
    translation_key="local_connected",
    device_class=BinarySensorDeviceClass.CONNECTIVITY,
    value_fn=local_connection,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Stark SolarPower binary sensors."""
    coordinator: StarkSolarPowerCoordinator = entry.runtime_data
    descriptions = BINARY_SENSORS
    if getattr(getattr(coordinator, "settings", None), "mode", "cloud") != "cloud":
        descriptions += (LOCAL_CONNECTED,)
    async_add_entities(
        StarkSolarPowerBinarySensor(coordinator, device, description)
        for device in coordinator.devices.values()
        for description in descriptions
    )


class StarkSolarPowerBinarySensor(StarkSolarPowerEntity, BinarySensorEntity):
    """One derived Stark SolarPower state."""

    entity_description: StarkSolarPowerBinarySensorDescription

    def __init__(
        self,
        coordinator: StarkSolarPowerCoordinator,
        device,
        description: StarkSolarPowerBinarySensorDescription,
    ) -> None:
        """Initialize the binary sensor."""
        super().__init__(coordinator, device, description.key)
        self.entity_description = description

    @property
    def available(self) -> bool:
        """Keep connectivity and stale diagnostics visible during failures."""
        snapshot = self.snapshot
        if snapshot is None or not self.coordinator.last_update_success:
            return False
        if self.entity_description.requires_live_data:
            return (
                is_live_sample(snapshot)
                and self.entity_description.value_fn(snapshot) is not None
            )
        return self.entity_description.value_fn(snapshot) is not None

    @property
    def extra_state_attributes(self) -> dict | None:
        """Source metadata for the panel without fabricating a vendor clock."""
        snapshot = self.snapshot
        if (
            self.entity_description.key != "data_stale" or snapshot is None
            or getattr(snapshot, "connection_mode", "cloud") == "cloud"
        ):
            return None
        observation = snapshot.local_observed_at
        attrs = {
            "source": snapshot.source,
            "connection_mode": snapshot.connection_mode,
            "local_connected": snapshot.local_connected,
            "cloud_connected": cloud_connection(snapshot),
            "local_observed_at": observation.isoformat() if observation else None,
            "local_observation_limit_seconds": int(LOCAL_STALE_AFTER.total_seconds()),
            "local_error": snapshot.local_error,
            "local_panel_values": local_panel_values(snapshot),
            "cloud_error": snapshot.cloud_error,
        }
        if snapshot.connection_mode == "hybrid":
            attrs["cloud_supplement"] = self.coordinator.supplement.panel(self.device.pn)
        return attrs

    @property
    def is_on(self) -> bool | None:
        """Return the binary state."""
        snapshot = self.snapshot
        if snapshot is None or (
            self.entity_description.requires_live_data and not self.available
        ):
            return None
        return self.entity_description.value_fn(snapshot)
