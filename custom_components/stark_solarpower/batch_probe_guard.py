"""Diagnostic-only admission window. No HA or network dependency."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime

STABLE_SECONDS = 300
PROTECTED_COOLDOWN_SECONDS = 900
MAX_CYCLE_GAP = 100
MIN_CYCLES = 6
FRESH_START_SECONDS = 10
TOKEN_MARGIN_SECONDS = 60
MAX_SAMPLE_AGE = 360


@dataclass
class BatchProbeWindow:
    """Track only observed healthy ordinary coordinator cycles."""

    since: float | None = None
    last: float | None = None
    cycles: int = 0

    def observe(self, healthy: bool, now: float) -> None:
        if not healthy:
            self.since = self.last = None
            self.cycles = 0
            return
        if self.last is None or not 0 <= now - self.last <= MAX_CYCLE_GAP:
            self.since = now
            self.cycles = 0
        self.last = now
        self.cycles += 1

    def reasons(self, now: float) -> list[str]:
        if self.since is None or self.last is None:
            return ["no_healthy_window"]
        reasons: list[str] = []
        if not now - self.since >= STABLE_SECONDS or self.cycles < MIN_CYCLES:
            reasons.append("stable_window_too_short")
        if not 0 <= now - self.last <= FRESH_START_SECONDS:
            reasons.append("not_immediately_after_normal_poll")
        return reasons


def fresh(timestamp: datetime | None, now: datetime, limit: int = MAX_SAMPLE_AGE) -> bool:
    if timestamp is None or timestamp.tzinfo is None:
        return False
    return 0 <= (now - timestamp).total_seconds() <= limit


def healthy_cycle(coordinator, snapshots, now: datetime | None = None) -> bool:
    """Both devices must be fresh, on mains and free of known failures."""
    if len(coordinator.devices) != 2 or set(snapshots or {}) != set(coordinator.devices):
        return False
    now = now or datetime.now(UTC)
    for pn in coordinator.devices:
        snapshot = snapshots[pn]
        if (
            not snapshot.available
            or snapshot.error is not None
            or snapshot.interrupted_sample_at is not None
            or str(snapshot.values.get("bt_model", "")).strip().casefold() != "line mode"
            or not fresh(snapshot.cloud_timestamp, now)
            or coordinator._primary_failures.get(pn, 0)
            or coordinator._extended_failures.get(pn, 0)
            or coordinator.extended_errors.get(pn) is not None
            or not coordinator.extended_values.get(pn)
            or not fresh(coordinator.extended_fetched_at.get(pn), now)
        ):
            return False
    return True
