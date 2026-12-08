# PoweResta → RAISE menu field mapping (offline)

**Documentation role:** Explanation / mapping note.  
**Status:** Offline documentation + fixture conversion only. Provider approval still pending. Sample Excel menus through **2027-04-30** remain the runtime source (`src/data/generated/`).

**Sources:** [`POWERESTA_PUBLIC_API_REFERENCE.md`](POWERESTA_PUBLIC_API_REFERENCE.md), [`POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md`](POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md).  
**Offline converter:** `scripts/poweresta/offlineConvert.ts` → artefacts under `generated-data/poweresta-offline/` (not consumed by the SPA).

Do **not** invent Classic/Vegetarian/Soup/Dessert mappings, recipe joins, forecast quantities, or catalogue units. Gaps below are intentional until PoweResta/Laurea confirm them.

## Consumers and required RAISE fields

| RAISE field / concern | Student Lunch | Kitchen Forecast | Service Closeout | Current sample source |
|-----------------------|---------------|------------------|------------------|------------------------|
| Service date `YYYY-MM-DD` | Yes (next operational day) | Yes | Yes | Generated `daily-menus.json` `date` |
| Four slots: classic (`main`), vegetarian, soup, dessert | Yes | Yes | Yes | Slot rows in `daily-menus.json` |
| Stable `itemId` | Yes (GameBus lunch properties) | Yes | Yes | `food-catalogue.json` ids |
| Dish display name | Yes | Yes | Yes | Catalogue / slot `name` |
| Category | Yes | Yes | Yes | Catalogue `category` |
| Unit | Yes | Yes | Yes | Catalogue `unit` (`pieces` / `cups` / …) |
| Default / forecast quantity | Display/context | Yes (`forecastQuantity`) | Baseline for closeout | Slot `forecastQuantity` |
| Image | Display | Optional | Optional | Catalogue / placeholders |
| Closed day | Yes | Yes | Yes | `closed` + calendar overrides |
| Recipe UUID join | No | No | No | N/A for lunch games |

GameBus schemas and posting stay unchanged; swapping menu identity requires an explicit crosswalk before any live cutover.

## Field-coverage table — published dated menu → RAISE

| RAISE need | PoweResta API source (documented) | Conversion supported offline? | Notes / gap |
|------------|-----------------------------------|-------------------------------|-------------|
| Service date | `GET /publicmenu/dates/...` → `date` | Yes — copy string when present | Gap `missing_service_date` if absent |
| Menu identifier | `menuId` | Yes — copy | Needed for sync identity, not GameBus lunch props today |
| Site identifier | `siteId` | Yes — copy | Confirm pilot site UUID with provider |
| Menu version | `version` (number on dated endpoint) | Yes — copy | Distinct from metadata `version` (UUID example) |
| Dish name | `mealOptions[].rows[].names[]` | Yes — prefer configured language | Language UUID/code for pilot unconfirmed |
| Dietary tags (display) | `rows[].diets[].diets` / `dietShorts` | Yes — collect strings | **Not** used as RAISE category |
| Allergens (display) | `rows[].allergens[].allergens` | Yes — collect strings | Not required by GameBus lunch payload |
| Ingredients blurb | `rows[].ingredients[].ingredients` | Yes — text only | Not a structured BOM |
| Classic / vegetarian / soup / dessert | **Not documented** | **No** — never inferred | Gap `missing_raise_category` / `incomplete_raise_slots` |
| Stable RAISE `itemId` | **Not documented** as lunch slug | Provisional slug from name for inspection only | Production IDs need crosswalk |
| `recipeId` on dish | **Not on dated rows** | **No** | Gap `missing_recipe_id_on_menu_row` / `menu_to_recipe_join_unavailable` |
| Forecast quantity | **Not documented** | **No** | Gap `missing_forecast_quantity` |
| Catalogue unit | **Not documented** on dated rows | **No** (synthetic overlay may place sample `pieces` for shape tests only, still gap-reported) | Gap `missing_menu_unit` |
| Image URL | **Not on dated-menu example** | **No** | Gap `missing_menu_image` |
| Closed / empty day semantics | **Not established** | **No** | Need live examples for weekend / unpublished / closure |

### Related published-menu endpoints

| Field | Source | Offline status |
|-------|--------|----------------|
| Discoverable menu list | `GET /publicmenu/menus/{SITE_NAME}/` → `publishUrl`, `menuNames[]` | Parsed by client; relationship of `publishUrl` to `menu` query **unconfirmed** |
| Menu metadata | `GET /publicmenu/menu/{SITE_NAME}/?menu=...` → `menuId`, `siteId`, `menuNames`, `menuInformation` | Parsed by client; not sufficient for daily slots |

## What the offline converter implements

From documentation fixtures only (`scripts/poweresta/fixtures/dated-menu*.json`):

1. Extracts `menuId`, `siteId`, `date`, `version`, dish names, diets, allergens, ingredients text.
2. Emits explicit gaps for every unsupported required RAISE field.
3. Optionally applies a **synthetic-test-overlay** slot assignment (tests only) to prove RAISE `GeneratedDailyMenu` shape compatibility — never treated as a provider mapping.
4. Writes inspection JSON under `generated-data/poweresta-offline/` via `npm run poweresta:offline-convert`.

Runtime apps continue to use `src/data/generated/`.

## Questions for PoweResta / Laurea (menus)

1. Which exact field(s) distinguish Classic, Vegetarian, Soup, and Dessert for the pilot site (meal option name, diet, recipe group, site convention, something else)?
2. Do dated `rows[]` include any recipe UUID or `code` that joins to `GET /recipe/{id}`?
3. What is the canonical language code/id for Finnish (and English, if any) on the pilot site?
4. How do missing slots, closed canteen days, weekends, and unpublished future dates appear in real `dates` responses?
5. Does `publishUrl` equal the `menu` query parameter used on metadata/dates endpoints?
6. How far in advance are future dates published?
7. Where should default production / forecast quantities come from if not on the public dated menu?
8. Are dish images available on any public endpoint suitable for GitHub Pages?

Until those answers exist, keep Excel/sample generation as the only runtime menu source.
