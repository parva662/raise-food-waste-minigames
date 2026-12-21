/**
 * Isolated read-only probe for the SmartKitchen Laurea food-waste endpoint.
 *
 * Reads SMARTKITCHEN_API_TOKEN from the environment. Does not print the token.
 * Writes raw and normalized artifacts under tmp/smartkitchen-api-probe/ (gitignored).
 *
 * Usage:
 *   node scripts/smartkitchen/probe-food-waste.mjs
 *
 * Optional env:
 *   SMARTKITCHEN_START=YYYY-MM-DD
 *   SMARTKITCHEN_END=YYYY-MM-DD
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ENDPOINT = 'https://my.smartkitchen.solutions/api/laurea/get_food_waste.php';
const TIMEOUT_MS = 30_000;
const OUT_DIR = path.resolve('tmp/smartkitchen-api-probe');
const START = process.env.SMARTKITCHEN_START || '2026-12-09';
const END = process.env.SMARTKITCHEN_END || '2026-12-10';

/**
 * Stable category IDs confirmed on the 2026-12-21 live response.
 * The paired item IDs (6670, 6672, 7472) are items, not categories.
 */
const CATEGORY_WASTE_TYPE = {
  6669: 'customer_plate_waste',
  6671: 'kitchen_preparation_waste',
  7471: 'buffet_waste',
};

const fromSaved = process.argv.includes('--from-saved');
const token = process.env.SMARTKITCHEN_API_TOKEN;
if (!fromSaved && (!token || !token.trim())) {
  console.error('SMARTKITCHEN_API_TOKEN is not set. Refusing to call the API.');
  process.exit(1);
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
}

function idOf(node) {
  if (!node || typeof node !== 'object') return null;
  const raw = node.id ?? node.ID ?? node.location_id ?? node.category_id ?? node.item_id ?? null;
  return raw == null || raw === '' ? null : String(raw);
}

function nameOf(node) {
  if (!node || typeof node !== 'object') return null;
  const raw = node.name ?? node.title ?? node.label ?? null;
  return raw == null ? null : String(raw);
}

function wasteTypeFor(categoryId) {
  if (categoryId == null) return null;
  const mapped = CATEGORY_WASTE_TYPE[Number(categoryId)];
  return mapped ?? 'unmapped';
}

function classifyWeight(weight) {
  if (weight === null || weight === undefined || weight === '') return 'missing_measurement';
  if (typeof weight === 'number' && Number.isFinite(weight)) {
    return weight === 0 ? 'explicit_zero' : 'measured';
  }
  if (typeof weight === 'string' && weight.trim() !== '' && Number.isFinite(Number(weight))) {
    return Number(weight) === 0 ? 'explicit_zero' : 'measured';
  }
  return 'invalid_measurement';
}

function numericWeight(weight) {
  if (typeof weight === 'number' && Number.isFinite(weight)) return weight;
  if (typeof weight === 'string' && weight.trim() !== '' && Number.isFinite(Number(weight))) {
    return Number(weight);
  }
  return null;
}

function walkLocations(body) {
  if (Array.isArray(body)) return body;
  if (!body || typeof body !== 'object') return [];
  if (Array.isArray(body.locations)) return body.locations;
  if (body.location && typeof body.location === 'object') return asArray(body.location);
  if (body.categories || body.category) return [body];
  return [];
}

function locationIdOf(location) {
  if (location.location != null && typeof location.location !== 'object') return String(location.location);
  return idOf(location);
}

function locationNameOf(location) {
  return location.location_name ?? location.locationName ?? nameOf(location);
}

function categoriesOf(location) {
  return asArray(location.categories ?? location.category);
}

function categoryIdOf(category) {
  if (category.category != null && typeof category.category !== 'object') return String(category.category);
  return idOf(category);
}

function itemsOf(category) {
  return asArray(category.items ?? category.item);
}

function itemIdOf(item) {
  if (item.item_id != null) return String(item.item_id);
  return idOf(item);
}

function rowsOf(item) {
  return asArray(item.data ?? item.measurements ?? item.rows);
}

function normalize(body) {
  const records = [];
  const locations = walkLocations(body);
  const seenCategoryIds = new Set();
  const expectedCategoryIds = new Set(Object.keys(CATEGORY_WASTE_TYPE));

  for (const location of locations) {
    const locationId = locationIdOf(location);
    const locationName = locationNameOf(location);
    for (const category of categoriesOf(location)) {
      const categoryId = categoryIdOf(category);
      if (categoryId) seenCategoryIds.add(categoryId);
      for (const item of itemsOf(category)) {
        const itemId = itemIdOf(item);
        const itemName = item.item_name ?? nameOf(item);
        for (const row of rowsOf(item)) {
          const weight = row.weight ?? row.weight_grams ?? row.grams ?? null;
          const classification = classifyWeight(weight);
          records.push({
            locationId,
            locationName,
            categoryId,
            categoryName: category.category_name ?? nameOf(category),
            itemId,
            itemName,
            wasteType: wasteTypeFor(categoryId),
            serviceDate: row.date ?? row.service_date ?? null,
            weightGrams: numericWeight(weight),
            weightStatus: classification,
            lastUpdate: row.last_update ?? row.lastUpdate ?? row.updated_at ?? null,
            wasteCode: row.code === undefined ? null : row.code,
            source: 'smartkitchen',
          });
        }
      }
    }
  }

  const missingCategories = [...expectedCategoryIds].filter((id) => !seenCategoryIds.has(id));
  return { records, seenCategoryIds: [...seenCategoryIds], missingCategories };
}

function csvEscape(value) {
  if (value == null) return '';
  const text = String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

function toCsv(records) {
  const headers = [
    'locationId',
    'locationName',
    'categoryId',
    'categoryName',
    'itemId',
    'itemName',
    'wasteType',
    'serviceDate',
    'weightGrams',
    'weightStatus',
    'lastUpdate',
    'wasteCode',
    'source',
  ];
  const lines = [headers.join(',')];
  for (const record of records) {
    lines.push(headers.map((key) => csvEscape(record[key])).join(','));
  }
  return `${lines.join('\n')}\n`;
}

function summarizeShape(value, depth = 0) {
  if (depth > 4) return typeof value;
  if (Array.isArray(value)) {
    return { type: 'array', length: value.length, item: value.length ? summarizeShape(value[0], depth + 1) : null };
  }
  if (value && typeof value === 'object') {
    const keys = {};
    for (const [key, child] of Object.entries(value)) {
      keys[key] = summarizeShape(child, depth + 1);
    }
    return { type: 'object', keys };
  }
  return { type: value === null ? 'null' : typeof value, sample: value };
}

if (fromSaved) {
  const { readFile } = await import('node:fs/promises');
  const rawText = await readFile(path.join(OUT_DIR, 'response.json'), 'utf8');
  const parsed = JSON.parse(rawText);
  const normalized = normalize(parsed);
  await writeFile(path.join(OUT_DIR, 'normalized.json'), JSON.stringify(normalized, null, 2), 'utf8');
  await writeFile(path.join(OUT_DIR, 'normalized.csv'), toCsv(normalized.records), 'utf8');
  console.log(
    JSON.stringify(
      {
        source: 'saved-response',
        records: normalized.records.length,
        categories: normalized.seenCategoryIds,
        missingCategories: normalized.missingCategories,
        weightStatus: normalized.records.reduce((counts, record) => {
          counts[record.weightStatus] = (counts[record.weightStatus] ?? 0) + 1;
          return counts;
        }, {}),
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

const started = performance.now();
const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

let response;
try {
  response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'permanent-token': token,
    },
    body: JSON.stringify({ time: { start: START, end: END } }),
    signal: controller.signal,
  });
} catch (error) {
  clearTimeout(timer);
  const elapsedMs = Math.round(performance.now() - started);
  console.error(
    JSON.stringify({
      ok: false,
      elapsedMs,
      error: error instanceof Error ? error.name : 'request_failed',
      message: error instanceof Error ? error.message : 'request failed',
    }),
  );
  process.exit(2);
}
clearTimeout(timer);

const elapsedMs = Math.round(performance.now() - started);
const contentType = response.headers.get('content-type');
const rawText = await response.text();

await mkdir(OUT_DIR, { recursive: true });
await writeFile(path.join(OUT_DIR, 'response.raw.txt'), rawText, 'utf8');
await writeFile(
  path.join(OUT_DIR, 'response.meta.json'),
  JSON.stringify(
    {
      endpoint: ENDPOINT,
      method: 'POST',
      requestBody: { time: { start: START, end: END } },
      status: response.status,
      ok: response.ok,
      elapsedMs,
      contentType,
      capturedAt: new Date().toISOString(),
    },
    null,
    2,
  ),
  'utf8',
);

let parsed = null;
let parseError = null;
try {
  parsed = JSON.parse(rawText);
} catch (error) {
  parseError = error instanceof Error ? error.message : 'invalid json';
}

if (parsed != null) {
  await writeFile(path.join(OUT_DIR, 'response.json'), JSON.stringify(parsed, null, 2), 'utf8');
  const normalized = normalize(parsed);
  await writeFile(
    path.join(OUT_DIR, 'normalized.json'),
    JSON.stringify(normalized, null, 2),
    'utf8',
  );
  await writeFile(path.join(OUT_DIR, 'normalized.csv'), toCsv(normalized.records), 'utf8');
}

const summary = {
  status: response.status,
  ok: response.ok,
  elapsedMs,
  contentType,
  bytes: Buffer.byteLength(rawText),
  parseError,
  shape: parsed == null ? null : summarizeShape(parsed),
};

console.log(JSON.stringify(summary, null, 2));
