# Campaign configuration workflow (GameBus v4)

**Documentation role:** How-to + reference for RAISE campaign YAML/ZIP management.  
**Does not authorize production uploads.**  
**Active campaign:** `https://foodtracker2.gamebus.eu/`  
**Recorded:** 2026-12-15.

## Recommended operator workflow (Raoul)

1. Work from GameBus Core source (or an export) in an editor.  
2. Edit `configuration.yaml` (+ assets).  
3. Repack ZIP with required root layout.  
4. Upload via admin UI or `POST /api/clients/{clientId}/io`.  

RAISE keeps an in-repo controlled copy under `config/gamebus-v4/` so changes are reviewable in Git **before** any upload.

## ZIP and YAML format (upstream-verified)

| Rule | Detail | Source |
|------|--------|--------|
| Format | `format: core-client-configuration` | Showcase + Foodtracker demo |
| Version | `version: 7` | Same |
| Root entries | Exactly `configuration.yaml` plus `assets/…` only | `readArchive` rejects other paths |
| Assets | Listed in YAML with sha256 / byteLength; bytes must match | `readArchive` |
| Compression | Demo rebuild uses stored entries (`zip -0 -X`) | `_DEMOS/gamebus-foodtracker/MIGRATION.md` |
| YAML | Core schema; **aliases and explicit tags forbidden** | `readArchive` |
| Upload field | Multipart `file` | Admin UI + OpenAPI |
| Export | `GET /api/clients/{clientId}/io` | OpenAPI |

Showcase header comment: import **replaces** authored configuration; IDs remap; `client.slug` ignored on import.

### Supported configuration entities (high level)

Client metadata, media, providers, API keys (secrets regenerated), activity/property templates, groups/holdings/permissions, waves, missions/milestones/tasks/task rules/outcomes, skills, input collections/requests, app pages/menu items, rewards/streaks, surveys/stories/minigames (as present), optional import-only `setup` (domains + code users). **Exports omit `setup`.**

### Demo Foodtracker package (reference only)

Inspected from an OS temp extract of `eu.gamebus.core-upstream/_DEMOS/gamebus-foodtracker/foodtracker.zip` (upstream file not modified):

- `setup.domains: [foodtracker2.gamebus.eu]`  
- Activity slugs including `studentLunchCheckin`, Kitchen Skills scores, embeds to `https://parva662.github.io/raise-food-waste-minigames/#/…`  
- Provider origins include `https://foodtracker2.gamebus.eu` and `https://parva662.github.io`  

**This demo ZIP is not the authoritative production baseline.**

## Import behaviour and safety

Upstream import (`1-client-user-module.server.functions.ts`):

- Full **replacement** of authored configuration under a write barrier.  
- `preserveHistory()`: refuses (409) removals still referenced by retained operational JSON (activities, story history, slug references, etc.).  
- System-owned reserved templates must match or import conflicts.  
- Serving domain of the current request is preserved if omitted from `setup.domains`.  
- Matching `setup.users` login-code reruns preserve accounts; conflicts abort.  
- Does **not** guarantee that arbitrary renames/deletes are safe for participants, scores, or enrollments.

**Conclusion:** Import can update an existing campaign **only when** the archive is a careful evolution of the live config that preserves required identities/references. It is **not** a casual “edit and overwrite” without risk analysis. Always export baseline first; validate on a disposable tenant before production.

## RAISE directory: `config/gamebus-v4/`

```
config/gamebus-v4/
  README.md          ← operator instructions
  baseline/          ← unmodified 2026-12-16 Foodtracker2 export (recorded baseline; YAML/ZIP/assets local only)
  working/           ← editable YAML + assets
  releases/          ← validated candidate ZIPs (not production-ready by local validation alone)
```

No prior `config/` tree existed in RAISE; this layout does not duplicate an existing workflow.

### Baseline status

The **2026-12-16** Foodtracker2 export is preserved locally under `baseline/`. Do not invent a replacement baseline from demos. That export is the recorded baseline, not necessarily the current live configuration.

### Git tracking

| Path | Track? |
|------|--------|
| `baseline/README.md`, `baseline/EXPORT_NOTES.md` | Yes — sanitized provenance only |
| `baseline/configuration.yaml`, `baseline/assets/`, `baseline/*.zip` | **No** — local only; gitignored |
| `working/**` | Yes |
| `releases/*.zip` | Optional candidates may be Gitignored (large/binary); keep checksums/notes in Git |
| Login codes, API key secrets, personal data | **Never** |

See repository `.gitignore` entries for `config/gamebus-v4/`.

## Reproducible validation and packaging (design)

Reuse upstream rules; do not invent a new archive format.

### Validate

1. Parse YAML (core schema; reject aliases/tags).  
2. Confirm `format` / `version`.  
3. Validate document against Core archive schema when tooling is available (upstream `validateArchive`).  
4. Check cross-references (template slugs, task/rule/skill IDs, media keys).  
5. Verify every `assets` entry exists, sha256 and byteLength match; fail on unexpected ZIP members.  
6. Diff against `baseline/` (structural / semantic).  
7. FEEL: run `validateFeel` (or Core editor) on changed expressions.

### Pack

From a directory that contains only `configuration.yaml` and `assets/`:

```bash
zip -0 -X ../releases/candidate-YYYYMMDD.zip configuration.yaml assets/*
```

(Windows: use an equivalent stored-entry ZIP tool; avoid extra root folders.)

### Readiness

Local validation ≠ production-ready. Actual import verification on a **non-production** tenant remains a separate approved step. **No production upload** without explicit approval.

## Upstream tooling notes

| Tooling | Location | Use |
|---------|----------|-----|
| `readArchive` / `writeArchive` | `1-client-user-module.server.functions.ts` | Canonical ZIP rules |
| Admin import UI | `ClientConfigurationControl.svelte` | Validates then imports |
| Demo pack recipe | `_DEMOS/gamebus-foodtracker/MIGRATION.md` | `zip -0 -X` |
| FEEL validate | `0-feel.ts` `validateFeel` | Expression checks |

Optional future RAISE scripts should wrap these rules without adding heavy dependencies. Not implemented in this phase.
