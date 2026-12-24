"""Data coordinator for Stark SolarPower."""

from __future__ import annotations

import asyncio
from dataclasses import replace
from datetime import UTC, datetime
import logging
import time
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import (
    SolarPowerAuthError,
    SolarPowerError,
    StarkDeviceInfo,
    StarkDeviceSnapshot,
    StarkSolarPowerApi,
)
from .const import (
    DOMAIN,
    EXTENDED_UPDATE_INTERVAL,
    MANUAL_REFRESH_COOLDOWN_SECONDS,
    UPDATE_INTERVAL,
)
from .extended import async_get_extended_values
from .batch_probe_guard import BatchProbeWindow, healthy_cycle

_LOGGER = logging.getLogger(__name__)


def _snapshot_reports_battery_mode(result: object) -> bool:
    """Return whether a fresh vendor snapshot reports battery operation."""
    if not isinstance(result, StarkDeviceSnapshot):
        return False
    mode = str(result.values.get("bt_model") or "").strip().casefold()
    return mode == "battery mode"


class StarkSolarPowerCoordinator(
    DataUpdateCoordinator[dict[str, StarkDeviceSnapshot]]
):
    """Poll current data for all Stark UPS devices on the account."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        api: StarkSolarPowerApi,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            config_entry=entry,
            update_interval=UPDATE_INTERVAL,
            always_update=True,
        )
        self.api = api
        self.devices: dict[str, StarkDeviceInfo] = {}
        self._manual_refresh_lock = asyncio.Lock()
        # The exclusive A3 probe may only run between complete ordinary cycles.
        self._batch_probe_gate = asyncio.Lock()
        self._batch_probe_window = BatchProbeWindow()
        self._batch_probe_active = False
        self._last_manual_refresh = 0.0
        self._force_primary_refresh = False
        self._primary_failures: dict[str, int] = {}
        self._primary_retry_at: dict[str, float] = {}
        self._last_extended_refresh = 0.0
        self._force_extended_refresh = True
        self.extended_values: dict[str, dict[str, Any]] = {}
        self.extended_fetched_at: dict[str, datetime] = {}
        self.extended_errors: dict[str, str | None] = {}
        self.extended_attempted_at: dict[str, datetime] = {}
        self._extended_failures: dict[str, int] = {}
        self._last_extended_session_reset = float("-inf")

    async def async_manual_refresh(self) -> bool:
        """Request an immediate account refresh with anti-repeat protection."""
        async with self._manual_refresh_lock:
            now = time.monotonic()
            if (
                now - self._last_manual_refresh
                < MANUAL_REFRESH_COOLDOWN_SECONDS
            ):
                _LOGGER.debug("Manual refresh ignored during cooldown")
                return False
            self._last_manual_refresh = now
            self._force_primary_refresh = True
            self._force_extended_refresh = True

        await self.async_request_refresh()
        return True

    async def _async_setup(self) -> None:
        """Authenticate and discover devices once during setup."""
        try:
            discovered = await self.api.async_discover_devices()
        except SolarPowerAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except SolarPowerError as err:
            raise UpdateFailed(f"Device discovery failed: {err}") from err

        self.devices = {device.pn: device for device in discovered}

    def _extended_refresh_due(self) -> bool:
        """Return whether slow-changing detailed telemetry should be refreshed."""
        return self._force_extended_refresh or (
            time.monotonic() - self._last_extended_refresh
            >= EXTENDED_UPDATE_INTERVAL.total_seconds()
        )

    async def _async_update_data(self) -> dict[str, StarkDeviceSnapshot]:
        """Run the unchanged polling cycle under the probe exclusion gate."""
        async with self._batch_probe_gate:
            try:
                result = await self._async_update_data_normal()
            except BaseException:
                # A cancelled/failed cycle cannot count toward admission.
                self._batch_probe_window.observe(False, time.monotonic())
                raise
            try:
                healthy = healthy_cycle(self, result)
            except Exception:
                # The diagnostic predicate must never break ordinary telemetry.
                healthy = False
            self._batch_probe_window.observe(healthy, time.monotonic())
            return result

    async def _async_update_data_normal(self) -> dict[str, StarkDeviceSnapshot]:
        """Fetch current telemetry, retaining stale snapshots per device."""
        if not self.devices:
            raise UpdateFailed("No Stark SolarPower devices were discovered")

        all_devices = list(self.devices.values())
        now = time.monotonic()
        force_primary = self._force_primary_refresh
        self._force_primary_refresh = False
        polled_devices = [
            device
            for device in all_devices
            if force_primary
            or _snapshot_reports_battery_mode((self.data or {}).get(device.pn))
            or now >= self._primary_retry_at.get(device.pn, 0.0)
        ]
        current_results = await asyncio.gather(
            *(self.api.async_get_snapshot(device) for device in polled_devices),
            return_exceptions=True,
        )
        current_by_pn = dict(
            zip((device.pn for device in polled_devices), current_results, strict=True)
        )
        devices = [
            device
            for device, result in zip(polled_devices, current_results, strict=True)
            if isinstance(result, StarkDeviceSnapshot)
        ]

        # Most detailed values change slowly and remain on the five-minute
        # cadence. Battery remaining time is the exception verified on real
        # hardware: the UPS display counts it down while battery power is
        # active. Refresh the detailed endpoint on every normal 60-second
        # coordinator pass whenever a fresh snapshot reports Battery Mode.
        refresh_extended = self._extended_refresh_due() or any(
            _snapshot_reports_battery_mode(result) for result in current_results
        )
        refresh_extended = refresh_extended or any(
            isinstance(result, StarkDeviceSnapshot)
            and self._primary_failures.get(device.pn, 0) > 0
            for device, result in zip(polled_devices, current_results, strict=True)
        )
        extended_results = (
            await asyncio.gather(
                *(async_get_extended_values(self.api, device) for device in devices),
                return_exceptions=True,
            )
            if refresh_extended and devices
            else []
        )

        auth_error: SolarPowerAuthError | None = None
        extended_failed = False
        renew_cloud_session = False

        if refresh_extended and devices:
            self._last_extended_refresh = time.monotonic()
            self._force_extended_refresh = False
            fetched_at = datetime.now(tz=UTC)
            for device, result in zip(devices, extended_results, strict=True):
                self.extended_attempted_at[device.pn] = fetched_at
                if isinstance(result, dict):
                    failures = self._extended_failures.pop(device.pn, 0)
                    self.extended_values[device.pn] = result
                    self.extended_fetched_at[device.pn] = fetched_at
                    self.extended_errors[device.pn] = None
                    if failures:
                        _LOGGER.info(
                            "Extended telemetry restored for %s after %s failed polls",
                            device.name,
                            failures,
                        )
                    continue

                extended_failed = True
                if isinstance(result, SolarPowerAuthError):
                    auth_error = result
                # Vendor/transport errors are already sanitized in the API
                # client. Never log unexpected exception text: it may contain
                # an authenticated URL or query signature.
                error_text = (
                    str(result)
                    if isinstance(result, SolarPowerError)
                    else type(result).__name__
                )
                self.extended_errors[device.pn] = error_text
                failures = self._extended_failures.get(device.pn, 0) + 1
                self._extended_failures[device.pn] = failures
                if failures == 1:
                    _LOGGER.warning(
                        "Cannot update extended telemetry for %s: %s",
                        device.name,
                        error_text,
                    )
                else:
                    _LOGGER.debug(
                        "Extended telemetry for %s failed (%s): %s",
                        device.name,
                        failures,
                        error_text,
                    )
                # Only a successfully queried primary device can reach this
                # branch. Repeated detailed failures despite primary success
                # may indicate a stale vendor session; renew it no more than
                # once per 30 minutes per account (not per UPS).
                if failures >= 3:
                    renew_cloud_session = True

            if (
                renew_cloud_session
                and auth_error is None
                and time.monotonic() - self._last_extended_session_reset >= 1800
            ):
                self.api.invalidate_session()
                self._last_extended_session_reset = time.monotonic()
                _LOGGER.warning(
                    "Repeated SolarPower detailed polling failures; renewing "
                    "the cloud session on the next scheduled request"
                )

            # A failed detailed request should not leave live extended values
            # looking current for another full 5-minute cycle. Retry on the
            # next normal 60-second coordinator pass instead.
            if extended_failed:
                retry_delay = UPDATE_INTERVAL.total_seconds()
                interval = EXTENDED_UPDATE_INTERVAL.total_seconds()
                self._last_extended_refresh = time.monotonic() - max(
                    0.0,
                    interval - retry_delay,
                )

        updated: dict[str, StarkDeviceSnapshot] = {}
        successes = 0

        for device in all_devices:
            if device.pn not in current_by_pn:
                previous = (self.data or {}).get(device.pn)
                if previous is not None:
                    updated[device.pn] = replace(previous, available=False)
                continue

            result = current_by_pn[device.pn]
            if isinstance(result, StarkDeviceSnapshot):
                failures = self._primary_failures.pop(device.pn, 0)
                self._primary_retry_at.pop(device.pn, None)
                if failures:
                    _LOGGER.info(
                        "Cloud telemetry restored for %s after %s failed polls",
                        device.name,
                        failures,
                    )
                values = dict(result.values)

                # Detailed telemetry is merged only after a successful latest
                # detailed poll. Cached raw values remain in diagnostics, but
                # entities become unavailable while the detailed endpoint is
                # currently failing.
                if self.extended_errors.get(device.pn) is None:
                    values.update(
                        {
                            f"ext_{key}": value
                            for key, value in self.extended_values.get(
                                device.pn, {}
                            ).items()
                        }
                    )

                previous = (self.data or {}).get(device.pn)
                interrupted = previous.interrupted_sample_at if previous else None
                if (
                    interrupted is not None
                    and result.available
                    and result.cloud_timestamp is not None
                    and interrupted < result.cloud_timestamp <= datetime.now(UTC)
                ):
                    interrupted = None
                updated[device.pn] = replace(
                    result, values=values, interrupted_sample_at=interrupted
                )
                successes += 1
                continue

            if isinstance(result, SolarPowerAuthError):
                auth_error = result

            previous = (self.data or {}).get(device.pn)
            error_text = str(result)
            failures = self._primary_failures.get(device.pn, 0) + 1
            self._primary_failures[device.pn] = failures
            self.extended_errors[device.pn] = f"Primary telemetry unavailable: {error_text}"
            # Keep a one-minute retry in battery mode; otherwise double the
            # delay after each failed poll, capped below the stale threshold.
            retry_seconds = (
                UPDATE_INTERVAL.total_seconds()
                if _snapshot_reports_battery_mode(previous)
                else min(UPDATE_INTERVAL.total_seconds() * 2 ** min(failures - 1, 3), 300)
            )
            self._primary_retry_at[device.pn] = now + retry_seconds
            if failures == 1:
                _LOGGER.warning("Cannot update %s: %s", device.name, error_text)
            else:
                _LOGGER.debug("Cannot update %s: %s", device.name, error_text)

            if previous is not None:
                updated[device.pn] = replace(
                    previous,
                    available=False,
                    error=error_text,
                    interrupted_sample_at=(
                        previous.interrupted_sample_at or previous.cloud_timestamp
                    ),
                )

        if auth_error is not None:
            raise ConfigEntryAuthFailed(str(auth_error)) from auth_error

        if successes == 0 and not updated:
            first_error = next(
                (
                    str(result)
                    for result in current_results
                    if isinstance(result, Exception)
                ),
                "unknown error",
            )
            raise UpdateFailed(f"All UPS updates failed: {first_error}")

        return updated
