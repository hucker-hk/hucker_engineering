# Harness Doctor Checklist

Use this checklist after installing or changing the harness.

## Quick Check

Run the deterministic cross-platform doctor script:

```bash
node .claude/doctor.js
```

`bash .claude/doctor.sh` remains available for Unix-like shells.

This validates file existence, settings JSON, hook scripts, agent definitions, project profile, permissions, and root/.claude consistency.

## Required Files

- [ ] `CLAUDE.md` exists at project root.
- [ ] `.claude/settings.json` exists and is valid JSON.
- [ ] `.claude/doctor.js` exists and runs in Node.js.
- [ ] `.claude/commands/` contains `adapt-project`, `new-feature`, `build-feature`, `review-all`, `review-architecture`, `review-security`, `review-ui`, `commit-ready`, `project-doctor`, `clean`, `update-docs`.
- [ ] `.claude/agents/` contains all agents referenced by commands.
- [ ] `.claude/rules/` contains architecture, testing, security, git workflow, LLM behavior, migration, and UI rules.
- [ ] `.claude/hooks/` contains `protect-sensitive-files.js` and `post-edit-check.js`.
- [ ] `.claude/plans/` exists.
- [ ] `.claude/skills/` contains feature-workflow, review-output-format, ui-patterns, tdd-workflow, game-patterns.
- [ ] `.claude/memory/` contains workflow.md.
- [ ] `project-profile.md` is filled for this project.
- [ ] `review-routing.md` is filled or accepted as default.

## Hook Checks

Run equivalent checks in the project root:

```bash
echo '{"tool_input":{"file_path":"src/example.ts"}}' | node .claude/hooks/protect-sensitive-files.js
echo '{"tool_input":{"file_path":"apps/demo/.env.local"}}' | node .claude/hooks/protect-sensitive-files.js
echo '{"tool_input":{"file_path":"src/example.ts"}}' | node .claude/hooks/post-edit-check.js
```

Expected:

- normal source path exits 0
- `.env.local` path exits non-zero and prints a block message
- source edit prints a validation reminder and exits 0

## Permission Checks

- [ ] `.env` reads are denied in settings.
- [ ] `curl`/`wget` are denied in settings.
- [ ] `rm` commands are controlled (ask or deny).
- [ ] Safe commands (`git status`, `git diff`, `npm run lint`, etc.) have allow rules.
- [ ] Edit hooks cover `Edit`, `MultiEdit`, `Write`, and `NotebookEdit`.

## Command Checks

- [ ] Verification commands in `project-profile.md` are real and current.
- [ ] Allowed commands in `.claude/settings.json` match the safe verification commands.
- [ ] `.claude/settings.local.json` is ignored by git when present.
- [ ] Ask/deny commands cover install, commit, push, deploy, publish, destructive file ops, production operations.
- [ ] `/adapt-project` has been run or manually completed.
- [ ] `/new-feature` writes plans to `.claude/plans/`.
- [ ] `/new-feature` writes plans with `status: draft`.
- [ ] `/build-feature` refuses to run unless the plan contains `status: approved`.

## Reviewer Routing Checks

- [ ] Data paths trigger `data-reviewer`.
- [ ] External boundary paths trigger `api-reviewer`.
- [ ] Auth/secrets/production paths trigger `security-reviewer`.
- [ ] User-visible surfaces trigger `ui-reviewer`.
- [ ] Non-trivial implementation changes trigger `architecture-guardian` and `test-runner`.

## Clone & Migration Checks

- [ ] `git status` confirms all expected files are present and intact.
- [ ] `node .claude/doctor.js` runs successfully (do NOT rely on `/project-doctor` until integrity is confirmed).
- [ ] `.claude/settings.local.json` is gitignored and not shared across clones.
- [ ] Slash command `/project-doctor` works (not `/doctor` — `/doctor` triggers Claude's built-in check).

## Known Local Environment Issues

- [ ] Shell startup does not print unrelated errors that pollute agent output.
- [ ] Node is available if Node hooks are configured.
- [ ] Legacy shell hooks are either unused or executable in the local environment.
