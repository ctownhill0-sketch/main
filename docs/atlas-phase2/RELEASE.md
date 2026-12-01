# Phase II source release

29 November 2026. The owner explicitly confirmed **“Also commit and push to GitHub”** after clarification. Commit and push are authorized; deployment is not.

## Destination and scope

- Existing origin: `https://github.com/ctownhill0-sketch/stoneward-genesis.git`.
- Branch: `main`; local and remote baseline both verified as `4f564b148a1044178324e61a88e7e6167af80b88` before staging.
- Active checkout: `/workspaces/main`.
- Deliver the actual Phase II code, synthetic evaluation fixtures, meaningful tests and maintained documentation listed in [MODIFIED_FILES.json](MODIFIED_FILES.json).
- Private databases, credentials, backups, dependency/staging copies, raw source libraries, generated distribution files and local screenshot/test artifacts remain excluded. Existing public website assets were already in the baseline and remain preserved.

No force push, remote history rewrite, unrelated deletion or deployment is part of this release.

## Verification evidence

The completed November 28 checks remain **122/122 Atlas tests**, **258/258 public tests**, production/public build, **13/13 authored financial evaluation cases** and **40/40 Chromium/WebKit browser checks**, with 120 responsive views and 153 PNG captures. Evaluation cases overlap the unit-test count.

After relocation on November 29, actual sign-in and source inspection passed again in Chromium at 1440 and 390 px, with the original four unverified records and zero invented calculation runs preserved. The public suite has now independently completed **258/258** again, and the public build passes from the relocated checkout. The full Atlas retry is still progressing slowly through macOS File Provider dependency reads; no new completed Atlas result is claimed. See [the relocation record](RELOCATION.md) and [implementation report](IMPLEMENTATION.md).

Before staging, the 48 existing delivery paths matched every recorded SHA-256 and byte count. An independent candidate-only audit found no private-key, provider/GitHub/cloud-token or embedded-credential URL patterns. The synthetic invalid adapter input in the test suite is deliberately rejected and is not a live credential. Exact staged-path and remote-commit checks form the final release receipt.

The release commit is identified by Git history. Completion must be established by an actual successful push and matching remote SHA, rather than a prewritten success claim in this document. No confidential-data, production readiness, external AI execution or financial integration claim is added.
