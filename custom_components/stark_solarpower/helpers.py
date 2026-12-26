"""Time helpers for Stark SolarPower snapshots."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from math import isfinite
import re

from .api import StarkDeviceSnapshot
from .const import LOCAL_STALE_AFTER, STALE_AFTER


def data_age(
    snapshot: StarkDeviceSnapshot,
    *,
    now: datetime | None = None,
) -> timedelta | None:
    """Return age only when the vendor timestamp is present and not in the future."""
    if (
        getattr(snapshot, "source", "cloud") != "cloud"
        or snapshot.cloud_timestamp is None
        or snapshot.cloud_timestamp > snapshot.fetched_at
    ):
        return None

    current = now or datetime.now(tz=UTC)
    age = current - snapshot.cloud_timestamp
    return age if age >= timedelta(0) else None


def data_age_seconds(
    snapshot: StarkDeviceSnapshot,
    *,
    now: datetime | None = None,
) -> int | None:
    """Return the vendor data age as whole seconds."""
    age = data_age(snapshot, now=now)
    if age is None:
        return None
    return round(age.total_seconds())


def is_data_stale(
    snapshot: StarkDeviceSnapshot,
    *,
    now: datetime | None = None,
) -> bool:
    """Return whether the vendor timestamp is invalid or too old."""
    source = getattr(snapshot, "source", "cloud")
    if source == "local":
        observed = getattr(snapshot, "local_observed_at", None)
        current = now or datetime.now(UTC)
        return (
            observed is None or observed > current
            or current - observed > LOCAL_STALE_AFTER
            or not snapshot.available
        )
    if source != "cloud":
        return True
    age = data_age(snapshot, now=now)
    return age is None or age > STALE_AFTER


def is_live_sample(
    snapshot: StarkDeviceSnapshot,
    *,
    now: datetime | None = None,
) -> bool:
    """Require a connected, fresh measurement after any interrupted sample."""
    return (
        snapshot.available
        and snapshot.interrupted_sample_at is None
        and not is_data_stale(snapshot, now=now)
    )


def last_snapshot_readings(snapshot: StarkDeviceSnapshot) -> dict[str, int | float]:
    """Expose only timestamped numeric readings for the overview, not live states."""
    if data_age(snapshot) is None:
        return {}

    metrics = {
        "input_voltage": "bt_mains_voltage",
        "output_voltage": "bt_output_voltage",
        "output_load": "bt_output_load_percent",
        "battery_voltage": "bt_battery_voltage",
        "battery_capacity": "bt_battery_capacity",
    }
    readings = {}
    for key, source in metrics.items():
        value = snapshot.values.get(source)
        if isinstance(value, (int, float)) and not isinstance(value, bool) and isfinite(value):
            readings[key] = value
    return readings

def cloud_connection(snapshot: StarkDeviceSnapshot) -> bool | None:
    """Cloud telemetry is unknown when it is intentionally not being monitored."""
    if getattr(snapshot, "connection_mode", "cloud") == "cloud":
        return snapshot.available
    return getattr(snapshot, "cloud_connected", None)


def local_connection(snapshot: StarkDeviceSnapshot) -> bool | None:
    """Identity-checked local telemetry, not a claim about physical power."""
    return getattr(snapshot, "local_connected", None)


def last_successful_exchange(snapshot: StarkDeviceSnapshot) -> datetime | None:
    """Known latest selected-source exchange; never an invented startup time."""
    return snapshot.fetched_at if getattr(snapshot, "source", "cloud") != "none" else None


def local_panel_values(
    snapshot: StarkDeviceSnapshot, *, now: datetime | None = None,
) -> dict[str, float | str]:
    """Whitelisted provisional NUT observations, never legacy entity values."""
    if (
        snapshot.source != "local" or snapshot.local_connected is not True
        or not is_live_sample(snapshot, now=now)
    ):
        return {}
    raw = snapshot.local_diagnostics or {}
    result: dict[str, float | str] = {}
    for key in ("battery.charge", "battery.runtime", "ups.temperature", "output.current"):
        value = raw.get(key)
        if not isinstance(value, (int, float)) or isinstance(value, bool) or not isfinite(value):
            continue
        if key != "ups.temperature" and value < 0:
            continue
        if key == "battery.charge" and value > 100:
            continue
        result[key] = value
    firmware = raw.get("ups.firmware")
    if isinstance(firmware, str) and re.fullmatch(r"[A-Za-z0-9._+-]{1,64}", firmware):
        result["ups.firmware"] = firmware
    return result
