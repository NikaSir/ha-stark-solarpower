"""HA admin service adapter for the non-production A3 candidate."""
from __future__ import annotations

import aiohttp
import probatio as vol

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.aiohttp_client import async_create_clientsession
from homeassistant.helpers.service import async_register_admin_service

from .batch_probe import CONFIRMATION, ProbeLatch, async_probe
from .const import DOMAIN

SERVICE = "diagnostic_batch_probe_a3"
LATCH_KEY = "diagnostic_batch_probe_a3_latch"
SCHEMA = vol.Schema(
    {
        vol.Optional("execute", default=False): bool,
        vol.Optional("confirmation", default=""): vol.In(("", CONFIRMATION)),
    },
    extra=vol.PREVENT_EXTRA,
)


def async_register_batch_probe(hass: HomeAssistant) -> None:
    """Register one admin-only, response-only action; no execution on setup."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    latch = domain_data.setdefault(LATCH_KEY, ProbeLatch())
    if hass.services.has_service(DOMAIN, SERVICE):
        return

    async def handle(call: ServiceCall) -> dict:
        if call.context.user_id is None:
            raise ServiceValidationError("Diagnostic requires an explicit admin user context")
        execute = call.data["execute"]
        if execute and call.data["confirmation"] != CONFIRMATION:
            raise ServiceValidationError("Separate explicit A3 confirmation required")
        entries = hass.config_entries.async_entries(DOMAIN)
        if len(entries) != 1 or entries[0].state != ConfigEntryState.LOADED:
            return {"verdict": "blocked", "attempts": 0, "reasons": ["exactly_one_loaded_entry_required"]}
        # Include uninitialized flows: the authentication step may be awaiting
        # I/O before its first form is returned. Options flows are keyed by ID.
        entry = entries[0]
        flow = getattr(hass.config_entries, "flow", None)
        options = getattr(hass.config_entries, "options", None)
        try:
            if (
                flow is None or options is None
                or flow.async_progress_by_handler(DOMAIN, include_uninitialized=True)
                or options.async_progress_by_handler(entry.entry_id, include_uninitialized=True)
            ):
                return {"verdict": "blocked", "attempts": 0, "reasons": ["config_or_auth_flow_not_excluded"]}
        except (AttributeError, TypeError):
            return {"verdict": "blocked", "attempts": 0, "reasons": ["config_or_auth_flow_not_excluded"]}
        coordinator = entry.runtime_data

        def create_session(middleware):
            # Reuse HA's verified default connector, not its shared mutable
            # ClientSession. No vendor login, proxy override or cookie reuse.
            return async_create_clientsession(
                hass,
                verify_ssl=True,
                auto_cleanup=False,
                connector_owner=False,
                cookie_jar=aiohttp.DummyCookieJar(),
                auto_decompress=False,
                trust_env=coordinator.api._session.trust_env,
                middlewares=(middleware,),
            )

        return await async_probe(coordinator, latch, execute, create_session)

    async_register_admin_service(
        hass, DOMAIN, SERVICE, handle, schema=SCHEMA, supports_response=SupportsResponse.ONLY
    )
