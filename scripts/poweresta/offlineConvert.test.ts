import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  assertRaiseDailyMenuShape,
  convertDatedMenuOffline,
  convertRecipeDetailOffline,
  readFixtureNote,
} from './offlineConvert.ts';
import type { PowerestaUnitOfMeasurement } from './types.ts';

const fixtureDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

function jsonFixture(name: string): unknown {
  return JSON.parse(readFileSync(join(fixtureDir, name), 'utf8')) as unknown;
}

describe('offline PoweResta menu conversion', () => {
  it('labels documentation fixtures and extracts identifiers/dates without inventing categories', () => {
    const payload = jsonFixture('dated-menu.json');
    const result = convertDatedMenuOffline(payload);

    expect(result.provenance).toBe('documentation-derived-fixture');
    expect(readFixtureNote(payload)).toMatch(/not a verified live/i);
    expect(result.source.menuId).toBe('3fa85f64-5717-4562-b3fc-2c963f66afa6');
    expect(result.source.siteId).toBe('3fa85f64-5717-4562-b3fc-2c963f66afa6');
    expect(result.source.date).toBe('2026-11-03');
    expect(result.dishes).toHaveLength(2);
    expect(result.dishes[0]?.name).toBe('Example dish A');
    expect(result.dishes[0]?.raiseCategory).toBeNull();
    expect(result.dishes[0]?.recipeId).toBeNull();
    expect(result.dishes[0]?.forecastQuantity).toBeNull();
    expect(result.raiseDailyMenuDraft).toBeNull();
    expect(result.compatibleWithRaiseMenuConsumers).toBe(false);
    expect(result.gaps.map((gap) => gap.code)).toEqual(
      expect.arrayContaining([
        'missing_raise_category',
        'missing_recipe_id_on_menu_row',
        'missing_forecast_quantity',
        'missing_menu_unit',
        'missing_menu_image',
        'incomplete_raise_slots',
        'menu_to_recipe_join_unavailable',
      ]),
    );
  });

  it('reports missing service date when date is absent', () => {
    const result = convertDatedMenuOffline(jsonFixture('dated-menu-missing-date.json'));
    expect(result.source.date).toBeNull();
    expect(result.gaps.some((gap) => gap.code === 'missing_service_date')).toBe(true);
  });

  it('builds RAISE-shaped slots only with an explicit synthetic overlay', () => {
    const result = convertDatedMenuOffline(jsonFixture('dated-menu.json'), {
      preferLanguage: 'en',
      slotAssignment: {
        overlayProvenance: 'synthetic-test-overlay',
        classicDishName: 'Example dish A',
        vegetarianDishName: 'Example dish B',
        soupDishName: 'Example dish A',
        dessertDishName: 'Example dish B',
        sheetWeek: 1,
      },
    });

    expect(result.raiseDailyMenuDraft).not.toBeNull();
    assertRaiseDailyMenuShape(result.raiseDailyMenuDraft!);
    expect(result.raiseDailyMenuDraft!.date).toBe('2026-11-03');
    expect(result.raiseCatalogueDraft).toHaveLength(4);
    expect(result.raiseCatalogueDraft.every((item) => item.unit === 'pieces')).toBe(true);
    expect(result.compatibleWithRaiseMenuConsumers).toBe(true);
    expect(result.gaps.some((gap) => gap.code === 'missing_forecast_quantity')).toBe(true);
    expect(result.gaps.some((gap) => gap.code === 'missing_menu_unit')).toBe(true);
    expect(result.dishes.every((dish) => dish.raiseCategory === null)).toBe(true);
  });

  it('keeps dietary tags from documented diet fields without using them as RAISE categories', () => {
    const result = convertDatedMenuOffline(jsonFixture('dated-menu.json'));
    expect(result.dishes[1]?.dietaryTags).toEqual(expect.arrayContaining(['Vegetarian', 'Veg']));
    expect(result.dishes[1]?.raiseCategory).toBeNull();
  });
});

describe('offline PoweResta recipe conversion for Kitchen Skills', () => {
  it('extracts recipe identifiers and leaves gram/JAMIX fields as gaps', () => {
    const uom = jsonFixture('unit-of-measurement.json') as PowerestaUnitOfMeasurement & {
      _fixtureNote?: string;
    };
    const { _fixtureNote: _ignored, ...unit } = uom;
    void _ignored;

    const result = convertRecipeDetailOffline(jsonFixture('recipe-detail.json'), {
      unitOfMeasurement: unit,
    });

    expect(result.provenance).toBe('documentation-derived-fixture');
    expect(result.source.recipeId).toBe('3fa85f64-5717-4562-b3fc-2c963f66afa6');
    expect(result.source.code).toBe('DOC-RECIPE-001');
    expect(result.source.recipeName).toBe('Documentation example recipe');
    expect(result.ingredients).toHaveLength(1);
    expect(result.ingredients[0]?.ingredientName).toBe('Example ingredient');
    expect(result.ingredients[0]?.quantityRaw).toBe('1000');
    expect(result.ingredients[0]?.quantityUnitResolved).toBe(true);
    expect(result.ingredients[0]?.quantityUnitCode).toBe('g');
    expect(result.ingredients[0]?.targetWeightGrams).toBeNull();
    expect(result.ingredients[0]?.referenceWastePercent).toBeNull();
    expect(result.kitchenSkillsRecipeDraft).toBeNull();
    expect(result.compatibleWithKitchenSkillsConsumers).toBe(false);
    expect(result.gaps.map((gap) => gap.code)).toEqual(
      expect.arrayContaining([
        'missing_target_weight_grams',
        'missing_reference_waste_percent',
        'missing_expected_final_weight_grams',
        'loss_preparation_units_unknown',
        'loss_cooking_units_unknown',
        'loss_serving_units_unknown',
        'portion_size_units_unknown',
        'missing_preparation_technique_enum',
      ]),
    );
  });

  it('marks quantity unit unresolved when UoM fixture is not supplied', () => {
    const result = convertRecipeDetailOffline(jsonFixture('recipe-detail.json'));
    expect(result.ingredients[0]?.quantityUnitResolved).toBe(false);
    expect(result.gaps.some((gap) => gap.code === 'quantity_unit_unresolved')).toBe(true);
  });
});
