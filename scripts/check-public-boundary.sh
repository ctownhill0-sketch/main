#!/usr/bin/env bash
# Pre-commit guard + CI check: this repository is PUBLIC. Refuse to commit
# licensed Framer-derived material, local databases or secrets.
# Usage: scripts/check-public-boundary.sh            (checks staged files)
#        scripts/check-public-boundary.sh --all      (checks every tracked file)
set -euo pipefail
if [ "${1:-}" = "--all" ]; then files=$(git ls-files); else files=$(git diff --cached --name-only --diff-filter=ACMR); fi
[ -z "$files" ] && exit 0
bad=$(printf '%s\n' "$files" | grep -E '^(references|site|media|components|\.private-assets)/|^runtime/.*source.*\.css$|^docs/.*\.(css|html|json|txt|glsl|svg|py|mjs)$|\.(sqlite|sqlite3|db)$|(^|/)\.env($|\.)|(^|/)auth-secret$|\.(pem|key|p12)$' | grep -v '\.env\.example$' || true)
if [ -n "$bad" ]; then
  echo "BLOCKED: these paths must not enter the public repository:" >&2
  printf '  %s\n' $bad >&2
  echo "Licensed assets belong in ctownhill0-sketch/stoneward-private-assets (see PRIVATE_ASSETS.md)." >&2
  exit 1
fi
secrets=$(printf '%s\n' "$files" | while read -r f; do [ -f "$f" ] && grep -I -l -E '(sk-ant-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk_live_[0-9a-zA-Z]{20,})' "$f" || true; done)
if [ -n "$secrets" ]; then echo "BLOCKED: possible credential in: $secrets" >&2; exit 1; fi
