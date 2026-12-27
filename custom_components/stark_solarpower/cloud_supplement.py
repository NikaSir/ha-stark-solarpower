"""Display-only last-known vendor details: never part of a live UPS snapshot."""
from __future__ import annotations

from datetime import UTC, datetime
from math import isfinite
import re
from typing import Any

SUPPLEMENT_INTERVAL = 3600
# Stable UI keys -> vendor detail keys. All common and provisional NUT
# measurements (including the unvalidated current, SOC and runtime) are absent.
# Vendor battery piece/group metadata is distinct from unverified NUT packs.
SUPPLEMENT_FIELDS = {
    "positive_bus_voltage": "positive_bus_voltage",
    "negative_bus_voltage": "negative_bus_voltage",
    "pfc_temperature": "temperature1_pfc_ntc",
    "ambient_temperature": "temperature2_ambient_ntc",
    "charger_temperature": "temperature3_charger_ntc",
    "protocol_id": "protocol_id",
    "battery_piece_number": "battery_piece_number",
    "battery_group_number": "battery_group_number",
    "input_relay_status": "input_relay",
    "output_relay_status": "o_p_relay",
    "inverter_status": "inverter",
    "dctodc_status": "dctodc",
    "pfc_status": "pfc",
}
_NUMERIC = {
    "positive_bus_voltage", "negative_bus_voltage", "pfc_temperature",
    "ambient_temperature", "charger_temperature", "battery_piece_number",
    "battery_group_number",
}
_ERRORS = {"request_failed", "no_supported_fields", "interrupted"}


def _value(key: str, raw: Any) -> Any:
    if key in _NUMERIC:
        if isinstance(raw, (int, float)) and not isinstance(raw, bool) and isfinite(raw):
            return raw
        return None
    if isinstance(raw, bool):
        return raw
    if isinstance(raw, (int, float)) and isfinite(raw):
        return raw
    if isinstance(raw, str) and re.fullmatch(r"[A-Za-z0-9 ._+()-]{1,64}", raw):
        if raw.strip().casefold() not in ("", "-", "--", "unknown", "unavailable", "null", "n/a"):
            return raw
    return None


def _time(value: Any, now: datetime) -> datetime | None:
    try:
        parsed = datetime.fromisoformat(value)
        if parsed.tzinfo is not None and parsed <= now and parsed.year >= 2000:
            return parsed.astimezone(UTC)
    except (TypeError, ValueError, OverflowError):
        pass
    return None


class CloudSupplement:
    """Bounded per-device cache with per-field *receipt* times, not vendor time."""

    def __init__(self, pns: set[str]) -> None:
        self.pns = pns
        self.values: dict[str, dict] = {}
        self.attempted_at: dict[str, str] = {}
        self.errors: dict[str, str] = {}

    def begin(self, pn: str, now: datetime) -> None:
        self.attempted_at[pn] = now.isoformat()
        # If cancelled or restarted mid-request, retain the previous values and
        # explicitly mark the incomplete attempt, without fabricating a receipt.
        self.errors[pn] = "interrupted"

    def accept(self, pn: str, raw: dict, now: datetime) -> None:
        accepted = {}
        for key, vendor in SUPPLEMENT_FIELDS.items():
            value = _value(key, raw.get(vendor))
            if value is not None:
                accepted[key] = {"value": value, "received_at": now.isoformat()}
        if accepted:
            self.values.setdefault(pn, {}).update(accepted)
            self.errors.pop(pn, None)
        else:
            self.errors[pn] = "no_supported_fields"

    def panel(self, pn: str) -> dict:
        return {
            "values": {key: dict(field) for key, field in self.values.get(pn, {}).items()},
            "last_attempt_at": self.attempted_at.get(pn),
            "error": self.errors.get(pn),
            "interval_seconds": SUPPLEMENT_INTERVAL,
        }

    def dump(self) -> dict:
        return {pn: self.panel(pn) for pn in self.pns if pn in self.attempted_at}

    def restore(self, raw: Any, now: datetime) -> None:
        if not isinstance(raw, dict):
            return
        for pn in self.pns:
            entry = raw.get(pn)
            if not isinstance(entry, dict):
                continue
            attempt = _time(entry.get("last_attempt_at"), now)
            if attempt is not None:
                self.attempted_at[pn] = attempt.isoformat()
            error = entry.get("error")
            if isinstance(error, str) and error in _ERRORS:
                self.errors[pn] = error
            fields = entry.get("values")
            if not isinstance(fields, dict):
                continue
            for key in SUPPLEMENT_FIELDS:
                field = fields.get(key)
                if not isinstance(field, dict):
                    continue
                value = _value(key, field.get("value"))
                received = _time(field.get("received_at"), now)
                if value is not None and received is not None:
                    self.values.setdefault(pn, {})[key] = {
                        "value": value, "received_at": received.isoformat(),
                    }
