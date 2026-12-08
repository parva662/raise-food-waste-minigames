# External integrations

**Documentation role:** Reference index for third-party / provider contracts that the SPA may integrate later.

| Path | Notes |
|------|--------|
| [`POWERESTA_PUBLIC_API_REFERENCE.md`](POWERESTA_PUBLIC_API_REFERENCE.md) | Canonical PoweResta public API reference (registered for future menu integration) |
| [`POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md`](POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md) | Source-capture notes for that reference (2026-11-02) |
| [`POWERESTA_MENU_INTEGRATION.md`](POWERESTA_MENU_INTEGRATION.md) | How sample menus relate to a future PoweResta-backed menu source |
| [`POWERESTA_MENU_ADAPTER.md`](POWERESTA_MENU_ADAPTER.md) | Offline menu field-coverage table vs Student Lunch / Forecast / Closeout; category mapping blocked on confirmation |
| [`POWERESTA_RECIPE_KITCHEN_SKILLS_MAPPING.md`](POWERESTA_RECIPE_KITCHEN_SKILLS_MAPPING.md) | Offline recipe coverage vs Portion / Trim / Rescue; loss/unit assumptions forbidden |
| [`POWERESTA_SYNC_ARCHITECTURE.md`](POWERESTA_SYNC_ARCHITECTURE.md) | Proposed server-side GitHub Actions sync (not enabled) |
| Offline client + converter | [`../../scripts/poweresta/`](../../scripts/poweresta/) — injectable transport, `offlineConvert`, live network disabled by default |
| Offline conversion artefacts | [`../../generated-data/poweresta-offline/`](../../generated-data/poweresta-offline/) — inspection only; not SPA runtime data |

## Status — PoweResta

- API access is **currently disabled** at the provider (paid activation / approval pending).
- Offline TypeScript client, documentation fixtures, and offline→RAISE draft conversion exist under `scripts/poweresta/`.
- Access must be **requested from the provider** before any live integration testing.
- Do **not** store API credentials in this repository (see `.env.poweresta.example` for variable names only).
- Do **not** enable `POWERESTA_LIVE_NETWORK=1` or scheduled Actions against PoweResta without explicit authorization.
- Do **not** change GameBus integrations or the production menu resolver during preparation.
- Do **not** present documentation fixtures or `generated-data/poweresta-offline/` as real provider responses.

Future menu work must reuse these documented contracts rather than reconstructing the API from memory or partial captures.
