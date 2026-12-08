# External integrations

**Documentation role:** Reference index for third-party / provider contracts that the SPA may integrate later.

| Path | Notes |
|------|--------|
| [`GAMEBUS_EXPRESSIONS_AND_CORE_API_REFERENCE.md`](GAMEBUS_EXPRESSIONS_AND_CORE_API_REFERENCE.md) | Working reference (08 Dec 2026): GameBus Next expressions, illustrative scoring examples, Core API create/merge notes — **not** a replacement for [`../contracts/GAMEBUS.md`](../contracts/GAMEBUS.md) |
| [`POWERESTA_PUBLIC_API_REFERENCE.md`](POWERESTA_PUBLIC_API_REFERENCE.md) | Canonical PoweResta public API reference (registered for future menu integration) |
| [`POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md`](POWERESTA_PUBLIC_API_SOURCE_CAPTURE_2026-11-02.md) | Source-capture notes for that reference (2026-11-02) |
| [`POWERESTA_MENU_INTEGRATION.md`](POWERESTA_MENU_INTEGRATION.md) | How sample menus relate to a future PoweResta-backed menu source |

## Status — GameBus expressions / Core API working reference

- Archive of the RAISE-prepared GameBus Next handoff for scoring expressions and `POST /users/{userId}/activities`.
- `foodWasteQualityAssessment` and the 10-point award are **illustrative only**.
- Documented merge behaviour does **not** explain or fix our earlier persistence issues.
- Verify official linked docs and deployed GameBus version before any implementation.
- Keep separate from PoweResta offline/menu work.

## Status — PoweResta

- API access is **currently disabled** at the provider.
- Access must be **requested from the provider** before any live integration testing.
- Do **not** store API credentials in this repository.
- Do **not** call the API or implement authentication until access is enabled and a separate integration task is approved.
- Do **not** change GameBus integrations when preparing for PoweResta.

Future menu work must reuse these documented contracts rather than reconstructing the API from memory or partial captures.
