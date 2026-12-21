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
| `baseline/` | **Unmodified 2026-12-16** Foodtracker2 export. Authoritative recorded baseline; not necessarily the current live configuration. YAML, ZIP, and assets stay local and gitignored. |
| `working/` | Editable YAML + assets derived from baseline. |
| `releases/` | Validated **candidate** ZIP packages for review. Not production-ready by local validation alone. |

## Baseline status

The **2026-12-16** Foodtracker2 export is preserved locally under `baseline/`: `configuration.yaml` + `assets/` + original ZIP. Those three artifacts are gitignored and must not be committed to the public repository. Tracked provenance: `baseline/README.md` and `baseline/EXPORT_NOTES.md`.

This baseline is the 2026-12-16 export. It is not necessarily the current live configuration. Re-export before using it as today’s live YAML.

Do not invent a replacement from upstream demos (`eu.gamebus.core` `_DEMOS/…`). Demos remain external reference only.

## Rules

1. Never modify upstream `eu.gamebus.core-upstream`. Refresh that clone only with `git fetch` and `git pull`.  
2. Never commit API secrets, login codes, or personal participant data.  
3. Never upload a ZIP to production without explicit approval.  
4. Do not change RAISE game code from configuration work alone.  
5. Prefer FEEL expressions validated against Core; do not paste GameBus Next/ZEN examples.
