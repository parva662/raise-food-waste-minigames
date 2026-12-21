# GameBus v4 — RAISE integration index

**Documentation role:** Reference index for GameBus **v4** platform integration.  
**Status:** EXTERNAL / GAMEBUS CONTRACT — verified against official v4 docs and the local upstream Git clone; live campaign behaviour still requires separate verification on the active domain.  
**Historical note:** 2026-12-15 inspection used the former `eu.gamebus.core-main` snapshot. That snapshot is no longer retained.  
**Investigation branch:** `docs/gamebus-v4-integration` (from `main` @ `a870725`).  
**Recorded:** 2026-12-15.

## Active campaign and API

| Item | Value | Verification |
|------|--------|--------------|
| **Active campaign URL** | `https://foodtracker2.gamebus.eu/` | Operator clarification; HTTP 302 → `/auth`; client slug in page data: `foodtracker` |
| **Historical campaign URL** | `https://foodtracker.gamebus.eu/` | Still responds; treat as **historical** — do not use for new verification |
| **API base URL** | `https://foodtracker2.gamebus.eu/api` | Independent probe: same-origin `/api/*` (e.g. `/api/me` → 401 JSON; `/api/styles.css`, `/api/manifest.json` served from campaign host) |
| **Official docs** | https://docs.v4.gamebus.eu/ | Live |
| **Official Core API** | https://docs.v4.gamebus.eu/core-api | Live |
| **Upstream source (read-only)** | `C:\Users\20184558\eu.gamebus.core-upstream` | Git clone of https://github.com/Louar/eu.gamebus.core. Update with `git fetch` and `git pull`. Do not modify for RAISE implementation work |

Do **not** assume a separate `api.*.gamebus.eu` host for this tenant. Older GameBus API guides (`api.gamebus.eu/v2`, `devdocs.gamebus.eu`) are **historical** and not authoritative for v4.

## Documents in this folder

| Document | Role |
|----------|------|
| [`ARCHITECTURE_REFERENCE.md`](ARCHITECTURE_REFERENCE.md) | Focused v4 architecture findings relevant to RAISE |
| [`EXPRESSIONS_REFERENCE.md`](EXPRESSIONS_REFERENCE.md) | FEEL expression language vs historical Next/ZEN notes |
| [`CORE_API_REFERENCE.md`](CORE_API_REFERENCE.md) | Activity create/merge, auth, iframe vs HTTP |
| [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md) | YAML/ZIP format, import/export, RAISE `config/gamebus-v4/` workflow |
| [`COMPATIBILITY_AUDIT.md`](COMPATIBILITY_AUDIT.md) | RAISE `main` vs verified v4 behaviour |

## Authority model

Keep these layers distinct:

1. **Official GameBus v4 documentation** — https://docs.v4.gamebus.eu/
2. **Upstream v4 source** — local read-only `eu.gamebus.core-upstream` (Git clone of Louar/eu.gamebus.core)
3. **RAISE product contracts** — `docs/contracts/` + product slug contracts (application behaviour SoT for this repo)
4. **Historical GameBus Next docs / handoffs** — https://docs.next.gamebus.eu/ and branch `docs/gamebus-expressions-core-api-reference` (`GAMEBUS_EXPRESSIONS_AND_CORE_API_REFERENCE.md`) — **not** automatically valid for v4
5. **Verified live behaviour** — only what was re-checked on **foodtracker2.gamebus.eu**

Repo iframe/protocol index: [`../../contracts/GAMEBUS.md`](../../contracts/GAMEBUS.md).  
Campaign config management: [`../../../config/gamebus-v4/README.md`](../../../config/gamebus-v4/README.md).

## Missing prerequisite

A **production export** of the live Foodtracker2 campaign (`GET /api/clients/{clientId}/io`) is **not** present in this repository. Upstream demo packages (`_DEMOS/gamebus-foodtracker`, showcase) are **reference only** and must not substitute for the baseline. See [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md).
