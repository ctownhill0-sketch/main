#!/usr/bin/env bash
# One-time Codespace setup for STONEWARD Genesis. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
PRIVATE_REPO="https://github.com/ctownhill0-sketch/stoneward-private-assets.git"
say() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }

# 1. Private licensed assets ---------------------------------------------------
# Framer-derived files cannot live in this public repo. They are restored at
# their original paths (all git-ignored) from the private assets repository.
# Real copies, not symlinks: the site's path-traversal guards resolve realpaths.
say "Restoring private licensed assets"
if [ -d .private-assets/.git ]; then
  git -C .private-assets pull --ff-only --quiet || echo "WARN: could not update .private-assets"
elif ! git clone --quiet --depth 1 "$PRIVATE_REPO" .private-assets; then
  echo "WARN: no access to stoneward-private-assets."
  echo "      Rebuild the Codespace and accept the repository-permission prompt."
  echo "      Until then the public website and its tests cannot render source scenes."
fi
if [ -d .private-assets/overlay ]; then
  cp -a .private-assets/overlay/. "$ROOT/"
  echo "Restored $(find .private-assets/overlay -type f | wc -l) private files."
fi

# 2. Dependencies (generated remotely, never committed) ------------------------
say "Installing website dependencies"
npm ci --no-audit --no-fund
say "Installing Atlas dependencies"
npm ci --prefix atlas --no-audit --no-fund

# 3. Browsers for Playwright verification -------------------------------------
if [ "${STONEWARD_SKIP_BROWSERS:-0}" != "1" ]; then
  say "Installing Playwright Chromium + WebKit (set STONEWARD_SKIP_BROWSERS=1 to skip)"
  npx --yes playwright install --with-deps chromium webkit || echo "WARN: Playwright browser install failed; browser checks unavailable."
fi

# 4. Optional: Python tool to regenerate the synthetic PDF fixture ------------
python3 -m pip install --quiet --user reportlab 2>/dev/null || true

# 5. AI coding agents (CLI) ----------------------------------------------------
say "Installing Claude Code and Codex CLIs"
npm install -g --no-audit --no-fund @anthropic-ai/claude-code @openai/codex || echo "WARN: agent CLI install failed; install manually."

# 6. Guard: refuse commits that would publish private material ----------------
install -m 0755 scripts/check-public-boundary.sh .git/hooks/pre-commit

say "Done. Read docs/CLOUD_DEVELOPMENT.md — quick start:"
cat <<'EOF'
  npm run dev                 # website  -> port 3000 (private forward)
  npm run atlas:demo:app      # Atlas demo with synthetic data -> port 4110 (private)
  npm test && npm run atlas:test
EOF
