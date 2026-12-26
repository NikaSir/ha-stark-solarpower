"""Read-only local transport contract; tests never contact a real UPS."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
import importlib.util
from pathlib import Path
import sys
import unittest

PATH = Path(__file__).resolve().parents[1] / "custom_components/stark_solarpower/local_nut.py"
SPEC = importlib.util.spec_from_file_location("stark_local_nut_under_test", PATH)
assert SPEC and SPEC.loader
nut = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = nut
SPEC.loader.exec_module(nut)


def binding(pn="original-pn-1", alias="ups_a", **kwargs):
    return nut.NutBinding(pn=pn, alias=alias, **(kwargs or {"serial": "serial-a"}))


def vars_for(serial="serial-a", **overrides):
    return {
        "device.serial": serial,
        "ups.status": "OL",
        "input.voltage": "0",
        "output.voltage": "229.5",
        "ups.load": "12",
        "battery.voltage": "27.3",
        "battery.charge": "100",
        "battery.runtime": "900",
        "output.current": "0.0",
        "ups.temperature": "30.1",
        **overrides,
    }


def response(alias, variables):
    return (
        f"BEGIN LIST VAR {alias}\n"
        + "".join(f'VAR {alias} {key} "{value}"\n' for key, value in variables.items())
        + f"END LIST VAR {alias}\n"
    ).encode()


class NormalizationTests(unittest.TestCase):
    def test_identity_and_common_fields(self):
        now = datetime.now(UTC)
        obs = nut.normalize(binding(), vars_for(), now)
        self.assertEqual(obs.pn, "original-pn-1")
        self.assertEqual(obs.observed_at, now)
        self.assertIsNone(obs.measurement_at)
        self.assertEqual(obs.values["bt_mains_voltage"], 0)
        self.assertEqual(obs.values["bt_output_voltage"], 229.5)
        self.assertEqual(obs.values["bt_output_load_percent"], 12)
        self.assertEqual(obs.values["bt_battery_voltage"], 27.3)
        self.assertEqual(obs.values["bt_model"], "Line Mode")
        self.assertNotIn("bt_output_current", obs.values)
        self.assertNotIn("bt_battery_capacity", obs.values)
        self.assertNotIn("ext_battery_remain_time", obs.values)
        self.assertEqual(obs.diagnostic_values["battery.runtime"], 900)
        self.assertEqual(obs.diagnostic_values["battery.charge"], 100)
        self.assertEqual(obs.diagnostic_values["output.current"], 0)
        self.assertEqual(obs.diagnostic_values["ups.temperature"], 30.1)

    def test_invalid_missing_fields_are_not_zero(self):
        values = vars_for(**{"input.voltage": "NaN", "output.voltage": "-1",
                             "battery.voltage": "inf", "battery.charge": "101",
                             "ups.load": "", "ups.temperature": "-3.1"})
        obs = nut.normalize(binding(), values, datetime.now(UTC))
        for key in ("bt_mains_voltage", "bt_output_voltage", "bt_battery_voltage",
                    "bt_output_load_percent"):
            self.assertNotIn(key, obs.values)
        self.assertNotIn("battery.charge", obs.diagnostic_values)
        self.assertEqual(obs.diagnostic_values["ups.temperature"], -3.1)

    def test_modes_are_conservative(self):
        for status, expected in {
            "OL CHRG": "Line Mode", "OB LB DISCHRG": "Battery Mode",
            "OL BYPASS": "Bypass Mode", "OB OL": None, "OFF": None,
            "OB OFF": None, "OL FSD": None, "ALARM": None, "": None,
            "OB BYPASS": None, "OL ALARM": "Line Mode",
        }.items():
            with self.subTest(status=status):
                obs = nut.normalize(binding(), vars_for(**{"ups.status": status}), datetime.now(UTC))
                self.assertEqual(obs.values.get("bt_model"), expected)
                self.assertEqual(obs.raw_status, status)

    def test_serial_mismatch_missing_and_conflict_rejected(self):
        for values in (vars_for("different"), vars_for(""),
                       vars_for(**{"ups.serial": "different"})):
            with self.assertRaises(nut.NutIdentityError):
                nut.normalize(binding(), values, datetime.now(UTC))

    def test_port_pin_requires_both_values_and_is_not_serial(self):
        b = binding(serial=None, busport="port-a", firmware="firmware-a")
        values = vars_for("", **{"driver.parameter.busport": "port-a",
                                 "ups.firmware": "firmware-a"})
        obs = nut.normalize(b, values, datetime.now(UTC))
        self.assertEqual(obs.identity_method, "configured_port_firmware")
        for key in ("driver.parameter.busport", "ups.firmware"):
            with self.assertRaises(nut.NutIdentityError):
                nut.normalize(b, {**values, key: "wrong"}, datetime.now(UTC))

    def test_missing_identity_and_command_injection_rejected(self):
        for kwargs in ({"serial": None}, {"serial": None, "busport": "port-a"},
                       {"serial": " "}, {"serial": "serial-a", "busport": "port-a"}):
            with self.assertRaises(ValueError):
                binding(**kwargs)
        with self.assertRaises(ValueError):
            binding(alias="ups_a\nFSD ups_a")

    def test_duplicate_mapping_rejected(self):
        a = binding()
        for b in (binding(pn=a.pn, alias="ups_b", serial="serial-b"),
                  binding(pn="pn2", alias=a.alias, serial="serial-b"),
                  binding(pn="pn2", alias="ups_b", serial="serial-a")):
            with self.assertRaises(ValueError):
                nut.NutBackend("localhost", [a, b])

    def test_duplicate_fallback_port_rejected_even_with_different_firmware(self):
        a = binding(serial=None, busport="port-a", firmware="firmware-a")
        b = binding("pn2", "ups_b", serial=None, busport="port-a", firmware="firmware-b")
        with self.assertRaises(ValueError):
            nut.NutBackend("localhost", [a, b])

    def test_observation_age_not_device_age(self):
        now = datetime.now(UTC)
        obs = nut.normalize(binding(), vars_for(), now)
        self.assertTrue(obs.recent(now + timedelta(seconds=20), timedelta(seconds=30)))
        self.assertFalse(obs.recent(now + timedelta(seconds=31), timedelta(seconds=30)))
        self.assertFalse(obs.recent(now - timedelta(seconds=1), timedelta(seconds=30)))
        self.assertIsNone(obs.measurement_at)


class TransportTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.commands = []
        self.handlers = set()
        self.replies = {"ups_a": response("ups_a", vars_for()),
                        "ups_b": response("ups_b", vars_for("serial-b"))}
        async def handler(reader, writer):
            task = asyncio.current_task()
            self.handlers.add(task)
            try:
                line = await reader.readline()
                self.commands.append(line)
                alias = line.decode().strip().split()[-1]
                reply = self.replies[alias]
                if reply is None:
                    await reader.read()
                else:
                    writer.write(reply)
                    await writer.drain()
            finally:
                writer.close()
                await writer.wait_closed()
                self.handlers.discard(task)
        self.server = await asyncio.start_server(handler, "127.0.0.1", 0)
        self.port = self.server.sockets[0].getsockname()[1]
        self.backend = nut.NutBackend("127.0.0.1", [
            binding(), binding("original-pn-2", "ups_b", serial="serial-b")
        ], port=self.port, timeout=0.15)

    async def asyncTearDown(self):
        self.server.close()
        await self.server.wait_closed()
        if self.handlers:
            await asyncio.wait_for(asyncio.gather(*list(self.handlers)), 1)

    async def test_poll_two_only_list_var_and_stable_pn(self):
        result = await self.backend.poll()
        self.assertEqual(set(result), {"original-pn-1", "original-pn-2"})
        self.assertTrue(all(r.observation is not None for r in result.values()))
        self.assertCountEqual(self.commands, [b"LIST VAR ups_a\n", b"LIST VAR ups_b\n"])

    async def test_stale_is_isolated_and_recovery_does_not_reuse_sample(self):
        first = await self.backend.poll()
        self.assertIsNotNone(first["original-pn-1"].observation)
        self.replies["ups_a"] = b"ERR DATA-STALE\n"
        second = await self.backend.poll()
        self.assertIsNone(second["original-pn-1"].observation)
        self.assertEqual(second["original-pn-1"].error, "data_stale")
        self.assertIsNotNone(second["original-pn-2"].observation)
        self.replies["ups_a"] = response("ups_a", vars_for(**{"ups.status": "OB"}))
        third = await self.backend.poll()
        self.assertEqual(third["original-pn-1"].observation.values["bt_model"], "Battery Mode")
        self.assertIsNone(third["original-pn-1"].observation.measurement_at)

    async def test_swapped_ups_refuse_both(self):
        self.replies["ups_a"] = response("ups_a", vars_for("serial-b"))
        self.replies["ups_b"] = response("ups_b", vars_for("serial-a"))
        results = await self.backend.poll()
        self.assertTrue(all(r.error == "identity_mismatch" and r.observation is None
                            for r in results.values()))

    async def test_malformed_wrong_alias_duplicate_and_eof(self):
        for bad in (
            b"ERR \n",
            b"BEGIN LIST VAR ups_a\nVAR ups_a ups.status \"OL\x00\"\nEND LIST VAR ups_a\n",
            b'BEGIN LIST VAR ups_a\nVAR ups_b ups.status "OL"\nEND LIST VAR ups_a\n',
            b'BEGIN LIST VAR ups_a\nVAR ups_a ups.status "OL"\nVAR ups_a ups.status "OB"\nEND LIST VAR ups_a\n',
            b'BEGIN LIST VAR ups_a\nVAR ups_a ups.status "OL"\n',
            b'BEGIN LIST VAR ups_b\nEND LIST VAR ups_b\n',
            b'BEGIN LIST VAR ups_a\nVAR ups_a ups.status "OL\nEND LIST VAR ups_a\n',
        ):
            self.replies["ups_a"] = bad
            result = await self.backend.poll()
            self.assertEqual(result["original-pn-1"].error, "protocol_error")
            self.assertIsNotNone(result["original-pn-2"].observation)

    async def test_timeout_does_not_block_peer(self):
        self.replies["ups_a"] = None
        result = await self.backend.poll()
        self.assertEqual(result["original-pn-1"].error, "timeout")
        self.assertIsNotNone(result["original-pn-2"].observation)

    async def test_oversized_response_rejected(self):
        self.replies["ups_a"] = b'BEGIN LIST VAR ups_a\nVAR ups_a ups.status "' + b'a'*9000 + b'"\n'
        result = await self.backend.poll()
        self.assertEqual(result["original-pn-1"].error, "protocol_error")

    async def test_server_error_does_not_expose_raw_detail(self):
        self.replies["ups_a"] = b"ERR DRIVER-NOT-CONNECTED private-details\n"
        result = await self.backend.poll()
        self.assertEqual(result["original-pn-1"].error, "driver_unavailable")

    async def test_cancel_closes_socket(self):
        self.replies["ups_a"] = None
        task = asyncio.create_task(self.backend.poll())
        for _ in range(50):
            if b"LIST VAR ups_a\n" in self.commands:
                break
            await asyncio.sleep(.002)
        task.cancel()
        with self.assertRaises(asyncio.CancelledError):
            await task
        for _ in range(50):
            if not self.handlers:
                break
            await asyncio.sleep(.002)
        self.assertFalse(self.handlers)

if __name__ == "__main__":
    unittest.main()
