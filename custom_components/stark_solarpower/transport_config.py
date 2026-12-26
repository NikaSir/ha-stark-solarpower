"""Versioned, reversible transport options for an existing Stark config entry."""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import asdict, dataclass
import ipaddress
import re
from typing import Any

from .api import StarkDeviceInfo
from .local_nut import NutBackend, NutBinding

CONF_MODE = "transport_mode"
CONF_HOST = "nut_host"
CONF_PORT = "nut_port"
CONF_BINDINGS = "nut_bindings"
CONF_SCHEMA_VERSION = "nut_schema_version"
SCHEMA_VERSION = 1
MODE_CLOUD = "cloud"
MODE_LOCAL = "local"
MODE_HYBRID = "hybrid"
TRANSPORT_MODES = (MODE_CLOUD, MODE_LOCAL, MODE_HYBRID)


def validate_local_host(host: str) -> str:
    """Accept an explicit local address or local DNS name, not a URL/WAN target."""
    if not isinstance(host, str) or not host or host != host.strip():
        raise ValueError("Invalid local NUT host")
    try:
        addr = ipaddress.ip_address(host)
    except ValueError:
        if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9.-]{0,252}", host):
            raise ValueError("Invalid local NUT host") from None
        name = host.lower()
        if "." in name and not name.endswith((".local", ".lan", ".home.arpa")):
            raise ValueError("NUT requires a trusted local DNS name") from None
        # Reject malformed dotted-decimal strings that are not IPv4.
        if re.fullmatch(r"[0-9.]+", name):
            raise ValueError("Invalid local NUT address") from None
    else:
        if not (addr.is_private or addr.is_loopback or addr.is_link_local) or (
            addr.is_multicast or addr.is_unspecified
        ):
            raise ValueError("NUT requires a local address")
    return host


@dataclass(frozen=True, slots=True)
class MappedDevice:
    """Original cloud device identity plus independently validated local pin."""

    device: StarkDeviceInfo
    binding: NutBinding

    def __post_init__(self) -> None:
        d = self.device
        if d.pn != self.binding.pn or not all(
            isinstance(value, str) and value.strip() for value in (d.pn, d.name, d.sn)
        ):
            raise ValueError("Invalid original Stark identity")
        if type(d.devcode) is not int or type(d.devaddr) is not int:
            raise ValueError("Invalid original Stark device address")
        if d.timezone_offset is not None and (
            type(d.timezone_offset) is not int or abs(d.timezone_offset) > 86400
        ):
            raise ValueError("Invalid original Stark timezone")

    def as_options(self) -> dict[str, Any]:
        return {"device": asdict(self.device), "binding": asdict(self.binding)}


@dataclass(frozen=True, slots=True)
class TransportSettings:
    mode: str = MODE_CLOUD
    host: str | None = None
    port: int = 3493
    devices: tuple[MappedDevice, ...] = ()

    @classmethod
    def from_options(cls, options: Mapping[str, Any]) -> TransportSettings:
        """Old entries stay cloud-only; malformed opt-in must not fall back silently."""
        mode = options.get(CONF_MODE, MODE_CLOUD)
        if mode not in TRANSPORT_MODES:
            raise ValueError("Invalid transport mode")
        if mode == MODE_CLOUD:
            return cls()
        if options.get(CONF_SCHEMA_VERSION) != SCHEMA_VERSION:
            raise ValueError("Unsupported NUT binding schema")
        try:
            rows = options[CONF_BINDINGS]
            if not isinstance(rows, (list, tuple)):
                raise ValueError("NUT bindings must be a sequence")
            mapped = tuple(MappedDevice(
                StarkDeviceInfo(**row["device"]), NutBinding(**row["binding"])
            ) for row in rows)
            return cls.create(mode, options[CONF_HOST], options[CONF_PORT], mapped)
        except (KeyError, TypeError, ValueError, AttributeError) as err:
            raise ValueError("Invalid NUT transport configuration") from err

    @classmethod
    def create(
        cls, mode: str, host: str, port: int, devices: Sequence[MappedDevice],
    ) -> TransportSettings:
        if mode not in (MODE_LOCAL, MODE_HYBRID):
            raise ValueError("Invalid local transport mode")
        host = validate_local_host(host)
        result = cls(mode, host, port, tuple(devices))
        result.backend()  # Validate all mappings without I/O.
        return result

    def backend(self) -> NutBackend:
        if self.host is None:
            raise ValueError("Local backend is not configured")
        return NutBackend(self.host, [d.binding for d in self.devices], port=self.port)

    def as_options(self, previous: Mapping[str, Any]) -> dict[str, Any]:
        """Retain unrelated options and original cloud credentials/config entry."""
        options = {**previous, CONF_MODE: self.mode}
        if self.mode != MODE_CLOUD:
            options.update({
                CONF_SCHEMA_VERSION: SCHEMA_VERSION,
                CONF_HOST: self.host,
                CONF_PORT: self.port,
                CONF_BINDINGS: [d.as_options() for d in self.devices],
            })
        return options
