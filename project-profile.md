# Project Profile

> Single source of truth for adapting this harness to a concrete project.
> Fill this file during `/adapt-project`, then keep commands and reviewers aligned with it.

## Project Identity

- Project name: Hucker Engineer
- Project type: Claude Code harness (development engineering tooling)
- Primary users / callers: Developers using Claude Code CLI
- Runtime environments: Claude Code CLI, Node.js (hooks)
- Deployment / release target: Git repository (version-controlled config)
- High-risk domains: Permission misconfiguration, hook failures

## Stack

- Languages: Markdown, JavaScript (Node.js), Bash
- Runtime: Node.js (for hook scripts)
- Package manager: None (no dependencies)
- Frameworks: None
- Test framework: None (hook scripts verified by doctor.js)
- Build system: None
- Database / storage: None
- External services: None

## Module Map

| Area | Path(s) | Owner / purpose | Public interface | Notes |
|------|---------|-----------------|------------------|-------|
| commands | `.claude/commands/` | Slash command definitions | `/project-doctor`, `/adapt-project`, `/new-feature`, `/build-feature`, `/review-all`, `/review-architecture`, `/review-security`, `/review-ui`, `/commit-ready`, `/clean`, `/update-docs` | Entry points for user-triggered workflows |
| agents | `.claude/agents/` | Specialist reviewer/builder agents | Agent names referenced by commands | Invoked by commands via Agent tool |
| rules | `.claude/rules/` | Long-term behavioral constraints | File presence (auto-loaded) | Always-active rules for LLM behavior |
| hooks | `.claude/hooks/` | Deterministic safety guards | PreToolUse/PostToolUse hooks | Node.js scripts, no model judgment |
| skills | `.claude/skills/` | On-demand SOP and patterns | Skill names invoked via Skill tool | Loaded per-task, not always active |
| memory | `.claude/memory/` | Persistent workflow knowledge | File presence (auto-loaded) | Session-spanning context |
| plans | `.claude/plans/` | Design documents for features | Plan files per feature | Written by `/new-feature`, read by `/build-feature` |

## Entrypoints

| Entrypoint type | Path(s) | Contract / command | Notes |
|-----------------|---------|--------------------|-------|
| Slash command | `.claude/commands/*.md` | Claude Code slash commands | Primary user interaction |
| PreToolUse hook | `.claude/hooks/protect-sensitive-files.js` | Blocks sensitive file edits | Runs before Edit/MultiEdit/Write/NotebookEdit |
| PostToolUse hook | `.claude/hooks/post-edit-check.js` | Reminds about typecheck/migration | Runs after Edit/MultiEdit/Write/NotebookEdit |
| Doctor script | `.claude/doctor.js` | Deterministic cross-platform harness self-check | Run via `/project-doctor` or directly |
| Legacy doctor script | `.claude/doctor.sh` | Bash self-check for Unix-like shells | Optional compatibility entrypoint |

## Verification Commands

Only project-real commands are listed here.

| Check | Command | When to run | Required before done? | Notes |
|-------|---------|-------------|-----------------------|-------|
| doctor self-check | `node .claude/doctor.js` | after harness changes | yes | Validates all paths, hooks, permissions |
| hook behavior | `node .claude/doctor.js` | after hook changes | yes | Includes sensitive-file and post-edit hook probes |
| settings JSON | `node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'))"` | after settings changes | yes | Should exit 0 |

## Reviewer Strategy

| Reviewer | Default | Trigger | Skip when |
|----------|---------|---------|-----------|
| architecture-guardian | always | any non-trivial code change | docs-only trivial change |
| data-reviewer | conditional | database, storage, cache, queue, migration, persistence | no data/state changes |
| api-reviewer | conditional | external API, AI, SDK, file system, system command, webhook, network | no external boundary changes |
| security-reviewer | conditional | auth, permissions, secrets, production state, user data, uploads, payment/billing | no sensitive boundary changes |
| ui-reviewer | conditional | UI, CLI output, docs site, report, user-visible output | no user-visible surface |
| test-runner | always | any implementation change | planning-only work |

## Risk Policy

| Risk area | Human confirmation required? | Dry-run / preview? | Rollback / recovery | Notes |
|-----------|------------------------------|--------------------|---------------------|-------|
| production data | yes | yes | required | |
| deploy / publish | yes | preferred | required | |
| billing / payment | yes | yes | required | |
| permissions / auth | yes | preferred | required | |
| destructive file ops | yes | preferred | required | |
| external messages / emails | yes | preview required | depends | |
| harness config changes | no | no | git revert | Low risk, version-controlled |

## Permission Policy

Commands that can run without asking:

```text
git status
git diff --name-only
git diff --stat
git log --oneline
git rev-parse
git ls-files
bash .claude/doctor.sh
node .claude/doctor.js
node .claude/hooks/protect-sensitive-files.js
node .claude/hooks/post-edit-check.js
```

Commands that must ask:

```text
npm install
npx (any npx execution must be confirmed)
git commit
git push
rm / rm -rf          (Unix delete)
del / erase          (Windows delete)
rmdir                (Windows directory remove)
Remove-Item          (PowerShell delete)
Set-Content          (PowerShell write)
Add-Content          (PowerShell append)
New-Item             (PowerShell create)
```

Commands that must be denied:

```text
# Read/write sensitive files (both Read and Write tools)
.env / .env.* / .envrc / .npmrc
.netrc / .gitconfig / .pgpass / .htpasswd / .vault-token
.ssh/ / .kube/ / .docker/ / .aws/ / .gnupg/
secrets/ / .secrets/ / credentials/ / *credentials*
*private-key* / *private_key*
*.pem / *.key / *.p12 / *.pfx
terraform.tfstate / terraform.tfstate.*
config/credentials.json

# Bash commands that read .env files
cat .env* / type .env* / Get-Content .env* / gc .env*
head .env* / tail .env* / less .env* / more .env*

# External network (no outbound from harness)
curl / curl.exe / wget / wget.exe / Invoke-WebRequest / iwr

# Deploy/publish without explicit user request
deploy / npm run deploy / npm publish
npx wrangler deploy / npx vercel deploy / npx netlify deploy
gh release
git push --force / git push -f
```

## Open Questions

- None currently
