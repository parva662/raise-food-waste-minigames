# Kitchen Skills Challenge tutor fix — source, demo, and live comparison

**Documentation role:** Investigation report (comparison).  
**Recorded:** 2026-12-21.  
**Scope:** Identify what restored combined tutor assessment on Foodtracker2 after the chef could not submit staff assessments and kitchen staff could not see those assessments or feedback. Investigation only — no campaign export, import, ZIP change, Core source edit, RAISE SPA change, or commit.  
**Out of scope:** Forecast and service-closeout / Kitchen Operation sharing. Those remain a separate, already recorded track.

Action ownership for this investigation: **Cursor / agent** (read-only clone, hash/diff, authenticated read-only API). No **Manual** campaign edit and no **Configuration** or **Application** change was made.

---

## 1. Executive finding

Raoul’s confirmed correction is a **GameBus Core source change**, not a Foodtracker demo ZIP change.

| Layer | What changed for this issue |
|-------|-----------------------------|
| **Core source** | Commit `1e597ed191fa11a7dd161634de3c66bded154efa` (2026-12-17) lets a trainer write and later correct a participant-owned activity through an embedded **task** launch. |
| **Demo configuration** | `_DEMOS/gamebus-foodtracker/foodtracker.zip` is byte-identical in the 2026-12-15 local snapshot and current `main`. |
| **Live Foodtracker2** | OpenAPI and runtime now match the new trainer-embed contract. Combined tutor reviews exist with **Chef Alpha as creator** and **kitchen staff as actor**. Staff `/api/me/activities` and `#/kitchen-day-progress` show those reviews. |

The 2026-12-16 failure was: embed-capable `POST /api/me/activities` with `actors: [staff]` returned **422** `Embedded activities can only be written for the authenticated user`. Non-embed trainer POST already succeeded. Holdings were not the tutor-write defect.

---

## 2. Provenance

| Source | Identity | Limit |
|--------|----------|-------|
| Previous local snapshot | `eu.gamebus.core-main`, package `4.1.0`, files dated 2026-12-15, **no `.git`**. Nested API route folders on this Windows machine were incomplete (`MAX_PATH`); comparison used present files plus generated OpenAPI. Snapshot tree later retired; findings retained here. | Historical snapshot, not a Git checkout |
| Latest upstream `main` | Cloned to sibling `C:\Users\20184558\eu.gamebus.core-upstream` from `https://github.com/Louar/eu.gamebus.core`. HEAD `3797ff07310721e2d2510ecf8edd6116ae439825` (2026-12-20, Louar / `raoulnuijten@live.nl`). Two long outcome-route files did not check out on Windows. | Private GitHub HTML is 404 without credentials; `git clone` succeeded |
| Reference campaign | `foodtracker.zip` extracted to `%TEMP%\gb-core-compare\` | Demo / migration package, not a live export |
| 2026-12-16 baseline YAML | local `config/gamebus-v4/baseline/configuration.yaml` | Recorded baseline; not re-exported this turn; not necessarily current live YAML |
| Live Foodtracker2 | `https://foodtracker2.gamebus.eu/` read-only session APIs, 2026-12-21 | Chef cannot `GET /api/holdings` or `/api/clients/{id}/io`; no new export |

Hashed snapshot files match upstream **before** the trainer commit:

| File | Local snapshot blob | Matches |
|------|---------------------|---------|
| `package.json` | `2e5795d2f742ba37329e852a48a847a10aa51fcb` | `4063431e` and `0749398f` |
| `TaskWidget.svelte` | `875bfd3c3cfde90e7d6c54a290d8e659b7a84a1f` | pre-`1e597ed1` |
| `2-activity-module.server.functions.ts` | `a027deacac00099e8567a8d26abeb6b86c64c020` | pre-`1e597ed1` |
| generated OpenAPI | `1afd552aeb980a3b60afde8f12385bbd7cdade3c` | still the pre-trainer OpenAPI (trainer commit did not regenerate it) |
| `foodtracker.zip` | `1887429879b9f6eb1b2ad655437e04e5cef9b75d` | snapshot **and** current HEAD |

`src/lib` vs current HEAD: 827 local files, 842 upstream, 52 common files changed, 15 upstream-only. `_DEMOS/gamebus-foodtracker`: 14 files, **0** content changes.

---

## 3. Source-code change (Kitchen Skills relevant)

### 3.1 Commit

| Field | Value |
|-------|--------|
| SHA | `1e597ed191fa11a7dd161634de3c66bded154efa` |
| Parent | `4063431eb437d7028bf0ca85937cecd3426fd604` for the hashed snapshot files; immediate Git parent is `0749398f72f952ab09ffe058e06e28cb3c22357c` |
| Author / date | Louar, 2026-12-17 08:58:27 +0100 |
| Subject | Allow trainers to record and correct participant feedback through embedded tasks |
| Touches Foodtracker ZIP? | **No** |

Changed files:

- `src/routes/api/(authenticated)/(1-client-user-module)/(role:participant\|editor\|admin\|client)/users/[[userId]]/activities/[[activityId]]/+server.ts`
- `src/routes/api/(authenticated)/(2-activity-module)/(role:participant\|editor\|admin)/embeds/activities/[[activityId]]/+server.ts`
- `src/lib/db/repositories/2-activity-module.server.functions.ts`
- `src/lib/components/app/tasks/TaskWidget.svelte`
- `e2e/features/2-activity-module/embedded-trainer-feedback.feature`
- `e2e/steps/2-activity-module.embedded-updates.steps.test.ts`
- generated e2e spec for that feature

`2-activity-module.server.functions.ts` has **no later commits** after `1e597ed1`. `TaskWidget.svelte` later received unrelated embed ACK/lang work (`0e62a689`, `fea71f3a`, PR #8).

OpenAPI first contains the new trainer wording in `d898af94c21f9e55cbd0ff701002014cfe054d08` (2026-12-19, merge of own-groups). Later regenerations: `26206e63`, `bac8d3ac`. Live `/api/specification` matches that new wording. SvelteKit `version` observed on Foodtracker2: `1797757021881` = **2026-12-20T08:57:01.881Z**.

### 3.2 Behaviour before (2026-12-15 snapshot)

Generated OpenAPI (`/embeds/activities` POST) said creates require **actors omitted or exactly self**.

That blocked the combined tutor path: RAISE posts `SILENT_ACTIVITY` with `actors: [selectedStudentActorId]` through the task embed. The host added `X-Embed-Capability`. Core rejected non-self actors even when the chef was a trainer.

Non-embed trainer create already allowed other actors through `findActivityActorOptionsForTrainer`.

### 3.3 Behaviour after (`1e597ed1`, still in HEAD)

On a **verified task launch**:

1. Embed path may name another actor.
2. `prepareEmbeddedCreate` checks task linkage, provider origin, and reserved templates.
3. `createActivities` **does not** treat editor/admin as a substitute for trainer membership when `options.embed` is set. Delegation is trainer-only.
4. `findActivityActorOptionsForTrainer` still requires: trainer role, target **participant** (not ghost), same tenant, and holding permission `EXPOSE_GROUP_MEMBERSHIPS` with `WITHIN_GROUP` or `BETWEEN_GROUP`.
5. Non-task embeds still call `requireSelfOnly`.
6. Updates: one actor; owner must match; `createdBy` must be the signed-in trainer; same task; current trainer access required.
7. `TaskWidget` create ACK uses `self.id` or, if exactly one other actor, `others[0].id`. That is required because a trainer write returns `self: null` and the participant activity in `others`.

E2E feature: trainer records for Bravo; Bravo owns the activity; trainer is creator; out-of-scope targets are 403; corrections need current trainer access, original creator, and same task.

Live OpenAPI (`GET /api/specification`, 2026-12-21):

- `/users/{userId}/activities` POST: *With X-Embed-Capability the path must identify the caller. Only verified task launches allow other actors, subject to current trainer access, task linkage and provider origin validation.*
- `/embeds/activities` POST: *actors default to self. Only task launches allow trainers to name currently authorized participants as actors.*
- Phrases `actors must be omitted or exactly self` and the 2026-12-16 UI sentence as a blanket rule are **absent**.

---

## 4. Demo `configuration.yaml` (snapshot ZIP vs upstream ZIP)

Both ZIPs: SHA-256 `BC3BE6188EB87B8DE1D0DCEC219C9D04AEB710BD59690CC47209CDCA54CD860D`.  
Extracted `configuration.yaml`: SHA-256 `1DA98977958691C412963D5A42C8C9BF4EBBB5B0DB597B04FEB6D69CE03E3613`.

Unpacked `configuration/` trees beside each ZIP are **not** authoritative: they differ from the ZIP payload (line endings / later formatting). Compare the ZIP extracts only.

Kitchen Skills items **unchanged** between the two demo ZIPs, because the ZIPs are identical:

| Item | Demo ZIP value |
|------|----------------|
| Combined tutor task | `inspect-kitchen-sessions` → `#/kitchen-day-tutor-combined` |
| Trainer input | `kitchenSkillsTrainerInput` → `/api/groups/kitchen-staff-group/activities?…trimSmart,rescueAndReuse,portionPrecision,wastePracticeReview` |
| Staff self input | `kitchenGroupInputSelf` → `/api/me/activities?…` including `wastePracticeReview` |
| Staff progress page | `/staff-skill-progress` → `#/kitchen-day-progress` |
| Chef roles in `setup.users` | participant `chef-group`; **ghost+trainer** on `kitchen-staff-group` and `student-group` |
| Staff roles in `setup.users` | participant `kitchen-staff-group` only |
| `acceptMemberships` | `false` on all groups |
| Score / feedback `defaultVisibility` | **private** (`portion/trim/rescue` time, quality, chef feedback) |
| Holding | one “Students and kitchen staff” holding, `EXPOSE_ACTIVITIES` + `EXPOSE_GROUP_MEMBERSHIPS`, `WITHIN_GROUP`, `requiresEnrollment: true` |
| `reviewedActivityId` on `wastePracticeReview` | linked, `isRequired: false`; eligibility still `$reviewedActivityId.value.nonBlank` |

No demo-config change explains the tutor write recovery.

---

## 5. Live Foodtracker2 vs demo vs 2026-12-16 baseline

Read-only checks 2026-12-21. Campaign was **not** exported.

### 5.1 Combined tutor, chef access, staff access

| Check | Live result |
|-------|-------------|
| Chef `/kitchen-staff-feedback` | Combined trainer opens; lists Kitchen staff Alfa / Bravo sessions |
| Chef `GET /api/groups/kitchen-staff-group/members` | Alfa, Bravo, Charlie, Raoul Nuijten |
| Chef `GET /api/groups/kitchen-staff-group/activities` filtered to `wastePracticeReview` | 5 reviews; `createdBy` Chef Alpha; `actor` is the staff member |
| Genuine combined reviews | 2026-12-17T07:52:30Z Alfa (six scores); 2026-12-21T08:40:44Z Bravo (six scores); 2026-12-21T09:54:41Z Alfa (portion scores) |
| Staff Alfa `GET /api/me/activities` `wastePracticeReview` | 4 own reviews, including chef-created scores with `effectiveVisibility: public` |
| Staff `#/kitchen-day-progress` | Trim Smart card shows **REVIEWED** |
| Current stored reviews | **No** `*ChefFeedback` properties on the five live reviews, so feedback **text** cannot be re-read from these records. Score visibility and REVIEWED state are confirmed. |
| Live `wastePracticeReview` template | `reviewedActivityId` **optional**; required links remain `sessionId`, `sessionDate`, `submittedAt` |

A 2026-12-21T10:04:01Z probe review `01a2980e-e069-726f-8bef-b5a32f198cd6` (session `probe-do-not-keep-…`) is leftover investigation data, not a kitchen session.

### 5.2 Groups, trainer roles, new staff

Live `/api/me/groups` and chef layout data:

| Person | Memberships observed |
|--------|----------------------|
| Chef Alpha | `chef-group` **participant**; `kitchen-staff-group` **ghost+trainer**; `student-group` **ghost+trainer** |
| Kitchen staff Alfa | `kitchen-staff-group` **participant** only |
| Kitchen staff group | `acceptMemberships: false`; `participantMembers: 4` |

Trainer embed writes still require the target to be a **participant**. Demo `setup.users` assigns that membership at import. Live groups do not accept open membership. A newly registered kitchen staff account therefore still needs an explicit `kitchen-staff-group` participant membership before the chef can assess them and before they receive staff menus. That enrollment rule is **unchanged** by `1e597ed1`. This turn did not register a new user.

Chef `GET /api/holdings` remains **403**. Live holding rows were not re-exported. Last baseline (2026-12-16) still has Kitchen Operation `BETWEEN_GROUP` with `EXPOSE_ACTIVITIES` + `EXPOSE_GROUP_MEMBERSHIPS`. That holding design is the closeout/results track, not this tutor write fix. Trainer actor lookup needs `EXPOSE_GROUP_MEMBERSHIPS`; demo already had that on its single learner holding.

### 5.3 Activity templates, visibility, input collections

| Item | Demo ZIP | Live baseline 2026-12-16 | Live API 2026-12-21 |
|------|----------|--------------------------|---------------------|
| Combined score/feedback visibility | private | **public** | score properties `effectiveVisibility: public` |
| `kitchenSkillsTrainerInput` endpoint | kitchen-staff-group activities including `wastePracticeReview` | same | chef Admin dashboard payload still uses that endpoint |
| `kitchenGroupInputSelf` | `/api/me/activities` including `wastePracticeReview` | same | staff progress page shows reviews |
| Combined task URL | `#/kitchen-day-tutor-combined` | same | combined trainer UI opens |
| Eligibility `$reviewedActivityId` | required non-blank | required non-blank in baseline YAML | not readable without admin/export; SPA omits the property; later reviews persist without it |

Public score visibility is a **live-only / post-demo** campaign difference versus the demo ZIP. It helps non-owners read scores. Staff own their `wastePracticeReview` rows, so owner reads do not depend on public defaults. The 2026-12-16 staff gap was that iframe writes never created those staff-owned rows.

`reviewedActivityId` optional on the live template matches both the 2026-12-16 baseline link (`isRequired: false`) and the demo ZIP. Baseline eligibility still listed `$reviewedActivityId`. That scoring rule is separate from the embed 422.

### 5.4 RAISE SPA

Unchanged for this investigation. Combined mapper still posts `actors: [staffId]`. The Core host now accepts that payload on a task launch. Misleading “Assessment submitted” after a failed host write was not re-tested.

---

## 6. Distinguishing the three change classes

1. **Source-code:** `1e597ed1` trainer embed create/update. This is the tutor assessment correction.  
2. **Demo configuration:** none between snapshot and current `main`.  
3. **Live-only configuration (already present before or beside this fix):** public WPR scores/feedback versus demo private defaults; Kitchen Operation holding split; `reviewedActivityId` optional on the template; extra live members (Raoul on staff/chef groups). None of those replace the Core embed-actor change.

Later upstream commits after `1e597ed1` (tab bar, own groups, OpenAPI regen, performance) are not the Kitchen Skills tutor write fix.

---

## 7. What was not done

- No overwrite of the former `eu.gamebus.core-main` snapshot during the investigation.
- No edit of the upstream Core clone.
- No Foodtracker2 export/import.
- No new campaign YAML in `config/gamebus-v4/baseline/`.
- No commit.
- Holdings YAML after 2026-12-16 remains unverified by export.
- New-user registration was not executed.
