# GameBus documentation index

**Documentation role:** Reference — **single in-repo index** to official GameBus documentation.
**Status:** EXTERNAL / GAMEBUS CONTRACT — index plus clearly separated RAISE conventions and live notes. It is not a copy of GameBus docs.

**Active campaign (GameBus v4):** [https://foodtracker2.gamebus.eu/](https://foodtracker2.gamebus.eu/)  
**API base (same-origin, verified):** `https://foodtracker2.gamebus.eu/api`  
**Historical campaign domain:** [https://foodtracker.gamebus.eu/](https://foodtracker.gamebus.eu/) — do not use for new verification.

**Official GameBus v4 docs:** [docs.v4.gamebus.eu](https://docs.v4.gamebus.eu/)  
**Focused RAISE v4 references:** [`../integrations/gamebus-v4/`](../integrations/gamebus-v4/)

This SPA is loaded as a GameBus iframe. Read the official **v4** pages before changing `postMessage` behaviour. Do not invent protocol fields that those pages do not describe. Do not mirror Core API manuals or full GameBus docs into this repository.

Keep these layers distinct when reading or editing this file:

1. **Official GameBus v4 contract** — what [docs.v4.gamebus.eu](https://docs.v4.gamebus.eu) documents.
2. **Upstream v4 source** — read-only Git clone `C:\Users\20184558\eu.gamebus.core-upstream` / [Louar/eu.gamebus.core](https://github.com/Louar/eu.gamebus.core). Update with `git fetch` and `git pull` only.
3. **RAISE conventions** — this repo’s agreed usage that is not claimed as official sample-JSON fields.
4. **Empirically verified live behaviour** — observed on **foodtracker2**; older notes naming `foodtracker.gamebus.eu` are historical until re-verified.
5. **Historical Next docs** — [docs.next.gamebus.eu](https://docs.next.gamebus.eu) — not automatically valid for v4.

## Official pages (GameBus v4)

| Page | URL | Notes |
|------|-----|-------|
| Overview | https://docs.v4.gamebus.eu | Configurable behavior-change web apps (campaigns). |
| Custom embeds | https://docs.v4.gamebus.eu/integrations/custom-embeds | Task / page / menu iframe connection; `requestId` + `ACTIVITY_RESULT`. |
| Custom tasks | https://docs.v4.gamebus.eu/integrations/custom-embeds/custom-tasks | `IFRAME_READY` → `TASK` + `INPUT_COLLECTIONS`; child `ACTIVITY` / `SILENT_ACTIVITY` / `EXIT`. |
| Core API | https://docs.v4.gamebus.eu/core-api | REST API (paths under campaign `/api`; `/users/{userId}/activities`, client `/io`, etc.). |

For architecture, FEEL expressions, API merge/embed rules, YAML/ZIP workflow, and the compatibility audit, use [`../integrations/gamebus-v4/`](../integrations/gamebus-v4/).

## Historical — GameBus Next documentation index

The following URLs were the prior in-repo index target (**GameBus Next**). Retain for archaeology only; **re-verify on v4** before use.

| Page | Historical URL |
|------|----------------|
| Overview | https://docs.next.gamebus.eu |
| Why GameBus | https://docs.next.gamebus.eu/why-gamebus |
| Framework components | https://docs.next.gamebus.eu/framework-components |
| Core concepts | https://docs.next.gamebus.eu/explanations-core-concepts |
| Campaign | https://docs.next.gamebus.eu/explanations-core-concepts/campaign |
| Campaign app layout | https://docs.next.gamebus.eu/explanations-core-concepts/campaign-app-layout |
| Campaign content | https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content |
| Custom tasks | https://docs.next.gamebus.eu/integrations/custom-embeds/custom-tasks |
| Custom pages | https://docs.next.gamebus.eu/integrations/custom-embeds/custom-pages |
| Custom menu items | https://docs.next.gamebus.eu/integrations/custom-embeds/custom-menu-items |
| Core API | https://docs.next.gamebus.eu/core-api |
| GameBus Stories | https://docs.next.gamebus.eu/integrations/gamebus-stories |
| Expression language | https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content/explanations-expression-language |

**Historical working reference (Next handoff, 08 Dec 2026):** branch `docs/gamebus-expressions-core-api-reference` → `docs/integrations/GAMEBUS_EXPRESSIONS_AND_CORE_API_REFERENCE.md`. Illustrative only; **not** v4 FEEL SoT. See [`../integrations/gamebus-v4/EXPRESSIONS_REFERENCE.md`](../integrations/gamebus-v4/EXPRESSIONS_REFERENCE.md).

## How GameBus talks to this iframe

All three embed kinds use `window.parent.postMessage`. The child sends `IFRAME_READY` first. GameBus then sends context. Validated activities are stored through the participant activity API (typically `POST /api/me/activities`) after the parent checks origin and template providers.

| Embed | Parent sends | Child may post | Close / leave behaviour |
|-------|--------------|----------------|-------------------------|
| **Custom task** (`userTriggeredEmbedded`) | `TASK`, `INPUT_COLLECTIONS` | `ACTIVITY`, `SILENT_ACTIVITY`, **`EXIT`** | Official: `ACTIVITY` completes the task and **closes** the dialog; `SILENT_ACTIVITY` stores a checkpoint and **keeps** the dialog open unless a gateway outcome closes it (v4 docs); **`EXIT` closes the task** without requiring an activity payload. |
| **Custom page** (`AppEmbedPage`) | `MENU_ITEM`, `INPUT_COLLECTIONS` | `ACTIVITY`, `SILENT_ACTIVITY`, `NAVIGATE` | Already the main route; activity posts do **not** close it. `NAVIGATE` moves the parent to an internal path. |
| **Custom menu item** | `INPUT_COLLECTIONS` | `IFRAME_READY` (+ height), `NAVIGATE`, `ACTIVITY`, `SILENT_ACTIVITY` | Side-menu widget; report pixel height so the parent can size the iframe. |

### RAISE handshake completion (`src/platform/gamebus/bridge.ts`)

This SPA classifies each hash route as `gameBusEmbedKind: 'custom-task' | 'custom-page'` in `src/app/routes.ts`. That registry field — not `expectedActivity === null` — drives handshake completion. Task subroutes (for example Kitchen Skills `#/kitchen-day/review`) may return a null expected activity while still requiring a Custom Task handshake.

| Surface | `IFRAME_READY` retries stop when | Must not stop retries when |
|---------|----------------------------------|----------------------------|
| **Custom task** | Parent sends **`TASK`** | **`INPUT_COLLECTIONS` alone** (Custom Tasks often deliver collections before `TASK`) |
| **Custom page** | Parent sends **`MENU_ITEM` and/or `INPUT_COLLECTIONS`** | Waiting for a **`TASK`** that Custom Pages never send |

Resolved implementation defect (2026-10-12): Custom Pages such as `#/chef-results` previously retried `IFRAME_READY` indefinitely because the shared bridge only treated `TASK` as handshake completion. Regression coverage lives in `src/platform/gamebus/handshake.test.ts`. Live fix still requires deploying this build into GameBus and re-checking the embed console.

## Official contract vs RAISE convention vs live behaviour

### Official GameBus contract (custom-tasks / custom-pages / custom-menu-items)

- Message types listed on those pages are authoritative for iframe protocol.
- Custom **tasks** document **`EXIT`** in the embedded-task protocol.
- Activity `data` in the official sample JSON uses `template`, `start`, `end`, and `properties`. GameBus adds task-of-mission context itself.
- v4 custom-embed docs document optional **`requestId`** and parent **`ACTIVITY_RESULT`** for write confirmation.
- Origin checks are strict: messages accepted only from the configured embed URL origin; that origin must be allowed on the activity template provider.

### RAISE convention (this repo — not claimed as official sample-JSON fields)

- **On-behalf-of tutor reviews:** Kitchen Skills trainer posts `wastePracticeReview` as `SILENT_ACTIVITY` with **`actors: [selectedStudentActorId]`**. Official custom-tasks sample JSON may omit `actors`, but v4 Core `activityInputSchema` **does** accept `actors`. Do not invent other on-behalf fields. Do **not** add a `studentId` activity property for that purpose.
- Product-specific templates, property slugs, and hashes live in the Kitchen Skills contracts linked below — not in GameBus core docs.

### Empirically verified live behaviour (deployments)

**Active target for new verification:** `https://foodtracker2.gamebus.eu/`. Notes last confirmed on `foodtracker.gamebus.eu` must be **re-verified** on Foodtracker2 before treating them as current.

- Student Kitchen Skills Trim / Reuse / Portion use **`SILENT_ACTIVITY`** so the same task iframe can continue; **Finish challenge** posts **`{ type: 'EXIT' }`** (`src/platform/gamebus/exit.ts` via `postKitchenSkillsChallengeExit`).
- Trainer dashboard **Close** also posts **`EXIT`** (no review post on Close). Confirm dialog when **any** unsaved tutor assessment draft remains (all recipe–module drafts, not only the active tab).
- Tutor `wastePracticeReview` stays **`SILENT_ACTIVITY`** (+ RAISE `actors`) so the tutor iframe remains open for the next student/module.
- **v4 docs** describe optional `requestId` + parent `ACTIVITY_RESULT`. RAISE bridge does not yet consume `ACTIVITY_RESULT`; it still treats successful `postMessage` as **dispatched, awaiting feed confirmation**, not as persisted, and does not automatically re-post while outcome is unknown.
- Lunch, forecast, and closeout still post **`ACTIVITY`** where those products need task completion + dialog close.
- Input collections in this repo include `inputCollectionPari.me`; `kitchenGroupInput.activities` (`GET /groups/activities` filtered to `chefForecast` / `wasteMeasurement` for forecast/closeout); Kitchen Skills student and My Food Journey `kitchenGroupInputSelf.activities` (`GET /api/me/activities`); and Kitchen Skills trainer `kitchenSkillsTrainerInput.activities` (`GET /api/groups/activities` filtered to `trimSmart`, `rescueAndReuse`, `portionPrecision`, `wastePracticeReview`). Do not reuse `kitchenGroupInput` for Kitchen Skills or My Food Journey. Do **not** attach a trainer-style group Kitchen Skills feed to student Progress: peer comparison needs a privacy-safe anonymous aggregate, which this repo does not invent. My Food Journey (`#/student-journey`) is a Custom Page with no ACTIVITY post; see [`../how-to/configure-student-food-journey-access.md`](../how-to/configure-student-food-journey-access.md).

## Repo contracts

Product-specific slugs and hashes: [`KITCHEN_SKILLS_CHALLENGE_TASK.md`](KITCHEN_SKILLS_CHALLENGE_TASK.md), [`KITCHEN_SKILLS_CHALLENGE_ROUTES.md`](KITCHEN_SKILLS_CHALLENGE_ROUTES.md), [`../product/kitchen-skills-challenge/GAMEBUS_SLUG_CONTRACT.md`](../product/kitchen-skills-challenge/GAMEBUS_SLUG_CONTRACT.md). Other games: [`STUDENT_LUNCH_GAMEBUS.md`](STUDENT_LUNCH_GAMEBUS.md), [`KITCHEN_FORECAST_GAMEBUS.md`](KITCHEN_FORECAST_GAMEBUS.md), [`SERVICE_CLOSEOUT_GAMEBUS.md`](SERVICE_CLOSEOUT_GAMEBUS.md).
