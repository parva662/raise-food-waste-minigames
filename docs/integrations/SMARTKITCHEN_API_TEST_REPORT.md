# SmartKitchen API test report — 2026-12-21

**Documentation role:** Investigation report.  
**Scope:** One authenticated read-only request, local normalization, and compatibility assessment. No production sync, no GameBus writes, no RAISE Suite publication.  
**Repository:** `docs/gamebus-v4-config-comparison` @ `086005bd15a208d81ce2e062f03e06de4e730a1b`  
**Reference:** [`SMARTKITCHEN_API_REFERENCE.md`](SMARTKITCHEN_API_REFERENCE.md)  
**Provider guide:** *Laurea food waste API – user guide*, 17 December 2026.

Action ownership: **Cursor / agent** for the live request, local artifacts, and this report. No **Manual** GameBus change. No **Application** production integration.

The API token is not recorded here. The initial live API test is complete and successful. It was not repeated during this review.

Evidence labels: **A** provider-documented, **B** empirically verified, **C** not yet experimentally tested, **D** proposed.

---

## 1. Recommendation

**This API version is sufficient for research ingestion of Bar Laurea daily aggregated food-waste measurements** in three streams: customer plate waste, kitchen preparation waste, and buffet waste.

**This API version is not a replacement** for Service Closeout, Kitchen Forecast, Chef Results, or participant GameBus activities. Those products need customers, menu items, prepared quantities, course-level overproduction, and a GameBus actor. SmartKitchen returns location-level daily gram totals.

A dedicated GameBus activity template and a non-participant actor are **D. architectural candidates**, not approved implementation requirements.

Do not start production synchronization until a dedicated approved task exists. Several behaviours that the initial test did not exercise are already **provider-documented**; remaining items below are experimental confirmations or product decisions, not gaps in the 2026-12-17 guide.

---

## 2. Live request result

| Check | Result | Label |
|-------|--------|-------|
| Request | `POST` date window `2026-12-09` .. `2026-12-10` | Executed once |
| Captured at | `2026-12-21T11:04:06.220Z` | B |
| HTTP status | **200** | B |
| Response time | **297 ms** | B |
| Content type | `application/json; charset=UTF-8` | B |
| Body size | 2661 bytes | B |
| JSON parse | Success | B |
| Location | `1932` / `Bar Laurea` | A and B |
| Categories returned | `7471`, `6671`, `6669` | A and B |
| Items returned | `7472`, `6672`, `6670` | A and B |
| Rows | 6 measurement rows, both dates, all three streams | B |
| Weight | Integer daily totals | A (grams) and B (integers) |
| Dates | `YYYY-MM-DD` | A and B |
| `code` | `null` on every row | A (null at Bar Laurea today) and B |
| `last_update` | `YYYY-MM-DDTHH:MM:SS+00:00` | A (ISO-8601 UTC) and B |
| Explicit zero | None in this window | B for this window only |
| Missing category | None of the three expected categories | B |
| Missing measurement | None for the two requested dates | B for this window only |
| Invalid measurement | None | B |

Raw capture remains local and gitignored under `tmp/smartkitchen-api-probe/`. It is not part of the repository.

### 2.1 Verified daily totals

The live request returned six integer gram totals, one for each stream on each requested date. Actual operational measurements remain only in the local gitignored capture. The table below is a **synthetic example**, labelled as such, and is not restaurant data.

| Service date | Plate `6669/6670` | Prep `6671/6672` | Buffet `7471/7472` |
|--------------|-------------------|------------------|--------------------|
| 2026-12-09 | 1200 g (**synthetic**) | 3400 g (**synthetic**) | 2500 g (**synthetic**) |
| 2026-12-10 | 1100 g (**synthetic**) | 3100 g (**synthetic**) | 2700 g (**synthetic**) |

Live `last_update` values used the documented `YYYY-MM-DDTHH:MM:SS+00:00` form. Exact operational timestamps remain in the local capture only.

### 2.2 Guide versus live response

| Provider guide | Live result |
|----------------|-------------|
| Nested `location → categories[] → items[] → data[]` | Matches |
| Fields `location`, `location_name`, `category`, `category_name`, `item_id`, `item_name` | Matches |
| Fields `weight`, `date`, `code`, `last_update` | Matches |
| Location `1932` Bar Laurea | Matches |
| Pairs `6669/6670`, `6671/6672`, `7471/7472` | Matches as **category / item** |
| Weight in whole grams | Consistent with integer daily totals; unit label is not in the JSON |
| `code` null at Bar Laurea today | Matches |
| UTC `last_update` | Live values use `+00:00`, which is UTC offset form |
| Inclusive Finnish local calendar dates | Both requested dates were present |

The live field names are the documented contract. The earlier exploratory assumption of generic `id` / `name` fields was not taken from the provider guide.

---

## 3. Normalization demonstration

The saved response was flattened without a second API call.

Local artifacts, gitignored:

- `tmp/smartkitchen-api-probe/normalized.json`
- `tmp/smartkitchen-api-probe/normalized.csv`

Six records. All `weightStatus` values were `measured`. No expected category was missing.

CSV header and one **synthetic** example row. The weight and timestamp are invented for illustration:

```csv
locationId,locationName,categoryId,categoryName,itemId,itemName,wasteType,serviceDate,weightGrams,weightStatus,lastUpdate,wasteCode,source
1932,Bar Laurea,6669,Lautashävikki asiakkaat,6670,Lautashävikki,customer_plate_waste,2026-12-09,1200,measured,2026-12-09T10:00:00+00:00,,smartkitchen
```

CSV writes a null `wasteCode` as an empty field. JSON keeps `null`.

Classification rules used:

- positive finite weight → `measured`
- weight `0` → `explicit_zero`
- absent / null / empty weight, or a documented missing day → `missing_measurement`
- non-numeric weight → `invalid_measurement`
- expected category absent → `missing_category`

Missing measurements were not converted to zero.

---

## 4. Synchronization assessment

**A** for the provider rules. **D** for any RAISE implementation. Not implemented.

| Requirement | Assessment |
|-------------|------------|
| Historical load from October 2025 | A. C: not tested. |
| Rolling 56-day daily window | A. Compatible with the date-window request that succeeded. C: a 56-day call was not made. |
| Replace stored figures in the window | A. Required. C: a correction was not observed in this one window. |
| Remove deleted SmartKitchen records | A. Deleted weighings are no longer counted. C: deletion representation was not observed live. |
| Late uploads | A. Caught by the 56-day window. C: not observed. |
| Duplicate prevention | A: `category + item_id + code + date`. D: RAISE may add `location`. Null `code` must be part of the key. |
| `time.since` | A: extra polls only; may miss late uploads, corrections, and deletions. Must not replace full-window reconciliation. C: not tested. |
| Inclusive Finnish local dates | A. B: both requested dates present. |
| Timezone of `date` | A: Finnish local calendar day. D: store as service date; keep `last_update` as the source UTC timestamp. |

---

## 5. RAISE and GameBus compatibility

Compared with current RAISE contracts. No GameBus activity was submitted. Upstream Core consulted at `C:\Users\20184558\eu.gamebus.core-upstream`. Active campaign remains `https://foodtracker2.gamebus.eu/`. Official API docs: https://docs.v4.gamebus.eu/core-api.

| RAISE need | Can SmartKitchen satisfy it directly? | Why |
|------------|----------------------------------------|-----|
| Service Closeout `wasteMeasurement` | **No** | Closeout requires `actualCustomers`, four menu item IDs, prepared quantities, and course overproduction in kg. SmartKitchen returns three location-level gram totals. |
| Chef Results Dashboard | **No** as a drop-in | Results join `chefForecast` with `wasteMeasurement` for the same `serviceDate`. SmartKitchen totals are a different measurement. |
| Kitchen Forecast | **No** | Forecast is expected customers and portions before service. SmartKitchen is measured waste after service. |
| Kitchen Skills activities | **No** | Those are participant technique and review records. |
| Admin dashboard closeout view | **No** without a new product surface | Current admin view reads GameBus group activities. |
| RAISE research series of daily kitchen waste | **Yes, after normalization** | Location, category, item, date, grams, code, and `last_update` are present. |
| GameBus v4 activity payload | **D only** | A daily location total is not a participant activity. Mapping it onto `wasteMeasurement` would invent customers, menu IDs, and course splits. A new template and a non-participant actor are candidates, not approved requirements. |

**D. Proposed** future GameBus shape, not submitted. Property values below are **synthetic examples**, not live measurements:

```json
{
  "template": "<new-location-waste-template>",
  "start": "2026-12-09T00:00:00+02:00",
  "end": "2026-12-09T23:59:59+02:00",
  "properties": [
    { "template": "serviceDate", "obj": { "value": "2026-12-09" } },
    { "template": "customerPlateWasteGrams", "obj": { "value": 1200 } },
    { "template": "kitchenPreparationWasteGrams", "obj": { "value": 3400 } },
    { "template": "buffetWasteGrams", "obj": { "value": 2500 } }
  ]
}
```

That payload is an illustration of a possible later design. It is not an approved GameBus contract, and it was not posted.

GameBus v4 create schema accepts `template`, `properties`, `start`, `end`, optional `providers` and `actors`. A SmartKitchen import would still need an authored template, provider, and an actor that is not a student or staff participant. Daily totals must not be written as if a participant submitted them.

---

## 6. Security

- The token was supplied for this investigation and used only as the `permanent-token` header.
- The probe script reads `SMARTKITCHEN_API_TOKEN` and does not contain the token.
- The token is absent from this report and from the reference document.
- Probe captures are gitignored.
- Public report figures are synthetic examples. Actual operational measurements remain local.
- No frontend code was changed.
- No production synchronization service was introduced.
- No GameBus activities were submitted.

---

## 7. Limitations of this test

- One request only, to respect the documented hourly polling limit.
- One two-day window only.
- No bad-token, empty-window, historical, missing-day, deletion, correction, or `time.since` request. Those items remain **C** even where the guide already documents them (**A**).
- Gram unit is provider-documented and consistent with the numbers; the JSON has no unit field.
- No second capture, so live correction and deletion handling remain experimentally unverified.

---

## 8. Remaining experimental checks and product decisions

These are **not** claims that the provider guide omitted the topic.

1. Live confirmation of a missing day versus an explicit `0` g row.
2. Live confirmation of how a deleted or corrected measurement appears in a later window.
3. Live confirmation of `time.since` output.
4. Live confirmation that `date` values remain Finnish local calendar dates across a wider window.
5. Live confirmation that `weight` remains an integer gram total.
6. Whether `code` can later be a non-null EWC value for Bar Laurea.
7. Whether category and item IDs remain stable if Finnish names change. The guide already says to match by ID.
8. Live confirmation that historical data from October 2025 is complete for all three streams.
9. Live confirmation of the documented HTTP 403 body for a missing or invalid token.
10. Live confirmation of hourly-limit enforcement.
11. Whether other API versions are needed later.
12. Whether one category can contain more than one item in later data.
13. Product decision: keep SmartKitchen as a research series only, or later approve a GameBus template and non-participant actor.

Support: `helpdesk@smartkitchen.solutions`.

---

## 9. What this phase did not do

- No production synchronizer
- No GameBus YAML or activity writes
- No PoweResta calls
- No RAISE Suite publication
- No push
- No second live SmartKitchen request during this review
- Raw operational captures were not prepared for Git
