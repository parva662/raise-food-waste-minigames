# GameBus v4 expressions reference (FEEL)

**Documentation role:** Reference — v4 expression language as implemented in Core.  
**Status:** Verified against upstream source; official v4 expression-language page path from Next returned **404** (2026-12-15).  
**Upstream reference:** `C:\Users\20184558\eu.gamebus.core-upstream` — `src/lib/db/schemas/0-feel.ts` (`feelin` evaluator).  
**Historical note:** 2026-12-15 verification used the then-local `eu.gamebus.core-main` `4.1.0` snapshot. That snapshot is no longer retained.  
**Historical (not v4 SoT):** branch `docs/gamebus-expressions-core-api-reference` → `GAMEBUS_EXPRESSIONS_AND_CORE_API_REFERENCE.md` (GameBus **Next** / GoRules ZEN handoff, 08 Dec 2026).

## Version separation (critical)

| Generation | Docs / handoff | Engine (as documented or observed) | Path style |
|------------|----------------|--------------------------------------|------------|
| **Historical Next** | docs.next.gamebus.eu + RAISE Dec 2026 handoff | GoRules ZEN-style notes (`avg`, `isNumeric`, ternary `? :`) | `$.slug.value` |
| **GameBus v4** | docs.v4.gamebus.eu + Core `0-feel.ts` | **FEEL 1.5** via `feelin` | Authored `$slug.path`; normalized to FEEL identifiers |

**Never treat the Next/ZEN handoff as valid v4 syntax without re-verification.**

## How v4 evaluates expressions

Shared FEEL layer for task outcomes, gateway firing, property merge, survey metrics (`0-feel.ts` header comment).

1. Authors write `$name.path` (filter-format style).  
2. `normalizeFeelExpression` rewrites `$name` to FEEL-safe identifiers (`feelVariableName`).  
3. `evaluateFeel` calls `feelin` `evaluate` with context + unit conversions.  
4. Runtime issues surface as **warnings** and **null** values (not silent zeros for unknown units).  
5. `validateFeel` checks syntax, unknown variables/functions, conversion arity.

Keywords reserved by FEEL include `some`, `every`, `if`, `then`, `else`, `null`, etc.

## Functions and patterns — re-evaluation of prior RAISE questions

| Topic | Historical Next handoff | v4 finding | Status |
|-------|-------------------------|------------|--------|
| **Average** | `avg([...])` | Foodtracker demo skill outcome uses **`mean([...])`** with FEEL list filter | **Confirmed incompatibility** if Next examples are pasted into v4 |
| **Filter** | `filter(...)` (ZEN-style notes) | FEEL list filters e.g. `[item != null]` on arrays | Prefer FEEL filter syntax; do not assume ZEN `filter()` |
| **`some()`** | Mentioned in Next-style notes | FEEL keyword `some` (quantified expressions) | Compatible with FEEL; semantics are FEEL, not ZEN |
| **`isNumeric()`** | Documented in Next built-ins | **Not** present in Core FEEL wrapper; numeric safety via null checks / FEEL typing | **Potential incompatibility** — do not rely on `isNumeric` without live validation |
| **Nested ternary** | `cond ? a : b` | FEEL uses **`if … then … else …`** | **Confirmed incompatibility** for ZEN ternary pasted into v4 |
| **Null / missing properties** | `??` / `isNumeric` guidance | Missing variables → FEEL warnings / null; demo filters `item != null` before `mean` | Design outcomes to tolerate null members |
| **Empty arrays** | Not deeply specified | FEEL `mean` over empty filtered lists needs live verification | **Requires live verification** |
| **Compliance vs skill outcome** | Boolean rule vs numeric award | Task-rule compliance/filter vs `outcomeExpression` numeric contribution remain separate concerns | Compatible conceptually; syntax differs |
| **Rule order / hit policy** | Implied | Demo Foodtracker uses `hitPolicy: FIRST`; reward module also FIRST/MULTI | **Order matters** under FIRST — verify before changing rule order |

### Example from Foodtracker demo (reference, not RAISE baseline)

```text
floor(0.5 + 0.8 * mean([$trimTimeEfficiencyScore.value,
  $portionTimeEfficiencyScore.value, $rescueTimeEfficiencyScore.value][item != null]) + 1.2 *
  mean([$trimPreparationQualityScore.value, $portionPreparationQualityScore.value,
  $rescuePreparationQualityScore.value][item != null]))
```

Property slugs used here match RAISE Kitchen Skills score property names.

## RAISE scoring property slugs (implementation check)

Verified present in RAISE `main` source and in the upstream Foodtracker **demo** YAML (demo ≠ production export):

| Use case | Property slugs |
|----------|----------------|
| Preparation quality | `trimPreparationQualityScore`, `portionPreparationQualityScore`, `rescuePreparationQualityScore` |
| Time efficiency | `trimTimeEfficiencyScore`, `portionTimeEfficiencyScore`, `rescueTimeEfficiencyScore` |
| Student lunch | Activity `studentLunchCheckin`; property `mealType` (among others per lunch contract) |

RAISE tutors post scores on `wastePracticeReview` (combined or legacy per-module). Server-side **skill** aggregation expressions live in **campaign YAML**, not in the SPA.

## Guidance for future expression work

1. Author and validate expressions in Core’s FEEL editor / against `validateFeel`.  
2. Prefer patterns already used in Foodtracker2 campaign exports once the baseline exists.  
3. Do not copy `avg` / `isNumeric` / `?:` examples from the Dec 2026 Next handoff into v4 config.  
4. Keep illustrative templates such as `foodWasteQualityAssessment` out of production contracts.
