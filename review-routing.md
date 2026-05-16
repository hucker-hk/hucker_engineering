# Review Routing

> Deterministic routing hints for choosing specialist reviewers.
> Update this file during `/adapt-project` so commands do not rely only on model judgment.

## Always Run

- `architecture-guardian` for any non-trivial code change.
- `test-runner` for any implementation change.
- `security-reviewer` when unsure whether a change touches sensitive boundaries.

## Path Hints

| Path / glob | Reviewer(s) | Reason |
|-------------|-------------|--------|
| `**/migrations/**` | data-reviewer, security-reviewer | schema and production data risk |
| `**/schema*` | data-reviewer | data contract changes |
| `**/*repository*` | data-reviewer | data access changes |
| `**/*storage*` | data-reviewer | persistence changes |
| `**/*client*` | api-reviewer | external boundary changes |
| `**/*adapter*` | api-reviewer, architecture-guardian | external capability seam |
| `**/*route*` | api-reviewer, security-reviewer | request boundary |
| `**/*auth*` | security-reviewer | auth / permission boundary |
| `**/*permission*` | security-reviewer | authorization logic |
| `**/*upload*` | security-reviewer, api-reviewer | file and external input risk |
| `**/*payment*` | security-reviewer, data-reviewer | billing / asset risk |
| `**/*billing*` | security-reviewer, data-reviewer | billing / asset risk |
| `**/*secret*` | security-reviewer | secret handling |
| `**/*credential*` | security-reviewer | credential handling |
| `**/*component*` | ui-reviewer | user-visible surface |
| `**/*screen*` | ui-reviewer | user-visible surface |
| `**/*page*` | ui-reviewer | user-visible surface |
| `**/docs/**` | ui-reviewer, doc-updater | user-visible docs |
| `.claude/settings*.json` | security-reviewer, architecture-guardian, test-runner | permissions, hooks, and harness execution policy |
| `.claude/hooks/**` | security-reviewer, api-reviewer, test-runner | deterministic safety guards and system-command boundary |
| `.claude/doctor.*` | test-runner, architecture-guardian | self-check coverage and cross-platform execution |
| `.claude/commands/**` | architecture-guardian, ui-reviewer, test-runner | slash command workflow and user-visible instructions |
| `.claude/agents/**` | architecture-guardian, security-reviewer | delegated review and edit authority |
| `.claude/skills/**` | architecture-guardian, doc-updater | reusable workflow policy |
| `.claude/rules/**` | architecture-guardian, security-reviewer | always-on behavior and safety policy |
| `.claude/memory/**` | architecture-guardian, doc-updater | persistent workflow contract |

## Change-Type Hints

| Change type | Reviewer(s) |
|-------------|-------------|
| public API or exported type changes | architecture-guardian, test-runner |
| database schema or migration | data-reviewer, security-reviewer, test-runner |
| external API / SDK / AI / webhook | api-reviewer, security-reviewer, test-runner |
| auth / permission / session | security-reviewer, architecture-guardian, test-runner |
| UI / CLI / user-visible output | ui-reviewer, test-runner |
| error handling / retry / timeout | api-reviewer or data-reviewer as applicable |
| deletion / cleanup | refactor-cleaner, test-runner |
| docs-only behavior description | doc-updater, architecture-guardian if contract changed |

## Severity Gate

- `blocker`: must fix before merge.
- `high`: must fix before merge unless user explicitly accepts documented risk.
- `medium`: fix now or create follow-up with owner and reason.
- `low`: optional follow-up.

## Project Overrides

Planning and implementation agents (`product-planner`, `feature-builder`, `build-error-resolver`) are dispatched by commands, not by review routing. They do not appear in the tables above.

No additional local overrides.
