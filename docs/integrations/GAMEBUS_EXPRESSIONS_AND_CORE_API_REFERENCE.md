# GameBus expressions & Core API

**Documentation role:** Working reference (searchable archive of a RAISE-prepared GameBus Next handoff).  
**Reference date:** 08 Dec 2026  
**Source document:** `GameBus_Expressions_and_API_Reference_RAISE.docx` (user-supplied).  
**Working reference  |  Food-waste scoring and external data ingestion  |  08 Dec 2026**

> **Authority.** This file is a **working reference**, not a replacement for existing RAISE GameBus contracts under [`../contracts/`](../contracts/) (especially [`../contracts/GAMEBUS.md`](../contracts/GAMEBUS.md) and product-specific GameBus contracts). If anything here conflicts with those contracts, **flag the conflict** — do not silently change schemas, scoring, iframe messaging, or live configuration from this document alone.
>
> **Before implementing** anything derived from this reference, verify the linked official GameBus Next documentation and compatibility with our **deployed GameBus version**.
>
> **Illustrative only.** The activity template slug `foodWasteQualityAssessment` and the **10-point award** examples are **illustrative**. They are **not** our configured activity template and **not** approved RAISE scoring rules.
>
> **Merge behaviour caveat.** The documented create/merge behaviour for `POST /users/{userId}/activities` does **not** establish the cause of our earlier persistence bug and does **not** provide a verified correction/deletion synchronisation strategy.
>
> **PoweResta.** Keep this GameBus expressions/API reference separate from PoweResta menu/recipe offline preparation work.

**Scope (from source):** A reference to official GameBus Next documentation, the supplied scoring example, and potential Powersta / SmartKitchen integrations. Example values and template slugs are illustrative, not agreed product rules.

---

## 1. Expression language for scoring

GameBus expressions evaluate conditions and compute numerical outcomes. Task expressions receive activity properties keyed by property-template slug; each property can be accessed via `$.<slug>.value`. The syntax is based on GoRules ZEN, with `$.` mapped internally to `$root`.

### User-supplied quality threshold example

```text
($.trimPreparationQualityScore.value +
  $.portionPreparationQualityScore.value +
  $.rescuePreparationQualityScore.value) / 3 > 4
```

**Interpretation:** The condition is true when the mean of the three quality scores is greater than 4. A mean of exactly 4 does not satisfy it.

### Safer expression: require numeric values

```text
isNumeric($.trimPreparationQualityScore.value) and
isNumeric($.portionPreparationQualityScore.value) and
isNumeric($.rescuePreparationQualityScore.value) and
avg([number($.trimPreparationQualityScore.value),
     number($.portionPreparationQualityScore.value),
     number($.rescuePreparationQualityScore.value)]) > 4
```

**Why:** `isNumeric()` checks whether input is numeric or convertible to a number; `number()` handles valid numeric strings. Logical `and` uses short-circuit evaluation, so a failed check prevents evaluating the average. This example does not silently substitute `0` for missing responses.

### Awarding points versus matching a task

| Configuration | Expected expression result |
|---------------|----------------------------|
| Task rule | Boolean, e.g. average quality score > 4. |
| Skill outcome | Number, e.g. 10 points when a matching task rule fires. |
| Milestone gateway | Boolean based on accumulated skill contribution, e.g. `$.member.contribution >= 40`. |

A ternary can produce a numeric award (**example only**):

```text
avg([$.trimPreparationQualityScore.value,
     $.portionPreparationQualityScore.value,
     $.rescuePreparationQualityScore.value]) > 4 ? 10 : 0
```

**Important:** The ternary example assumes all three inputs are valid numbers. Apply the numeric checks above before using it with optional or externally sourced data. The **10-point award is illustrative only**.

---

## 2. Useful syntax at a glance

| Feature | Syntax | Use |
|---------|--------|-----|
| Comparison | `>` `>=` `<` `<=` `==` `!=` | Thresholds and conditions |
| Logic | `and` `or` `not` | Combine eligibility conditions |
| Arithmetic | `+` `-` `*` `/` `%` | Calculate composite scores |
| Ternary | `condition ? x : y` | Conditional points or labels |
| Average | `avg([a, b, c])` | Mean of numeric values |
| Numeric check | `isNumeric(value)` | Validate before calculations |
| Fallback | `value ?? fallback` | First non-null value; use with care |

---

## 3. Core API: create or merge activities

**Documented endpoint:** `POST /users/{userId}/activities`

The endpoint creates or merges activities for a specified GameBus user. Its documented JSON request example contains an activity template and a properties array. Each property specifies a template slug and an `obj` payload.

### Request body — illustrative food-waste mapping

```json
{
  "template": "foodWasteQualityAssessment",
  "properties": [
    {"template": "trimPreparationQualityScore", "obj": {"value": 5}},
    {"template": "portionPreparationQualityScore", "obj": {"value": 4}},
    {"template": "rescuePreparationQualityScore", "obj": {"value": 5}}
  ]
}
```

**Status:** The JSON structure is aligned with the documented example; template/property slugs and numeric values above are **illustrative**. Configure the referenced templates first. Check the live complete schema for any additional fields required by the chosen activity type.

> **RAISE note:** `foodWasteQualityAssessment` is **not** a configured RAISE activity template in this repository’s approved contracts. Do not treat it as a drop-in replacement for Kitchen Skills / tutor review templates without explicit product and GameBus configuration work.

### Merge behavior stated in API documentation

A submission may merge with an existing activity when the same user and activity template are involved and both start and end times differ by at most **15 minutes**. A merge retains the existing activity ID, timeframe, and scores; property values use each property’s configured merge expression or provider-trust precedence.

**Practical consequence:** This merge mechanism is not, on its own, a proven method for synchronizing historical corrections or deletions from external systems. Changes outside the matching window and score recalculation require explicit design and testing.

> **RAISE note:** This documented merge behaviour does **not** establish the cause of our earlier persistence bug and does **not** provide a verified correction/deletion synchronisation strategy.

### Response and authentication

The sample response includes actor contributions (including task and skill score information), branched milestones, and gateway outcomes. The endpoint page documents a session-cookie authorization scheme named `__session`; service-to-service authentication must be verified before an unattended connector is implemented.

### Relationship to iframe communication

**Working hypothesis from the project notes:** the activity payload resembles the existing iframe communication payload. They may share activity-template and property structures, but HTTP API submission and iframe messaging are different transports. Exact equivalence is **not confirmed** by the sources reviewed here.

---

## 4. Powersta / SmartKitchen integration notes

Proposed transformation path (**design concept, not a verified implementation**):

1. Read the external provider response using the provider’s agreed authentication and synchronization method.
2. Validate dates, units, restaurant identity, categories, numeric values and source-record identifiers.
3. Map provider fields to GameBus activity-template and property-template slugs.
4. Associate each event with the intended GameBus user / restaurant representation.
5. Submit the mapped JSON through the GameBus Core API; inspect the response and record failures.
6. Define explicit behavior for revised, duplicated and deleted provider records before enabling automated synchronization.

**Open decisions:** Confirm the correct scoring subject (restaurant vs individual participant), activity granularity (e.g. waste entry vs daily summary), timestamp conventions in Europe/Helsinki, source-of-truth for corrections, and whether recalculation of previously awarded points is needed.

> **RAISE note:** Keep any PoweResta / SmartKitchen connector design work separate from this expressions/API archive unless a dedicated integration task explicitly joins them. Do not invent mappings from this section alone.

---

## 5. Official source links

### 01 Expression language

- **URL:** https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content/explanations-expression-language
- **Description:** Root references (`$.`), task expressions, skill outcomes and milestone gateways.

### 02 Operators

- **URL:** https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content/explanations-expression-language/operators
- **Description:** Arithmetic, comparisons, logical operators and precedence.

### 03 Ternary operator

- **URL:** https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content/explanations-expression-language/operators#ternary-operator
- **Description:** Conditional expressions: `condition ? valueIfTrue : valueIfFalse`.

### 04 avg() function

- **URL:** https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content/explanations-expression-language/built-in-functions#avg
- **Description:** Built-in function for calculating the mean of an array.

### 05 isNumeric() function

- **URL:** https://docs.next.gamebus.eu/explanations-core-concepts/campaign-content/explanations-expression-language/built-in-functions#isnumeric
- **Description:** Input-validation function used to avoid invalid numeric calculations.

### 06 Core API reference

- **URL:** https://docs.next.gamebus.eu/core-api
- **Description:** Index of GameBus Core API operations and resources.

### 07 POST user activities

- **URL:** https://docs.next.gamebus.eu/core-api/users/post_users_userId_activities
- **Description:** Request body, merge semantics, response format and documented authorization.

**Source status:** GameBus Next pages accessed **08 Dec 2026**. Project notes marked as assumptions or open decisions are not confirmed by these pages.

---

## RAISE conflict / use checklist

| Topic | This working reference | Existing RAISE authority |
|-------|------------------------|---------------------------|
| Iframe protocol & conventions | Mentions hypothesized payload resemblance | [`../contracts/GAMEBUS.md`](../contracts/GAMEBUS.md) |
| Kitchen Skills / tutor templates & slugs | Illustrative `foodWasteQualityAssessment` only | Product + GameBus slug contracts under `docs/contracts/` and `docs/product/kitchen-skills-challenge/` |
| Scoring / points | Illustrative 10-point ternary | Approved product rules only — none adopted from this file |
| Persistence / merge / correction sync | Documented 15-minute merge window | Unresolved for historical correction/deletion; do not treat as bug root-cause |
| External menu/provider ingestion | Design concept notes | PoweResta offline docs under `docs/integrations/POWERESTA_*` (separate workstream) |
