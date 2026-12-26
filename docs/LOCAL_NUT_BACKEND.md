# Stark local NUT backend — experimental milestone D001

Status: source-only experiment, **not an installable local-mode release**. Base:
`main` at `e67f69c241c7eb0ead46c112f722c7a5022bc006` (1.9.11-beta014,
UI 0.9.11-beta008). The independent cloud polling candidate beta015 / PR #100
is not part of this branch. Existing setup, config flow, manifest, coordinator,
panel and registered entities remain unchanged. No cloud requests or physical
UPS commands are sent by the new module. The experiment is not activated by
installing this source tree; no release or tag is needed for review.

## D001: implemented read-only protocol and normalization

`local_nut.py` is a standalone asynchronous client for an operator-specified
trusted local NUT server with explicit per-UPS bindings. It uses only NUT
`LIST VAR <alias>` over TCP; see the [NUT network protocol](https://networkupstools.org/docs/developer-guide.chunked/ar01s09.html).
It performs no LOGIN, SET, INSTCMD, FSD, UPS shutdown or other control operations.
No changes to USB drivers, NUT server configuration, network exposure or power
wiring are required for source tests. Do not expose the NUT port to the Internet.

- Connect/read deadline, bounded line, response and row counts; reject a missing
  terminator, wrong alias, duplicate variable, malformed response or NUT error.
- Serialize overlapping rounds; up to two independent per-UPS reads at a time.
  One UPS failure does not invalidate the other. Cancellation closes sockets.
- One result per original Stark PN; an error never returns an old observation.
  No cloud discovery, guessed identity or automatic reassignment.
- Every response is checked against an explicit serial pin. If no serial is
  present, the experimental fallback requires an operator-confirmed configured
  USB busport and firmware pin; a mismatch or newly observed serial rejects
  the attribution. This matches the driver's configuration evidence, **not**
  cryptographic identity or proof of immutable physical topology.
- Duplicate PN, alias and identity pins are rejected. Never use an ephemeral
  USB device number, /dev/hidraw index, or list order to assign history.

### Field contract (NUT cache observation, not physical measurement validity)

| NUT variable | Proposed existing Stark normalized field | Units / handling |
|---|---|---|
| input.voltage | bt_mains_voltage | V |
| input.frequency | bt_mains_frequency | Hz |
| output.voltage | bt_output_voltage | V |
| output.frequency | bt_output_frequency | Hz |
| ups.load | bt_output_load_percent | %, non-negative; overload >100 preserved |
| battery.voltage | bt_battery_voltage | V |
| ups.status | bt_model | Explicit OL / OB / BYPASS only; conflicting or OFF/FSD states unknown |
| battery.charge | diagnostic only | %, 0–100; calibration not accepted |
| battery.runtime | diagnostic only | seconds; **not** SolarPower RAW runtime in minutes |
| output.current | diagnostic only | A; zero with nonzero load requires field validation |
| ups.temperature | diagnostic only | °C; match actual internal probe semantics before mapping |
| Other fields | absent | Never infer bus voltages, charger/PFC/ambient temperature or explicit Fault Mode |

Valid numeric zero is preserved. Missing, invalid, nonfinite or negative
nonnegative measurements are omitted rather than replaced by zero. The full
UPS status string is kept independently; status flags such as ALARM/LB/RB do
not synthesize Stark Fault Mode. Receipt time is `observed_at`. An accepted
NUT response means the server returned a valid frame not marked stale, not that
the UPS physically measured each value at receipt time. `measurement_at`
remains None. `recent` checks observation age, not physical sample age.
Do not pass receipt time into `StarkDeviceSnapshot.cloud_timestamp`.

## D002: coordinator and config-entry work (not yet implemented)

1. Persist an explicit PN -> NUT alias/identity binding inside the existing entry,
   with versioned validation and rollback. Use the existing PN/name as the
   device identity and keep every unique_id/entity_id, disabled setting and
   device identifier. No new entry or duplicate devices when changing transport.
2. Keep cloud mode as the default for all existing entries; require explicit
   approval/configuration before local mode can be installed and selected.
   Local startup must use the persisted PN mapping without constructing a
   cloud client, even if the WAN is unavailable.
3. Introduce a source-neutral operational snapshot with source, transport
   condition, observed_at, physical measurement_at (optional), and separate
   source-specific validity. NUT DATA-STALE, timeout, identity mismatch,
   partial data and recovery must be handled independently. No cloud timestamp
   fabrication. Preserve the existing cloud timestamp/interruption gate.
4. Hybrid mode: prefer a valid local observation; switch to a valid cloud
   measurement only under an explicit, source-aware fallback policy. Do not
   silently merge non-synchronous data or emit synthetic battery/fault events
   when a source changes. Distinguish cloud connectivity from local connectivity.
   Keep the existing cloud diagnostic entity's meaning. Preserve prior
   confirmed mode during unavailable/unknown states and initialize baselines
   without replayed events.
5. Update HA options/config flow, diagnostics, localization and panel contract
   together only when the source-neutral model is agreed. The existing UI
   assumes cloud telemetry and a vendor measurement timestamp; D001 must not
   be plugged into that UI by impersonating a cloud sample. No UI change in D001.

## Acceptance and rollback gates

| Gate | D001 |
|---|---|
| Protocol framing, partial results, timeout, recovery, cancellation | Synthetic tests |
| Serial mismatch, swapped devices, pin collisions, injection rejection | Synthetic tests |
| Missing/invalid values, numeric zero, conservative modes, no invented age | Synthetic tests |
| Real NUT server reachability / hardware timestamp / display field parity | Not tested by D001 |
| Cold start and unplug/replug with stable physical identities | Not tested by D001 |
| Existing HA registry preservation and cloud-free startup | D002 |
| No spurious transition on switching sources, battery/fault events | D002 + field acceptance |
| 48-hour parallel field observation then approved change | Pending/in separate operational work |

The baseline cloud integration is untouched. Rollback at this stage needs no
HA action: discard the experimental branch or reset the review to its base.
Never install or switch the running HA as part of these source-only tests.

Synthetic test command:
`python -m unittest discover -s tests -p test_local_nut_backend.py -v`.
All network tests bind only to a fake server on loopback. No real host, serial,
PN, credentials, or home configuration appear in the fixtures.
