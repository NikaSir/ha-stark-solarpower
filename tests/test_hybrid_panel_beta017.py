"""D003: separate NUT observations from legacy cloud measurements."""
from pathlib import Path
import subprocess
import unittest
from datetime import UTC, datetime, timedelta
from test_local_transport_d002 import api, helpers, nut, mapped

class HybridPanelTests(unittest.TestCase):
    def test_local_panel_values_limited_to_fresh_source(self):
        now = datetime.now(UTC)
        from dataclasses import replace
        sample = api.StarkDeviceSnapshot(mapped("a").device, {}, None, now,
            source="local", connection_mode="hybrid", local_connected=True,
            local_observed_at=now, local_diagnostics={
                "battery.charge": 0.0, "battery.runtime": 7200.0,
                "ups.temperature": 29.5, "output.current": 0.0,
                "battery.packs": 99, "ups.firmware": "01.02",
            })
        self.assertEqual(helpers.local_panel_values(sample, now=now), {
            "battery.charge": 0.0, "battery.runtime": 7200.0,
            "ups.temperature": 29.5, "output.current": 0.0, "ups.firmware": "01.02",
        })
        for s in (replace(sample, source="cloud"), replace(sample, source="none"),
                  replace(sample, local_connected=False), replace(sample, available=False),
                  replace(sample, local_observed_at=now - timedelta(seconds=31)),
                  replace(sample, local_observed_at=now + timedelta(seconds=1))):
            self.assertEqual(helpers.local_panel_values(s, now=now), {})
        invalid = replace(sample, local_diagnostics={"battery.charge": 101, "battery.runtime": -1,
                  "ups.firmware": "<script>", "ups.temperature": float("nan")})
        self.assertEqual(helpers.local_panel_values(invalid, now=now), {})

    def test_firmware_is_diagnostic_not_vendor_data(self):
        now = datetime.now(UTC)
        observation = nut.normalize(nut.NutBinding("a", "a", serial="demo"),
            {"device.serial": "demo", "ups.firmware": "01.02", "ups.status": "OL"}, now)
        self.assertEqual(observation.diagnostic_values["ups.firmware"], "01.02")
        self.assertNotIn("ups.firmware", observation.values)
        self.assertNotIn("bt_battery_capacity", observation.values)

    def test_panel_bundle(self):
        subprocess.run(["node", str(Path(__file__).with_name("stark_hybrid_beta017.mjs"))], check=True)
