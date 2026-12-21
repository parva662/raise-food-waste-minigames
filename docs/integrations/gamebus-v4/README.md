# GameBus v4 — RAISE integration index

**Documentation role:** Reference index for GameBus **v4** platform integration.  
**Status:** EXTERNAL / GAMEBUS CONTRACT — official v4 docs, the upstream Git clone, the Foodtracker demo ZIP, the 2026-12-16 Foodtracker2 baseline, and RAISE application code are separate evidence layers. The former local snapshot is historical only and is no longer retained.  
**Investigation branches:** `docs/gamebus-v4-integration` (PR #28, from `main` @ `a870725`) and later comparison work on `docs/gamebus-v4-config-comparison`.  
**Recorded:** 2026-12-15; source and baseline distinctions updated 2026-12-21.

## Active campaign and API

| Item | Value | Verification |
|------|--------|--------------|
| **Active campaign URL** | `https://foodtracker2.gamebus.eu/` | Operator clarification; HTTP 302 → `/auth`; client slug in page data: `foodtracker` |
| **Historical campaign URL** | `https://foodtracker.gamebus.eu/` | Still responds; treat as **historical** — do not use for new verification |
| **API base URL** | `https://foodtracker2.gamebus.eu/api` | Independent probe: same-origin `/api/*` (e.g. `/api/me` → 401 JSON; `/api/styles.css`, `/api/manifest.json` served from campaign host) |
| **Official docs** | https://docs.v4.gamebus.eu/ | Live |
| **Official Core API** | https://docs.v4.gamebus.eu/core-api | Live |
| **Upstream Core (read-only)** | `C:\Users\20184558\eu.gamebus.core-upstream` | Sole local reference. Git clone of https://github.com/Louar/eu.gamebus.core. Update with `git fetch` and `git pull`. Do not modify for RAISE implementation work |
| **Former local Core snapshot** | `eu.gamebus.core-main` package `4.1.0` | Historical 2026-12-15 evidence only. Snapshot tree is no longer retained |
| **Upstream Foodtracker demo** | `_DEMOS/gamebus-foodtracker/foodtracker.zip` | Reference package only. Byte-identical in the former snapshot and current upstream `main` |
| **2026-12-16 Foodtracker2 baseline** | `config/gamebus-v4/baseline/` exported 2026-12-16 | Recorded campaign baseline, preserved locally. YAML/ZIP/assets are gitignored. Not necessarily the current live configuration |
| **RAISE application** | this repository `src/` and contracts | Application behaviour. Separate from Core source and campaign YAML |

Do **not** assume a separate `api.*.gamebus.eu` host for this tenant. Older GameBus API guides (`api.gamebus.eu/v2`, `devdocs.gamebus.eu`) are **historical** and not authoritative for v4.

## Documents in this folder

| Document | Role |
|----------|------|
| [`ARCHITECTURE_REFERENCE.md`](ARCHITECTURE_REFERENCE.md) | Focused v4 architecture findings relevant to RAISE |
| [`EXPRESSIONS_REFERENCE.md`](EXPRESSIONS_REFERENCE.md) | FEEL expression language vs historical Next/ZEN notes |
| [`CORE_API_REFERENCE.md`](CORE_API_REFERENCE.md) | Activity create/merge, auth, iframe vs HTTP |
| [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md) | YAML/ZIP format, import/export, RAISE `config/gamebus-v4/` workflow |
| [`COMPATIBILITY_AUDIT.md`](COMPATIBILITY_AUDIT.md) | RAISE `main` vs verified v4 behaviour |
| [`CAMPAIGN_CONFIGURATION_COMPARISON.md`](CAMPAIGN_CONFIGURATION_COMPARISON.md) | Foodtracker → Foodtracker2 campaign comparison |
| [`KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md`](KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md) | 2026-12-21 comparison of Core source, demo ZIP, and live Foodtracker2 for the Kitchen Skills tutor embed fix |

## Authority model

Keep these layers distinct:

1. **Official GameBus v4 documentation** — https://docs.v4.gamebus.eu/
2. **Upstream v4 source** — read-only `eu.gamebus.core-upstream` (Git clone of Louar/eu.gamebus.core)
3. **Former local Core snapshot** — historical 2026-12-15 evidence only; tree no longer retained
4. **Upstream Foodtracker demo configuration** — `_DEMOS/gamebus-foodtracker/foodtracker.zip` (reference only)
5. **2026-12-16 Foodtracker2 baseline** — local `config/gamebus-v4/baseline/` plus later read-only live checks. The export is not automatically current live YAML
6. **RAISE product contracts and application code** — `docs/contracts/` + `src/` (application behaviour SoT for this repo)
7. **Historical GameBus Next docs / handoffs** — https://docs.next.gamebus.eu/ and branch `docs/gamebus-expressions-core-api-reference` (`GAMEBUS_EXPRESSIONS_AND_CORE_API_REFERENCE.md`) — **not** automatically valid for v4
8. **Verified live behaviour** — only what was re-checked on **foodtracker2.gamebus.eu**

Repo iframe/protocol index: [`../../contracts/GAMEBUS.md`](../../contracts/GAMEBUS.md).  
Campaign config management: [`../../../config/gamebus-v4/README.md`](../../../config/gamebus-v4/README.md).

## Baseline

The **2026-12-16** Foodtracker2 export is preserved locally under `config/gamebus-v4/baseline/`. `configuration.yaml`, the ZIP, and assets are gitignored and are not committed to this public repository. Tracked provenance is `baseline/README.md` and `baseline/EXPORT_NOTES.md`. That export is the recorded baseline, not necessarily the current live configuration. Upstream demo packages remain **reference only**. See [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md).

The 2026-12-21 Kitchen Skills tutor correction is a **Core source** change (`1e597ed1`). It is independent of campaign configuration changes and of the earlier forecast / closeout visibility track. See [`KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md`](KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md).
