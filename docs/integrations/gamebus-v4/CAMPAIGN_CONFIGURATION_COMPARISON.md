# Campaign configuration comparison — Foodtracker → Foodtracker2 migration verification

**Documentation role:** Investigation report (comparison).  
**Recorded:** 2026-12-15 (decisions recorded 2026-12-16; live holding-permission correction verified 2026-12-16; staff forecast-results gap investigated 2026-12-16; tutor embed-actor Core fix verified 2026-12-21).  
**Scope:** Verify whether the migrated Foodtracker2 campaign configuration preserves prior RAISE-intended behaviour. Investigation only — no export, import, ZIP changes, scoring edits, or application code changes.  
**Primary package under review (2026-12-15):** upstream Foodtracker **demo** `foodtracker.zip` from the then-local Core snapshot (`format: core-client-configuration`, `version: 7`, `setup.domains: [foodtracker2.gamebus.eu]`, `client.slug: foodtracker`). That demo is **not** the live Foodtracker2 baseline. The same ZIP is present in `eu.gamebus.core-upstream`.  
**Recorded baseline (2026-12-16):** local `config/gamebus-v4/baseline/configuration.yaml` (gitignored; not necessarily current live YAML).  
**Core sources:** current reference is `eu.gamebus.core-upstream`. Historical 2026-12-15 comparison used the former `eu.gamebus.core-main` snapshot, which is no longer retained.  
**RAISE application:** this repository; application code was not changed by this comparison.  
**Cross-references:** [`README.md`](README.md), [`ARCHITECTURE_REFERENCE.md`](ARCHITECTURE_REFERENCE.md), [`EXPRESSIONS_REFERENCE.md`](EXPRESSIONS_REFERENCE.md), [`CORE_API_REFERENCE.md`](CORE_API_REFERENCE.md), [`CAMPAIGN_CONFIGURATION_WORKFLOW.md`](CAMPAIGN_CONFIGURATION_WORKFLOW.md), [`COMPATIBILITY_AUDIT.md`](COMPATIBILITY_AUDIT.md).

### Investigation action ownership (use on every GameBus investigation)

| Category | Meaning | Examples |
|----------|---------|----------|
| **Manual (human in GameBus admin UI)** | Changes or logins only a campaign editor/admin can perform in the live tenant | Holdings permissions, property `isRequired`, schema edits, menu/page flags |
| **Cursor / agent** | Read-only inspection, docs, SPA/Core source analysis, authenticated browser **verification** when a session is available | Diff ZIP vs contracts, call `/api/…` in an existing browser session, update this report |
| **Configuration change required** | Authored campaign config must change (YAML/admin); no SPA change implied | Holding permissions, eligibility JSON, property schemas |
| **Application change required** | RAISE SPA / bridge / parsers must change | Only when product explicitly approves code work |
| **Verification steps** | How to prove the fix without mutating production beyond the approved edit | Account codes, API checks, closeout eligibility replay |

When a **manual** config change is required, always give exact editor navigation, field names, and values (see §8).

---

## 1. Executive summary

The ZIP is a complete v4 authored-config package for Foodtracker2. Against RAISE contracts, how-tos, historical live notes, and the package’s own `MIGRATION.md`, **most learner activity/property vocabulary, missions, embeds, collections keys, providers, and the combined tutor scoring formula are present and coherent**.

Valid v4 syntax moves (ConditionDocument eligibility, FEEL outcomes, group-scoped trainer URL, `creditLimit`) are **not** treated as defects when behaviour matches the intended migration.

### Approved configuration decisions (2026-12-16)

These are **configuration-level** decisions. **No application / SPA changes** are required.

| # | Decision | Implication for Foodtracker2 config | Status in this report |
|---|----------|-------------------------------------|------------------------|
| 1 | **`reviewedActivityId` is intentionally deprecated.** Remove its requirement from the `wastePracticeReview` activity template and from kitchen-feedback eligibility. Do **not** reintroduce it into the SPA. | Config correction still needed on the live/package YAML (`isRequired` + eligibility). SPA already omits it. | **Correction required** (config only) |
| 2 | **Combined tutor assessment is the approved configuration.** Missing legacy tutor properties (`reviewedGame`, shared score slugs, `chefFeedback`) are **intentional**. | No restoration of legacy property links. Tutor embed `#/kitchen-day-tutor-combined` is the approved path. | **Correctly migrated** (intentional) |
| 3 | **`ingredientWeightGrams` must use `exclusiveMinimum: 0`.** | Config correction still needed (schema currently `minimum: 0`). | **Correction required** (config only) |

**Verification status legend**

| Status | Meaning |
|--------|---------|
| **Correctly migrated** | Present and matches prior intended behaviour |
| **Syntax changed; behaviour preserved** | v4 form differs; outcome matches intent |
| **Behaviour changed** | Observable behaviour differs from prior/contract intent |
| **Missing / incorrectly configured** | Absent or wrong relative to intended behaviour |
| **Correction required** | Config (or aligned SPA) must change for intended behaviour |
| **Insufficient evidence** | Cannot prove previous live value from available sources |

---

## 2. Evidence and provenance

| Source | Role | Limit |
|--------|------|-------|
| Demo `foodtracker.zip` → `configuration.yaml` | 2026-12-15 migration package under review | Demo/migration package; **not** the live Foodtracker2 baseline |
| 2026-12-16 baseline `config/gamebus-v4/baseline/` | Recorded Foodtracker2 export, preserved locally and gitignored | Not necessarily current live YAML; holdings after 2026-12-16 were not re-exported |
| `_DEMOS/gamebus-foodtracker/MIGRATION.md` | Stated migration decisions (40/60 scoring, 1 assessment/day, required activity/session refs, combined feedback path) | Author intent for the package |
| RAISE `docs/product/kitchen-skills-challenge/GAMEBUS_SLUG_CONTRACT.md` | Locked SPA property/activity vocabulary | Describes product target; historical live domain was `foodtracker.gamebus.eu` |
| RAISE contracts / how-tos / `docs/current-state/IMPLEMENTATION_STATUS.md` | Historical admin notes (menus, collections, tutor dual routes) | No historical YAML dump in Git |
| RAISE `src/…/mapWastePracticeReview.ts` + combined mapper/tests | What the SPA actually posts | App behaviour, not campaign YAML |
| Former local Core snapshot `4.1.0` | Import/FEEL/`creditLimit` semantics; pre-tutor-fix embed rules | Historical 2026-12-15 evidence; snapshot tree no longer retained |
| Upstream Core clone | Tutor embed fix `1e597ed1` and later `main` | `eu.gamebus.core-upstream`; sole current local reference |
| Live Foodtracker2 (authenticated API checks 2026-12-16) | Holdings permissions + `/api/groups/activities` as Chef / Staff / Admin | Confirms supervisors holding gap and post-fix; not a full YAML export |
| Historical Foodtracker YAML | Would confirm previous live field-for-field | **Not in repo** |

**Previous configuration** in the tables below means the best available historical contract / live-admin evidence, not a missing YAML file.

---

## 3. Migration verification matrix

### 3.1 Activity templates and property templates

| Configuration element | Previous configuration | New Foodtracker2 (`foodtracker.zip`) | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|--------------------------------------|------------------------|---------------------|---------------------|
| Core RAISE activity slugs | `studentLunchCheckin`, `chefForecast`, `wasteMeasurement`, `trimSmart`, `rescueAndReuse`, `portionPrecision`, `wastePracticeReview` (+ lunch log) | All present with stable slugs | None material | **Correctly migrated** | None |
| System templates | Platform milestones/rewards | `milestoneTransition`, `missionCompletion`, `reachStreakGoal`, `reachSkillGoal`, `wonReward` (`isProtected: true`) | Expected v4 system set | **Correctly migrated** | None |
| `trimSmart` property set | Contract required: session/date/submittedAt, ingredient*, weights, techniques, wastes, duration; `recipeId` optional until cutover; no `ingredientCategory` | Required links match contract set; `recipeId` optional; `ingredientCategory` absent; optional `categoryDetail` + `reviewedActivityId` still linked | Extra optional props do not change SPA posts | **Correctly migrated** (optional leftovers harmless) | Optional unlink of unused optionals |
| `rescueAndReuse` property set | session/date/submittedAt, ingredientId, reusableWasteGrams, reuseDestination; `recipeId` optional; no `reuseMethod` | Matches; `recipeId` optional; `reuseMethod` absent | None | **Correctly migrated** | None |
| `portionPrecision` property set | session/date/submittedAt, recipeId/Name, recipeComposition, finalRecipeWeightGrams | Matches; all required except `selectedTaskOfMission` | None | **Correctly migrated** | None |
| `wastePracticeReview` — combined scores | Combined route posts `portion*` / `trim*` / `rescue*` TE/PQ/feedback | All six score + three feedback templates exist and are linked (optional) | Aligns with combined SPA | **Correctly migrated** | None |
| `wastePracticeReview` — legacy scores | Legacy route historically used `reviewedGame`, shared score slugs, optional `chefFeedback` | **Absent** from propertyTemplate table; tutor embed is combined-only | Legacy `#/kitchen-day-tutor` cannot post — **approved / intentional** | **Correctly migrated** (intentional combined-only) | None — do not restore legacy properties |
| `wastePracticeReview.reviewedActivityId` | Slug contract + SPA: **deprecated**; combined mapper omits | Linked **`isRequired: true`**; feedback eligibility also requires non-blank | Combined SPA posts rejected or unscored | **Correction required** (config) | **Remove requirement** from activity template + kitchen-feedback eligibility; do not add to SPA |
| `wastePracticeReview.recipeId` | Required on new SPA posts; optional on live GB until cutover | Linked optional | Compatible with SPA (SPA still posts it) | **Correctly migrated** | None |
| `wastePracticeReview.serviceDate` / `unusualEvent` | Deprecated for new posts | Still linked, **optional** | No force on SPA | **Correctly migrated** (leftover OK) | Optional unlink |
| Forecast / closeout / lunch templates | Documented RAISE slugs | Present with expected property links | None material for slug surface | **Correctly migrated** | None |

### 3.2 Property slugs, schemas and data types

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Score integers 0–5 | Combined scores integer 0–5 | JSON Schema `integer` `minimum: 0` `maximum: 5` | None | **Correctly migrated** | None |
| `trimTechniques` enum | peeling…other (10 values) | Same enum | None | **Correctly migrated** | None |
| `ingredientWeightGrams` | Contract + approved decision: `exclusiveMinimum: 0` (must be &gt; 0) | `minimum: 0` (allows 0) | Zero starting weight validates | **Correction required** (config) | Set schema to **`exclusiveMinimum: 0`** (keep waste fields at `minimum: 0`) |
| Waste / reusable grams | `minimum: 0` | `minimum: 0` | None | **Correctly migrated** | None |
| String identities (`sessionId`, `ingredientId`, …) | non-empty string | `minLength: 1` | None | **Correctly migrated** | None |
| Payload envelope | `{ value: … }` (+ `unit` for duration) | Object schemas with `value` | None | **Correctly migrated** | None |

### 3.3 Missions, milestones and tasks

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Missions | Kitchen staff, chef, student, kitchen-staff feedback | `kitchen-staff-mission`, `chef-mission`, `student-mission`, `chef-kitchen-staff-feedback` | Naming/structure preserved | **Correctly migrated** | None |
| Milestone hit policy | FIRST (historical docs) | All listed milestones `hitPolicy: FIRST` | None | **Correctly migrated** | None |
| Student Kitchen Day task | One embed with trim + rescue + portion; URL `#/kitchen-day` | Task `kitchen-challange` (legacy spelling) → those three templates; URL `#/kitchen-day` | Typo slug retained by design (`MIGRATION.md`) | **Syntax changed; behaviour preserved** | None (keep legacy spelling) |
| Tutor assessment task | Dual SPA routes exist in code; product now approves combined only | `inspect-kitchen-sessions` → `wastePracticeReview`; URL **`#/kitchen-day-tutor-combined` only** | Combined-only campaign path | **Correctly migrated** (approved combined configuration) | None |
| Student credit receiver | Feedback credits kitchen participant | Internal task `receive-kitchen-feedback` + rule matching WPR from `inspect-kitchen-sessions` | Matches `MIGRATION.md` (“credits the kitchen participant”) | **Correctly migrated** | None |
| Chef forecast / closeout / lunch embeds | GitHub Pages RAISE hashes | Same host; forecast/closeout/choose-lunch present | None material | **Correctly migrated** | None |
| Enrollments by group | Staff / student / chef missions | Group enrollments for kitchen-staff, student, chef | Consistent with group model | **Correctly migrated** | None |

### 3.4 Task-rule eligibility conditions

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Eligibility language | Historical Next: ZEN-style task expressions (handoff) | **ConditionDocument** JSON (`$template`, `gte`, `exists`, `or`/`and`, `nonBlank`) | Language/form change only for lunch/forecast/KS student rules | **Syntax changed; behaviour preserved** (for non-review rules checked) | None — do not paste ZEN |
| Kitchen challenge student rule | Any of trim/portion/rescue with sensible metrics | `or` of three templates with `gte: 0` metrics | Allows credit on module evidence | **Correctly migrated** | None |
| Kitchen feedback / review rule | SPA/contract + approved decision: identity via session + recipe + scores; **not** `reviewedActivityId` | Requires `$reviewedActivityId.value` nonBlank **and** combined score pair consistency **and** `$selectedTaskOfMission.slug: inspect-kitchen-sessions` | Without `reviewedActivityId`, rule never matches SPA combined posts | **Correction required** (config) | **Remove `$reviewedActivityId` requirement** from eligibility; keep combined score / task-slug checks as otherwise correct |
| `selectedTaskOfMission` on review eligibility | SPA omits property in outbound payload | Required in eligibility via slug match | Core injects task context on embed posts (v4 activity/mission modules) | **Syntax changed; behaviour preserved** (if posts go through tutor TASK) | None if always posted from that TASK |
| Lunch / forecast / closeout rules | mealType / forecast fields / actualCustomers | Present as ConditionDocuments | Preserved intent | **Correctly migrated** | None |

### 3.5 Skill outcome expressions and point allocation

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Review points formula | `MIGRATION.md`: 40% efficiency + 60% quality → 0–10 | FEEL: `floor(0.5 + 0.8 * mean(TE…)[item != null] + 1.2 * mean(PQ…)[item != null])` | Same weights; FEEL `mean` + null filter | **Syntax changed; behaviour preserved** | None |
| Partial module assessments | Combined SPA may omit unused modules | Nulls dropped from `mean`; zeros kept (FEEL probe) | Partial sets still score remaining modules | **Correctly migrated** relative to FEEL design | Confirm product wants partial credit |
| Daily assessment cap | `MIGRATION.md`: one credited assessment per day | `creditLimit: { amount: 10, period: days, n: 1 }` | Caps ~10 pts/day ≈ one max assessment | **Syntax changed; behaviour preserved** | None |
| Fixed point outcomes | Lunch/forecast/closeout/KS student flat points | Numeric FEEL literals (`2`, `5`, `10`, reset `0 - member.contribution`) | Preserved style | **Correctly migrated** | None |
| Historical ZEN `avg` / ternary examples | Next handoff illustrations | Not used in ZIP outcomes | N/A if not deployed | **Syntax changed; behaviour preserved** (ZIP already FEEL) | Never reintroduce ZEN |

### 3.6 Rule ordering and hit policies

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Milestone `hitPolicy` | FIRST vs continue-all documented on Next | `FIRST` on all Foodtracker milestones | Matches prior FIRST usage | **Correctly migrated** | None |
| Gateway firing | Historical ZEN-style member contribution gates | FEEL: e.g. `member.contribution / 5`, `/ 15`, reset `1` | Language change; progression thresholds expressed in FEEL | **Syntax changed; behaviour preserved** (thresholds as authored) | None unless live thresholds differed (unproven) |
| Review rule vs staff rules | Feedback credits participant via dedicated path | Review outcome on `receive-kitchen-feedback`; staff challenge separate | Matches migration narrative | **Correctly migrated** | None |

### 3.7 Input collections and filters

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Collection keys | `inputCollectionPari`, `kitchenGroupInput`, `kitchenGroupInputSelf`, `kitchenSkillsTrainerInput`, `serviceCloseoutInputs` | Same keys | SPA key contracts satisfied | **Correctly migrated** | None |
| `kitchenGroupInput` | `GET /api/groups/activities` filtered chefForecast + wasteMeasurement, limit 500 | Same path + `$templates` filter, limit 500 | None | **Correctly migrated** | None |
| `kitchenSkillsTrainerInput` | Docs often show `GET /api/groups/activities` + KS templates | **`GET /api/groups/kitchen-staff-group/activities`** + same templates, limit 500 | Group-scoped URL; SPA reads by collection key, not URL | **Syntax changed; behaviour preserved** (if response shape under key matches) | Live smoke-check feed shape only |
| `kitchenGroupInputSelf` | `GET /api/me/activities` for student KS / journey | `/api/me/activities` with `$templates` including lunch check-in + KS + WPR, limit 500 | Explicit template filter (stricter/clearer) | **Syntax changed; behaviour preserved** | None |
| Attachments | Tutor task → trainer input; Progress/Journey → self; Admin → group + trainer | Matches: `inspect-kitchen-sessions` has trainer (+ self/me); student pages use self; admin has group+trainer | Privacy: student Progress not given trainer feed | **Correctly migrated** | None |

### 3.8 Providers and permissions

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Embed provider origin | `https://parva662.github.io` | `providerPari.origins: [https://parva662.github.io]` | None | **Correctly migrated** | None |
| Campaign origin | Historical foodtracker host | `core.origins: [https://foodtracker2.gamebus.eu]` | Domain update expected | **Correctly migrated** | None |
| Provider ↔ activity links | RAISE embeds need provider on templates | `providerPari` + `core` linked to lunch/forecast/closeout/KS/WPR | Covers SPA posts | **Correctly migrated** | None |
| Group activity exposure (supervisors holding) | Staff holding had `EXPOSE_ACTIVITIES` `WITHIN_GROUP`; chefs need the same on their participant holding for group feeds | **Package / pre-fix live:** supervisors holding had **no** permissions. **Post-fix live (2026-12-16):** `EXPOSE_ACTIVITIES` + `WITHIN_GROUP` on **Foodtracker supervisors** (`706bbdf0-…`) | Closeout for Chef fixed (§8). Staff still cannot see Chef-owned `wasteMeasurement` across holdings → `#/chef-results` **Results pending** (§9) | **Partially corrected** | Keep supervisors permission; apply §9 Option A or B for staff/admin closeout visibility |

### 3.9 Groups, roles and holdings

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Groups | kitchen-staff, student, chef, admin | Same four slugs | None | **Correctly migrated** | None |
| Holdings / observer model | Supervisors observe without trainer rights (`MIGRATION.md`) | Holdings “Students and kitchen staff” + “Foodtracker supervisors”; enrollments scoped | Matches stated migration model | **Correctly migrated** | None |
| Mission enrollment mapping | Staff↔kitchen mission; chefs↔chef + feedback; students↔student | Present via `missionEnrollmentForGroup` | None material | **Correctly migrated** | None |

### 3.10 Custom pages, embedded tasks and menu items

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Embed base URL | GitHub Pages RAISE app | Same `parva662.github.io/raise-food-waste-minigames/` | None | **Correctly migrated** | None |
| `/admindashboard` | Live note (2026-10-27): `isGloballyAvailable` gap; **empty menuItems** | `isGloballyAvailable: false`; menu **“Admin dashboard”** for `admin-group` + `chef-group` | Closes historical access gap; title ≠ how-to’s “Kitchen Management Dashboard” | **Behaviour changed** (improved vs historical gap) | Optional title alignment only |
| My Food Journey | `#/student-journey` custom page + self collections | `/studentdashboard` embed + `kitchenGroupInputSelf`; menu for `student-group` | Matches how-to intent | **Correctly migrated** | None |
| Staff skill progress | `#/kitchen-day-progress` | `/staff-skill-progress` embed; kitchen-staff menu; self collection | Matches | **Correctly migrated** | None |
| Kitchen skill feedback menu | Chef access to tutor workflow | Menu → `/kitchen-staff-feedback` for `chef-group`; task embed combined tutor | Combined-only | **Correctly migrated** for combined strategy | None |
| Forecast dashboards | Staff/chef pages + collections | Present with expected collections | None material | **Correctly migrated** | None |

### 3.11 Activity merging and persistence configuration

| Configuration element | Previous configuration | New Foodtracker2 | Behavioural difference | Verification status | Required correction |
|----------------------|------------------------|------------------|------------------------|---------------------|---------------------|
| Per-template `mergeExpression` | Historical merge behaviour not YAML-captured in RAISE | **No** `mergeExpression` on activity templates in ZIP (only `isProtected`) | Defaults to Core behaviour; embed creates skip auto time-window merge (v4 Core) | **Insufficient evidence** for previous live merge settings; **Correctly migrated** relative to v4 defaults / RAISE silent-post design | None unless product relied on HTTP merge windows |
| Silent vs closing posts | Student/tutor use `SILENT_ACTIVITY`; Finish uses `EXIT` | Task types `USER_TRIGGERED_EMBEDDED` / `INTERNAL`; silent is message protocol, not YAML flag | Preserved app/protocol behaviour | **Correctly migrated** | None |
| On-behalf `actors` | Tutor posts `actors: [student]` | Accepted by v4 `activityInputSchema`; not a YAML property | Unchanged | **Correctly migrated** | None |

---

## 4. Cross-cutting items (SPA ↔ ZIP ↔ decisions)

| Topic | RAISE SPA / slug contract | `foodtracker.zip` (+ `MIGRATION.md` notes) | Decision / implication |
|-------|---------------------------|--------------------------------------------|------------------------|
| `reviewedActivityId` | Deprecated; combined mapper omits | Required on template + eligibility; migration text mentioned activity/session refs | **Approved:** deprecate — **config must drop requirements**; no SPA change |
| Legacy tutor properties | Legacy route code still exists | Removed; tutor embed is combined-only | **Approved:** combined-only — missing legacy props are intentional |
| `ingredientWeightGrams` | `exclusiveMinimum: 0` | `minimum: 0` | **Approved:** config must use `exclusiveMinimum: 0` |
| Scoring weights | Not hard-coded in SPA | 40/60 via 0.8 / 1.2 FEEL + 10 pt/day cap | Config owns scoring; aligns with migration doc |
| Trainer list URL | Docs often `/api/groups/activities` | Group-scoped `/api/groups/kitchen-staff-group/activities` | OK if `INPUT_COLLECTIONS.kitchenSkillsTrainerInput` shape unchanged |

---

## 5. FEEL probe notes (outcome behaviour)

Temp `feelin` evaluation (outside upstream) for the ZIP kitchen-review formula:

| Case | Result |
|------|--------|
| All six scores present | Integer outcome in 0–10 band (example complete set → **9**) |
| Some scores `null` / omitted | Remaining modules still averaged; nulls excluded |
| `mean([])` | `null` (no credit) |
| Legacy ZEN `avg` / `?:` | Fail / null — **not** used in ZIP |

Full command notes: Appendix B.

---

## 6. Import / packaging notes (not behavioural campaign deltas)

| Topic | Finding |
|-------|---------|
| Archive | v7 only; full authored replacement on import |
| `setup` | Domains + demo code users; exports omit `setup` |
| ZIP vs `configuration/` folder | Semantically aligned for inspected endpoints/WPR links (byte hash may differ) |
| Live ≡ ZIP | **Holdings permissions:** live now **differs** from ZIP (supervisors `EXPOSE_ACTIVITIES` added). Full authored YAML export still not in repo |

Do **not** import from this report alone.

---

## 7. Pending configuration corrections (approved; not implemented here)

Do **not** change application code for these items.

1. **`reviewedActivityId`:** On `wastePracticeReview`, stop requiring the property link; remove `$reviewedActivityId` from kitchen-feedback eligibility. Optionally unlink the property. Do not add it to the SPA.
2. **`ingredientWeightGrams`:** Change schema from `minimum: 0` to **`exclusiveMinimum: 0`** (waste fields stay `minimum: 0`).
3. **Legacy tutor properties:** No action — absence is approved under combined tutor assessment.
4. **Optional cleanup:** Unlink unused `categoryDetail` / leftover `reviewedActivityId` on `trimSmart`; unlink deprecated optional WPR fields (`serviceDate`, `unusualEvent`) if desired.
5. **Baseline process:** Export live Foodtracker2 (now includes supervisors `EXPOSE_ACTIVITIES`) → `config/gamebus-v4/baseline/` and diff to ZIP so the package does not reintroduce the gap on re-import.

---

## 8. Live correction — Service Closeout / Chef Alpha forecast (2026-12-16)

### 8.1 Root cause

| Layer | Finding |
|-------|---------|
| **Configuration** | Holding **Foodtracker supervisors** (`chef-group`, `admin-group`) had **no** `groupHoldingPermission`. Chef Alpha is a **participant** only in `chef-group`. Core `/api/groups/activities` requires `EXPOSE_ACTIVITIES` on the activity owner’s group holding (Core `GROUP-07` in `_BUSINESS_RULES/1-client-user-module.md`). |
| **Application** | Service Closeout correctly reads only `kitchenGroupInput.activities` and selects the **authenticated** chef’s eligible `chefForecast` (`selectCurrentUserForecastForDate`). No SPA bug. |
| **Symptom** | Forecast existed on `/api/me/activities` but not in the chef’s group feed → UI: “No submitted forecast was found for this service date.” |

### 8.2 Correction applied (manual in GameBus — already done)

| Field | Value |
|-------|--------|
| **Who** | Campaign editor/admin (human) |
| **Cursor** | Did **not** change live config |
| **Navigation** | Sign in as Campaign admin → sidebar **Campaign** → **Holdings** (`/edit/holdings`) → open **Foodtracker supervisors** → **Permissions** (`/edit/holdings/{holdingId}/permissions`) → **Add row** |
| **Holding** | Foodtracker supervisors (live id `706bbdf0-9340-5d76-a296-6d80640e0c7a`) |
| **Object** | `EXPOSE_ACTIVITIES` |
| **Access** | `WITHIN_GROUP` |
| **Not added** | `BETWEEN_GROUP`, `EXPOSE_GROUP_MEMBERSHIPS`, membership changes, SPA changes |

### 8.3 Verification result (Cursor, authenticated browser — 2026-12-16)

| Check | Result |
|-------|--------|
| Permission persisted | **Yes** — supervisors holding `permissionsCount: 1`; objects `["EXPOSE_ACTIVITIES"]`, access `WITHIN_GROUP`, permission id `01a27f43-9c8a-7ef7-8bb0-9fd9b7e7b29a` |
| Chef Alpha in `/api/groups/activities` (`$templates` chefForecast + wasteMeasurement) | **Yes** — own forecasts for `2026-12-16` and `2026-12-17` present |
| Closeout path for `2026-12-16` | **Matched** — activity `01a279e3-40bd-7478-9130-0b33f1d3aba7`, `forecastTotalCustomers: 280`, `submittedAt: 2026-12-15T13:27:42.949Z`, eligible under Helsinki advance window; authenticated-actor filter would select it |
| Unintended visibility (closeout fix) | Admin still does not see Chef activities via supervisors `WITHIN_GROUP`. Staff still do not see Chef activities — **correct for isolating holdings**, but that remaining isolation is the root of the **forecast-results** gap in §9 |

### 8.4 Action ownership for this item

| Category | Status |
|----------|--------|
| Manual in GameBus | **Done** by user (permission row above) |
| Cursor | Verify APIs + document in this report |
| Configuration change required | **Done live**; still outstanding in upstream `foodtracker.zip` / future baseline export |
| Application change required | **None** |
| Follow-up verification | Optional: open `#/service-closeout` as Chef Alpha for service date 2026-12-16 and confirm “Submitted forecast” UI |

---

## 9. Live investigation — Kitchen staff Alfa “Results pending” (2026-12-16)

### 9.1 Observed behaviour

| Actor | `/staffdashboard` → `#/chef-results` for service `2026-12-16` |
|-------|----------------------------------------------------------------|
| Chef Alpha | Forecast performance calculated (personal + team) |
| Kitchen staff Alfa | Personal forecast visible; header **Results pending**; no completed result |

### 9.2 SPA behaviour (no application defect)

Participant results (`src/products/forecast-results/`) build solely from `kitchenGroupInput.activities`:

1. Parse `chefForecast` + `wasteMeasurement` from the group feed (`groupCalculationSource.ts`).
2. Personal “Result ready” requires **own eligible forecast** **and** a **matching `wasteMeasurement` for the same `serviceDate`**.
3. Missing closeout with own forecast → **Results pending** (by design; see `KITCHEN_RESULTS.md` / diagnose how-to).

Authenticated-user forecast selection is unchanged and correct.

### 9.3 Live feed comparison (`GET /api/groups/activities`, `$templates` = chefForecast + wasteMeasurement)

| Viewer | Own `chefForecast` 2026-12-16 | Chef Alpha `wasteMeasurement` 2026-12-16 | Other staff forecasts | Sees any Chef Alpha activity |
|--------|-------------------------------|------------------------------------------|----------------------|------------------------------|
| **Chef Alpha** | Yes (280) | **Yes** (actor Chef Alpha, actualCustomers 270) | Yes (Kitchen staff Alfa) | Yes (own) |
| **Kitchen staff Alfa** | Yes (300) | **No** | Only self in feed | **No** |
| **Campaign admin Alfa** | N/A | **No** | Staff forecasts only (via ghost on kitchen-staff) | **No** |

Closeout for 2026-12-16 is stored as **Chef Alpha**’s `wasteMeasurement`. Staff never receive it in `kitchenGroupInput` → SPA correctly shows **Results pending**.

### 9.4 Confirmed root cause

| Layer | Finding |
|-------|---------|
| **Not** input request filters | Same `kitchenGroupInput` endpoint/filters for the closeout/results embeds |
| **Not** property privacy *(for staff feed gap before Option B)* | Activity row absence across holdings. **After Option B**, admin/staff still hit **private dish-id** fields on `wasteMeasurement` — see §9.9 |
| **Configuration / holdings** | Holdings do **not** bridge: staff participant in `kitchen-staff-group` (Students and kitchen staff + `EXPOSE_ACTIVITIES` `WITHIN_GROUP`); Chef participant in `chef-group` (Foodtracker supervisors + `EXPOSE_ACTIVITIES` `WITHIN_GROUP`). Core sharing is **per holding**; `BETWEEN_GROUP` only spans sibling groups **inside one holding**. |
| **Membership asymmetry** | Demo already gives Chef **ghost (+ trainer)** on `kitchen-staff-group` (so Chef can see staff activities). Kitchen staff have **no** membership on `chef-group`, so they cannot view Chef-owned closeouts even after supervisors `EXPOSE_ACTIVITIES`. |
| **Core limitation** | No holding permission can expose **only** `wasteMeasurement` and not `chefForecast`. `activityTemplateOfGroupHolding` is not used in group activity listing filters. |

### 9.5 Implications

| Surface | Impact today | After recommended fix (staff can view chef-group activities) |
|---------|--------------|---------------------------------------------------------------|
| Staff `#/chef-results` | Results pending despite own forecast | Can join own forecast + shared closeout → Result ready |
| Chef `#/chef-results` | Already works | Unchanged |
| You vs Team | Staff side incomplete (no closeout) | Staff can include Chef forecast in peer set (same templates already requested); acceptable for team comparison |
| Admin `#/chef-results-admin` | Misses Chef-authored `wasteMeasurement` | Still missed unless admin also gains chef-group view (ghost) or structural holding change |
| Historical performance | Staff history empty for Chef-closed days | Backfills once feed includes those closeouts (no re-post needed) |
| Participant privacy | Students unaffected | Preferred fix avoids putting students in a `BETWEEN_GROUP` holding with chefs |

### 9.6 Narrowest supported corrections (choose one; **not implemented**)

Core cannot grant “wasteMeasurement-only” exposure. Options:

#### Option A — Per-user `ghost` on `chef-group` (does **not** scale)

Works for a few named accounts only. **Reject for production** when many people join as kitchen staff — each new joiner would need a manual membership.

#### Option B — **Recommended for many staff:** same holding + `BETWEEN_GROUP`

Anyone who is a **participant in `kitchen-staff-group`** automatically sees sibling **`chef-group`** activities (including Chef’s `wasteMeasurement`). **No per-person ghost adds.**

**Why a holding change is required:** `BETWEEN_GROUP` only works between groups that share **one** holding. Today `kitchen-staff-group` and `chef-group` are in **different** holdings, so no permission row alone can bridge them. Students currently share the staff holding — they must **not** sit under the same `BETWEEN_GROUP` grant as chefs.

**Target shape**

| Holding (name suggestion) | Child groups | Permission |
|---------------------------|--------------|------------|
| **Kitchen operations** (new or renamed) | `kitchen-staff-group`, `chef-group` only | **`EXPOSE_ACTIVITIES`** + **`BETWEEN_GROUP`** (and keep/add `WITHIN_GROUP` if the UI stores modes separately — ensure between-group activity exposure is on) |
| **Students** (existing “Students and kitchen staff” after move, or new) | `student-group` only | Keep staff-style within-group exposure as needed for students; **no** chef sibling |
| **Foodtracker supervisors** | `admin-group` (chef moved out) | Keep observer model; optional separate grants |

| Category | Detail |
|----------|--------|
| **Manual (user)** | Holdings + move groups + permission — exact steps below |
| **Cursor** | After apply: verify staff / chef / student `/api/groups/activities`; confirm `#/chef-results` for a new staff joiner without extra membership edits |
| **Configuration** | Holding membership of groups + `groupHoldingPermission` |
| **Application** | **None** |

**Exact manual navigation (GameBus admin)**

1. Sign in as Campaign admin → **Campaign** → **Holdings** (`/edit/holdings`).
2. **Create holding** (e.g. name **Kitchen operations**, type **GROUP**). Leave students out of it.
3. **Campaign** → **Groups** (`/edit/groups`) → open **Kitchen staff group** (`kitchen-staff-group`) → set parent / child-of holding to **Kitchen operations**.
4. Same for **Chef group** (`chef-group`) → **Kitchen operations**.
5. Ensure **Student group** (`student-group`) remains on a holding that does **not** include `chef-group` (rename/repurpose “Students and kitchen staff” if needed).
6. **Holdings** → **Kitchen operations** → **Permissions** → **Add row**:
   - **Objects:** `EXPOSE_ACTIVITIES`
   - **Access:** `BETWEEN_GROUP`
   - Optionally a second row or same-row objects per editor rules: also `WITHIN_GROUP` if required so same-group staff still see each other (today staff holding used `WITHIN_GROUP`; after the move, either keep a `WITHIN_GROUP` row with `EXPOSE_ACTIVITIES` **or** rely on `BETWEEN_GROUP` which Core treats as including same-group — verify in UI that staff↔staff still works).
7. Do **not** put `student-group` in Kitchen operations with that `BETWEEN_GROUP` grant.

**Optional admin dashboard:** add Campaign admin as **`ghost`** on `kitchen-staff-group` and/or `chef-group`, or include a dedicated observer path — admin is not automatically fixed by staff↔chef `BETWEEN_GROUP` if admin only sits in `admin-group`.

#### Option C — Application change (out of preferred scope)

Teach forecast-results to load shared closeout without chef-group exposure. Only if product rejects holding redesign.

**Do not** use `BETWEEN_GROUP` on **Foodtracker supervisors** alone — staff are not in that holding.

### 9.7 Action ownership summary

| Category | Status |
|----------|--------|
| Manual in GameBus | **Done (Option B)** — holding **Kitchen Operation** with `chef-group` + `kitchen-staff-group`; permission `EXPOSE_ACTIVITIES` + `EXPOSE_GROUP_MEMBERSHIPS` / `BETWEEN_GROUP`; students on separate **Students holding** |
| Cursor | Live re-verify 2026-12-16 after user applied B (below) |
| Configuration change required | **Applied live**; sync into baseline/ZIP on next export |
| Application change required | **None** |
| Verification after manual fix | **Passed** (API) — see §9.8 |

### 9.8 Live verification after Kitchen Operation (2026-12-16)

| Check | Result |
|-------|--------|
| Kitchen staff Alfa `GET /api/groups/activities` (`chefForecast` + `wasteMeasurement`) for `2026-12-16` | **Own forecast (300)** + **Chef `wasteMeasurement` (270)** + **Chef forecast (280)** |
| Closeout join for staff results | **Activity present** — full SPA join still depends on readable closeout properties (§9.9) |
| Student Alfa same group-activities query | **Empty** — no Chef activities |
| Kitchen Operation permissions | `EXPOSE_ACTIVITIES` + `EXPOSE_GROUP_MEMBERSHIPS` / `BETWEEN_GROUP` |
| Campaign admin Alfa membership | `ghost` on `kitchen-staff-group` (Kitchen Operation); **not** on `chef-group`; `admin-group` stays under **Foodtracker supervisors** |

### 9.9 Admin dashboard vs Chef (2026-12-16) — not a missing admin-group holding permission

| Surface | Chef Alpha | Campaign admin Alfa |
|---------|------------|---------------------|
| `/admindashboard` Overview (Wed 16 Dec) | **Complete** — 270 customers, 940 g surplus | **forecast_only** — “Waiting for service closeout”, customers/surplus Unavailable |
| `GET /api/groups/activities` waste row for 2026-12-16 | Full activity | **Same activity id present** |
| Readable `wasteMeasurement` properties | All required fields (owner) | **11 props** — missing **`mainItemId` / `vegetarianItemId` / `soupItemId` / `dessertItemId`** (`defaultVisibility: private`) |
| SPA parse (`parseGameBusWasteMeasurementActivity`) | Accepts → `kind: complete` | Rejects (`invalid_value` / missing required) → `kind: forecast_only` |

**Root cause:** Holding/`EXPOSE_ACTIVITIES` already lets admin **see the closeout row**. Private property templates strip dish-id fields for non-owners, so the management SPA cannot treat closeout as complete. Adding another permission on **Admin group** / supervisors holding does **not** fix this.

**Not the SPA Staff tab:** Homepage `/` is GameBus **`listMyGroups`** with **`detailsOnly: true`** (title “My groups”). Those cards are **not links** — clicks do nothing by design. Real navigation is the campaign **menu** (Forecast & closeout, My Forecast Performance, etc.).

**Why staff see two dead cards:** **Kitchen Operation** has **`allowEnrollmentInMultipleGroups: false`** (one participant slot per holding). Live memberships wrongly give several kitchen-staff accounts **`participant` on both `chef-group` and `kitchen-staff-group`**. `detailsOnly` lists every non-ghost membership → both cards. Chef Alpha is correct (participant only on `chef-group`; **ghost** on kitchen-staff does not appear here).

**Manual fix for the My groups / “landing” staff problem**

1. Campaign → **Groups** → **Chef group** → **Members**.
2. For each kitchen-staff person who should only be staff (at least **Kitchen staff Alfa**, and the other dual participants currently on both rosters): **remove** their membership from **Chef group**. Do **not** leave them as `participant` there.
3. Confirm each staff person remains **`participant` only on Kitchen staff group**.
4. Confirm **Chef Alpha** remains **`participant` on Chef group** and **`ghost` (+ trainer if needed) on Kitchen staff group** — not a second participant slot on staff.
5. Sign in as staff → `/` should show **one** card (Kitchen staff group). Use the **menu** for the real “landing” tools; the card still will not navigate (detailsOnly).
6. Do **not** turn on “allow enrollment in multiple groups” on Kitchen Operation to paper over dual participant memberships — that fights the one-role-per-person design.

**Staff menu missing / “Group enrollment required” (live 2026-12-16):** After Option B, kitchen staff are only in **Kitchen Operation**. The old **Students** holding (ex-“Students and kitchen staff”) still has **`requiresEnrollment: true`**. Core then clears the whole app menu and blocks pages until the user has a membership in that holding. Chef still passes because Chef keeps a **ghost** on `student-group`; pure kitchen staff do not → they only see My groups / enrollment UI even though Included menu items on Kitchen staff group are correct. **Manual:** Holdings → **Students holding** → set **Requires enrollment = off**. Do not add kitchen staff into the student group.

### 9.10 Tutor assessment: holdings OK; iframe/embed path fails (live re-check 2026-12-16)

| Check | Result |
|-------|--------|
| Chef memberships after Kitchen Operation | `chef-group` **participant**; `kitchen-staff-group` **ghost + trainer**; `student-group` ghost+trainer |
| Kitchen Operation permissions | `EXPOSE_ACTIVITIES` + `EXPOSE_GROUP_MEMBERSHIPS` / `BETWEEN_GROUP` |
| Chef can list kitchen-staff members | **Yes** (`GET /api/groups/kitchen-staff-group/members` returns Alfa/Bravo/Charlie/…) |
| Chef `POST /api/me/activities` `wastePracticeReview` with **`actors: [Kitchen staff Alfa user id]`** (no embed capability header) | **201 Created** — `others[0].actorId` = staff; proves **ACT-11 trainer on-behalf still works after the holding change** |
| Same POST **with** valid `X-Embed-Capability` (task `inspect-kitchen-sessions` launch) + `actors: [staff]` | **422** exact UI error: **“Embedded activities can only be written for the authenticated user”** |
| Same POST **with** capability, actors omitted or `[chef]` | **201** |
| Tutor UI | Combined tutor uses embed capability on every iframe write → hits the 422; still shows misleading **Assessment submitted** |
| Conclusion | Holding redesign did **not** remove trainer rights. **Do not revert holdings** — that would undo staff closeout/results sharing. Broken path = **embed-capable create forbids non-self `actors`** (Core). |
| Manual campaign | Keep Chef as **trainer** on kitchen-staff (already correct). Do not chase more holding rows for this error. Still apply pending config: drop required `reviewedActivityId` on `wastePracticeReview` / feedback eligibility (SPA omits it). |
| Next (platform / SPA) | Core: embed-capable `/api/me/activities` must honor ACT-11 actors the same as non-embed POST; SPA: fail closed when host returns that error (no success dialog) |

### 9.11 Tutor assessment: Core trainer embed write (live re-check 2026-12-21)

The 2026-12-16 embed 422 is **resolved on Foodtracker2**. Full comparison: [`KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md`](KITCHEN_SKILLS_TUTOR_CORE_FIX_2026-12-21.md).

| Check | Result |
|-------|--------|
| Upstream fix | `1e597ed191fa11a7dd161634de3c66bded154efa` — trainers may record/correct participant feedback through embedded **tasks** |
| Demo `foodtracker.zip` | Unchanged versus the 2026-12-15 snapshot |
| Live OpenAPI | Task-launch embed writes may name currently authorized participants as actors |
| Live chef / staff | Combined trainer lists staff sessions; `wastePracticeReview` rows are owned by staff and created by Chef Alpha; staff progress shows **REVIEWED** |
| Not this fix | Forecast / closeout holdings and dish-id visibility remain the separate 2026-12-16 track |

The tutor correction above is a **Core source-code** change. The remaining paragraphs in this subsection continue the **forecast / closeout visibility** track from §9.8–§9.9. They are not part of Raoul’s Kitchen Skills trainer correction.

**Manual fix (preferred — config):** In the live campaign, set `wasteMeasurement` property templates for the four dish ids to **`public`** (same as the already-public prepared/overproduction quantities):

1. Campaign admin → activity / property templates for **`wasteMeasurement`**.
2. For each of **`mainItemId`**, **`vegetarianItemId`**, **`soupItemId`**, **`dessertItemId`**: set **default visibility → public** (and re-save / ensure existing activities pick up readable visibility for group viewers).
3. Soft-refresh `/admindashboard` as admin → Overview should show **Completed** with customers/surplus; Staff tab should show scored staff rows (not pending-only).
4. Re-check kitchen staff `#/chef-results` the same way — staff also are non-owners of Chef closeout, so private dish ids would block their SPA join even after Option B.

**Optional membership hygiene (does not replace property fix):** keep Campaign admin as **`ghost`** on `kitchen-staff-group` (already done); optionally also **`ghost`** on `chef-group` for WITHIN_GROUP symmetry. **Do not** invent a new Admin-group holding permission for this symptom.

**Application alternative (only if product refuses public dish ids):** soften `parseGameBusWasteMeasurementActivity` to accept closeouts without item ids when quantities are present — out of preferred scope until asked.

---

## Appendix A — Evidence index

| Topic | Path / URL |
|-------|------------|
| Demo package under review (2026-12-15) | former snapshot `_DEMOS/gamebus-foodtracker/foodtracker.zip`; same ZIP now in `eu.gamebus.core-upstream` |
| 2026-12-16 baseline (local, gitignored YAML/ZIP/assets) | `config/gamebus-v4/baseline/` |
| Latest upstream Core | `C:\Users\20184558\eu.gamebus.core-upstream` |
| Migration decisions | `…/_DEMOS/gamebus-foodtracker/MIGRATION.md` |
| Slug contract | `docs/product/kitchen-skills-challenge/GAMEBUS_SLUG_CONTRACT.md` |
| Task / routes contracts | `docs/contracts/KITCHEN_SKILLS_CHALLENGE_TASK.md`, `…_ROUTES.md`, `GAMEBUS.md` |
| Historical admin gap | `docs/current-state/IMPLEMENTATION_STATUS.md`; `docs/how-to/configure-chef-management-dashboard-access.md` |
| SPA combined vs legacy mappers | `src/products/kitchen-skills-challenge/gamebus/mapWastePracticeReview.ts`, combined mapper + tests |
| Archive / import / FEEL | Core `1-client-user-module.server.functions.ts`, `0-feel.ts`, `3-mission-module.ts` (`creditLimit`) |
| Holding permissions / ghost viewers | Core `_BUSINESS_RULES/1-client-user-module.md` GROUP-07 / GROUP-08; activity scope in `2-activity-module.filters.ts` |
| Forecast results join | `src/products/forecast-results/adapters/groupCalculationSource.ts`; diagnose how-to `docs/how-to/diagnose-chef-results.md` |

## Appendix B — FEEL probe (reproducible, non-upstream)

Performed under `%TEMP%\gb-feel-eval` with `npm install feelin` — **not** inside the Core source tree. Summary in §5.

## Appendix C — General v4 packaging (context only)

v4 portable config is `core-client-configuration` **v7** (ZIP = `configuration.yaml` + `assets/…`). Eligibility is ConditionDocument; skill outcomes/gateways are FEEL; `creditLimit` is a v7 outcome field. These are platform facts, not Foodtracker-specific regressions, and are listed here only so syntax-only diffs are not mistaken for product defects.
