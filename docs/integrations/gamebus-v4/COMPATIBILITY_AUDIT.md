# RAISE ↔ GameBus v4 compatibility audit

**Documentation role:** Reference — audit only; **no functional fixes** in this phase.  
**RAISE code basis:** `main` @ `a870725` (branch `docs/gamebus-v4-integration`).  
**Upstream reference:** `C:\Users\20184558\eu.gamebus.core-upstream` + https://docs.v4.gamebus.eu/  
**Historical note:** 2026-12-15 audit evidence was taken from the then-local `eu.gamebus.core-main` `4.1.0` snapshot. That snapshot is no longer retained.  
**Active environment:** `https://foodtracker2.gamebus.eu/`  
**Historical environment:** `https://foodtracker.gamebus.eu/`  
**Recorded:** 2026-12-15.

## Classification legend

| Status | Meaning |
|--------|---------|
| Compatible | Evidence supports current RAISE behaviour against v4 |
| Confirmed incompatibility | Evidence shows a concrete mismatch |
| Potential incompatibility | Plausible mismatch; not fully proven |
| Requires live verification | Needs authenticated checks on Foodtracker2 |
| Not implemented / not applicable | Absent or out of scope |

Severity: **Low** / **Medium** / **High** / **Blocker** (for future migration work — not a production incident claim).

---

## Cross-cutting

### Shared GameBus bridge

| Field | Detail |
|-------|--------|
| Component | `src/platform/gamebus/bridge.ts`, `types.ts`, `exit.ts`, handshake tests |
| Current behaviour | `IFRAME_READY`, listens for `TASK` / `MENU_ITEM` / `INPUT_COLLECTIONS`; posts `ACTIVITY` / `SILENT_ACTIVITY`; `EXIT` helper; posts to `'*'`; no `requestId` / no `ACTIVITY_RESULT` handling |
| v4 requirement | Same message types; docs recommend target campaign origin; optional `requestId` + `ACTIVITY_RESULT` for write confirmation; SILENT_ACTIVITY may close on gateway |
| Upstream | `3-mission-module.schemas.ts`; custom-embed docs; `custom-embed.svelte` |
| Status | **Potential incompatibility** (ACK / origin targeting) |
| Severity | Medium |
| Recommended correction | Add optional `requestId` + `ACTIVITY_RESULT` handling; prefer posting to verified parent origin; re-test SILENT_ACTIVITY + gateway close |
| Regression tests | Extend `handshake.test.ts` / submission tests for RESULT correlation |

### Activity payloads

| Field | Detail |
|-------|--------|
| Current behaviour | `{ type, data: { template, start?, end?, properties[{template,obj}] } }` (+ RAISE `actors` on tutor posts) |
| v4 requirement | Aligns with `activityCreateSchema`; `provider` singular forbidden; `actors` allowed |
| Status | **Compatible** (schema); live template linkage **Requires live verification** on Foodtracker2 |
| Severity | Medium (for live linkage) |
| Recommended correction | Re-verify every template/property link on Foodtracker2 admin after domain migration |
| Regression tests | Existing mapper unit tests; add live smoke checklist |

### Domain / environment references

| Field | Detail |
|-------|--------|
| Affected | Docs + comments citing `foodtracker.gamebus.eu`; contracts (`KITCHEN_SKILLS_*`, slug contract); `liveIntegration.ts` / `taskTemplates.ts` comments |
| Current behaviour | Many references still name the **historical** domain |
| v4 / ops requirement | Active campaign is **foodtracker2.gamebus.eu** |
| Status | **Confirmed incompatibility** in **documentation/comments only** (no global code URL constant driving runtime domain found in SPA — embeds use relative parent; deploy URL is GitHub Pages) |
| Severity | Medium (operator confusion / wrong verification target) |
| Recommended correction | Update docs/comments in a dedicated docs pass; do **not** silent mass-replace without review |
| Regression tests | n/a (docs) |

### Scoring expressions (campaign-side)

| Field | Detail |
|-------|--------|
| Current behaviour | SPA posts numeric score properties; campaign YAML computes skill outcomes |
| v4 requirement | FEEL (`mean`, `if then else`, null-safe filters) |
| Historical risk | Next handoff used `avg` / `isNumeric` / ternary |
| Status | **Potential incompatibility** if anyone applies Next handoff expressions to v4 |
| Severity | High (if mis-authored into campaign) |
| Recommended correction | Author only FEEL; validate against baseline export |
| Regression tests | Expression fixtures once baseline exists |

### External API contracts (PowerResta / SmartKitchen)

| Field | Detail |
|-------|--------|
| Status | **Not implemented / not applicable** to GameBus platform config in this phase |
| Note | Keep separate from campaign YAML workflow |

---

## Product surfaces

### Student Lunch Declaration

| Field | Detail |
|-------|--------|
| Source | `src/products/lunch-declaration/**`, `docs/contracts/STUDENT_LUNCH_GAMEBUS.md` |
| Behaviour | `ACTIVITY` for `studentLunchCheckin` with `mealType` and quantity properties |
| v4 | Demo YAML includes `studentLunchCheckin` / `mealType`; ACTIVITY close semantics match custom-task docs |
| Status | **Compatible** at contract level; **Requires live verification** on Foodtracker2 |
| Severity | Medium |
| Correction | Confirm template property links + provider origin for GitHub Pages on Foodtracker2 |
| Tests | Existing lunch mapper tests + live declaration smoke |

### Student Attendance

| Field | Detail |
|-------|--------|
| Status | **Not implemented / not applicable** (no distinct attendance product located as a GameBus activity in this audit pass) |

### Kitchen Forecast

| Field | Detail |
|-------|--------|
| Source | `src/products/kitchen-forecast/**`, `docs/contracts/KITCHEN_FORECAST_GAMEBUS.md` |
| Behaviour | `ACTIVITY` `chefForecast`; Input Collections for history |
| Status | **Requires live verification** on Foodtracker2 (prior live notes used historical domain) |
| Severity | Medium |
| Correction | Re-run admin setup checklist against foodtracker2 |
| Tests | Forecast acceptance maps + live checklist |

### Service Closeout

| Field | Detail |
|-------|--------|
| Source | Closeout product + `SERVICE_CLOSEOUT_GAMEBUS.md` |
| Behaviour | `ACTIVITY` `wasteMeasurement` |
| Status | **Requires live verification** on Foodtracker2 |
| Severity | Medium |
| Correction | Same as forecast — domain re-verification |
| Tests | Closeout acceptance coverage |

### Kitchen Skills Challenge (student)

| Field | Detail |
|-------|--------|
| Source | `src/products/kitchen-skills-challenge/**`, slug contract, TASK contract |
| Behaviour | `SILENT_ACTIVITY` for modules; `EXIT` on finish; self feed via `/api/me/activities` collections |
| v4 | SILENT_ACTIVITY may close on gateway (docs) — RAISE assumes dialog stays open |
| Status | **Potential incompatibility** (gateway close); property slugs **Compatible** with demo YAML |
| Severity | Medium |
| Correction | Confirm Foodtracker2 task rules do not gateway-close mid-challenge; re-verify live flags on foodtracker2 |
| Tests | Kitchen Skills challenge features + embed handshake |

### Combined tutor assessment

| Field | Detail |
|-------|--------|
| Source | Combined review routes + `combinedWastePracticeReview.ts` |
| Behaviour | One `wastePracticeReview` with portion/trim/rescue score slugs; `SILENT_ACTIVITY` + `actors` |
| v4 | `actors` in schema; demo includes score properties and FEEL mean outcome |
| Status | **Compatible** (schema/demo); combined **live persistence** still **Requires live verification** |
| Severity | Medium |
| Correction | Feed round-trip on Foodtracker2 |
| Tests | Combined review unit tests + live tutor checklist |

### My Food Journey

| Field | Detail |
|-------|--------|
| Source | Student journey page; how-to configure access |
| Behaviour | Custom Page; reads Input Collections; no ACTIVITY post |
| Status | **Compatible** with custom-page protocol; **Requires live verification** menu/collections on Foodtracker2 |
| Severity | Low–Medium |
| Correction | Re-check Custom Page + collections on foodtracker2 |
| Tests | Journey acceptance where present |

### Kitchen staff / management dashboards

| Field | Detail |
|-------|--------|
| Source | Chef results, admin dashboard routes; how-tos |
| Behaviour | Custom Pages; group Input Collections |
| Prior live notes | Verified on **foodtracker.gamebus.eu** (historical) |
| Status | **Requires live verification** on Foodtracker2 |
| Severity | Medium |
| Correction | Repeat admin access how-tos on foodtracker2 |
| Tests | Results acceptance maps |

### Input collections

| Field | Detail |
|-------|--------|
| Source | `src/platform/gamebus/inputCollections.ts`, group activity helpers |
| Behaviour | Expects parent-delivered collections (`inputCollectionPari`, `kitchenGroupInput`, `kitchenGroupInputSelf`, `kitchenSkillsTrainerInput`, …) |
| Demo YAML | Includes `/api/me/activities?where=…` style endpoints |
| Status | **Compatible** design; **Requires live verification** keys/limits on Foodtracker2 |
| Severity | Medium |
| Correction | `how-to/verify-input-collections.md` against foodtracker2 |
| Tests | Input collection unit tests |

---

## Outdated runtime / documentation domain references (inventory)

Identified references to **historical** `foodtracker.gamebus.eu` or **Next** docs (no behaviour change in this phase):

| Location | Note |
|----------|------|
| `docs/contracts/GAMEBUS.md` | Indexes docs.**next**.gamebus.eu |
| `docs/contracts/KITCHEN_SKILLS_CHALLENGE_TASK.md` | Active env = foodtracker.gamebus.eu |
| `docs/contracts/KITCHEN_SKILLS_CHALLENGE_ROUTES.md` | Same |
| `docs/product/kitchen-skills-challenge/GAMEBUS_SLUG_CONTRACT.md` | Same |
| `docs/current-state/IMPLEMENTATION_STATUS.md` | Live admin notes on foodtracker.gamebus.eu |
| `docs/architecture/README.md` | Links docs.next… |
| `docs/how-to/configure-*.md` | Links docs.next… |
| `src/.../liveIntegration.ts` | Comment: verified on foodtracker.gamebus.eu |
| `src/.../taskTemplates.ts` | Comment: verified on foodtracker.gamebus.eu |

Active target for new work: **`https://foodtracker2.gamebus.eu/`**.

---

## Summary counts (this pass)

| Status | Approx. findings |
|--------|------------------|
| Compatible | Bridge payload shape; `actors`; slug names vs demo; custom page/task message set |
| Confirmed incompatibility | Docs/comments still naming historical domain; Next expression syntax ≠ FEEL |
| Potential incompatibility | Missing ACTIVITY_RESULT; postMessage `*`; SILENT_ACTIVITY gateway close; applying Next expression handoff |
| Requires live verification | All live template/menu/collection/score behaviours on Foodtracker2 |
| Not implemented / n/a | Student attendance product; PowerResta→GameBus connector |

No production campaign or SPA behaviour was changed in this investigation.
