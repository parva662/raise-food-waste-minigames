# PoweResta recipes ↔ Kitchen Skills coverage (offline)

**Documentation role:** Explanation / mapping note.  
**Status:** Offline documentation + fixture conversion only. **No Kitchen Skills calculations, GameBus schemas, or JAMIX dataset replacement.**

**Sources:** [`POWERESTA_PUBLIC_API_REFERENCE.md`](POWERESTA_PUBLIC_API_REFERENCE.md), source capture archive.  
**Offline converter:** `scripts/poweresta/offlineConvert.ts` (`convertRecipeDetailOffline`).

PoweResta **menu** rows and **recipe** entities remain separate until a join key is proven.

## Current Kitchen Skills consumer fields

| RAISE field | Module | Source today |
|-------------|--------|--------------|
| `recipeId` | Portion / Trim / Rescue / tutor | JAMIX-derived numeric string in `kitchen-skills-recipes.json` |
| `recipeName` | All | Same dataset |
| `expectedFinalWeightGrams` | Portion | Same dataset |
| `ingredientId` / `ingredientName` | Portion / Trim / Rescue | Slug + display name |
| `targetWeightGrams` | Portion | Grams |
| `referenceWastePercent` | Trim (objective compare) | JAMIX `Hävikki` on recipe ingredient |
| Trim technique enum | Trim | Fixed RAISE technique list (student UI) |
| Reuse destination / method | Rescue | Student-entered; not from menu API |

These IDs are **not** Excel lunch menu slugs and are **not** proven equal to PoweResta UUIDs.

## Field-coverage table — recipe API → Kitchen Skills

| Kitchen Skills need | Documented PoweResta source | Documented availability | Offline conversion | Assumption risk / confirmation needed |
|---------------------|----------------------------|-------------------------|--------------------|----------------------------------------|
| Recipe identity | `GET /recipe/{id}/` → `id` | Documented UUID | Copy when present | Confirm pilot access & stability |
| Business code | `code` | Documented string | Copy | Uniqueness per site unconfirmed |
| Recipe display name | `names[]` | Documented | Copy first/preferred language name | Language id for pilot unconfirmed |
| Ingredient identity | `rows[].itemId` / `tradeItemId` / `subRecipeId` | Documented ids (null semantics unverified) | Copy raw ids; provisional slug from name for inspection | Which id is canonical for uniqueness? |
| Ingredient name | `rows[].itemNames` / `tradeItemNames` / `subRecipeNames` | Documented | Prefer item → trade → subrecipe name | Language binding via `languageId` |
| Quantity | `rows[].quantity` (**string** in docs) | Documented | Keep raw string | Must not parse as grams without UoM rules |
| Quantity unit | `rows[].quantityUnitOfMeasurementId` + `GET /unitofmeasurement/{id}` | Documented | Resolve `code` when UoM fixture supplied | Confirm mass codes (`g`/`kg`) and `ratio` |
| Portion / batch sizing | `sizePortion`, `numberPortion`, `sizeBatch`, `numberBatch`, `sizePortion*`, `sizeTotal*` | Documented numbers | Copy into source summary only | **Units unknown** — gap `portion_size_units_unknown` |
| `targetWeightGrams` | Derived from quantity + UoM (not a native field) | **Not directly documented** | **Not filled** | Provider must confirm conversion to grams |
| `expectedFinalWeightGrams` | Possibly related to `sizePortionCooked` / totals | Fields exist; semantics unverified | **Not filled** | Gap `missing_expected_final_weight_grams` |
| Cooking loss | `lossCooking` | Documented number | Copy raw; **not used in formulas** | Gap `loss_cooking_units_unknown` (% vs mass?) |
| Serving loss | `lossServing` | Documented number | Copy raw; **not used** | Gap `loss_serving_units_unknown` |
| Trimming / prep loss reference | `rows[].lossPreparation` (**string**) | Documented | Copy raw; **not used as JAMIX %** | Gap `loss_preparation_units_unknown` + `missing_reference_waste_percent` |
| Preparation method text | `rows[].translated[].method` | Documented text | Copy text | **Not** mapped to Trim technique enum — gap `missing_preparation_technique_enum` |
| Cooking / prep steps structure | `translated[].header` / `info` / `method` | Documented | Text only | No structured step model in Kitchen Skills today |
| Rescue reusable mass / destination | **Not in recipe API** | **Unavailable** | N/A | Student-entered operational data |
| Menu dish → recipe join | Dated menu rows | **No recipeId on dated-menu example** | Gap `menu_to_recipe_join_unavailable` | Provider must supply join key |

### Distinguishing evidence classes

| Class | Meaning |
|-------|---------|
| **Documented availability** | Field appears in the registered OpenAPI capture / examples |
| **Offline extraction** | Converter copies or resolves the field without inventing semantics |
| **Assumption** | Anything treating loss\* or size\* as grams/% — **forbidden until confirmed** |
| **Provider confirmation required** | Units, join keys, language ids, access scope, null conventions |

## Module-specific conclusions

### Portion Precision

- **Available in docs:** recipe id/name, ingredient names, quantity string, UoM id, batch/portion numeric fields.
- **Not safely available:** gram targets and expected final weight without unit confirmation.
- **Offline result:** `kitchenSkillsRecipeDraft` stays `null`; gaps list missing gram fields explicitly.

### Trim Smart

- **Candidate field:** `lossPreparation` (and possibly cooking loss) — **units unknown**.
- **Must not** replace JAMIX `referenceWastePercent` without provider validation + product approval.
- Technique enum has **no** documented PoweResta mapping (`method` is free text).

### Rescue & Reuse

- Operational reusable/discarded masses and destinations are **not** provided by the documented recipe endpoints.
- Method text does not satisfy Rescue structured fields.

## Offline converter behaviour

`convertRecipeDetailOffline`:

1. Reads documentation-derived `recipe-detail.json` (+ optional UoM fixture).
2. Extracts identifiers, names, raw quantities, raw loss fields, method text.
3. Resolves UoM `code` only when the unit fixture id matches `quantityUnitOfMeasurementId`.
4. Leaves `targetWeightGrams`, `referenceWastePercent`, and `kitchenSkillsRecipeDraft` unset.
5. Emits explicit gap codes for every unsupported Kitchen Skills requirement.

Artefacts: `generated-data/poweresta-offline/recipe-conversion.json` (inspection only).

## Questions for PoweResta / Laurea (recipes / Kitchen Skills)

1. Meaning and units of `lossPreparation`, `lossCooking`, and `lossServing` (percent vs mass vs other)? Formula relative to which base quantity?
2. Units for `sizePortion`, `sizeBatch`, `sizePortionRaw/Cooked`, `sizeTotal*` — and which field (if any) matches RAISE `expectedFinalWeightGrams`?
3. How do published menu dishes join to `GET /recipe/{id}` (field name + example)?
4. Which language id should the pilot use for recipe/ingredient/method text?
5. May confidential recipe detail be stored only server-side (never published to GitHub Pages)?
6. Is there a documented trimming reference equivalent to JAMIX Hävikki per ingredient, or must Kitchen Skills keep JAMIX for objective compare?
7. Are recipe-row images (`imageIdUrl` / `imageIdFullUrl`) licensed/usable in an embedded GameBus SPA?
