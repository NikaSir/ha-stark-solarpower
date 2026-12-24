"""Run only in the isolated official Home Assistant 2026.12.3 image.

Uses real Core service registry, admin handler, flow managers and HA HTTP
session helper. Synthetic auth/UPS replies; no credentials or network I/O.
"""
from __future__ import annotations

import asyncio
from pathlib import Path
import tempfile
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import aiohttp
import probatio

from homeassistant import const
from homeassistant.config_entries import ConfigEntries, ConfigEntryState
from homeassistant.core import Context, HomeAssistant, SupportsResponse
from homeassistant.exceptions import ServiceValidationError, Unauthorized, UnknownUser
from homeassistant.helpers import aiohttp_client

from custom_components import stark_solarpower as integration
from custom_components.stark_solarpower import batch_probe_service as adapter
from custom_components.stark_solarpower.batch_probe import CONFIRMATION
from custom_components.stark_solarpower.const import DOMAIN

from test_batch_probe_a3 import coordinator, FakeResponse


async def expect_error(error, operation):
    try:
        await operation()
    except error:
        return
    raise AssertionError(f"Expected {error.__name__}")


async def main():
    assert const.__version__ == "2026.12.3", const.__version__
    assert aiohttp.__version__ == "3.14.5", aiohttp.__version__
    print(f"HA {const.__version__}, aiohttp {aiohttp.__version__}")
    with tempfile.TemporaryDirectory() as temp_dir:
        hass = HomeAssistant(str(Path(temp_dir)))
        hass.config_entries = ConfigEntries(hass, {})
        users = {"mock-admin": SimpleNamespace(is_admin=True),
                 "mock-member": SimpleNamespace(is_admin=False)}
        hass.auth = SimpleNamespace(
            async_get_user=AsyncMock(side_effect=users.get),
        )
        admin = Context(user_id="mock-admin")
        member = Context(user_id="mock-member")
        unknown = Context(user_id="mock-unknown")
        internal = Context()

        async def call(data=None, context=admin, response=True):
            return await hass.services.async_call(
                DOMAIN, adapter.SERVICE, data or {},
                blocking=True, return_response=response, context=context,
            )

        # A newly registered service cannot do network I/O or call a login.
        assert await integration.async_setup(hass, {})
        first_latch = hass.data[DOMAIN][adapter.LATCH_KEY]
        assert await integration.async_setup(hass, {})
        assert hass.data[DOMAIN][adapter.LATCH_KEY] is first_latch
        assert hass.services.supports_response(DOMAIN, adapter.SERVICE) == SupportsResponse.ONLY
        assert (await call())["reasons"] == ["exactly_one_loaded_entry_required"]
        await expect_error(Unauthorized, lambda: call(context=member))
        await expect_error(UnknownUser, lambda: call(context=unknown))
        await expect_error(ServiceValidationError, lambda: call(context=internal))
        await expect_error(ServiceValidationError, lambda: call(response=False))
        await expect_error(ServiceValidationError, lambda: call({"execute": True}))
        await expect_error(probatio.Invalid, lambda: call({"unexpected": "field"}))
        await expect_error(probatio.Invalid, lambda: call({"execute": "true"}))
        assert not first_latch.used
        print("PASS real HA admin/response-only/schema/default/no-entry behavior")

        # Use the real HA connector and session factories, but a resolver that
        # never needs zeroconf in the network-isolated test container.
        resolver = aiohttp.ThreadedResolver()
        with patch.object(aiohttp_client, "_async_get_or_create_resolver", return_value=resolver):
            shared = aiohttp_client.async_get_clientsession(hass)
            co = coordinator()
            co.api._session = shared
            entry = SimpleNamespace(entry_id="mock-config-entry", state=ConfigEntryState.LOADED,
                                    runtime_data=co)
            attempts = []
            initial_retry = shared._retry_connection

            def fake_get(session, url, **kwargs):
                # Run actual A3 admission middleware with synthetic error reply.
                # Calling the live HTTP client is forbidden.
                assert session is not shared
                assert session.connector is shared.connector
                assert not session.connector_owner
                assert session._retry_connection is False
                assert kwargs["allow_redirects"] is False and kwargs["ssl"] is True
                attempts.append(session)
                middleware = session._middlewares[-1]

                class Reply:
                    async def __aenter__(self):
                        async def handler(_):
                            return FakeResponse(429, headers={"Retry-After": "120"})
                        return await middleware(SimpleNamespace(method="GET", url=url), handler)

                    async def __aexit__(self, *_):
                        return False
                return Reply()

            with patch.object(hass.config_entries, "async_entries", return_value=[entry]), \
                 patch.object(aiohttp.ClientSession, "get", autospec=True, side_effect=fake_get):
                # Real flow managers default to no active flows; guards must
                # query both, even if a flow has not returned its initial form.
                with patch.object(hass.config_entries.flow, "async_progress_by_handler",
                                  return_value=[{"flow_id": "mock-auth-flow"}]) as flow:
                    assert (await call())["reasons"] == ["config_or_auth_flow_not_excluded"]
                    flow.assert_called_once_with(DOMAIN, include_uninitialized=True)
                with patch.object(hass.config_entries.options, "async_progress_by_handler",
                                  return_value=[{"flow_id": "mock-options-flow"}]) as options:
                    assert (await call())["reasons"] == ["config_or_auth_flow_not_excluded"]
                    options.assert_called_once_with(entry.entry_id, include_uninitialized=True)

                ready = await call()
                assert ready["verdict"] == "ready_check_only", ready
                assert ready["attempts"] == 0 and not attempts
                result = await call({"execute": True, "confirmation": CONFIRMATION})
                assert result["verdict"] == "rate_limit_stop", result
                assert result["attempts"] == 1 and len(attempts) == 1
                assert result["http_status"] == 429 and result["retry_after_seconds"] == 120
                assert attempts[0].closed
                assert shared._retry_connection is initial_retry and not shared.closed
                assert not shared.connector.closed
                stopped = await call({"execute": True, "confirmation": CONFIRMATION})
                assert "already_consumed_for_core_process" in stopped["reasons"], stopped
                assert stopped["attempts"] == 0 and len(attempts) == 1
                assert first_latch.used
                print("PASS real HA flow gate, session isolation, check-only and one-shot 429 stop (mock HTTP)")

            connector = shared.connector
            shared.detach()
            await connector.close()
            await resolver.close()
        await hass.async_block_till_done()
        hass.import_executor.shutdown(wait=True)


if __name__ == "__main__":
    asyncio.run(main())
