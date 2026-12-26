"""Experimental, read-only NUT transport. Not yet wired to HA runtime setup.

The NUT server is a local, trusted data source, not a physical sample clock.
This module intentionally has no dependency on the cloud API or HA, and no
methods for authenticating, controlling, configuring, or shutting down UPSes.
"""

from __future__ import annotations

import asyncio
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from math import isfinite
import re
import shlex
from types import MappingProxyType

_MAX_LINE = 8192
_MAX_ROWS = 1024
_MAX_BYTES = 256 * 1024
_ALIAS = re.compile(r"[A-Za-z0-9_.-]{1,128}\Z")
_VAR_NAME = re.compile(r"[A-Za-z0-9_.-]{1,128}\Z")

# Same units and meaning as the existing primary entity descriptions. The
# transport does not synthesize missing readings or copy any cloud cache.
_COMMON_FIELDS = {
    "input.voltage": "bt_mains_voltage",
    "input.frequency": "bt_mains_frequency",
    "output.voltage": "bt_output_voltage",
    "output.frequency": "bt_output_frequency",
    "ups.load": "bt_output_load_percent",
    "battery.voltage": "bt_battery_voltage",
}
# Semantics or calibration still need live parity acceptance. In particular
# NUT battery.runtime is seconds, not the vendor RAW duration in minutes.
_UNVALIDATED_FIELDS = ("battery.charge", "battery.runtime", "output.current", "ups.temperature")


class NutError(Exception):
    """Sanitized failure; raw replies, hostnames and identities are not logged."""

    code = "protocol_error"


class NutIdentityError(NutError):
    """The configured physical device cannot be confidently attributed."""

    code = "identity_mismatch"


class NutServerError(NutError):
    """Known NUT server error with a bounded safe code."""

    def __init__(self, code: str) -> None:
        self.code = code
        super().__init__(code)


@dataclass(frozen=True, slots=True)
class NutBinding:
    """Explicit mapping from existing Stark PN to an independently pinned NUT UPS.

    A serial is preferred. If none is reported, an operator-verified configured
    USB busport plus firmware match is the experimental fallback. It must not be
    mistaken for a proven physical serial or an attestation of USB topology.
    """

    pn: str
    alias: str
    serial: str | None = None
    busport: str | None = None
    firmware: str | None = None

    def __post_init__(self) -> None:
        if not isinstance(self.pn, str) or not self.pn.strip():
            raise ValueError("An existing Stark PN is required")
        if not isinstance(self.alias, str) or not _ALIAS.fullmatch(self.alias):
            raise ValueError("Invalid NUT alias")
        for value in (self.serial, self.busport, self.firmware):
            if value is not None and (
                not isinstance(value, str) or not value.strip() or value != value.strip()
            ):
                raise ValueError("Invalid identity pin")
        if self.serial is not None:
            if self.busport is not None or self.firmware is not None:
                raise ValueError("Select exactly one identity pin strategy")
        elif not (self.busport and self.firmware):
            raise ValueError("Serial or configured busport and firmware required")

    @property
    def fingerprint(self) -> tuple[str, ...]:
        """Used for duplicate pin rejection, not as the entity unique ID."""
        if self.serial is not None:
            return ("serial", self.serial)
        assert self.busport is not None and self.firmware is not None
        return ("configured_port_firmware", self.busport, self.firmware)

    def verify(self, variables: Mapping[str, str]) -> str:
        """Fail closed on missing/conflicting identity evidence on every poll."""
        serials = {
            value.strip()
            for key in ("device.serial", "ups.serial")
            if (value := variables.get(key)) and value.strip()
        }
        if len(serials) > 1:
            raise NutIdentityError("Conflicting NUT serials")
        if self.serial is not None:
            if serials != {self.serial}:
                raise NutIdentityError("NUT identity does not match the pin")
            return "serial"
        if serials or (
            variables.get("driver.parameter.busport") != self.busport
            or variables.get("ups.firmware") != self.firmware
        ):
            raise NutIdentityError("NUT fallback identity does not match the pin")
        return "configured_port_firmware"


@dataclass(frozen=True, slots=True)
class NutObservation:
    """A complete accepted NUT response, with explicitly separate time semantics."""

    pn: str
    observed_at: datetime
    identity_method: str
    raw_status: str | None
    values: Mapping[str, float | str]
    diagnostic_values: Mapping[str, float | str]
    # The NUT LIST VAR cache has no verified physical measurement timestamp.
    measurement_at: datetime | None = None

    def recent(self, now: datetime, max_age: timedelta) -> bool:
        """Check observation age only; it is not the age of the UPS measurement."""
        return timedelta(0) <= now - self.observed_at <= max_age


@dataclass(frozen=True, slots=True)
class NutPollResult:
    """Current result only; rejected responses never carry cached operational data."""

    observation: NutObservation | None = None
    error: str | None = None


def _number(raw: str | None, *, signed: bool = False) -> float | None:
    try:
        value = float(raw) if raw is not None else float("nan")
    except (TypeError, ValueError, OverflowError):
        return None
    return value if isfinite(value) and (signed or value >= 0) else None


def _mode(status: str | None) -> str | None:
    """Map only positively identified source modes; never infer active Fault Mode.

    NUT status is a set of flags. Alarm, low battery, etc. are not vendor modes.
    OFF means output off, not necessarily the Stark Shutdown or Standby mode.
    """
    flags = set((status or "").split())
    if flags & {"OFF", "FSD"} or {"OL", "OB"} <= flags:
        return None
    if "BYPASS" in flags:
        return None if "OB" in flags else "Bypass Mode"
    if "OB" in flags:
        return "Battery Mode"
    if "OL" in flags:
        return "Line Mode"
    return None


def normalize(
    binding: NutBinding, variables: Mapping[str, str], observed_at: datetime,
) -> NutObservation:
    """Match identity before attributing any field to the existing Stark PN."""
    if observed_at.tzinfo is None or observed_at.utcoffset() is None:
        raise ValueError("Observation time must be timezone aware")
    identity_method = binding.verify(variables)
    values: dict[str, float | str] = {}
    diagnostics: dict[str, float | str] = {}
    for nut_key, stark_key in _COMMON_FIELDS.items():
        value = _number(variables.get(nut_key))
        if value is not None:
            values[stark_key] = value
    for key in _UNVALIDATED_FIELDS:
        value = _number(variables.get(key), signed=key == "ups.temperature")
        if value is not None and (key != "battery.charge" or value <= 100):
            diagnostics[key] = value
    firmware = variables.get("ups.firmware")
    if firmware and re.fullmatch(r"[A-Za-z0-9._+-]{1,64}", firmware):
        diagnostics["ups.firmware"] = firmware
    status = variables.get("ups.status")
    mode = _mode(status)
    if mode is not None:
        values["bt_model"] = mode
    return NutObservation(
        pn=binding.pn,
        observed_at=observed_at.astimezone(UTC),
        identity_method=identity_method,
        raw_status=status,
        values=MappingProxyType(values),
        diagnostic_values=MappingProxyType(diagnostics),
    )


async def _read_list(
    reader: asyncio.StreamReader, alias: str,
) -> dict[str, str]:
    """Parse a bounded LIST VAR frame, without accepting partial/wrong-device data."""
    size = 0

    async def line() -> str:
        nonlocal size
        try:
            raw = await reader.readline()
            size += len(raw)
            if (
                not raw.endswith(b"\n")
                or len(raw) > _MAX_LINE
                or size > _MAX_BYTES
            ):
                raise NutError("Incomplete or oversized NUT response")
            decoded = raw.decode("utf-8").rstrip("\r\n")
        except (ValueError, UnicodeError) as err:
            raise NutError("Malformed NUT response") from err
        if "\x00" in decoded:
            raise NutError("Malformed NUT response")
        if decoded.startswith("ERR "):
            parts = decoded.split(maxsplit=2)
            if len(parts) < 2:
                raise NutError("Malformed NUT error")
            server_code = parts[1]
            code = {
                "DATA-STALE": "data_stale",
                "DRIVER-NOT-CONNECTED": "driver_unavailable",
                "UNKNOWN-UPS": "unknown_ups",
                "ACCESS-DENIED": "access_denied",
            }.get(server_code, "server_error")
            raise NutServerError(code)
        return decoded

    if await line() != f"BEGIN LIST VAR {alias}":
        raise NutError("Invalid NUT list header")
    result: dict[str, str] = {}
    for _ in range(_MAX_ROWS + 1):
        row = await line()
        if row == f"END LIST VAR {alias}":
            return result
        try:
            prefix, device, key, value = shlex.split(row, posix=True)
        except ValueError as err:
            raise NutError("Malformed NUT variable row") from err
        if (
            prefix != "VAR" or device != alias or not _VAR_NAME.fullmatch(key)
            or key in result or len(result) >= _MAX_ROWS
        ):
            raise NutError("Invalid or duplicate NUT variable row")
        result[key] = value
    raise NutError("Too many NUT variables")


class NutBackend:
    """Bounded asynchronous NUT client, polling only explicitly mapped UPSes.

    No autodiscovery-based reassignment, credentials, subscriptions, control
    commands or background tasks. The caller owns scheduling and lifecycle.
    Use only an already trusted local NUT server; never expose NUT to WAN.
    """

    def __init__(
        self, host: str, bindings: Sequence[NutBinding], *,
        port: int = 3493, timeout: float = 5.0,
    ) -> None:
        if not isinstance(host, str) or not host.strip() or host != host.strip():
            raise ValueError("Explicit local NUT host required")
        if type(port) is not int or not 1 <= port <= 65535:
            raise ValueError("Invalid port")
        if not isfinite(timeout) or not 0.01 <= timeout <= 30:
            raise ValueError("Invalid timeout")
        bindings = tuple(bindings)
        if not 1 <= len(bindings) <= 16:
            raise ValueError("Map one to sixteen UPSes")
        for keys in (
            [b.pn for b in bindings],
            [b.alias for b in bindings],
            [b.fingerprint for b in bindings],
        ):
            if len(set(keys)) != len(bindings):
                raise ValueError("Duplicate NUT device mapping")
        fallback_ports = [b.busport for b in bindings if b.serial is None]
        if len(set(fallback_ports)) != len(fallback_ports):
            raise ValueError("Duplicate configured USB port")
        self.host = host
        self.port = port
        self.timeout = timeout
        self.bindings = bindings
        self._lock = asyncio.Lock()

    async def _poll_one(self, binding: NutBinding) -> NutPollResult:
        writer: asyncio.StreamWriter | None = None
        try:
            async with asyncio.timeout(self.timeout):
                reader, writer = await asyncio.open_connection(
                    self.host, self.port, limit=_MAX_LINE,
                )
                # Only this constant read command may leave this module.
                writer.write(f"LIST VAR {binding.alias}\n".encode("ascii"))
                await writer.drain()
                variables = await _read_list(reader, binding.alias)
                observation = normalize(binding, variables, datetime.now(UTC))
                return NutPollResult(observation=observation)
        except TimeoutError:
            return NutPollResult(error="timeout")
        except OSError:
            return NutPollResult(error="connection_error")
        except NutError as err:
            return NutPollResult(error=err.code)
        finally:
            if writer is not None:
                writer.close()
                try:
                    async with asyncio.timeout(0.2):
                        await writer.wait_closed()
                except (OSError, TimeoutError):
                    pass

    async def poll(self) -> dict[str, NutPollResult]:
        """One isolated result per original PN; overlapping polls are serialized."""
        async with self._lock:
            semaphore = asyncio.Semaphore(2)

            async def limited(binding: NutBinding) -> NutPollResult:
                async with semaphore:
                    return await self._poll_one(binding)

            results = await asyncio.gather(*(limited(b) for b in self.bindings))
            return {b.pn: result for b, result in zip(self.bindings, results, strict=True)}
