# External integrations

**Documentation role:** Reference index for third-party / provider contracts that the SPA may integrate later.

| Path | Notes |
|------|--------|
| [`gamebus-v4/`](gamebus-v4/) | **GameBus v4** architecture, FEEL expressions, Core API, campaign YAML/ZIP workflow, compatibility audit — active campaign `foodtracker2.gamebus.eu` |
| [`POWERESTA_PUBLIC_API_REFERENCE.md`](POWERESTA_PUBLIC_API_REFERENCE.md) | Canonical PoweResta public API reference (registered for future menu integration) |
| [`POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md`](POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md) | Source-capture notes for that reference (2026-11-02) |
| [`POWERESTA_MENU_INTEGRATION.md`](POWERESTA_MENU_INTEGRATION.md) | How sample menus relate to a future PoweResta-backed menu source |

## Status — GameBus v4

- Active campaign: `https://foodtracker2.gamebus.eu/` (historical: `foodtracker.gamebus.eu`).
- API base: `https://foodtracker2.gamebus.eu/api`.
- Keep separate from PoweResta offline/menu work.
- The 2026-12-16 Foodtracker2 baseline is preserved locally under `config/gamebus-v4/baseline/`. YAML, ZIP, and assets are gitignored. That export is not necessarily the current live configuration. Demo ZIPs remain reference only.

## Status — Historical GameBus Next expressions handoff

- Branch `docs/gamebus-expressions-core-api-reference` archived a Next-era expressions/API note (`avg` / `isNumeric` / ZEN-style). **Not** authoritative for v4 FEEL.
- Use [`gamebus-v4/EXPRESSIONS_REFERENCE.md`](gamebus-v4/EXPRESSIONS_REFERENCE.md) instead.

## Status — PoweResta

- API access is **currently disabled** at the provider.
- Access must be **requested from the provider** before any live integration testing.
- Do **not** store API credentials in this repository.
- Do **not** call the API or implement authentication until access is enabled and a separate integration task is approved.
- Do **not** change GameBus integrations when preparing for PoweResta.

Future menu work must reuse these documented contracts rather than reconstructing the API from memory or partial captures.
