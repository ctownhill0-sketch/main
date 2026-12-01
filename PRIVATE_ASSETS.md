# Private assets boundary

This repository is public. STONEWARD's website was built by adapting purchased or limited-licence Framer templates. The [Framer Community Terms](https://www.framer.com/legal/community-terms) (§7.3.1) allow modifying a template within your own end project but restrict standalone redistribution. Template photography may also carry separate stock licences, which have not yet been confirmed (`docs/STONEWARD_MASTER_CONTEXT.md`, open item "Image licensing").

So the following paths are **never committed here**. They live in the private repository `ctownhill0-sketch/stoneward-private-assets`, under `overlay/` at identical paths, and a Codespace restores them automatically:

| Path | What it is |
|---|---|
| `site/` | The supplied Asset template export the website is served from |
| `media/` | Crops and derivatives of template photography |
| `components/` | Byte-for-byte ports of template markup (for example, the source footer) |
| `references/` (runtime subset) | Template exports that `lib/*.mjs` reads at render or test time |
| `runtime/*source*.css` | Template CSS ported verbatim into source scenes |
| `docs/**/*.{json,html,css,txt,glsl,svg,py,mjs}` | Captured fragments, archive inventories, comparison galleries and verification evidence |

Everything else is original STONEWARD work: the server and rendering code, interaction runtime, Atlas (backend, UI, financial calculation engine, tests, synthetic fixtures), brand marks and fonts (OFL), content, and Markdown documentation.

`scripts/check-public-boundary.sh` enforces this boundary on every commit.
