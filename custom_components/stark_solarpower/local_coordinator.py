"""Local and explicit hybrid operation with independent source validity."""

from __future__ import annotations

import asyncio
from dataclasses import replace
from datetime import UTC, datetime
import logging
import time

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

from .api import SolarPowerAuthError, SolarPowerError, StarkDeviceSnapshot, StarkSolarPowerApi
from .cloud_supplement import CloudSupplement, SUPPLEMENT_INTERVAL
from .extended import async_get_extended_values
from .const import DOMAIN, LOCAL_STALE_AFTER, LOCAL_UPDATE_INTERVAL, MANUAL_REFRESH_COOLDOWN_SECONDS
from .helpers import is_live_sample
from .local_nut import NutBackend, NutObservation, NutPollResult
from .transport_config import MODE_HYBRID, MODE_LOCAL, TransportSettings

_LOGGER = logging.getLogger(__name__)
_CLOUD_TIMEOUT = 8.0
_CLOUD_MIN_INTERVAL = 60.0
_CLOUD_MAX_BACKOFF = 300.0


class StarkLocalCoordinator(DataUpdateCoordinator[dict[str, StarkDeviceSnapshot]]):
    """Keep local observations independent from optional cloud fallback.

    Only the explicitly selected hybrid mode receives a cloud client. One
    fallback call per round, per-device rate/backoff and no mixed-source live
    snapshots. An independent hourly, display-only cache is optional in Hybrid.
    """

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, settings: TransportSettings,
        backend: NutBackend, api: StarkSolarPowerApi | None = None,
    ) -> None:
        if settings.mode not in (MODE_LOCAL, MODE_HYBRID) or (
            (api is not None) != (settings.mode == MODE_HYBRID)
        ):
            raise ValueError("Explicit local or hybrid transport required")
        super().__init__(
            hass, _LOGGER, name=DOMAIN, config_entry=entry,
            update_interval=LOCAL_UPDATE_INTERVAL, always_update=True,
        )
        self.settings = settings
        self.api = api
        self.backend = backend
        self.devices = {d.device.pn: d.device for d in settings.devices}
        self._last_local: dict[str, datetime] = {}
        self._last_cloud_measurement: dict[str, datetime] = {}
        self._cloud_cache: dict[str, StarkDeviceSnapshot] = {}
        self._cloud_connected: dict[str, bool] = {}
        self._cloud_errors: dict[str, str] = {}
        self._cloud_due: dict[str, float] = {}
        self._cloud_failures: dict[str, int] = {}
        self._account_retry_at = 0.0
        self._last_manual_refresh = float("-inf")
        self._manual_refresh_lock = asyncio.Lock()
        # The existing event/diagnostic contracts use these fields. No
        # legacy detailed cloud telemetry is populated in hybrid/local mode.
        self.extended_values: dict = {}
        self.extended_errors: dict = {}
        self.extended_fetched_at: dict = {}
        self.extended_attempted_at: dict = {}
        self._extended_failures: dict = {}
        self.supplement = CloudSupplement(set(self.devices))
        self._supplement_due: dict[str, float] = {}
        self._supplement_task: asyncio.Task | None = None
        self._supplement_store = None
        self._supplement_stopped = False
        self._entry = entry
        self._hass = hass

    async def async_load_supplement(self) -> None:
        """Restore only the separate Hybrid presentation cache."""
        if self.api is None:
            return
        from homeassistant.helpers.storage import Store
        self._supplement_store = Store(
            self._hass, 1, f"{DOMAIN}.{self._entry.entry_id}.cloud_supplement",
        )
        try:
            self.supplement.restore(await self._supplement_store.async_load(), datetime.now(UTC))
        except Exception as exc:
            _LOGGER.warning("Supplement cache load failed: %s", type(exc).__name__)
        now = datetime.now(UTC)
        monotonic = time.monotonic()
        for pn, stamp in self.supplement.attempted_at.items():
            elapsed = (now - datetime.fromisoformat(stamp)).total_seconds()
            self._supplement_due[pn] = monotonic + max(0, SUPPLEMENT_INTERVAL - elapsed)

    def _save_supplement(self) -> None:
        if self._supplement_store is not None:
            try:
                self._supplement_store.async_delay_save(self.supplement.dump, 1)
            except Exception as exc:
                _LOGGER.warning("Supplement cache save scheduling failed: %s", type(exc).__name__)

    async def _poll_supplement(self, due: list[str]) -> None:
        """Sequential detail reads; no live values, timestamps or event changes."""
        assert self.api is not None
        for pn in due:
            now = time.monotonic()
            self._supplement_due[pn] = now + SUPPLEMENT_INTERVAL
            self.supplement.begin(pn, datetime.now(UTC))
            self._save_supplement()
            try:
                async with asyncio.timeout(_CLOUD_TIMEOUT):
                    raw = await async_get_extended_values(self.api, self.devices[pn])
                self.supplement.accept(pn, raw, datetime.now(UTC))
            except asyncio.CancelledError:
                raise
            except Exception:
                # The signed request, response and error text may contain secrets.
                self.supplement.errors[pn] = "request_failed"
            finally:
                self._save_supplement()

    async def _cancel_supplement(self) -> None:
        task = self._supplement_task
        if task is not None:
            if not task.done():
                task.cancel()
            await asyncio.gather(task, return_exceptions=True)
            self._supplement_task = None

    async def async_stop_supplement(self) -> None:
        """Stop the background poll before the config entry is unloaded."""
        self._supplement_stopped = True
        await self._cancel_supplement()
        if self._supplement_store is not None:
            try:
                await self._supplement_store.async_save(self.supplement.dump())
            except Exception as exc:
                _LOGGER.warning("Supplement cache save failed: %s", type(exc).__name__)

    def _schedule_supplement(self, now: float) -> None:
        if self.api is None or self._supplement_stopped or now < self._account_retry_at:
            return
        if self._supplement_task is not None and not self._supplement_task.done():
            return
        due = [pn for pn in self.devices if now >= self._supplement_due.get(pn, 0)]
        if due:
            coro = self._poll_supplement(due)
            if self._entry is not None:
                self._supplement_task = self._entry.async_create_background_task(
                    self._hass, coro, f"{DOMAIN} hourly cloud supplement",
                )
            else:
                self._supplement_task = asyncio.create_task(coro)


    async def async_manual_refresh(self) -> bool:
        """Refresh local measurements; never bypass the cloud fallback throttle."""
        async with self._manual_refresh_lock:
            now = time.monotonic()
            if now - self._last_manual_refresh < MANUAL_REFRESH_COOLDOWN_SECONDS:
                return False
            self._last_manual_refresh = now
        await self.async_request_refresh()
        return True

    def _local_snapshot(self, pn: str, observation: NutObservation) -> StarkDeviceSnapshot:
        self._last_local[pn] = observation.observed_at
        # Local is preferred: previously cached cloud data cannot be reused
        # when this local channel fails again.
        self._cloud_cache.pop(pn, None)
        self._cloud_connected.pop(pn, None)
        self._cloud_errors.pop(pn, None)
        return StarkDeviceSnapshot(
            device=self.devices[pn], values=dict(observation.values),
            cloud_timestamp=None, fetched_at=observation.observed_at,
            source="local", connection_mode=self.settings.mode,
            local_connected=True, local_observed_at=observation.observed_at,
            local_diagnostics=dict(observation.diagnostic_values),
            local_status=observation.raw_status,
            local_identity_method=observation.identity_method,
        )

    def _cloud_usable(self, pn: str, snapshot: StarkDeviceSnapshot) -> bool:
        if snapshot.device.pn != pn or not is_live_sample(snapshot):
            return False
        cutoff = self._last_local.get(pn)
        # Conservatively wait for a cloud measurement *after* the latest local
        # cache read, rather than rolling the UPS state back to old cloud data.
        return (
            cutoff is None
            or (snapshot.cloud_timestamp is not None and snapshot.cloud_timestamp > cutoff)
        )

    async def _poll_fallback(self, pn: str, now: float) -> None:
        """One primary read, with bounded timeout and a per-device retry gate."""
        assert self.api is not None
        previous = self._last_cloud_measurement.get(pn)
        try:
            async with asyncio.timeout(_CLOUD_TIMEOUT):
                sample = await self.api.async_get_snapshot(self.devices[pn])
        except SolarPowerAuthError:
            self._account_retry_at = now + _CLOUD_MAX_BACKOFF
            error = "auth_error"
        except (SolarPowerError, OSError, TimeoutError):
            error = "cloud_error"
        except Exception as exc:
            _LOGGER.warning("Fallback failed: %s", type(exc).__name__)
            error = "cloud_error"
        else:
            self._cloud_connected[pn] = True
            self._cloud_failures.pop(pn, None)
            self._cloud_due[pn] = now + _CLOUD_MIN_INTERVAL
            timestamp = sample.cloud_timestamp
            # A cloud interruption needs a strictly newer valid measurement.
            interrupted = pn in self._cloud_errors
            self._cloud_errors.pop(pn, None)
            if (
                self._cloud_usable(pn, sample)
                and timestamp is not None
                and (previous is None or timestamp >= previous)
                and not (interrupted and previous is not None and timestamp <= previous)
            ):
                self._last_cloud_measurement[pn] = timestamp
                self._cloud_cache[pn] = sample
                return
            self._cloud_cache.pop(pn, None)
            self._cloud_errors[pn] = "awaiting_valid_cloud_measurement"
            return

        self._cloud_connected[pn] = False
        self._cloud_cache.pop(pn, None)
        self._cloud_errors[pn] = error
        failures = self._cloud_failures.get(pn, 0) + 1
        self._cloud_failures[pn] = failures
        self._cloud_due[pn] = now + min(
            _CLOUD_MIN_INTERVAL * 2 ** min(failures - 1, 3), _CLOUD_MAX_BACKOFF
        )

    async def _async_update_data(self) -> dict[str, StarkDeviceSnapshot]:
        results = await self.backend.poll()
        now = datetime.now(UTC)
        updated: dict[str, StarkDeviceSnapshot] = {}
        failures: dict[str, str] = {}
        for pn in self.devices:
            result = results.get(pn, NutPollResult(error="missing_result"))
            observation = result.observation
            if (
                observation is not None and observation.pn == pn
                and observation.recent(now, LOCAL_STALE_AFTER)
                and observation.values
            ):
                updated[pn] = self._local_snapshot(pn, observation)
                continue
            failures[pn] = result.error or "no_valid_local_observation"

        # Fallback takes priority: cancel any ongoing optional detail request
        # before the primary cloud request, never run them concurrently.
        if failures:
            await self._cancel_supplement()
        monotonic = time.monotonic()
        if self.api is not None and monotonic >= self._account_retry_at:
            due = sorted(
                (pn for pn in failures if monotonic >= self._cloud_due.get(pn, 0)),
                key=lambda pn: self._cloud_due.get(pn, 0),
            )
            if due:
                await self._poll_fallback(due[0], monotonic)

        for pn, error in failures.items():
            cloud = self._cloud_cache.get(pn)
            if cloud is not None and self._cloud_usable(pn, cloud):
                updated[pn] = replace(
                    cloud, source="cloud", connection_mode=self.settings.mode,
                    cloud_connected=self._cloud_connected.get(pn),
                    local_connected=False, local_error=error,
                    local_observed_at=self._last_local.get(pn),
                )
            else:
                # A failed observation is not a new successful exchange.
                updated[pn] = StarkDeviceSnapshot(
                    device=self.devices[pn], values={}, cloud_timestamp=None,
                    fetched_at=now, available=False, error=error,
                    source="none", connection_mode=self.settings.mode,
                    local_connected=False, local_error=error,
                    local_observed_at=self._last_local.get(pn),
                    cloud_connected=self._cloud_connected.get(pn),
                    cloud_error=self._cloud_errors.get(pn),
                )
        if not failures:
            self._schedule_supplement(monotonic)

        # Keep the configured inventory even when neither transport succeeds.
        # This allows cold startup without WAN or a ready NUT server; no old
        # cached readings or fake timestamps become available.
        return updated
