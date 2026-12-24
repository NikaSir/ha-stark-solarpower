# Stark SolarPower for Home Assistant

> Current published GitHub prerelease: [**1.9.11-beta013**](https://github.com/NikaSir/ha-stark-solarpower/releases/tag/1.9.11-beta013) / UI **0.9.11-beta008**. It retains the last measured readings in gray during interruption. Candidate **1.9.11-beta015** (same UI version) retains the beta014 measurement-validity fixes and reduces account cloud traffic; publication and device acceptance are separate steps.

![Stark SolarPower integration icon](custom_components/stark_solarpower/brand/icon.png)

Custom Home Assistant integration for **STARK Country Online** UPS devices monitored through the SolarPower / ShineMonitor cloud backend.

## Status

Earlier production baseline: **v1.9.10** with the integration-owned UPS panel UI **v0.9.8**. See the [release policy](docs/RELEASES.md) for the current prerelease and acceptance status.

The integration has been field-tested on two STARK Country Online 1000 VA UPS devices with SolarPower Wi-Fi cards.

## Features

- Normal primary cloud polling every 180 seconds per UPS; the local coordinator checks freshness every 60 seconds. A UPS last seen on battery retains one-minute polling.
- Read-only operation: the integration does not send UPS control or configuration commands.
- Automatic device discovery from the SolarPower account.
- Stable device identity based on Wi-Fi module PN.
- Input/output voltage and frequency.
- Output current and load.
- Battery voltage and charge.
- Positive/negative DC bus voltage and four internal temperature channels.
- Optional vendor RAW battery/runtime and internal power-stage/relay diagnostics from the detailed SolarPower endpoint.
- Operating mode and on-battery state.
- Cloud telemetry availability.
- UPS data timestamp and data age.
- Stale-data protection: operational entities become unavailable when data is missing, invalid, stale or awaiting a new measurement after an interruption.
- Transition event entities for battery mode, explicit Fault Mode, cloud telemetry, data freshness and optional extended-telemetry health.
- Integration-owned mobile-first UPS panel at `/dashboard-ups`.
- Manual **Refresh all UPS** button.
- HTTPS transport when supported by the SolarPower endpoint.
- Detailed SolarPower telemetry is normally sampled every 5 minutes; while a UPS reports Battery Mode it is sampled every 60 seconds so remaining runtime follows the physical display.
- Failed detailed telemetry is retried on the next normal 60-second coordinator pass, subject to the shared cooldown.
- Diagnostics retain the full normalized detailed field set with credentials and tokens excluded.

## Integration-owned UPS panel

The integration ships its own dedicated Home Assistant panel.

Navigation contract:

- route: `/dashboard-ups`;
- owner: `stark_solarpower`;
- sidebar title: `ИБП Stark`;
- icon: `mdi:battery-charging`;
- preferred view: `overview`;
- panel UI version: `0.9.11-beta008`;
- product artwork: `Stark Country 1000 ONLINE (16A)`.

Views:

- **Обзор** — one card per UPS with cloud and freshness icons beside the title and the vendor's runtime estimate beneath it. Power/load, battery voltage/charge and input/output voltage each occupy a row of two separate tiles. Expand **Подробнее** for full status labels, snapshot time and the last successful exchange.
- **ИБП** — selected UPS working parameters.
- **События** — selected UPS recent events.
- **История** — selected UPS measurements linked to native Home Assistant history.
- **Диагн.** — selected UPS source and extended telemetry diagnostics.

The shared NikaS shell preserves its viewport, zoom and scroll position during telemetry updates. Overview values require both a confirmed cloud connection and a fresh snapshot, with a new valid measurement after any interruption. Runtime availability additionally depends on the detailed SolarPower endpoint.

The panel never calls the Stark/SolarPower API directly. It reads Home Assistant entities only and uses the existing integration button entity for manual refresh. `unknown` and `unavailable` are never presented as healthy states.

See `docs/PANEL.md` for the UX contract, failure-state matrix and `ha-contract-generated-ui` hand-off metadata.

## Event model

The event layer is edge-triggered. It does not synthesize events from vendor RAW alarm-history fields and it does not replay a transition when Home Assistant starts.

Since beta014, a missing or untrustworthy observation leaves the last confirmed operating state unchanged for edge detection. After an interruption or unknown mode, a newly confirmed different mode emits one transition; the exact time of the physical change during the gap is unknown. A recovered connection alone is not evidence that battery operation or Fault Mode has ended. The first valid observation after startup without a baseline establishes that baseline without generating an event.

Per UPS, the integration exposes event entities for:

- entering and leaving battery mode;
- entering and clearing the explicit `Fault Mode` operating state;
- primary cloud telemetry lost/restored;
- UPS data becoming stale/fresh using the 6-minute freshness threshold;
- extended telemetry lost/restored as an optional diagnostic event entity.

Home Assistant's current developer guidance favors event entities for integration events. This integration therefore does not add new legacy device-automation trigger APIs.

## Installation and updates with HACS

1. Open HACS in Home Assistant.
2. Add this repository as a custom repository:
   `https://github.com/NikaSir/ha-stark-solarpower`
3. Category: **Integration**.
4. Install **Stark SolarPower**.
5. Restart Home Assistant.
6. Go to **Settings → Devices & services → Add integration** and search for **Stark SolarPower**.
7. Enter the SolarPower username and password when configuring the integration for the first time.

To install the current beta, enable prereleases in the HACS version selector and select [`1.9.11-beta013`](https://github.com/NikaSir/ha-stark-solarpower/releases/tag/1.9.11-beta013), then restart Home Assistant. For routine upgrades, update the existing **Stark SolarPower** installation in HACS and keep its Home Assistant config entry. Manual installation is available as a recovery path. See the [release policy](docs/RELEASES.md#current-published-beta) for the published versions and acceptance status.

## Manual installation

Copy:

```text
custom_components/stark_solarpower/
```

to:

```text
/config/custom_components/stark_solarpower/
```

and restart Home Assistant.

## Data freshness model

SolarPower cloud updates can lag the physical UPS by roughly 2–3 minutes. The integration therefore distinguishes between:

- successful cloud communication;
- the timestamp of the actual UPS data snapshot;
- the calculated age of that snapshot;
- the slower detailed-telemetry endpoint.

The default primary stale threshold is **360 seconds (6 minutes)**. Since beta014, live operational sensors and mode events require a successful coordinator update, a connected device, a timestamp no later than its fetch time or the current time, an age at most six minutes, and no outstanding interruption marker. Mode events additionally require a recognized mode. When a sample fails these checks, operational values are unavailable rather than presenting old measurements as current. A recovered link and data freshness remain separate diagnostics; extended live values also require the detailed endpoint's data. Last valid timestamped numeric readings can still be retained for gray display. Automations must treat unavailable as unknown, not as a normal mode or a zero measurement.

Primary telemetry is normally polled every 180 seconds per UPS; a separate 60-second coordinator tick checks freshness and keeps the last measured timestamps unchanged on skipped polls. A UPS reporting Battery Mode continues one-minute polling. After a cloud request fails, retries for the affected UPS are spaced at 60, 120, 240, then at most 300 seconds until communication returns. A UPS last seen in Battery Mode keeps 60-second retry attempts. A manual refresh bypasses the per-device retry delay but never bypasses the shared cloud cooldown. The first failure produces a warning; subsequent failures are logged at debug level, and recovery is logged once. During an outage, the UPS remains unavailable and old detailed values are not used as current data; recovery refreshes detailed telemetry before merging it again.

Detailed telemetry is independently sampled every 5 minutes per connected UPS, and every minute for a UPS reporting Battery Mode. If the latest detailed request for one UPS fails, cached detailed values remain in diagnostics but are not merged into live entities. The integration retries the detailed request on the next normal 60-second pass, subject to the account-wide cooldown.

For beta015, all HTTP attempts (including login, discovery and manual refresh) share a single client-level lock with at least one second between request starts. HTTP 429 and the vendor's `ERR_OVER_LIMITED` (decimal 13) pause requests for the entire account; HTTP `Retry-After` supports delta-seconds and HTTP dates, otherwise the conservative candidate default is 300 seconds. A rate-limit response does not trigger token renewal or HTTP fallback; skipped cooldown requests do not reach the server. `ERR_NO_RECORD` (12) also does not renew the session. These are client-side safeguards, not a claimed vendor quota.

Diagnostics report real HTTP attempts (primary, detailed, discovery and login counts), repeated login attempts, successful API responses, errors/timeout categories, rate-limit responses, skipped requests and remaining cooldown. Counters and cooldown are in memory for the lifetime of the client. Theoretical nominal telemetry-only traffic for two idle UPS devices is 1,536 requests/day (previously 3,456), excluding retries, manual requests, authentication and discovery; actual rates must be measured. With cloud snapshot and polling phases independent, the unchanged six-minute freshness threshold may be crossed between successful polls; this is intentionally reported as stale rather than fabricating current data. Cloud polling is monitoring, not a real-time UPS protection or power-failure detection mechanism.


## Validated detailed fields

On both field UPS devices, the following were confirmed:

- protocol ID `PI01`;
- battery piece count `2`;
- positive and negative DC bus voltages;
- UPS, PFC, ambient and charger temperature channels;
- vendor `Open` / `Closed` values for DC-DC, PFC, inverter, input relay and output relay.

The vendor field named `Battery Group NNumber` contains values that differ between the two otherwise similar UPS devices. It is therefore exposed only as **vendor RAW** diagnostics, not as a physical group count. The integration preserves the vendor's misspelled raw key and also provides a stable internal alias so entity unique IDs do not depend on that typo.

`Battery Remain Time` stays available as vendor RAW for diagnostics. The panel displays it as an estimate in hours and minutes using the existing minute interpretation. Device-display comparison remains a field acceptance check.

`Fault Kind` and the associated pre-fault snapshot are retained only in diagnostics. `Fault Kind = 14` was observed while both UPS devices were operating normally, so it must not be interpreted as an active alarm.

## Security

- Passwords, API tokens, account secrets and private diagnostic payloads must never be committed to this repository.
- The integration is read-only.
- HTTPS is preferred automatically; compatibility fallback is retained for the SolarPower backend if required.

## License

MIT
