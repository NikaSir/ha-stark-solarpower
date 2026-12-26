"""Config flow for Stark SolarPower."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, datetime
import logging
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlowWithReload
from homeassistant.core import callback
from homeassistant.const import CONF_PASSWORD, CONF_USERNAME
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import (
    SolarPowerAuthError,
    SolarPowerConnectionError,
    SolarPowerNoDevicesError,
    StarkSolarPowerApi,
)
from .const import DOMAIN, LOCAL_STALE_AFTER
from .local_nut import NutBinding
from .transport_config import (
    CONF_BINDINGS, CONF_HOST, CONF_MODE, CONF_PORT, MODE_CLOUD,
    TRANSPORT_MODES, MappedDevice, TransportSettings, validate_local_host,
)

_LOGGER = logging.getLogger(__name__)

USER_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_USERNAME): str,
        vol.Required(CONF_PASSWORD): str,
    }
)


class StarkSolarPowerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Stark SolarPower."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> StarkTransportOptionsFlow:
        """Switch transports on the existing entry, not by creating another."""
        return StarkTransportOptionsFlow()

    async def _validate(self, username: str, password: str) -> None:
        """Validate credentials and confirm at least one device exists."""
        api = StarkSolarPowerApi(
            async_get_clientsession(self.hass),
            username,
            password,
        )
        await api.async_login()
        await api.async_discover_devices()

    async def async_step_user(
        self,
        user_input: dict[str, Any] | None = None,
    ) -> ConfigFlowResult:
        """Handle the initial setup step."""
        errors: dict[str, str] = {}

        if user_input is not None:
            username = user_input[CONF_USERNAME].strip()
            password = user_input[CONF_PASSWORD]

            await self.async_set_unique_id(username.casefold())
            self._abort_if_unique_id_configured()

            try:
                await self._validate(username, password)
            except SolarPowerAuthError:
                errors["base"] = "invalid_auth"
            except SolarPowerNoDevicesError:
                errors["base"] = "no_devices"
            except SolarPowerConnectionError:
                errors["base"] = "cannot_connect"
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Unexpected Stark SolarPower setup error")
                errors["base"] = "unknown"
            else:
                return self.async_create_entry(
                    title=f"Stark SolarPower · {username}",
                    data={
                        CONF_USERNAME: username,
                        CONF_PASSWORD: password,
                    },
                )

        return self.async_show_form(
            step_id="user",
            data_schema=USER_SCHEMA,
            errors=errors,
        )

    async def async_step_reauth(
        self,
        entry_data: Mapping[str, Any],
    ) -> ConfigFlowResult:
        """Start reauthentication."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self,
        user_input: dict[str, Any] | None = None,
    ) -> ConfigFlowResult:
        """Confirm a new password."""
        errors: dict[str, str] = {}
        entry = self._get_reauth_entry()

        if user_input is not None:
            password = user_input[CONF_PASSWORD]
            try:
                await self._validate(entry.data[CONF_USERNAME], password)
            except SolarPowerAuthError:
                errors["base"] = "invalid_auth"
            except SolarPowerConnectionError:
                errors["base"] = "cannot_connect"
            except SolarPowerNoDevicesError:
                errors["base"] = "no_devices"
            else:
                return self.async_update_reload_and_abort(
                    entry,
                    data={**entry.data, CONF_PASSWORD: password},
                )

        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema({vol.Required(CONF_PASSWORD): str}),
            errors=errors,
            description_placeholders={
                "username": entry.data[CONF_USERNAME],
            },
        )

class StarkTransportOptionsFlow(OptionsFlowWithReload):
    """Explicit, verified migration of existing device identities."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            self._mode = user_input[CONF_MODE]
            if self._mode == MODE_CLOUD:
                return self.async_create_entry(
                    title="", data=TransportSettings().as_options(self.config_entry.options)
                )
            runtime = getattr(self.config_entry, "runtime_data", None)
            devices = getattr(runtime, "devices", None)
            if not devices:
                return self.async_abort(reason="transport_no_devices")
            self._devices = list(devices.values())
            self._mapped: list[MappedDevice] = []
            return await self.async_step_nut_endpoint()
        current = self.config_entry.options.get(CONF_MODE, MODE_CLOUD)
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({
                vol.Required(CONF_MODE, default=current if current in TRANSPORT_MODES else MODE_CLOUD):
                    vol.In(TRANSPORT_MODES),
            }),
        )

    async def async_step_nut_endpoint(
        self, user_input: dict[str, Any] | None = None,
    ) -> ConfigFlowResult:
        errors = {}
        if user_input is not None:
            try:
                self._host = validate_local_host(user_input[CONF_HOST])
                self._port = user_input[CONF_PORT]
                if type(self._port) is not int or not 1 <= self._port <= 65535:
                    raise ValueError("Invalid port")
            except (TypeError, ValueError):
                errors["base"] = "invalid_nut_endpoint"
            else:
                return await self.async_step_nut_binding()
        previous = self.config_entry.options
        return self.async_show_form(
            step_id="nut_endpoint", errors=errors,
            data_schema=vol.Schema({
                vol.Required(CONF_HOST, default=(user_input or previous).get(CONF_HOST, "")): str,
                vol.Required(CONF_PORT, default=(user_input or previous).get(CONF_PORT, 3493)):
                    vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
            }),
        )

    async def async_step_nut_binding(
        self, user_input: dict[str, Any] | None = None,
    ) -> ConfigFlowResult:
        errors = {}
        device = self._devices[len(self._mapped)]
        if user_input is not None:
            try:
                candidate = MappedDevice(device, NutBinding(
                    pn=device.pn, alias=user_input["alias"].strip(),
                    serial=(user_input.get("serial") or "").strip() or None,
                    busport=(user_input.get("busport") or "").strip() or None,
                    firmware=(user_input.get("firmware") or "").strip() or None,
                ))
                # Validate collisions before advancing to the next device.
                TransportSettings.create(
                    self._mode, self._host, self._port, [*self._mapped, candidate]
                )
            except (KeyError, TypeError, ValueError):
                errors["base"] = "invalid_nut_binding"
            else:
                self._mapped.append(candidate)
                if len(self._mapped) == len(self._devices):
                    return await self.async_step_nut_confirm()
                return await self.async_step_nut_binding()
        previous = {}
        for row in self.config_entry.options.get(CONF_BINDINGS, []):
            if isinstance(row, dict) and isinstance(row.get("binding"), dict):
                if row["binding"].get("pn") == device.pn:
                    previous = row["binding"]
                    break
        default = user_input or previous
        return self.async_show_form(
            step_id="nut_binding", errors=errors,
            description_placeholders={"device": device.name, "pn": device.pn},
            data_schema=vol.Schema({
                vol.Required("alias", default=default.get("alias") or ""): str,
                vol.Optional("serial", default=default.get("serial") or ""): str,
                vol.Optional("busport", default=default.get("busport") or ""): str,
                vol.Optional("firmware", default=default.get("firmware") or ""): str,
            }),
        )

    async def async_step_nut_confirm(
        self, user_input: dict[str, Any] | None = None,
    ) -> ConfigFlowResult:
        errors = {}
        if user_input is not None:
            if user_input.get("confirmed") is not True:
                errors["base"] = "nut_confirmation_required"
            else:
                settings = TransportSettings.create(
                    self._mode, self._host, self._port, self._mapped
                )
                results = await settings.backend().poll()
                # Validate each device, without touching cloud or accepting
                # partial identity. Do not write options on a failed check.
                required = {
                    "bt_mains_voltage", "bt_output_voltage", "bt_output_load_percent",
                    "bt_battery_voltage", "bt_model",
                }
                if all(
                    (result := results.get(mapped.device.pn)) is not None
                    and result.observation is not None
                    and result.observation.pn == mapped.device.pn
                    and result.observation.recent(datetime.now(UTC), LOCAL_STALE_AFTER)
                    and required <= result.observation.values.keys()
                    for mapped in self._mapped
                ):
                    return self.async_create_entry(
                        title="", data=settings.as_options(self.config_entry.options)
                    )
                errors["base"] = "nut_verification_failed"
        return self.async_show_form(
            step_id="nut_confirm", errors=errors,
            description_placeholders={"count": str(len(self._mapped))},
            data_schema=vol.Schema({vol.Required("confirmed", default=False): bool}),
        )
