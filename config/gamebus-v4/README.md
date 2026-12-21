# GameBus v4 campaign configuration (RAISE)

Controlled copies of the **Foodtracker2** campaign configuration for review and packaging.

| Environment | URL |
|-------------|-----|
| **Active** | https://foodtracker2.gamebus.eu/ |
| Historical | https://foodtracker.gamebus.eu/ |

Full workflow: [`docs/integrations/gamebus-v4/CAMPAIGN_CONFIGURATION_WORKFLOW.md`](../../docs/integrations/gamebus-v4/CAMPAIGN_CONFIGURATION_WORKFLOW.md).

## Directories

| Path | Purpose |
|------|---------|
| `baseline/` | **Unmodified** export of the live Foodtracker2 campaign. Authoritative starting point. |
| `working/` | Editable YAML + assets derived from baseline. |
| `releases/` | Validated **candidate** ZIP packages for review. Not production-ready by local validation alone. |

## Missing prerequisite

**No live export is checked in yet.** Do not invent a baseline from upstream demos (`eu.gamebus.core` `_DEMOS/…`). An administrator must export from Foodtracker2 (`GET /api/clients/{clientId}/io`) and place the unmodified contents under `baseline/`.

Until then: keep `baseline/` empty of fabricated config; demos remain external reference only.

## Rules

1. Never modify upstream `eu.gamebus.core-upstream`. Refresh that clone only with `git fetch` and `git pull`.  
2. Never commit API secrets, login codes, or personal participant data.  
3. Never upload a ZIP to production without explicit approval.  
4. Do not change RAISE game code from configuration work alone.  
5. Prefer FEEL expressions validated against Core; do not paste GameBus Next/ZEN examples.
