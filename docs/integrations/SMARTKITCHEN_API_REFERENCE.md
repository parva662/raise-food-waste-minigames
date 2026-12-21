# SmartKitchen Laurea food-waste API reference

**Documentation role:** Reference — provider contract, empirically verified behaviour, and proposed RAISE handling.  
**Recorded:** 2026-12-21.  
**Status:** Exploratory. Not a production integration.  
**Provider guide:** *Laurea food waste API – user guide*, 17 December 2026, Teemu Lankila.  
**Provider support:** `helpdesk@smartkitchen.solutions`  
**Companion report:** [`SMARTKITCHEN_API_TEST_REPORT.md`](SMARTKITCHEN_API_TEST_REPORT.md)

Keep this contract separate from:

| System | Role |
|--------|------|
| **SmartKitchen** | Daily aggregated food-waste measurements for Bar Laurea |
| **PoweResta** | Menu and kitchen-management data |
| **GameBus v4** | Activities, gamification, and participant data |
| **RAISE Suite** | Research data processing and publication |

SmartKitchen is a source of daily aggregated waste measurements. It does **not** replace Service Closeout, Kitchen Forecast, or Chef Results.

Evidence labels used below:

| Label | Meaning |
|-------|---------|
| **A. Provider-documented** | Stated in the 2026-12-17 provider guide. Documentation does not require a live re-test to count as documented. |
| **B. Empirically verified** | Observed on the 2026-12-21 read-only request. |
| **C. Not yet experimentally tested** | Documented by the provider, or still open, but not exercised in the initial live test. |
| **D. Proposed** | RAISE design, not current application behaviour. |

A feature that the guide already documents must not be described as undocumented merely because the initial live test did not exercise it.

---

## 1. Endpoint and authentication

| Item | Value | Evidence |
|------|--------|----------|
| URL | `https://my.smartkitchen.solutions/api/laurea/get_food_waste.php` | A; B (live request succeeded) |
| Method | `POST` | A; B |
| `Content-Type` | `application/json` | A; B |
| Auth header | `permanent-token` (exact lower-case name) | A; B |
| Token lifetime | Permanent, Bar Laurea specific | A; expiry not tested (C) |
| Token storage | `SMARTKITCHEN_API_TOKEN` environment variable only | Required. Never frontend, never Git, never this document |
| Missing / unknown token | HTTP 403 | A; C |
| Server timeout | 30 seconds | A; client used a 30 s abort (B) |
| Polling limit | At most once per hour | A; this investigation made **one** request (B) |
| Optional gzip body | Allowed with `Content-Encoding: gzip` | A; C |
| Empty or omitted body | Last 4 weeks up to today | A; C |

Sanitized request:

```http
POST /api/laurea/get_food_waste.php HTTP/1.1
Host: my.smartkitchen.solutions
Content-Type: application/json
permanent-token: <SMARTKITCHEN_API_TOKEN>
```

```json
{
  "time": {
    "start": "2026-12-09",
    "end": "2026-12-10"
  }
}
```

`time.start` and `time.end` are inclusive Finnish local calendar days, the day the waste was recorded (**A**). The live request for 2026-12-09 and 2026-12-10 returned both dates (**B**). Wider windows were not requested (**C**).

Optional `time.since` is **provider-documented** (**A**): it returns only figures whose `last_update` is later than the given timestamp, within the requested range. The guide states that `last_update` comes from the scale tablet clock, so late uploads, corrections, and deletions may not show up. Use `since` only for extra polls between the daily full refresh, never instead of it. `time.since` was **not** exercised (**C**).

---

## 2. Response shape

### 2.1 Documented and verified structure

The provider guide documents one location object grouped `location → categories[] → items[] → data[]`, with the field names below (**A**). The live body matched that shape (**B**): HTTP 200, `application/json; charset=UTF-8`. It is **not** wrapped as `{ location: { categories: ... } }`.

```json
{
  "location": 1932,
  "location_name": "Bar Laurea",
  "categories": [
    {
      "category": 6669,
      "category_name": "Lautashävikki asiakkaat",
      "items": [
        {
          "item_id": 6670,
          "item_name": "Lautashävikki",
          "data": [
            {
              "weight": 0,
              "date": "YYYY-MM-DD",
              "code": null,
              "last_update": "YYYY-MM-DDTHH:MM:SS+00:00"
            }
          ]
        }
      ]
    }
  ]
}
```

The zero weight above is a **synthetic shape** illustration only. The live window contained positive measurements, not zeros. Actual gram totals are not reproduced in this public reference.

### 2.2 Hierarchy

| Level | Fields | Notes | Evidence |
|-------|--------|-------|----------|
| Location | `location`, `location_name`, `categories[]` | `location` is a number | A; B |
| Category | `category`, `category_name`, `items[]` | Category identity is `category` | A; B |
| Item | `item_id`, `item_name`, `data[]` | One item per category in the verified response | A; B for the three current streams |
| Measurement | `weight`, `date`, `code`, `last_update` | Daily row | A; B |

Categories with no waste in the range are omitted; `categories` is an empty array if nothing was recorded (**A**; C). Days without waste are left out of `data` (**A**; C). Categories and items are alphabetical by name; days are ascending, but a range that spans a rename can list days in more than one run, so sort by date (**A**; C). Finnish letters may arrive as JSON Unicode escapes (**A**; B: the live capture decoded normally).

### 2.3 Field definitions

| Field | Type | Meaning | Evidence |
|-------|------|---------|----------|
| `location` | number | Location ID, always `1932` for Bar Laurea | A; B |
| `location_name` | string | Location name, `Bar Laurea` | A; B |
| `category` | number | Category ID | A; B |
| `category_name` | string | Display name; names can change | A; B |
| `item_id` | number | Item ID | A; B |
| `item_name` | string | Display name; names can change | A; B |
| `weight` | number | Daily total in whole grams | A; B (integer totals). Unit is documented; not independently re-weighed |
| `date` | string | Waste day `YYYY-MM-DD`, Finnish local calendar date | A; B (`YYYY-MM-DD`) |
| `code` | string or null | EWC waste code; null at Bar Laurea today | A; B (null on every verified row). Non-null code C |
| `last_update` | string | ISO-8601 UTC time of the latest weighing behind the figure | A; B (`+00:00` offset form) |

---

## 3. Category mapping

Map by **stable IDs**, never by category or item names (**A**: names can be changed in SmartKitchen).

| Category ID | Item ID | wasteType | Guide / live category name | Guide / live item name | Evidence |
|-------------|---------|-----------|----------------------------|------------------------|----------|
| `6669` | `6670` | `customer_plate_waste` | Lautashävikki asiakkaat | Lautashävikki | A; B |
| `6671` | `6672` | `kitchen_preparation_waste` | Keittiön valmistushävikki | Keittiön valmistushävikki | A; B |
| `7471` | `7472` | `buffet_waste` | Buffethävikki buffet | Buffethävikki buffet | A; B |

The first number is the **category** and the second is the **item**. The guide notes that category `6669` was called “Buffethävikki asiakkaat” until 20 January 2026 (**A**).

---

## 4. Normalized record

**D. Proposed** flat record for local processing:

| Field | Source |
|-------|--------|
| `locationId` | `location` |
| `locationName` | `location_name` |
| `categoryId` | `category` |
| `categoryName` | `category_name` |
| `itemId` | `item_id` |
| `itemName` | `item_name` |
| `wasteType` | mapped from `categoryId` |
| `serviceDate` | `date` |
| `weightGrams` | `weight`, original grams preserved |
| `lastUpdate` | `last_update`, original timestamp preserved |
| `wasteCode` | `code` |
| `source` | constant `smartkitchen` |

Measurement status, kept separate from the stored weight (**D**, using the provider distinction in **A**):

| Status | Rule |
|--------|------|
| `measured` | Finite weight greater than 0 |
| `explicit_zero` | Finite weight equal to 0 |
| `missing_measurement` | Day or row absent from `data`, or weight null / absent / empty |
| `invalid_measurement` | Weight present but not a finite number |
| `missing_category` | Expected category ID absent from the response |

Provider-documented rule (**A**): a day with no waste is not the same as a day with 0 g; the day is simply missing from `data`. Missing measurements must **not** be stored or displayed as zero. The initial live window contained measurements on both requested days, so missing-day versus explicit-zero handling was **not experimentally observed** (**C**).

---

## 5. Unique record key

Provider-documented unique key (**A**):

`category + item_id + code + date`

**D. Proposed** RAISE key, adding location because a later multi-location store would need it:

`location + category + item_id + code + date`

In the verified window every `code` was `null` (**B**). A store must treat null codes as a stable key part.

---

## 6. Synchronization requirements

**A. Provider-documented**, not implemented here:

1. Historical load: Bar Laurea records start in October 2025. Request the whole period in one call for the first load.
2. Daily retrieval of a rolling 56-day window: `start = today minus 56 days`, `end = today`.
3. For every day in that range, replace stored figures with the response.
4. Delete stored figures for that range that are no longer in the response.
5. The 8-week window catches late tablet uploads and later corrections or deletions. Deleted weighings are no longer counted in a later snapshot of the range.
6. Poll at most once per hour. New waste is recorded during opening hours only.

`time.since` may miss deletions, corrections, and late uploads (**A**). Daily full-window reconciliation remains required.

**C.** Historical load, the 56-day window, deletions, and corrections were not exercised in the initial live test.

**D.** Service dates: store `date` as the Finnish local calendar service date. RAISE closeout already uses Europe/Helsinki for service dates. Retain `last_update` as the source UTC timestamp.

No scheduled synchronizer exists in this repository.

---

## 7. Security requirements

- Read the token only from `SMARTKITCHEN_API_TOKEN`.
- Do not hardcode, print, commit, or ship the token to the browser.
- Do not commit raw operational captures. Local probe output belongs under gitignored `tmp/smartkitchen-api-probe/`.
- Call the API from a trusted server or local operator environment, not from the RAISE SPA.
- Respect the once-per-hour polling limit.

---

## 8. Documented, verified, and still untested

| Topic | A. Documented | B. Verified 2026-12-21 | C. Not yet experimentally tested |
|-------|---------------|------------------------|----------------------------------|
| Three Bar Laurea streams for a date window | Yes | Yes, for 2026-12-09..10 | Wider windows |
| Actual field names and hierarchy | Yes | Yes | — |
| Inclusive Finnish local calendar dates | Yes | Both requested dates present | Wider inclusivity |
| Missing day versus explicit 0 g | Missing day is omitted from `data` | This window had measurements on both days | A missing-day response |
| Deleted measurements | No longer counted in a later snapshot | Not observed | A before/after deletion window |
| Corrected measurements | Later snapshot replaces earlier figures | Not observed | A before/after correction |
| `time.since` limits | Documented; must not replace daily full refresh | Not requested | A `since` poll |
| Rolling 56-day daily sync | Recommended | Date-window request succeeded | A 56-day call |
| Historical data from October 2025 | Documented | Not requested | Historical call |
| Maximum polling once per hour | Documented | One request made | Enforcement response |
| Bad token | HTTP 403 | Not requested | Error body |
| Non-null `code` | Null at Bar Laurea today | Null on every row | A non-null code |
| Other API versions | Not described | Not requested | — |

---

## 9. Local probe

Isolated script: `scripts/smartkitchen/probe-food-waste.mjs`.

```text
node scripts/smartkitchen/probe-food-waste.mjs
node scripts/smartkitchen/probe-food-waste.mjs --from-saved
```

The first command requires `SMARTKITCHEN_API_TOKEN`. The second command re-normalizes the saved local capture and does not call the API. Do not repeat the completed live test unless a later approved task requires a new request and the hourly limit allows it.
