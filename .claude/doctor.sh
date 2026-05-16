#!/usr/bin/env bash
# Legacy Bash entrypoint. The Node doctor is the single source of truth.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "node is required to run .claude/doctor.js" >&2
  exit 2
fi

exec node "$SCRIPT_DIR/doctor.js"
