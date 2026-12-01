#!/usr/bin/env bash
# Printed each time you attach to the Codespace.
cd "$(dirname "$0")/.."
if [ -d site ] && [ -d references ]; then assets="restored"; else assets="MISSING (see docs/CLOUD_DEVELOPMENT.md#private-assets)"; fi
echo "STONEWARD Genesis | node $(node -v 2>/dev/null) | private assets: $assets"
echo "Website: npm run dev (3000)   Atlas demo: npm run atlas:demo:app (4110)   Tests: npm test; npm run atlas:test"
echo "Ports stay PRIVATE. Never set Atlas ports to Public."
