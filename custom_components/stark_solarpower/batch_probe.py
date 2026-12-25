"""A3 one-shot laboratory diagnostic for beta013; no coordinator writes.

Only the explicitly invoked admin diagnostic may reach async_run. Never use
the normal API request method: it may authenticate, retry and fall back to HTTP.
"""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta, timezone
import json
import math
import re
import time
from typing import Any

import aiohttp
from yarl import URL

from .api import _encoded, _sha1
from .batch_probe_guard import (
    PROTECTED_COOLDOWN_SECONDS, STABLE_SECONDS, TOKEN_MARGIN_SECONDS, fresh, healthy_cycle,
)
from .const import API_URLS

ACTION = "queryDeviceLastData"
CONFIRMATION = "A3_ONE_REQUEST_TWO_UPS"
HTTPS_URL = API_URLS[0]
MAX_BYTES = 1_048_576
MAX_FIELDS = 128
TIMEOUT = 15
# Mapping confirmed by beta013 cached captures. Units are acceptance
# expectations, NOT assertions about the as-yet-unknown batch response.
PRIMARY: dict[str, tuple[str, set[str] | None]] = {
    "nominal_output_voltage": ("gd_bse_output_voltage_read", {"v"}),
    "nominal_output_frequency": ("gd_bse_output_frequency_read", {"hz"}),
    "nominal_output_current": ("gd_rating_output_current", {"a"}),
    "nominal_output_apparent_power": ("gd_output_rated", {"va", "v·a"}),
    "rated_battery_voltage": ("gd_battery_standard_voltage", {"v"}),
    "model_type": ("sy_model_type", None),
    "firmware_version": ("sy_firmware_version", None),
    "model": ("bt_model", None),
    "ac_voltage": ("bt_mains_voltage", {"v"}),
    "ac_frequency": ("bt_mains_frequency", {"hz"}),
    "output_voltage": ("bt_output_voltage", {"v"}),
    "output_frequency": ("bt_output_frequency", {"hz"}),
    "output_current": ("bt_output_current", {"a"}),
    "output_load_percent": ("bt_output_load_percent", {"%"}),
    "battery_voltage": ("bt_battery_voltage", {"v"}),
    "battery_capacity": ("bt_battery_capacity", {"%"}),
}
EXTRA = frozenset("""
protocol_id positive_bus_voltage negative_bus_voltage temperature fault_kind
i_p_voltage_before_fault i_p_frequency_before_fault o_p_voltage_before_fault
o_p_frequency_before_fault o_p_load_before_fault o_p_current_before_fault
positive_bus_voltage_before_fault negative_bus_voltage_before_fault
battery_voltage_before_fault temperature_before_fault dctodc pfc inverter
input_relay o_p_relay battery_voltage_2 battery_piece_number battery_group_nnumber
battery_remain_time temperature1_pfc_ntc temperature2_ambient_ntc
temperature3_charger_ntc high_voltage_consumption low_voltage_consumption
""".split())
META = {"id", "timestamp", "sn"}
EXPECTED = frozenset(PRIMARY) | EXTRA
SAFE_MODES = {"line mode", "battery mode", "bypass mode", "fault mode", "standby mode", "shutdown mode"}
SAFE_TEXT = SAFE_MODES | {
    "on-line", "online", "off-line", "offline", "line interactive", "line-interactive",
    "on", "off", "open", "closed", "normal", "none", "no fault", "unknown", "enabled", "disabled",
}
SAFE_UNIT = re.compile(r"^[A-Za-z0-9%°·/ ._\-℃Ω]+$")


@dataclass(frozen=True)
class SelectedDevice:
    """Immutable identity copied from the discovered local device registry."""
    pn: str
    devcode: int
    devaddr: int
    sn: str
    offset: int | None
    label: str

    @property
    def tuple_string(self) -> str:
        # Only known discovered values; forbid delimiters and unsafe text.
        if not all(re.fullmatch(r"[A-Za-z0-9_.\-]{1,80}", v) for v in (self.pn, self.sn)):
            raise ValueError("invalid_device_identity")
        if type(self.devcode) is not int or type(self.devaddr) is not int or not (
            0 <= self.devcode <= 65535 and 0 <= self.devaddr <= 65535
        ):
            raise ValueError("invalid_device_address")
        return f"{self.pn},{self.devcode},{self.devaddr},{self.sn}"


@dataclass
class ProbeLatch:
    """One budget per HA process, including failure or cancellation."""
    used: bool = False
    last_result: dict[str, Any] | None = None


@dataclass
class Attempt:
    attempts: int = 0  # handler admissions, not a TCP packet count

    async def middleware(self, request, handler):
        # Even if aiohttp retry behavior changes, stop before a second send.
        if self.attempts or request.method != "GET":
            raise RuntimeError("single_attempt_guard")
        url = request.url
        if (url.scheme, url.host, url.port, url.path) != ("https", "android.shinemonitor.com", 443, "/public/"):
            raise RuntimeError("unexpected_target")
        self.attempts = 1
        return await handler(request)


def _redact_label(value: str, secrets: tuple[str, ...], fallback: str) -> str:
    if (
        not isinstance(value, str) or not 1 <= len(value) <= 64
        or not re.fullmatch(r"[\w .()\-·]+", value)
        or any(s and s in value for s in secrets)
    ):
        return fallback
    return value


def selected_devices(coordinator) -> list[SelectedDevice]:
    devices = list(coordinator.devices.values())
    if len(devices) != 2:
        raise ValueError("exactly_two_devices_required")
    ids = tuple(str(v) for d in devices for v in (d.pn, d.sn))
    secret = (coordinator.api._token or "", coordinator.api._secret or "", *ids)
    result = [
        SelectedDevice(d.pn, d.devcode, d.devaddr, d.sn, d.timezone_offset,
                       _redact_label(d.name, secret, f"UPS {i}"))
        for i, d in enumerate(devices, 1)
    ]
    if len({d.pn for d in result}) != 2 or len({d.sn for d in result}) != 2:
        raise ValueError("ambiguous_discovered_identity")
    if len({d.label for d in result}) != 2:
        result = [SelectedDevice(d.pn, d.devcode, d.devaddr, d.sn, d.offset, f"UPS {i}")
                  for i, d in enumerate(result, 1)]
    for d in result:
        _ = d.tuple_string
        if type(d.offset) is not int or not -43200 <= d.offset <= 50400:
            raise ValueError("unknown_device_timezone")
    return result


def _named(raw: Any) -> str:
    return re.sub(r"[^a-z0-9]+", "_", raw.casefold()).strip("_") if isinstance(raw, str) else ""


def _identity_text(raw: Any) -> str | None:
    # Preserve raw string leading zeros. Never round/coerce through a float.
    if isinstance(raw, str):
        return raw if 1 <= len(raw) <= 128 else None
    if type(raw) is int and 0 <= raw < 10**80:
        return str(raw)
    return None


def _unit(raw: Any, secrets: tuple[str, ...]) -> str | None:
    if raw is None or raw == "":
        return None
    if isinstance(raw, str) and len(raw) <= 24 and SAFE_UNIT.fullmatch(raw) and not any(s and s in raw for s in secrets):
        return raw
    return None


def _safe_value(key: str, raw: Any, secrets: tuple[str, ...]) -> Any:
    if isinstance(raw, str):
        raw = raw.strip()
        if not raw or len(raw) > 80 or any(s and s in raw for s in secrets):
            return None
        if key in {"model", "model_type"}:
            return raw if raw.casefold() in SAFE_TEXT else None
        if key == "firmware_version":
            return raw if re.fullmatch(r"[0-9]{1,8}(?:\.[0-9]{1,8}){1,3}", raw) else None
        if key == "protocol_id" and re.fullmatch(r"[A-Za-z]{1,6}[0-9]{1,6}", raw):
            return raw
        if raw.casefold() in SAFE_TEXT:
            return raw
        try:
            raw = float(raw)
        except ValueError:
            return None
    if type(raw) in {int, float}:
        try:
            if math.isfinite(raw) and abs(raw) <= 10**9 and str(raw) not in secrets:
                return raw
        except OverflowError:
            pass
    return None


def _groups(data: Any) -> tuple[str, list[Any]]:
    # These are hypothetical packet layouts, not a claim about vendor support.
    # An unexpected layout is reported structurally and never guessed by order.
    if isinstance(data, dict) and isinstance(data.get("device"), list):
        return "device_list", data["device"]
    if isinstance(data, list) and data and all(isinstance(x, dict) and "title" in x for x in data):
        return "single_flat_detail", [data]
    if isinstance(data, list):
        return "group_list", data
    return "unknown", []


def _single_group(group: Any) -> tuple[dict, list] | None:
    if isinstance(group, list):
        return {}, group
    if isinstance(group, dict):
        nested = [group[k] for k in ("data", "dat") if isinstance(group.get(k), list)]
        if len(nested) == 1:
            return group, nested[0]
    return None


def _timestamp(value: Any, offset: int) -> datetime | None:
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}", value):
        return None
    try:
        dt = datetime.strptime(value, "%Y-%m-%d %H:%M:%S")
        return dt.replace(tzinfo=timezone(timedelta(seconds=offset))).astimezone(UTC)
    except (ValueError, OverflowError):
        return None


def _inspect_group(group, devices, secrets, fetched, snapshots):
    pair = _single_group(group)
    if pair is None:
        return None, "unknown_record_schema", None
    envelope, items = pair
    if not 1 <= len(items) <= MAX_FIELDS:
        return None, "invalid_field_count", None
    fields: dict[str, Any] = {}
    duplicates = set()
    unknown = 0
    for item in items:
        if not isinstance(item, dict) or not isinstance(item.get("title"), str) or "val" not in item:
            return None, "invalid_field_schema", None
        name = _named(item["title"])
        if name == "serial_number":
            name = "sn"
        if name == "battery_group_number":  # stable alias for vendor typo
            name = "battery_group_nnumber"
        if name not in EXPECTED and name not in META:
            unknown += 1
            continue
        if name in fields:
            duplicates.add(name)
        else:
            fields[name] = item
    if duplicates & META:
        return None, "ambiguous_identity_or_time", None
    sn = _identity_text(fields.get("sn", {}).get("val"))
    matches = [d for d in devices if sn is not None and d.sn == sn]
    if len(matches) != 1:
        return None, "unmatched_serial", None
    d = matches[0]
    for key in ("pn", "sn", "devcode", "devaddr"):
        if key in envelope and _identity_text(envelope[key]) != str(getattr(d, key)):
            return None, "conflicting_envelope_identity", None
    timestamp = _timestamp(fields.get("timestamp", {}).get("val"), d.offset)
    record_id = _identity_text(fields.get("id", {}).get("val"))
    errors = []
    if not record_id:
        errors.append("missing_measurement_id")
    if timestamp is None:
        errors.append("invalid_device_timestamp")
    elif not fresh(timestamp, fetched):
        errors.append("stale_or_future_measurement")
    missing = sorted(EXPECTED - fields.keys())
    if missing:
        errors.append("expected_fields_missing")
    if duplicates:
        errors.append("duplicate_expected_fields")
    values: dict[str, Any] = {}
    invalid = []
    wrong_units = []
    primary_valid = 0
    for name in sorted(EXPECTED & fields.keys()):
        item = fields[name]
        val = _safe_value(name, item["val"], secrets)
        unit = _unit(item.get("unit"), secrets)
        values[name] = {"value": val, "unit": unit}
        rule = PRIMARY.get(name)
        if val is None or name in duplicates:
            invalid.append(name)
            continue
        if rule is not None:
            need = rule[1]
            if need is not None and (type(val) not in {int, float} or unit is None or unit.strip().casefold() not in need):
                wrong_units.append(name)
                continue
            if need is None and not isinstance(val, str):
                invalid.append(name)
                continue
            primary_valid += 1
    if invalid:
        errors.append("unvalidated_values")
    if wrong_units:
        errors.append("primary_unit_or_type_mismatch")
    # Compare cached primary ONLY with the same device measurement second.
    cache = snapshots.get(d.pn)
    snap_ts = getattr(cache, "cloud_timestamp", None)
    comparison = {"status": "different_or_missing_cached_measurement"}
    if timestamp is not None and snap_ts is not None and snap_ts.replace(microsecond=0) == timestamp:
        mismatches = []
        uncomparable = []
        matched = 0
        for key, (primary_key, _) in PRIMARY.items():
            value = values.get(key, {}).get("value")
            cached = cache.values.get(primary_key)
            if value is None or cached is None:
                uncomparable.append(key)
            elif value == cached:
                matched += 1
            else:
                mismatches.append(key)
        comparison = {"status": "same_measurement_second", "matched": matched,
                      "mismatches": mismatches, "uncomparable": uncomparable}
        if mismatches:
            errors.append("cached_primary_mismatch")
    return {
        "device": d.label,
        "identity": "full_tuple_and_serial" if all(k in envelope for k in ("pn", "devcode", "devaddr", "sn")) else "unique_raw_serial",
        "device_timestamp_utc": timestamp.isoformat() if timestamp else None,
        "measurement_age_seconds": round((fetched-timestamp).total_seconds(), 3) if timestamp else None,
        "measurement_id_present": bool(record_id),
        "raw_item_count": len(items),
        "unknown_item_count": unknown,
        "expected_present": len(EXPECTED & fields.keys()),
        "expected_count": len(EXPECTED),
        "primary_valid": primary_valid,
        "primary_count": len(PRIMARY),
        "missing_fields": missing,
        "duplicate_fields": sorted(duplicates),
        "invalid_values": invalid,
        "wrong_units": wrong_units,
        "fields": values,
        "cache_comparison": comparison,
        "issues": errors,
    }, None, record_id


def inspect_payload(payload: Any, devices: list[SelectedDevice], fetched: datetime, snapshots, secret_values: tuple[str, ...]) -> dict:
    if not isinstance(payload, dict):
        return {"verdict": "unrecognized_response", "records": []}
    code = payload.get("err")
    if type(code) is int and -1 <= code <= 65535:
        vendor_code = code
    elif isinstance(code, str) and re.fullmatch(r"[0-9]{1,5}", code):
        vendor_code = int(code)
    else:
        vendor_code = None
    if vendor_code != 0:
        return {"verdict": "rate_limit_or_auth_stop" if vendor_code == 13 else "vendor_error_stop",
                "vendor_code": vendor_code, "records": []}
    secrets = (*secret_values, *(v for d in devices for v in (d.pn, d.sn)))
    schema, groups = _groups(payload.get("dat"))
    if schema == "unknown" or not 1 <= len(groups) <= 2:
        return {"verdict": "unrecognized_or_incomplete_layout", "vendor_code": 0,
                "schema": schema, "record_groups": len(groups), "records": []}
    records, failures, ids = [], [], []
    for group in groups:
        record, failure, measurement_id = _inspect_group(group, devices, secrets, fetched, snapshots)
        if failure:
            failures.append(failure)
        if record:
            records.append(record)
            ids.append(measurement_id)
    labels = [r["device"] for r in records]
    if len(labels) != len(set(labels)):
        failures.append("duplicate_device")
    if len(ids) == 2 and ids[0] is not None and ids[0] == ids[1]:
        failures.append("duplicate_measurement_id")
    passed = len(records) == 2 and len(set(labels)) == 2 and not failures and all(not r["issues"] for r in records)
    return {"verdict": "two_complete_records_candidate" if passed else "incomplete_or_unvalidated",
            "vendor_code": 0, "schema": schema, "record_groups": len(groups), "records": records,
            "issues": failures}


def eligibility(coordinator, latch: ProbeLatch, now: float | None = None) -> list[str]:
    now = time.monotonic() if now is None else now
    api = coordinator.api
    reasons = ["already_consumed_for_core_process"] if latch.used else []
    reasons.extend(coordinator._batch_probe_window.reasons(now))
    if not healthy_cycle(coordinator, coordinator.data):
        reasons.append("ordinary_telemetry_not_healthy")
    if not getattr(coordinator, "last_update_success", False):
        reasons.append("coordinator_not_successful")
    if coordinator._force_primary_refresh or coordinator._force_extended_refresh:
        reasons.append("ordinary_refresh_pending")
    if api._api_url != HTTPS_URL or not HTTPS_URL.startswith("https://"):
        reasons.append("https_not_established")
    if api._login_lock.locked():
        reasons.append("authentication_busy")
    if (
        not isinstance(api._token, str) or not api._token
        or not isinstance(api._secret, str) or not api._secret
        or now + TOKEN_MARGIN_SECONDS > api._token_valid_until
    ):
        reasons.append("authorization_absent_or_near_expiry")
    if now - api._probe_last_fault_at < STABLE_SECONDS:
        reasons.append("recent_ordinary_cloud_error")
    if now - max(api._probe_last_protected_fault_at, api._probe_last_login_at) < PROTECTED_COOLDOWN_SECONDS:
        reasons.append("recent_cloud_error_or_login")
    if now < api._probe_retry_not_before:
        reasons.append("retry_after_active")
    try:
        devices = selected_devices(coordinator)
    except (AttributeError, TypeError, ValueError):
        reasons.append("device_identity_or_timezone_not_verified")
    else:
        # The cached detail exchange timestamp is not its measurement time.
        # Require a fresh, matching detail measurement at the final admission.
        current = datetime.now(UTC)
        for device in devices:
            detail = coordinator.extended_values.get(device.pn, {})
            sample = _timestamp(detail.get("timestamp"), device.offset)
            if (
                not fresh(sample, current)
                or _identity_text(detail.get("sn")) != device.sn
                or str(detail.get("model", "")).strip().casefold() != "line mode"
            ):
                reasons.append("ordinary_detail_sample_not_fresh_or_identified")
                break
    # Reject configured HTTP proxies rather than silently choose another path.
    if getattr(api._session, "_default_proxy", None) is not None or not hasattr(api._session, "connector"):
        reasons.append("shared_transport_not_verified")
    return reasons


async def async_single_get(api, devices, snapshots, create_session, attempt: Attempt) -> dict:
    """No login, retry, redirects, HTTP fallback, logs or coordinator writes."""
    started = datetime.now(UTC)
    start = time.monotonic()
    report: dict[str, Any] = {"action": ACTION, "http_started_at_utc": started.isoformat(), "http_status": None,
                              "attempts": 0, "response_bytes": 0}
    session = None
    try:
        if api._api_url != HTTPS_URL or api._login_lock.locked():
            report["verdict"] = "transport_or_auth_not_ready"
            return report
        token, secret = api._token, api._secret
        if not token or not secret or time.monotonic() + TOKEN_MARGIN_SECONDS > api._token_valid_until:
            report["verdict"] = "authorization_no_longer_valid"
            return report
        group = ";".join(d.tuple_string for d in devices)
        salt = api._salt()
        base = api._base(ACTION, [("device", group)])
        sign = _sha1(f"{salt}{secret}{token}{base}")
        url = URL(f"{HTTPS_URL}?sign={sign}&salt={salt}&token={_encoded(token)}{base}", encoded=True)
        session = create_session(attempt.middleware)
        # Shared connector, isolated ClientSession. Do NOT mutate shared session.
        # Fail closed if runtime no longer supports both retry controls.
        if (session is api._session or session.connector is not api._session.connector
            or session.connector_owner or type(getattr(session, "_retry_connection", None)) is not bool
            or getattr(session, "trust_env", None) != api._session.trust_env):
            report["verdict"] = "session_isolation_not_verified"
            return report
        session._retry_connection = False
        if session._retry_connection is not False:
            report["verdict"] = "retry_guard_not_verified"
            return report
        if attempt.middleware not in getattr(session, "_middlewares", ()):
            report["verdict"] = "middleware_guard_not_verified"
            return report
        # The existing token is read in its original process, never exported.
        # Recheck after constructing the session; no await before GET.
        if api._token != token or api._secret != secret or api._login_lock.locked() or time.monotonic() + TOKEN_MARGIN_SECONDS > api._token_valid_until:
            report["verdict"] = "authorization_changed"
            return report
        async with asyncio.timeout(TIMEOUT):
            async with session.get(url, allow_redirects=False, ssl=True,
                                   timeout=aiohttp.ClientTimeout(total=TIMEOUT),
                                   headers={"Accept-Encoding": "identity", "Connection": "close"}) as response:
                report["http_status"] = response.status
                report["retry_after_present"] = "Retry-After" in response.headers
                if response.headers.get("Retry-After", "").isdigit():
                    report["retry_after_seconds"] = min(int(response.headers["Retry-After"][:9]), 10**9)
                if response.status == 429 or report["retry_after_present"]:
                    report["verdict"] = "rate_limit_stop"
                    return report
                if response.status != 200:
                    report["verdict"] = "http_error_stop"
                    return report
                if response.headers.get("Content-Encoding", "identity").lower() != "identity":
                    report["verdict"] = "unrecognized_content_encoding"
                    return report
                body = bytearray()
                async for part in response.content.iter_chunked(16384):
                    if len(body) + len(part) > MAX_BYTES:
                        report["response_bytes"] = len(body) + len(part)
                        report["verdict"] = "response_size_limit"
                        return report
                    body.extend(part)
                fetched = datetime.now(UTC)
                report["response_bytes"] = len(body)
                report["http_fetched_at_utc"] = fetched.isoformat()
                try:
                    # Reject duplicate JSON keys rather than silently discard one.
                    def pairs_hook(pairs):
                        out = {}
                        for k, v in pairs:
                            if k in out:
                                raise ValueError("duplicate_json_key")
                            out[k] = v
                        return out
                    payload = json.loads(body, object_pairs_hook=pairs_hook)
                    report.update(inspect_payload(payload, devices, fetched, snapshots, (token, secret, sign)))
                except (ValueError, TypeError, RecursionError, OverflowError):
                    report["verdict"] = "invalid_response_stop"
    except asyncio.CancelledError:
        # Caller owns the latch; budget remains consumed on cancellation.
        raise
    except TimeoutError:
        report["verdict"] = "timeout_stop"
    except Exception:
        # No exception text or raw payloads: they may contain signed URLs.
        report["verdict"] = "transport_or_runtime_error_stop"
    finally:
        if session is not None and session is not api._session:
            # HA helper owns the connector. Detach the private session only.
            try:
                session.detach()
            except Exception:
                report["verdict"] = "session_cleanup_error_stop"
        report["attempts"] = attempt.attempts
        report["elapsed_seconds"] = round(time.monotonic() - start, 3)
        report["http_finished_at_utc"] = datetime.now(UTC).isoformat()
    return report


async def async_probe(coordinator, latch: ProbeLatch, execute: bool, create_session) -> dict:
    """Check-only or explicit one-shot. Never queue while normal polling works."""
    gate = coordinator._batch_probe_gate
    if gate.locked():
        return {"verdict": "blocked", "attempts": 0, "reasons": ["ordinary_poll_or_probe_in_progress"]}
    async with gate:
        reasons = eligibility(coordinator, latch)
        if reasons:
            return {"verdict": "blocked", "attempts": 0, "reasons": reasons}
        if not execute:
            return {"verdict": "ready_check_only", "attempts": 0, "stable_cycles": coordinator._batch_probe_window.cycles}
        devices = selected_devices(coordinator)
        snapshots = dict(coordinator.data)
        latch.used = True  # before any network work, no reset on error
        coordinator._batch_probe_active = True
        attempt = Attempt()
        try:
            report = await async_single_get(coordinator.api, devices, snapshots, create_session, attempt)
            latch.last_result = report
            return report
        except asyncio.CancelledError:
            latch.last_result = {"verdict": "cancelled_stop", "attempts": attempt.attempts}
            raise
        finally:
            coordinator._batch_probe_active = False
