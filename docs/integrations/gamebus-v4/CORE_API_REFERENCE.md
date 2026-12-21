# GameBus v4 Core API reference (RAISE-focused)

**Documentation role:** Reference — activity submission and related Core API facts for RAISE.  
**Official:** https://docs.v4.gamebus.eu/core-api  
**OpenAPI artifact (upstream):** `static/generated/openapi-specification.yaml`  
**Active API base:** `https://foodtracker2.gamebus.eu/api`  
**Recorded:** 2026-12-15.

## API base URL (independently verified)

| Check | Result |
|-------|--------|
| `https://foodtracker2.gamebus.eu/` | 302 → `/auth` (campaign app) |
| `https://foodtracker2.gamebus.eu/api/me` | **401** JSON + CORS headers — API present on **same origin** |
| `https://foodtracker2.gamebus.eu/api/styles.css` / `manifest.json` | Served under `/api` on campaign host |
| Historical `https://foodtracker.gamebus.eu/api/me` | Also 401 — historical domain still has an API surface; **do not** treat as active RAISE target |

**Verified base:** `https://foodtracker2.gamebus.eu/api`  
There is **no** evidence that this tenant uses a separate `api.*.gamebus.eu` v2 host. Older `devdocs.gamebus.eu` / `api.gamebus.eu/v2` materials are **historical**.

OpenAPI documents `/users/{userId}/…` with tags **Current user (/me)** — Core UI and Input Collections commonly call `/api/me/activities` as the authenticated alias.

## Authentication

| Mechanism | Use |
|-----------|-----|
| Session cookie (`BearerAuthCookie` in OpenAPI) | Browser / iframe parent session |
| `Authorization: Bearer …` | Documented header auth |
| `X-API-Key` | Client API keys (scoped); Sync / service integrations |

CORS on `/api` allows `Authorization`, `Content-Type`, `X-API-Key` (observed on 401 responses).

**Do not** store credentials or tokens in this repository.

## Create or merge activities

**Documented path:** `POST /users/{userId}/activities`  
**Summary (OpenAPI):** Create or merge activities for users atomically.  
**Also used in Core UI:** `POST /api/me/activities`.

### Request body (upstream schema)

Source: `src/lib/db/schemas/2-activity-module.schemas.ts` — `activityCreateSchema` / `activityInputSchema`.

| Field | Required | Notes |
|-------|----------|-------|
| `template` | yes | Activity template slug |
| `properties` | yes (array) | Each `{ template, obj, visibility? }` |
| `start` / `end` | optional | Default to now; `end` must be ≥ `start` |
| `providers` | optional | Array of `{ slug, externalId? }`; **bare `provider` rejected** |
| `actors` | optional | UUID or array of UUIDs (on-behalf) — **schema-supported in v4** |
| `onlyPersistIfContributing` | optional | Default false |
| `localSubmissionId` | optional | Idempotent offline adoption |
| `creatorEmbedKind` / `creatorEmbedId` | **forbidden on input** | Server-derived |

Property values use JSON Schema from the property template; RAISE posts `obj: { value: … }` consistently with contracts.

### Merge behaviour (source-verified)

From `2-activity-module.server.functions.ts`:

- Ordinary / provider / import creates may merge within a **15-minute** start/end window.  
- **Embed creates never merge automatically**; updates require explicit activity `id`.  
- Embed-created records are not merge targets for ordinary creates.

Historical Next handoff merge notes remain **illustrative** for HTTP; RAISE iframe posts follow the **embed** path (no auto-merge).

### Response / errors

OpenAPI describes activity payloads including actor, providers, properties, timestamps. Exact error bodies vary by validation (422), conflict (409), auth (401/403). Live response shapes for Foodtracker2: **Requires live verification** with an authenticated session (not performed in this phase).

Score evaluation runs as part of persistence; unprotected delete recalculates scores (`DELETE /users/{userId}/activities/{activityId}`).

## Iframe vs direct API

| Path | Who authenticates | Merge | ACK to child |
|------|-------------------|-------|--------------|
| Custom embed `postMessage` | Core parent (session + provider origin) | No auto-merge on create | Optional `ACTIVITY_RESULT` if `requestId` set (v4 docs) |
| `POST /api/me/activities` or `/users/{id}/activities` | Caller credentials / API key | 15-minute merge for non-embed creates | HTTP response body |

Official custom embeds: https://docs.v4.gamebus.eu/integrations/custom-embeds/  
Payload shapes for `template` / `properties` are intentionally similar; **transports differ**.

### On-behalf-of (`actors`)

v4 `activityInputSchema` includes `actors`. RAISE Kitchen Skills trainer convention (`SILENT_ACTIVITY` + `actors: [studentId]`) is therefore **schema-aligned** with Core, not an invented HTTP field.

**Live Foodtracker2 (2026-12-21):** embed writes with `X-Embed-Capability` may name another actor only on a verified **task** launch, and only when the caller currently has trainer access to that participant. Non-task embeds remain self-only. Detail: [`KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md`](KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md).

## Configuration IO

| Method | Path | Role |
|--------|------|------|
| GET | `/clients/{clientId}/io` | Export ZIP |
| POST | `/clients/{clientId}/io` | Import ZIP (`file`) |

See [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md).

## External systems → GameBus activities (design only)

PoweResta or SmartKitchen responses are **not** current GameBus activity sources. Any later mapping would be a new approved design. SmartKitchen daily Bar Laurea totals must not be written as Service Closeout `wasteMeasurement`, Kitchen Forecast, Chef Results, or participant Kitchen Skills activities. A dedicated activity template and a non-participant actor remain architectural candidates only.

If a later approved connector is designed, it must:

1. Use newly approved activity/property **slugs**, not reuse closeout, forecast, or Kitchen Skills slugs for SmartKitchen totals.  
2. Submit via **Sync/provider** or authenticated `POST /users/{userId}/activities` with correct `providers` and schemas.  
3. Never mix Next-era payload shapes or unverified property names.

**Out of scope for this phase:** no connector implementation.

## Historical API notes

| Source | Status |
|--------|--------|
| docs.next.gamebus.eu/core-api | Historical relative to v4 docs |
| RAISE Dec 2026 expressions/API handoff (docs branch) | Historical Next; merge window partially still true in source but **embed exception** must be applied |
| api.gamebus.eu/v2 / devdocs.gamebus.eu | Pre-v4 historical |
