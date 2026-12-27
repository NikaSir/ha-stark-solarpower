# Stark local NUT backend — experimental milestone D002

Status: D002 opt-in trial candidate, integration 1.9.11-beta016 / UI
0.9.11-beta009. The independent beta015 cloud polling PR #100 is not included.
D001 stands on main beta014. Existing cloud entries default to cloud; no live
HA configuration, NUT server, or cloud account has been changed by development.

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

## D002: implemented coordinator and existing-entry options

- Modes: cloud (unchanged default), local (no cloud client constructed),
  hybrid (local first, one primary cloud fallback request per round only for a
  failed UPS). Local polling 10 s; accepted cache-read age limit 30 s.
  Cloud fallback retry gate 60 s per UPS with exponential backoff to 300 s
  and account-wide authentication backoff. No detailed cloud poll in hybrid.
- Persist the original device PN/name, vendor identifiers and explicit local
  binding in entry options. Unique IDs remain PN-based. Changing mode does
  not create a new entry or delete entities. Before saving local/hybrid settings,
  verify all bindings and core values using a read-only NUT query and operator
  confirmation of physical identity. No credentials or NUT host in diagnostics.
- The panel distinguishes NUT, reserved cloud, and no active source. Cloud
  timestamps remain unavailable in local mode. Observation time means the NUT
  server response receipt, not the physical measurement time. Cloud-only data,
  including charge, runtime, current and extended values, is not presented as
  verified local operational telemetry. Those four provisional NUT values
  are accessible in integration diagnostics. No synthetic battery or fault
  events when switching source. Local fault mode is not inferred.
- Hybrid never blends sources. Cloud fallback must be newer than the last
  local observation; stale, future, interrupted or wrong-PN measurements are
  rejected. Recovery to local discards the previous cloud cache.

## Controlled field acceptance (not performed in D002)

1. Separately approve installation on a test HA or a supervised trial with
   a fresh configuration backup and known-good previous version. Never install
   this archive automatically. Record current entity IDs and device registry.
2. Confirm NUT is local only, trusted, with two distinct UPS aliases.
   Match physical units one at a time; prefer serial. A port/firmware pin is
   experimental and needs unplug/replug and restart verification. Never turn
   off UPS output or send NUT control commands for this check.
3. In the existing integration options select local or hybrid explicitly,
   enter the NUT endpoint, map each PN to the verified alias/pin, confirm, then
   check voltage, frequency, battery voltage and load against the two physical
   displays. Keep actual cloud mode until separately approved.
4. Gate: each UPS remains independent on NUT failure/recovery, unavailable
   readings are not zero, unknown modes do not invent battery/fault transitions,
   cold startup without WAN keeps both known devices. Compare device and
   entity registry before/after. Check mobile panel, automations and Recorder
   growth (the local observation metadata changes each accepted poll).
5. Collect 48 hours of comparative observations before any final migration.
   No physical sample timestamp or derived charge/runtime parity is claimed.
   Roll back by selecting cloud in existing options and reloading the entry;
   if necessary restore the backed-up integration/configuration. Cloud
   credentials are retained. The currently running HA is untouched.

Synthetic tests use only fake data and loopback NUT servers:
`python -m unittest discover -s tests -p 'test_*.py'`.
No real credentials, addresses, identities or physical measurements in fixtures.


## D003: source-aware Hybrid panel (beta017)

The existing data-stale diagnostic entity carries a whitelisted
`local_panel_values` attribute only for an accepted, current local observation.
No new entity IDs or legacy measurement mappings are introduced. UI checks the
observation age independently (including invalid/future timestamps). Charge
(percent) and autonomy (seconds converted to hours/minutes) are explicitly
NUT estimates, not calibrated values, and not recorded into the legacy cloud
charge/runtime sensors. Temperature and firmware are explicitly NUT values.
Output current is RAW/unverified because an observed zero can be inconsistent
with active load; it is not shown as a reliable working parameter. NUT battery
pack count is not mapped. Unsupported cloud fields remain neutral, grouped in
collapsible diagnostics. Cloud-only charge history remains available and does
not represent current NUT estimates. No extra reads, control commands, changes
to polling or fallback, or artificial physical timestamps. A source change
rebuilds the affected cached view to prevent estimate links opening cloud
entities; regular observations patch the existing view.

Acceptance: with real equipment in a separately approved installation, verify
charge/runtime calibration, temperature/firmware, NUT observation age, natural
fallback and recovery on each UPS, unchanged registry and Recorder behavior;
check mobile Companion app (portrait/landscape, tap, scroll and zoom).


## D004: event history and current state (beta018)

Home Assistant EventEntity state is the time of the last fired event and its
event_type attribute identifies the transition. A restored entity's
last_changed metadata is not the event time. The panel validates the event
type for its category and the timezone-qualified timestamp, shows absolute
and relative HA event time, and never substitutes last_changed or an
invented physical measurement time. Unknown/never-fired, unavailable and
invalid/future event data remain distinct. Current source, power and freshness
are shown separately from history, including an unpolled Hybrid cloud reserve
and explicitly historical extended telemetry. No history is deleted; no event
generation, polling, NUT mapping, or automation behavior changes.

Acceptance: with separately approved installation, compare both UPS event
entities' state and event_type with the panel, including restored events
after restart, device switching, unavailable entities and a real or naturally
observed source transition. Confirm history is not mistaken for current
health. Mobile layout and actions require real Companion app acceptance.

## D005: hourly display-only cloud supplement (beta019 / UI beta012)

Owner proposal: retain cloud-only diagnostic values in gray even when old.
The default Hybrid primary transport/failover semantics remain D004. This
candidate must not be installed during the existing beta018 acceptance window.

- The existing detail endpoint `queryDeviceLastData` is read by a separate
  background task, sequentially per configured PN. First eligible read is
  after local observations are established; subsequent attempts (including
  failures) are gated for at least 3,600 s per PN. No manual refresh bypass.
  With both UPS healthy, nominally 48 detail calls per 24 h; authentication,
  API transport selection and auth retry can add HTTP requests. This is not a
  measured vendor quota. No extra primary/discovery requests are introduced.
- When either local observation fails, cancel any running supplementary
  query before fallback; skip supplementary polling until both local
  observations are accepted. Primary fallback retains its former limits.
  Local and Cloud modes keep their former behavior.
- Allowlist: positive/negative DC bus, PFC/ambient/charger temperatures,
  protocol, battery piece/group metadata (vendor RAW, distinct from
  unverified NUT packs), input/output relay, inverter, DC-DC, PFC status.
  NUT overlaps (including provisional SOC, runtime, current, temperature and
  firmware) are rejected regardless of current value or freshness.
- Store only allowlisted per-field values and receipt timestamps, last
  attempt and a sanitized error in a config-entry-scoped HA Store. On
  partial/failing response retain previously received fields unchanged; on
  restart restore valid cached fields and remaining hourly throttle. Receipt
  time is HA's time of successful response, not device measurement time.
- Expose cache via existing data_stale attributes, independently of live
  freshness/connection; no changes to legacy sensors, event entities,
  registry, services, automations, or historical data. Gray diagnostics
  keep the timestamp and show absence explicitly; no state validity is
  inferred from an old service value. Cache is never used in alarms.
- Local tests cover whitelist, zero/false, partial responses, failed attempts,
  peer isolation, persistence and gate restoration, cancellation before
  primary fallback, Local no cloud, UI gray cache after 8 days and after
  source loss. Live HA integration and vendor response coverage remain
  separate installation/acceptance gates; rollback to beta018 leaves its
  entity contracts unchanged and ignores the new entry-scoped cache.
