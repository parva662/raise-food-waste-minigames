# PoweResta documentation-derived fixtures

**These are not verified live API responses.**

They are synthetic JSON shaped from
[`docs/integrations/POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md`](../../../docs/integrations/POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md)
and
[`docs/integrations/POWERESTA_PUBLIC_API_REFERENCE.md`](../../../docs/integrations/POWERESTA_PUBLIC_API_REFERENCE.md)
for offline client and conversion tests only.

Each file carries a `_fixtureNote` stating it is documentation-derived / synthetic.

| File | Purpose |
|------|---------|
| `login-success.json` / `login-failure.json` | Auth envelope shapes |
| `published-menus-discovery.json` / `published-menu-metadata.json` | Menu discovery / metadata |
| `dated-menu.json` | Dated published menu with example rows (no recipeId, no RAISE categories) |
| `dated-menu-missing-date.json` | Gap test for missing service date |
| `recipe-detail.json` | Recipe detail with string quantity / lossPreparation |
| `unit-of-measurement.json` | UoM example (`code: g`) for resolution tests |
| `languages.json` / `malformed.json` | Language list + parse failure |

Do not treat fixture UUIDs, names, or field values as production BarLaurea/PoweResta data.
Offline conversion outputs (also documentation-derived) are written to
[`../../../generated-data/poweresta-offline/`](../../../generated-data/poweresta-offline/)
and are **not** used by the deployed apps.
