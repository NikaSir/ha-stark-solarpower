"""D004: render restored HA event timestamps, not state metadata changes."""
from pathlib import Path
import subprocess
import unittest

class EventPanelTests(unittest.TestCase):
    def test_production_bundle(self):
        subprocess.run(["node", str(Path(__file__).with_name("stark_events_beta018.mjs"))], check=True)
