/**
 * Offline conversion from documentation-derived PoweResta fixtures into RAISE draft shapes.
 *
 * Does not invent Classic/Vegetarian/Soup/Dessert mappings, recipe joins, forecast quantities,
 * or Kitchen Skills gram targets. Unsupported required fields appear as explicit gaps.
 * Outputs are for offline inspection only — not wired into `src/data/generated/` or the SPA.
 */

import type { GeneratedCatalogueEntry, GeneratedDailyMenu } from '../../src/shared/menu/generatedMenu.ts';
import type {
  DatedMenuRow,
  DatedPublishedMenu,
  PowerestaRecipeDetail,
  PowerestaRecipeRow,
  PowerestaUnitOfMeasurement,
} from './types.ts';

export const OFFLINE_PROVENANCE = 'documentation-derived-fixture' as const;

export type OfflineGapCode =
  | 'missing_service_date'
  | 'missing_menu_id'
  | 'missing_site_id'
  | 'missing_dish_name'
  | 'missing_raise_category'
  | 'incomplete_raise_slots'
  | 'missing_recipe_id_on_menu_row'
  | 'missing_forecast_quantity'
  | 'missing_menu_unit'
  | 'missing_menu_image'
  | 'missing_recipe_id'
  | 'missing_recipe_name'
  | 'missing_ingredient_name'
  | 'missing_ingredient_quantity'
  | 'missing_quantity_unit'
  | 'quantity_unit_unresolved'
  | 'loss_preparation_units_unknown'
  | 'loss_cooking_units_unknown'
  | 'loss_serving_units_unknown'
  | 'portion_size_units_unknown'
  | 'missing_target_weight_grams'
  | 'missing_reference_waste_percent'
  | 'missing_expected_final_weight_grams'
  | 'missing_preparation_technique_enum'
  | 'menu_to_recipe_join_unavailable';

export type OfflineGap = {
  code: OfflineGapCode;
  field: string;
  detail: string;
  requiredBy: readonly string[];
};

export type OfflineExtractedDish = {
  sourceMealOptionIndex: number;
  sourceRowIndex: number;
  mealOptionName: string | null;
  name: string | null;
  language: string | null;
  dietaryTags: string[];
  allergens: string[];
  ingredientsText: string | null;
  /** Provisional slug for offline inspection only — not a production catalogue id. */
  provisionalItemId: string | null;
  recipeId: null;
  raiseCategory: 'classic' | 'vegetarian' | 'soup' | 'dessert' | null;
  forecastQuantity: null;
  unit: null;
  image: null;
};

export type OfflineMenuConversionResult = {
  provenance: typeof OFFLINE_PROVENANCE;
  fixtureNote: string;
  source: {
    menuId: string | null;
    siteId: string | null;
    date: string | null;
    version: number | null;
  };
  dishes: OfflineExtractedDish[];
  /**
   * Populated only when an explicit offline slot assignment covers all four RAISE slots
   * with named dishes. Never inferred from diets/option names alone.
   */
  raiseDailyMenuDraft: GeneratedDailyMenu | null;
  raiseCatalogueDraft: GeneratedCatalogueEntry[];
  gaps: OfflineGap[];
  compatibleWithRaiseMenuConsumers: boolean;
};

/** Explicit offline-only overlay — never treated as a provider response field. */
export type OfflineMenuSlotAssignment = {
  classicDishName: string;
  vegetarianDishName: string;
  soupDishName: string;
  dessertDishName: string;
  /** Must be documented as synthetic when used in tests/fixtures. */
  overlayProvenance: 'synthetic-test-overlay';
  languagePrefer?: string;
  sheetWeek?: number;
};

export type OfflineRecipeIngredientDraft = {
  sourceRowId: string | null;
  itemId: string | null;
  ingredientName: string | null;
  provisionalIngredientId: string | null;
  quantityRaw: string | null;
  quantityUnitOfMeasurementId: string | null;
  quantityUnitCode: string | null;
  quantityUnitResolved: boolean;
  lossPreparationRaw: string | null;
  preparationMethodText: string | null;
  targetWeightGrams: null;
  referenceWastePercent: null;
};

export type OfflineRecipeConversionResult = {
  provenance: typeof OFFLINE_PROVENANCE;
  fixtureNote: string;
  source: {
    recipeId: string | null;
    siteId: string | null;
    code: string | null;
    recipeName: string | null;
    sizePortion: number | null;
    numberPortion: number | null;
    sizeBatch: number | null;
    numberBatch: number | null;
    lossCooking: number | null;
    lossServing: number | null;
  };
  ingredients: OfflineRecipeIngredientDraft[];
  /**
   * Kitchen Skills consumer shape is only filled when every required gram/JAMIX field is known.
   * With documentation-only fixtures this remains null.
   */
  kitchenSkillsRecipeDraft: {
    recipeId: string;
    recipeName: string;
    expectedFinalWeightGrams: number;
    ingredients: Array<{
      ingredientId: string;
      ingredientName: string;
      targetWeightGrams: number;
      referenceWastePercent: number;
    }>;
  } | null;
  gaps: OfflineGap[];
  compatibleWithKitchenSkillsConsumers: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickLocalized(
  entries: Array<{ language?: string; name?: string }> | undefined,
  prefer?: string,
): { language: string | null; name: string | null } {
  if (!entries || entries.length === 0) return { language: null, name: null };
  if (prefer) {
    const match = entries.find((entry) => entry.language === prefer && entry.name?.trim());
    if (match?.name) return { language: match.language ?? prefer, name: match.name.trim() };
  }
  const first = entries.find((entry) => entry.name?.trim());
  return first?.name
    ? { language: first.language ?? null, name: first.name.trim() }
    : { language: null, name: null };
}

function slugifyProvisional(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function stripFixtureMeta<T extends Record<string, unknown>>(payload: T): T {
  const { _fixtureNote: _ignored, ...rest } = payload;
  void _ignored;
  return rest as T;
}

export function readFixtureNote(payload: unknown): string {
  if (!isRecord(payload)) return 'No fixture note present.';
  const note = payload._fixtureNote;
  return typeof note === 'string' && note.trim()
    ? note.trim()
    : 'Documentation-derived or synthetic fixture — not a verified live provider response.';
}

function localizedList(
  entries: Array<{ language?: string; allergens?: string[]; diets?: string[]; dietShorts?: string[] }> | undefined,
  key: 'allergens' | 'diets' | 'dietShorts',
  prefer?: string,
): string[] {
  if (!entries || entries.length === 0) return [];
  const preferred = prefer
    ? entries.find((entry) => entry.language === prefer && Array.isArray(entry[key]))
    : undefined;
  const chosen = preferred ?? entries.find((entry) => Array.isArray(entry[key]));
  const values = chosen?.[key];
  return Array.isArray(values) ? values.filter((value): value is string => typeof value === 'string') : [];
}

function extractDish(
  row: DatedMenuRow,
  mealOptionIndex: number,
  rowIndex: number,
  mealOptionName: string | null,
  preferLanguage?: string,
): OfflineExtractedDish {
  const namePick = pickLocalized(row.names, preferLanguage);
  const ingredientsPick = pickLocalized(
    (row.ingredients ?? []).map((entry) => ({
      language: entry.language,
      name: entry.ingredients,
    })),
    preferLanguage,
  );
  const dietaryFromDiets = localizedList(row.diets, 'diets', preferLanguage);
  const dietaryFromShorts = localizedList(row.diets, 'dietShorts', preferLanguage);
  return {
    sourceMealOptionIndex: mealOptionIndex,
    sourceRowIndex: rowIndex,
    mealOptionName,
    name: namePick.name,
    language: namePick.language,
    dietaryTags: [...new Set([...dietaryFromDiets, ...dietaryFromShorts])],
    allergens: localizedList(row.allergens, 'allergens', preferLanguage),
    ingredientsText: ingredientsPick.name,
    provisionalItemId: namePick.name ? slugifyProvisional(namePick.name) : null,
    recipeId: null,
    raiseCategory: null,
    forecastQuantity: null,
    unit: null,
    image: null,
  };
}

function baseMenuGaps(source: OfflineMenuConversionResult['source'], dishes: OfflineExtractedDish[]): OfflineGap[] {
  const gaps: OfflineGap[] = [];
  const consumers = ['Student Lunch', 'Kitchen Forecast', 'Service Closeout'] as const;

  if (!source.date) {
    gaps.push({
      code: 'missing_service_date',
      field: 'date',
      detail: 'Dated menu payload has no YYYY-MM-DD service date.',
      requiredBy: consumers,
    });
  }
  if (!source.menuId) {
    gaps.push({
      code: 'missing_menu_id',
      field: 'menuId',
      detail: 'Dated menu payload has no menuId.',
      requiredBy: consumers,
    });
  }
  if (!source.siteId) {
    gaps.push({
      code: 'missing_site_id',
      field: 'siteId',
      detail: 'Dated menu payload has no siteId.',
      requiredBy: consumers,
    });
  }

  dishes.forEach((dish, index) => {
    if (!dish.name) {
      gaps.push({
        code: 'missing_dish_name',
        field: `mealOptions/rows[${index}].names`,
        detail: 'Menu row has no localized dish name.',
        requiredBy: consumers,
      });
    }
    gaps.push({
      code: 'missing_raise_category',
      field: `dishes[${index}].raiseCategory`,
      detail:
        'PoweResta dated menu docs do not identify classic/vegetarian/soup/dessert. Category left unmapped.',
      requiredBy: consumers,
    });
    gaps.push({
      code: 'missing_recipe_id_on_menu_row',
      field: `dishes[${index}].recipeId`,
      detail: 'Published dated menu row example has no recipeId/code join key.',
      requiredBy: ['Kitchen Skills (if menu-linked)', ...consumers],
    });
    gaps.push({
      code: 'missing_forecast_quantity',
      field: `dishes[${index}].forecastQuantity`,
      detail: 'Forecast / default production quantity is not present on dated menu rows.',
      requiredBy: ['Kitchen Forecast', 'Service Closeout'],
    });
    gaps.push({
      code: 'missing_menu_unit',
      field: `dishes[${index}].unit`,
      detail: 'RAISE catalogue unit (pieces/cups/…) is not present on dated menu rows.',
      requiredBy: consumers,
    });
    gaps.push({
      code: 'missing_menu_image',
      field: `dishes[${index}].image`,
      detail: 'No dish image URL appears on the documented dated-menu row example.',
      requiredBy: ['Student Lunch (display)'],
    });
  });

  gaps.push({
    code: 'incomplete_raise_slots',
    field: 'raiseDailyMenuDraft.slots',
    detail:
      'Cannot build a four-slot RAISE daily menu from documentation alone without an explicit offline slot overlay.',
    requiredBy: consumers,
  });
  gaps.push({
    code: 'menu_to_recipe_join_unavailable',
    field: 'recipeId',
    detail: 'No documented menu-row → /recipe/{id} join; treat menu and recipe APIs as separate.',
    requiredBy: ['Kitchen Skills'],
  });

  return gaps;
}

/**
 * Convert a documentation-shaped dated menu into an offline RAISE draft + gap report.
 * Pass `slotAssignment` only for synthetic/test overlays — never invent provider categories.
 */
export function convertDatedMenuOffline(
  payload: unknown,
  options: { preferLanguage?: string; slotAssignment?: OfflineMenuSlotAssignment } = {},
): OfflineMenuConversionResult {
  if (!isRecord(payload)) {
    throw new Error('Dated menu payload must be an object.');
  }
  const fixtureNote = readFixtureNote(payload);
  const menu = stripFixtureMeta(payload) as DatedPublishedMenu;
  const prefer = options.preferLanguage ?? 'en';

  const source = {
    menuId: typeof menu.menuId === 'string' ? menu.menuId : null,
    siteId: typeof menu.siteId === 'string' ? menu.siteId : null,
    date: typeof menu.date === 'string' ? menu.date : null,
    version: typeof menu.version === 'number' ? menu.version : null,
  };

  const dishes: OfflineExtractedDish[] = [];
  (menu.mealOptions ?? []).forEach((option, mealOptionIndex) => {
    const optionName = pickLocalized(option.names, prefer).name;
    (option.rows ?? []).forEach((row, rowIndex) => {
      dishes.push(extractDish(row, mealOptionIndex, rowIndex, optionName, prefer));
    });
  });

  let gaps = baseMenuGaps(source, dishes);
  let raiseDailyMenuDraft: GeneratedDailyMenu | null = null;
  let raiseCatalogueDraft: GeneratedCatalogueEntry[] = [];

  const assignment = options.slotAssignment;
  if (assignment) {
    if (assignment.overlayProvenance !== 'synthetic-test-overlay') {
      throw new Error('Offline slot overlays must declare overlayProvenance: synthetic-test-overlay.');
    }
    const findDish = (name: string) =>
      dishes.find((dish) => dish.name?.toLowerCase() === name.toLowerCase()) ?? null;
    const classic = findDish(assignment.classicDishName);
    const vegetarian = findDish(assignment.vegetarianDishName);
    const soup = findDish(assignment.soupDishName);
    const dessert = findDish(assignment.dessertDishName);
    const mapped = { classic, vegetarian, soup, dessert };

    const overlayNames: Record<'classic' | 'vegetarian' | 'soup' | 'dessert', string> = {
      classic: assignment.classicDishName,
      vegetarian: assignment.vegetarianDishName,
      soup: assignment.soupDishName,
      dessert: assignment.dessertDishName,
    };
    for (const category of ['classic', 'vegetarian', 'soup', 'dessert'] as const) {
      const dish = mapped[category];
      if (!dish?.name || !dish.provisionalItemId) {
        gaps.push({
          code: 'incomplete_raise_slots',
          field: `slotAssignment.${category}`,
          detail: `Synthetic overlay could not resolve dish "${overlayNames[category]}".`,
          requiredBy: ['Student Lunch', 'Kitchen Forecast', 'Service Closeout'],
        });
      }
    }

    if (classic?.name && vegetarian?.name && soup?.name && dessert?.name && source.date) {
      const slotMeta: Array<{
        slot: 'main' | 'vegetarian' | 'soup' | 'dessert';
        category: 'classic' | 'vegetarian' | 'soup' | 'dessert';
        dish: OfflineExtractedDish;
      }> = [
        { slot: 'main', category: 'classic', dish: classic },
        { slot: 'vegetarian', category: 'vegetarian', dish: vegetarian },
        { slot: 'soup', category: 'soup', dish: soup },
        { slot: 'dessert', category: 'dessert', dish: dessert },
      ];

      raiseCatalogueDraft = slotMeta.map(({ category, dish }) => ({
        id: dish.provisionalItemId!,
        name: dish.name!,
        category,
        unit: 'pieces',
        maxQuantity: 2,
        image: '',
        dietaryTags: dish.dietaryTags,
        sourceName: dish.name!,
      }));

      raiseDailyMenuDraft = {
        date: source.date,
        sheetWeek: assignment.sheetWeek ?? 0,
        closed: false,
        slots: slotMeta.map(({ slot, dish }) => ({
          slot,
          itemId: dish.provisionalItemId!,
          name: dish.name!,
          // Explicit gap: forecast quantity is not in the API docs — leave 0 and record gap.
          forecastQuantity: 0,
          closed: false,
        })),
      };

      // Slot mapping supplied synthetically — remove incomplete_raise_slots / missing_raise_category
      // for the four assigned dishes, but keep forecast/unit/image/recipe gaps.
      gaps = gaps.filter(
        (gap) =>
          gap.code !== 'incomplete_raise_slots' &&
          gap.code !== 'missing_raise_category',
      );
      gaps.push({
        code: 'missing_forecast_quantity',
        field: 'raiseDailyMenuDraft.slots[].forecastQuantity',
        detail:
          'Synthetic overlay built RAISE slots, but forecastQuantity remains unsupported by PoweResta dated-menu docs (placeholder 0).',
        requiredBy: ['Kitchen Forecast', 'Service Closeout'],
      });
      gaps.push({
        code: 'missing_menu_unit',
        field: 'raiseCatalogueDraft[].unit',
        detail:
          'Catalogue unit was filled with RAISE sample default "pieces" for shape compatibility only — not from PoweResta.',
        requiredBy: ['Student Lunch', 'Kitchen Forecast', 'Service Closeout'],
      });
    }
  }

  // Structural compatibility for menu resolver shape under an explicit synthetic overlay.
  // Forecast quantity / real catalogue units remain gap-reported even when this is true.
  const structurallyCompatible =
    raiseDailyMenuDraft !== null &&
    raiseDailyMenuDraft.slots.every((slot) => Boolean(slot.itemId && slot.name)) &&
    raiseCatalogueDraft.length === 4;

  return {
    provenance: OFFLINE_PROVENANCE,
    fixtureNote,
    source,
    dishes,
    raiseDailyMenuDraft,
    raiseCatalogueDraft,
    gaps,
    compatibleWithRaiseMenuConsumers: structurallyCompatible,
  };
}

function recipeIngredientName(row: PowerestaRecipeRow): string | null {
  const fromItem = row.itemNames?.find((entry) => entry.name?.trim())?.name?.trim();
  if (fromItem) return fromItem;
  const fromTrade = row.tradeItemNames?.find((entry) => entry.name?.trim())?.name?.trim();
  if (fromTrade) return fromTrade;
  const fromSub = row.subRecipeNames?.find((entry) => entry.name?.trim())?.name?.trim();
  return fromSub ?? null;
}

function recipeName(recipe: PowerestaRecipeDetail): string | null {
  return recipe.names?.find((entry) => entry.name?.trim())?.name?.trim() ?? null;
}

/**
 * Convert documentation-shaped recipe detail into an offline Kitchen Skills draft + gaps.
 * Never converts loss* or quantity into grams/% without confirmed units.
 */
export function convertRecipeDetailOffline(
  payload: unknown,
  options: { unitOfMeasurement?: PowerestaUnitOfMeasurement | null } = {},
): OfflineRecipeConversionResult {
  if (!isRecord(payload)) {
    throw new Error('Recipe detail payload must be an object.');
  }
  const fixtureNote = readFixtureNote(payload);
  const recipe = stripFixtureMeta(payload) as PowerestaRecipeDetail;
  const uom = options.unitOfMeasurement ?? null;
  const name = recipeName(recipe);

  const source = {
    recipeId: typeof recipe.id === 'string' ? recipe.id : null,
    siteId: typeof recipe.siteId === 'string' ? recipe.siteId : null,
    code: typeof recipe.code === 'string' ? recipe.code : null,
    recipeName: name,
    sizePortion: typeof recipe.sizePortion === 'number' ? recipe.sizePortion : null,
    numberPortion: typeof recipe.numberPortion === 'number' ? recipe.numberPortion : null,
    sizeBatch: typeof recipe.sizeBatch === 'number' ? recipe.sizeBatch : null,
    numberBatch: typeof recipe.numberBatch === 'number' ? recipe.numberBatch : null,
    lossCooking: typeof recipe.lossCooking === 'number' ? recipe.lossCooking : null,
    lossServing: typeof recipe.lossServing === 'number' ? recipe.lossServing : null,
  };

  const ingredients: OfflineRecipeIngredientDraft[] = (recipe.rows ?? []).map((row) => {
    const ingredientName = recipeIngredientName(row);
    const unitId =
      typeof row.quantityUnitOfMeasurementId === 'string' ? row.quantityUnitOfMeasurementId : null;
    const unitMatches = Boolean(uom?.id && unitId && uom.id === unitId);
    return {
      sourceRowId: typeof row.id === 'string' ? row.id : null,
      itemId: typeof row.itemId === 'string' ? row.itemId : null,
      ingredientName,
      provisionalIngredientId: ingredientName ? slugifyProvisional(ingredientName) : null,
      quantityRaw: typeof row.quantity === 'string' ? row.quantity : null,
      quantityUnitOfMeasurementId: unitId,
      quantityUnitCode: unitMatches && typeof uom?.code === 'string' ? uom.code : null,
      quantityUnitResolved: unitMatches && typeof uom?.code === 'string',
      lossPreparationRaw: typeof row.lossPreparation === 'string' ? row.lossPreparation : null,
      preparationMethodText: row.translated?.find((entry) => entry.method?.trim())?.method?.trim() ?? null,
      targetWeightGrams: null,
      referenceWastePercent: null,
    };
  });

  const gaps: OfflineGap[] = [];
  const portionConsumers = ['Portion Precision'] as const;
  const trimConsumers = ['Trim Smart'] as const;
  const rescueConsumers = ['Rescue & Reuse'] as const;
  const allSkillConsumers = ['Portion Precision', 'Trim Smart', 'Rescue & Reuse'] as const;

  if (!source.recipeId) {
    gaps.push({
      code: 'missing_recipe_id',
      field: 'id',
      detail: 'Recipe detail has no id.',
      requiredBy: allSkillConsumers,
    });
  }
  if (!source.recipeName) {
    gaps.push({
      code: 'missing_recipe_name',
      field: 'names',
      detail: 'Recipe detail has no localized name.',
      requiredBy: allSkillConsumers,
    });
  }
  gaps.push({
    code: 'missing_expected_final_weight_grams',
    field: 'expectedFinalWeightGrams',
    detail:
      'Kitchen Skills requires expectedFinalWeightGrams; PoweResta sizePortion*/sizeTotal* units are unverified — not converted.',
    requiredBy: portionConsumers,
  });
  gaps.push({
    code: 'portion_size_units_unknown',
    field: 'sizePortion / sizeBatch / numberPortion',
    detail: 'Batch/portion numeric fields exist in docs but units are not established.',
    requiredBy: portionConsumers,
  });
  gaps.push({
    code: 'loss_cooking_units_unknown',
    field: 'lossCooking',
    detail: 'lossCooking is documented as a number; percent vs mass semantics are unconfirmed.',
    requiredBy: [...portionConsumers, ...trimConsumers],
  });
  gaps.push({
    code: 'loss_serving_units_unknown',
    field: 'lossServing',
    detail: 'lossServing is documented as a number; percent vs mass semantics are unconfirmed.',
    requiredBy: portionConsumers,
  });

  ingredients.forEach((ingredient, index) => {
    if (!ingredient.ingredientName) {
      gaps.push({
        code: 'missing_ingredient_name',
        field: `rows[${index}].itemNames`,
        detail: 'Recipe row has no item/trade/subrecipe name.',
        requiredBy: allSkillConsumers,
      });
    }
    if (!ingredient.quantityRaw) {
      gaps.push({
        code: 'missing_ingredient_quantity',
        field: `rows[${index}].quantity`,
        detail: 'Recipe row has no quantity string.',
        requiredBy: portionConsumers,
      });
    }
    if (!ingredient.quantityUnitOfMeasurementId) {
      gaps.push({
        code: 'missing_quantity_unit',
        field: `rows[${index}].quantityUnitOfMeasurementId`,
        detail: 'Recipe row has no unit-of-measurement id.',
        requiredBy: portionConsumers,
      });
    } else if (!ingredient.quantityUnitResolved) {
      gaps.push({
        code: 'quantity_unit_unresolved',
        field: `rows[${index}].quantityUnitOfMeasurementId`,
        detail: 'Unit id present but not resolved against a provided unit-of-measurement fixture.',
        requiredBy: portionConsumers,
      });
    }
    gaps.push({
      code: 'missing_target_weight_grams',
      field: `ingredients[${index}].targetWeightGrams`,
      detail: 'Cannot set targetWeightGrams without confirmed mass conversion of quantity + UoM.',
      requiredBy: portionConsumers,
    });
    gaps.push({
      code: 'missing_reference_waste_percent',
      field: `ingredients[${index}].referenceWastePercent`,
      detail:
        'JAMIX Hävikki-style referenceWastePercent is not documented on PoweResta rows; lossPreparation units unknown.',
      requiredBy: trimConsumers,
    });
    gaps.push({
      code: 'loss_preparation_units_unknown',
      field: `rows[${index}].lossPreparation`,
      detail: 'lossPreparation is a string in docs; do not treat as Trim reference % or grams.',
      requiredBy: trimConsumers,
    });
    gaps.push({
      code: 'missing_preparation_technique_enum',
      field: `rows[${index}].translated[].method`,
      detail:
        'Preparation method text may exist, but RAISE Trim techniques are a fixed enum — no documented mapping.',
      requiredBy: [...trimConsumers, ...rescueConsumers],
    });
  });

  return {
    provenance: OFFLINE_PROVENANCE,
    fixtureNote,
    source,
    ingredients,
    kitchenSkillsRecipeDraft: null,
    gaps,
    compatibleWithKitchenSkillsConsumers: false,
  };
}

/** Shape check against GeneratedDailyMenu consumers (slot ids/names/date only). */
export function assertRaiseDailyMenuShape(draft: GeneratedDailyMenu): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) {
    throw new Error(`Invalid RAISE daily menu date: ${draft.date}`);
  }
  const slots = draft.slots.map((slot) => slot.slot).sort();
  if (slots.join(',') !== 'dessert,main,soup,vegetarian') {
    throw new Error(`RAISE daily menu must include main/vegetarian/soup/dessert, got: ${slots.join(',')}`);
  }
  for (const slot of draft.slots) {
    if (!slot.itemId || !slot.name) {
      throw new Error(`RAISE slot ${slot.slot} missing itemId or name.`);
    }
  }
}
