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
    SolarPowerRateLimitError,
    StarkDeviceInfo,
    StarkDeviceSnapshot,
    StarkSolarPowerApi,
)
from .const import (
    DOMAIN,
    EXTENDED_UPDATE_INTERVAL,
    MANUAL_REFRESH_COOLDOWN_SECONDS,
    PRIMARY_UPDATE_INTERVAL,
    UPDATE_INTERVAL,
)
from .extended import async_get_extended_values

_LOGGER = logging.getLogger(__name__)


def _snapshot_reports_battery_mode(result: object) -> bool:
    """Return whether a fresh vendor snapshot reports battery operation."""
    if not isinstance(result, StarkDeviceSnapshot):
        return False
    mode = str(result.values.get("bt_model") or "").strip().casefold()
    return mode == "battery mode"


def _interruption_cutoff(previous: StarkDeviceSnapshot | None) -> datetime | None:
    """Keep the last valid measurement boundary, never a future vendor time."""
    if previous is None:
        return None
    if previous.interrupted_sample_at is not None:
        return previous.interrupted_sample_at
    if (
        previous.cloud_timestamp is not None
        and previous.cloud_timestamp <= previous.fetched_at
    ):
        return previous.cloud_timestamp
    return None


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
        self._last_manual_refresh = 0.0
        self._force_primary_refresh = False
        self._primary_failures: dict[str, int] = {}
        self._primary_due_at: dict[str, float] = {}
        self._extended_due_at: dict[str, float] = {}
        self._force_extended_refresh = True
        self.extended_values: dict[str, dict[str, Any]] = {}
        self.extended_fetched_at: dict[str, datetime] = {}
        self.extended_errors: dict[str, str | None] = {}
        self.extended_attempted_at: dict[str, datetime] = {}
        self._extended_failures: dict[str, int] = {}
        self._extended_session_failures: dict[str, int] = {}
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

    def _values_with_extended(
        self, pn: str, values: dict[str, Any]
    ) -> dict[str, Any]:
        """Merge only currently valid details, retaining primary sample timing."""
        merged = {
            key: value for key, value in values.items() if not key.startswith("ext_")
        }
        if self.extended_errors.get(pn) is None:
            merged.update({
                f"ext_{key}": value
                for key, value in self.extended_values.get(pn, {}).items()
            })
        return merged

    async def _async_update_data(self) -> dict[str, StarkDeviceSnapshot]:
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
            or now >= self._primary_due_at.get(device.pn, 0.0)
        ]
        current_results = await asyncio.gather(
            *(self.api.async_get_snapshot(device) for device in polled_devices),
            return_exceptions=True,
        )
        current_by_pn = dict(
            zip((device.pn for device in polled_devices), current_results, strict=True)
        )
        # Primary and detailed endpoints have independent per-device
        # cadences. A known healthy primary snapshot may support a scheduled
        # detailed poll even on a tick where primary polling is not due.
        devices = []
        for device in all_devices:
            pn = device.pn
            result = current_by_pn.get(pn)
            if pn not in current_by_pn and self.last_update_success:
                result = (self.data or {}).get(pn)
            if not isinstance(result, StarkDeviceSnapshot) or not result.available:
                continue
            if (
                self._force_extended_refresh
                or _snapshot_reports_battery_mode(result)
                or (pn in current_by_pn and self._primary_failures.get(pn, 0) > 0)
                or now >= self._extended_due_at.get(pn, 0.0)
            ):
                devices.append(device)
        extended_results = await asyncio.gather(
            *(async_get_extended_values(self.api, device) for device in devices),
            return_exceptions=True,
        )
        extended_by_pn = dict(
            zip((device.pn for device in devices), extended_results, strict=True)
        )

        auth_error: SolarPowerAuthError | None = None
        renew_cloud_session = False

        if devices:
            self._force_extended_refresh = False
            fetched_at = datetime.now(tz=UTC)
            for device, result in zip(devices, extended_results, strict=True):
                self.extended_attempted_at[device.pn] = fetched_at
                if isinstance(result, dict):
                    failures = self._extended_failures.pop(device.pn, 0)
                    self._extended_session_failures.pop(device.pn, None)
                    self._extended_due_at[device.pn] = (
                        now + EXTENDED_UPDATE_INTERVAL.total_seconds()
                    )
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
                self._extended_due_at[device.pn] = now + UPDATE_INTERVAL.total_seconds()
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
                # Explicit throttling must never induce another login.
                if isinstance(result, SolarPowerRateLimitError):
                    self._extended_session_failures.pop(device.pn, None)
                else:
                    session_failures = (
                        self._extended_session_failures.get(device.pn, 0) + 1
                    )
                    self._extended_session_failures[device.pn] = session_failures
                    if session_failures >= 3:
                        renew_cloud_session = True

            if (
                renew_cloud_session
                and auth_error is None
                and not any(
                    isinstance(result, SolarPowerRateLimitError)
                    for result in extended_results
                )
                and time.monotonic() - self._last_extended_session_reset >= 1800
            ):
                self.api.invalidate_session()
                self._last_extended_session_reset = time.monotonic()
                _LOGGER.warning(
                    "Repeated SolarPower detailed polling failures; renewing "
                    "the cloud session on the next scheduled request"
                )

        updated: dict[str, StarkDeviceSnapshot] = {}
        successes = 0

        for device in all_devices:
            if device.pn not in current_by_pn:
                previous = (self.data or {}).get(device.pn)
                if previous is not None:
                    if not self.last_update_success:
                        updated[device.pn] = replace(
                            previous,
                            available=False,
                            interrupted_sample_at=_interruption_cutoff(previous),
                        )
                    elif device.pn in extended_by_pn:
                        updated[device.pn] = replace(
                            previous,
                            values=self._values_with_extended(device.pn, previous.values),
                        )
                    else:
                        # Intentional idle/backoff tick: preserve actual last
                        # link result and timestamps, never synthesize an outage.
                        updated[device.pn] = previous
                continue

            result = current_by_pn[device.pn]
            if isinstance(result, StarkDeviceSnapshot):
                failures = self._primary_failures.pop(device.pn, 0)
                self._primary_due_at[device.pn] = now + PRIMARY_UPDATE_INTERVAL.total_seconds()
                if failures:
                    _LOGGER.info(
                        "Cloud telemetry restored for %s after %s failed polls",
                        device.name,
                        failures,
                    )
                values = self._values_with_extended(device.pn, result.values)

                previous = (self.data or {}).get(device.pn)
                interrupted = previous.interrupted_sample_at if previous else None
                # A global coordinator error (e.g. authentication) leaves
                # self.data unchanged in HA. Recovery still needs new data.
                if not self.last_update_success:
                    interrupted = _interruption_cutoff(previous)
                if (
                    interrupted is not None
                    and result.available
                    and result.cloud_timestamp is not None
                    and interrupted < result.cloud_timestamp
                    <= min(result.fetched_at, datetime.now(UTC))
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
            error_text = (
                str(result) if isinstance(result, SolarPowerError) else type(result).__name__
            )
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
            self._primary_due_at[device.pn] = now + retry_seconds
            if failures == 1:
                _LOGGER.warning("Cannot update %s: %s", device.name, error_text)
            else:
                _LOGGER.debug("Cannot update %s: %s", device.name, error_text)

            if previous is not None:
                updated[device.pn] = replace(
                    previous,
                    available=False,
                    error=error_text,
                    interrupted_sample_at=_interruption_cutoff(previous),
                )

        if auth_error is not None:
            raise ConfigEntryAuthFailed(str(auth_error)) from auth_error

        if successes == 0 and not updated:
            first_error = next(
                (
                    str(result) if isinstance(result, SolarPowerError) else type(result).__name__
                    for result in current_results
                    if isinstance(result, Exception)
                ),
                "unknown error",
            )
            raise UpdateFailed(f"All UPS updates failed: {first_error}")

        return updated
