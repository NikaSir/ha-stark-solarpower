"""The Stark SolarPower integration."""

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_PASSWORD, CONF_USERNAME, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.util import dt as dt_util

from .api import StarkSolarPowerApi
from .const import DOMAIN
from .coordinator import StarkSolarPowerCoordinator
from .panel import async_register_ups_panel, async_unregister_ups_panel

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.EVENT,
]

PANEL_ENTRY_IDS = "panel_entry_ids"


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Expose the inert, admin-only diagnostic action in this source candidate."""
    from .batch_probe_service import async_register_batch_probe

    async_register_batch_probe(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Stark SolarPower while keeping the panel independent of cloud I/O."""
    utc_offset = dt_util.now().utcoffset()
    fallback_timezone_offset = (
        int(utc_offset.total_seconds()) if utc_offset is not None else None
    )
    api = StarkSolarPowerApi(
        async_get_clientsession(hass),
        entry.data[CONF_USERNAME],
        entry.data[CONF_PASSWORD],
        fallback_timezone_offset=fallback_timezone_offset,
    )
    coordinator = StarkSolarPowerCoordinator(hass, entry, api)

    # Publish ownership and register the application route before the first
    # fallible cloud discovery/telemetry refresh. A ConfigEntryNotReady retry
    # may delay entities, but it must never make /dashboard-ups disappear.
    entry.runtime_data = coordinator
    domain_data = hass.data.setdefault(DOMAIN, {})
    entry_ids = domain_data.setdefault(PANEL_ENTRY_IDS, set())
    if isinstance(entry_ids, set):
        entry_ids.add(entry.entry_id)

    try:
        await async_register_ups_panel(hass)
    except (OSError, RuntimeError, ValueError) as err:
        # Telemetry remains useful even when this frontend build cannot register.
        _LOGGER.warning("Cannot register Stark SolarPower UPS panel: %s", err)

    await coordinator.async_config_entry_first_refresh()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Stark SolarPower config entry."""
    coordinator = entry.runtime_data
    if coordinator._batch_probe_active:
        # A diagnostic in flight has a 15-second I/O deadline. Do not unload
        # its authenticated context while it still owns the gate.
        async with coordinator._batch_probe_gate:
            pass
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        domain_data = hass.data.setdefault(DOMAIN, {})
        entry_ids = domain_data.get(PANEL_ENTRY_IDS)
        if isinstance(entry_ids, set):
            entry_ids.discard(entry.entry_id)
            if not entry_ids:
                async_unregister_ups_panel(hass)
        else:
            async_unregister_ups_panel(hass)
    return unloaded
