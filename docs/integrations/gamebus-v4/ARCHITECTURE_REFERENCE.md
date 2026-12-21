# GameBus v4 architecture reference (RAISE-focused)

**Documentation role:** Reference — focused findings, not a mirror of upstream docs.  
**Upstream reference:** `C:\Users\20184558\eu.gamebus.core-upstream` (Git clone of Louar/eu.gamebus.core).  
**Historical note:** 2026-12-15 findings were recorded against the then-local `eu.gamebus.core-main` package `4.1.0` snapshot. That snapshot is no longer retained.  
**Official docs:** https://docs.v4.gamebus.eu/  
**Active campaign:** `https://foodtracker2.gamebus.eu/`  
**Recorded:** 2026-12-15.

## Campaign and client

A **campaign** is a tenant (**client**) served on one or more configured domains. Tenant resolution uses the request **Host** (`findOneClientByOrigin` in upstream hooks).

| Finding | Evidence | RAISE relevance |
|---------|----------|-----------------|
| Live Foodtracker2 client slug is still `foodtracker` | Page bootstrap data on foodtracker2 | Domain ≠ slug; docs/comments must use the **domain** for environment identity |
| Domains are configured on the client (`setup.domains` / client domains) | Import `applySetup`; demo YAML `domains: [foodtracker2.gamebus.eu]` | Campaign edits that drop the serving domain are protected on import |
| Roles include Participant, Manager/Trainer/Ghost holdings | Official campaign concepts + demo Foodtracker migration notes | Chef trainer/ghost patterns in RAISE embeds |

## Content model

Hierarchy (official + upstream schemas):

**Missions → Milestones → Tasks → Task rules → Skill contributions**  
Activities are submitted against **activity templates** with **property templates** (JSON Schema).

| Entity | Upstream anchors | Notes |
|--------|------------------|-------|
| Activity / property templates | `src/lib/db/schemas/2-activity-module*.ts` | Slugs are stable cross-references |
| Providers + allowed origins | Provider of activity template | Embed origin must be allowlisted |
| Missions / milestones / tasks / rules | `3-mission-module*` | Task types include `USER_TRIGGERED_EMBEDDED` |
| Hit policies | Milestone / reward `FIRST` / `MULTI` | Demo Foodtracker uses `hitPolicy: FIRST` extensively |
| Skills / outcomes | `taskRuleContributionToSkill.outcomeExpression` | FEEL numeric outcomes |
| Compliance | Task-rule filters / gateway expressions | Separate from skill outcome numbers |
| Input collections / requests | Mission module + OpenAPI | Parent fetches and posts `INPUT_COLLECTIONS` into embeds |
| Custom pages / menu embeds | App page `embedUrl` | RAISE SPA hashes on GitHub Pages |
| Groups / holdings / permissions | Client-user + mission modules | Who sees which menus and feeds |

## Custom embeds and iframe protocol

Official: https://docs.v4.gamebus.eu/integrations/custom-embeds/  
Upstream message types: `src/lib/db/schemas/3-mission-module.schemas.ts`

| Message | Direction | Expected behaviour (v4 docs + types) |
|---------|-----------|--------------------------------------|
| `IFRAME_READY` | Child → parent | Starts handshake; menu embeds may include `data.height` |
| `TASK` | Parent → child | Custom **tasks** only |
| `MENU_ITEM` | Parent → child | Custom **pages** |
| `INPUT_COLLECTIONS` | Parent → child | Resolved collection → request values |
| `ACTIVITY` | Child → parent | Persist; custom task closes dialog on success |
| `SILENT_ACTIVITY` | Child → parent | Persist; may still close if gateway fires (v4 docs) |
| `EXIT` | Child → parent | Close task without activity |
| `NAVIGATE` | Child → parent | Custom pages / menu items |
| `ACTIVITY_RESULT` | Parent → child | Correlated reply when child sent `requestId` |

**Docs vs prior RAISE assumption:** Official v4 custom-tasks page documents optional `requestId` and `ACTIVITY_RESULT`. RAISE bridge currently does **not** consume `ACTIVITY_RESULT` (compatibility audit).

Upstream self-embed demos:  
`src/routes/(app)/(public)/(3-mission-module)/embed/self/{task,page,menu-item}/`

## Activity submission paths

1. **Iframe → Core parent** — child `postMessage`; Core authorizes via embed provider origin and creates/updates via trusted embed context.  
2. **HTTP Core API** — `POST /api/users/{userId}/activities` (OpenAPI; `/api/me/activities` used in Core UI as authenticated shortcut).  
3. **Providers / Sync** — external provider ingestion (out of scope for this phase).

**Merge caveat (source):** Automatic ~15-minute merge applies to ordinary/provider/import creates. **Embed creates do not auto-merge**; corrections use explicit activity `id` updates through the same embed.  
Source: `2-activity-module.server.functions.ts` (merge window + embed comments).

## Score evaluation

On activity create/update, Core evaluates task rules and skill outcomes (FEEL). Deleting an unprotected activity recalculates scores (`DELETE /users/{userId}/activities/{activityId}` in OpenAPI). Hit policy `FIRST` means earlier matching rules can suppress later awards — **order matters** for FIRST distributions/milestones.

## Configuration import / export

| Operation | Endpoint | Notes |
|-----------|----------|-------|
| Export | `GET /api/clients/{clientId}/io` | ZIP (`application/zip`) |
| Import | `POST /api/clients/{clientId}/io` | Multipart field `file`; admin/editor |

Format: `format: core-client-configuration`, `version: 7`.  
ZIP root: exactly `configuration.yaml` + `assets/<sha256-or-named>` entries — no extra paths.  
Import is a **configuration replacement** with `preserveHistory()` protections (409 if removing definitions still referenced by retained operational data). See [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md).

## Demo packages (reference only)

| Package | Location | Relevance |
|---------|----------|-----------|
| v4 showcase | `_DEMOS/gamebus-v4-showcase-configuration/` | Format v7 example; not RAISE |
| Foodtracker demo | `_DEMOS/gamebus-foodtracker/foodtracker.zip` | Closely related campaign; `setup.domains: [foodtracker2.gamebus.eu]`; **not** production baseline |

## Discrepancies noted

| Topic | Docs | Source / probe | Action |
|-------|------|----------------|--------|
| Expression language URL from Next | `docs.next.../explanations-expression-language` | **404** on docs.v4 for that path | Prefer FEEL implementation + Core FEEL UI; do not trust Next syntax |
| Historical Next expression guide | GoRules ZEN / `avg` / `isNumeric` | v4 uses **FEEL** (`feelin`) / `mean` / list filters | See [`EXPRESSIONS_REFERENCE.md`](EXPRESSIONS_REFERENCE.md) |
| API host | Older `api.gamebus.eu` guides | Foodtracker2 serves API under **campaign origin** `/api` | Use foodtracker2 base |
