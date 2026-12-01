# Cloud development (GitHub Codespaces)

STONEWARD Genesis is developed in GitHub Codespaces. No local copy of the repository, its dependencies, builds or test artefacts is required on the owner's Mac. The Mac is only a browser or VS Code window onto the Codespace.

## Repositories

| Repository | Visibility | Holds |
|---|---|---|
| `ctownhill0-sketch/main` | **Public** | All original STONEWARD work: website code (`server.mjs`, `lib/`, `runtime/`, `content/`, `scripts/`, `tests/`), Atlas (`atlas/`), brand, Markdown engineering documentation, this devcontainer |
| `ctownhill0-sketch/stoneward-private-assets` | **Private** | Licensed Framer template material that may not be redistributed: `site/`, `media/`, `components/`, the runtime subset of `references/`, `runtime/*source*.css`, and non-Markdown documentation evidence (`docs/**/*.json/html/css/...`) |
| `ctownhill0-sketch/stoneward-genesis` | Public (legacy) | The original two commits (28–29 Nov 2026), kept for history. Not the source of truth. |

The public repository's `.gitignore` excludes every private path, and `scripts/check-public-boundary.sh` (installed as the pre-commit hook) refuses to commit them. **Never `git add -f` an ignored file here.**

## Start a Codespace

1. On GitHub, open `ctownhill0-sketch/main` → **Code** → **Codespaces** → **Create codespace on main**.
2. Accept the prompt that grants read access to `stoneward-private-assets`. Without it, the website cannot render its source scenes.
3. Wait for `.devcontainer/post-create.sh` (several minutes the first time). It:
   - restores the private assets at their original paths (git-ignored),
   - runs `npm ci` for the website and `atlas/`,
   - installs Playwright Chromium and WebKit,
   - installs the Claude Code (`claude`) and Codex (`codex`) CLIs,
   - installs the public-boundary pre-commit hook.

Node 26 is preinstalled (Atlas requires `>=26`).

## Everyday commands

| Task | Command | Port |
|---|---|---|
| Website, live reload | `npm run dev` | 3000 |
| Website, plain server | `npm start` | 3000 |
| Public tests (starts and stops its own server) | `npm test` | — |
| Public build check | `npm run build` | — |
| Static production export | `npm run export -- --out dist/public` | — |
| Preview static export | `npm run preview:static` | — |
| Atlas demo with synthetic data | `ATLAS_PORT=4110 npm run atlas:demo:app` | 4110 |
| Atlas API demo (non-interactive) | `npm run atlas:demo` | — |
| Persistent Atlas workspace | `npm run atlas:provision` then `npm run atlas:dev` | 4100 |
| Atlas tests (financial calculations, provenance, recovery) | `npm run atlas:test` | — |
| Atlas evaluation | `npm run atlas:evaluate` | — |
| Atlas browser workflows | `npm run atlas:test:browser -- --out artifacts/browser-$(date +%s)` | — |

Codespaces opens forwarded ports in your browser on a `*.app.github.dev` address that only you can reach after GitHub sign-in. **Ports are private by default. Never switch the Atlas ports (4100, 4110) to Public.** Do not deploy anything publicly from the Codespace.

Atlas state (`atlas/.local/`: SQLite databases, generated auth secret, operator credentials) lives only inside the Codespace and is git-ignored. It survives stopping and restarting the Codespace but is **deleted when the Codespace is deleted**. Everything in Atlas is synthetic demonstration data, so it can be recreated with `npm run atlas:demo:app`.

## Claude Code and Codex

Both run inside the Codespace's terminal. Neither needs anything on the Mac.

- `claude` starts Claude Code. Sign in once per Codespace.
- `codex` starts Codex. Sign in once per Codespace.
- The VS Code extensions (`anthropic.claude-code`, `openai.chatgpt`) are preinstalled.

Agents read `CLAUDE.md` and `AGENTS.md` at the repo root. `DESIGN.md`, `PRODUCT.md`, `docs/STONEWARD_MASTER_CONTEXT.md`, `docs/GENESIS_HANDOFF.md` and `docs/CODEX_ENGINEERING_HANDOFF.md` carry the project's history and decisions. Paths in older documents that read `/workspaces/main` were rewritten from the original Mac location during the November 2026 migration.

For Claude Code on the web (claude.ai/code) or Codex cloud tasks, point them at `ctownhill0-sketch/main`. Those environments do **not** receive the private assets automatically. Use them for Atlas and code-only work, and use a Codespace when you need the rendered website.

## Private assets

To change a licensed asset, edit it in `.private-assets/overlay/<same path>` inside the Codespace, then commit and push **in `.private-assets`** (a separate, private Git repository). Re-run `cp -a .private-assets/overlay/. .` to apply it. `PRIVATE_ASSETS.md` explains what lives there and why.

The original template ZIP archives and historical backups are not needed to build or run anything. They are catalogued in the private repository's `ARCHIVE_MANIFEST.md`, with SHA-256 checksums and restoration instructions.

## Mac-specific paths

The archive-inventory scripts now read `FRAMER_ARCHIVE_DIR` (`scripts/inventory-framer-blocks.mjs`) and `OWNED_TEMPLATE_ARCHIVE_DIR` (`scripts/inventory-owned-templates.py`) instead of fixed `Downloads`/`Desktop` paths. They are only needed to re-audit original ZIPs.
