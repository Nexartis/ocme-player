# Dependency Overrides

Overrides live in `pnpm-workspace.yaml` (`overrides:`). Security overrides use selector form (`'pkg@vulnerableRange': 'patched'`) so they rewrite only vulnerable resolutions and become inert once upstream parents ship the fix.

| Override | Kind | What it fixes | Exit condition |
| :--- | :--- | :--- | :--- |
| `'ws@>=8.0.0 <8.23.4': '^8.23.4'` | security-selector | Dependabot `ws` HIGH advisories (GHSA-8862-65x6-997w, GHSA-25qv-j4h4-x525, GHSA-w7p6-25gg-jppr, GHSA-rx28-c24h-x234; `>=8.0.0 <8.23.4`); bounded to `^8.23.4` (`8.x`). | Delete once every parent requires `>=8.23.4` directly and `pnpm audit --audit-level=high` stays clean without it. |
