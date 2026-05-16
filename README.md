# Hucker Engineer

Claude Code development harness for planning, building, validating, reviewing, and preparing changes.

## Quick Start

Run the self-check after installation or harness changes:

```bash
node .claude/doctor.js
```

Use this workflow for normal work:

1. `/doctor` checks that the harness, hooks, permissions, and routing are usable.
2. `/adapt-project` updates `project-profile.md` and `review-routing.md` when the target project or stack changes.
3. `/new-feature <task>` explores the task and writes a plan to `.claude/plans/<task>.md` with `status: draft`.
4. Review the plan. When you approve it, change the plan to `status: approved`.
5. `/build-feature <task>` implements only approved plans, runs verification, and calls relevant reviewers.
6. `/review-all` reviews current workspace changes, including untracked files in a repository with no initial commit.
7. `/commit-ready` runs final checks and summarizes whether the change is ready to commit.

Optional commands:

- `/review-architecture` for module boundary review.
- `/review-security` for security-sensitive changes.
- `/review-ui` for user-visible output, CLI, UI, or docs review.
- `/clean` for dead-code and orphan-file cleanup after major changes.
- `/update-docs` for documentation updates tied to code changes.

## Safety Rules

- Plans must be approved with `status: approved` before implementation.
- `blocker` findings must be fixed.
- `high` findings must be fixed unless you explicitly accept and document the risk.
- Sensitive files such as `.env*`, `.envrc`, `.npmrc`, `.ssh/**`, private keys, and credentials are blocked by hooks and permission rules.
- `node .claude/doctor.js` is the source-of-truth self-check. `bash .claude/doctor.sh` only delegates to it.

## Key Files

- `CLAUDE.md`: global project behavior rules.
- `project-profile.md`: local project identity, commands, risks, and permission policy.
- `review-routing.md`: deterministic reviewer routing and severity gate.
- `.claude/settings.json`: Claude Code permissions and hooks.
- `.claude/doctor.js`: deterministic cross-platform self-check.
- `.claude/commands/`: slash command workflows.
- `.claude/agents/`: specialist agents.
- `.claude/rules/`: always-on behavioral rules.
- `.claude/skills/`: on-demand workflows and review formats.
