# Release policy

## Source of truth

- `main` is the canonical source branch.
- A public release must be traceable to an immutable Git commit/tag.
- Release artifacts must be produced from committed source, never from an uncommitted local working tree.

## Version lineage

Existing project version history must be preserved during GitHub migration. Repository bootstrap is not a reason to reset or renumber the integration.

Published tags match the integration manifest version. Repository checks and target Home Assistant acceptance are recorded separately.

## Release gate

Before a release:

1. Repository checks are green.
2. Functional tests for the affected integration behavior are complete.
3. `CHANGELOG.md` is updated.
4. No secrets or private diagnostics are present in tracked files or release artifacts.
5. The release tag points to the exact reviewed commit.

Published tags are treated as immutable.

## Current published beta

- GitHub prerelease: [`1.9.11-beta013`](https://github.com/NikaSir/ha-stark-solarpower/releases/tag/1.9.11-beta013).
- Released integration version: `1.9.11-beta013`. Panel UI: `0.9.11-beta008`.
- Published source commit: [`dc747f91`](https://github.com/NikaSir/ha-stark-solarpower/commit/dc747f91aae1141c74d252c35518e53e3c9a97ca).
- PR [#98](https://github.com/NikaSir/ha-stark-solarpower/pull/98) was merged to [`cf05f9e`](https://github.com/NikaSir/ha-stark-solarpower/commit/cf05f9e6239df22d7eeea25930d96fd461ddc74e), with identical source tree. [Repository checks](https://github.com/NikaSir/ha-stark-solarpower/actions/runs/50635669978) and [Integration validation](https://github.com/NikaSir/ha-stark-solarpower/actions/runs/50635670010) passed on main.
- HACS uses the GitHub source archive. `hacs.json` needs no uploaded ZIP asset.
- Target acceptance of the full interruption/recovery behavior on both physical UPS devices and the panel on iPhone remains separate.

## Candidate awaiting review

- Integration `1.9.11-beta015` (supersedes unpublished beta014); UI remains `0.9.11-beta008` (no frontend source or geometry changes).
- Operational entities and mode events require a valid primary measurement after an interruption; future or missing timestamps do not establish current measurements. The last confirmed mode is retained across unknown observations in memory, and only a newly confirmed different mode produces a transition.
- Normal primary polling is 180 seconds; detailed polling stays at five minutes; each UPS last seen on battery retains minute polling. Explicit rate limits cause an account cooldown, not reauthorization. The six-minute stale threshold is unchanged.
- Before installing, complete the existing baseline observation. Then compare a 24-hour window for attempts, cooldowns, timeout rate, successful polls, stale duration, confirmed battery/fault states and preserved entities; check for additional staleness from slower polling. Roll back to the currently published beta013 if live functionality or freshness deteriorates.
- No release/tag, installation or activation of new notifications is implied by a reviewable candidate. Before installation, check dependent HA automations and notification producers for explicit handling of unavailable and unknown.

## Historical beta delivery snapshot — 2026-09-14

- Published GitHub prerelease: [`1.9.11-b1`](https://github.com/NikaSir/ha-stark-solarpower/releases/tag/1.9.11-b1).
- Source commit: `785c4589af5c21bbd9c81a2b201f3d325c1669d0`.
- The tag matches the integration manifest version.
- HACS and Hassfest checks on this exact commit completed successfully.
- Delivery uses the standard GitHub source archive. `hacs.json` does not require a separately uploaded ZIP asset.
- **Target Home Assistant installation and device acceptance remain unverified.** A published beta and green CI are not evidence of a successful installed update.

## Beta acceptance in Home Assistant

1. Open this custom Integration repository in HACS and enable beta/prerelease versions in its version selection.
2. Select the intended published prerelease by its full tag. For current acceptance, select the [current published beta](#current-published-beta). Install it and restart Home Assistant as required.
3. Confirm the loaded integration version and panel UI version against the selected release; reopen the panel from a cold client/cache.
4. Verify the fixed header and bottom menu, device selectors, black Refresh button and completion feedback, scrolling, pinch zoom and reset. Verify telemetry updates without a full panel redraw.
5. For beta013 and later, verify link versus measurement recovery, independent extended telemetry, unavailable live states, gray retained readings and event deduplication for each UPS. For beta014 and later, verify that an interrupted, stale, future or missing sample cannot establish a battery/fault transition; after a valid new sample, verify one confirmed transition or none if the mode is unchanged. Do not interrupt power or activate notifications as part of this source-only gate.
6. Record the installed version, Home Assistant/HACS versions, device/client, checks performed and any errors. Do not mark acceptance complete without this evidence.
7. Publish stable only after user acceptance and version-consistent checks. Preserve existing published beta/stable tags and releases. Use a new reviewed version for corrections.

This repository-specific beta policy reflects the approved publication decision and takes precedence over older blanket no-Releases wording in shared documentation. Shared pinned standards are not modified here.
