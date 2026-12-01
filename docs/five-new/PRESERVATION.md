# Preservation

The active Desktop repository was checkpointed before native changes in `artifacts/five-new-20261118/native-before.tar.gz`; baseline environment/model hashes, Git status,171passingtests,build and24desktop/mobileviews were recorded before shared wiring.

The read-only streamed integrity script `scripts/verify-five-new-preservation.py` verifies:

- Five new immutable exports:1,941/1,941files match SHA256 and length; all five source ZIP hashes and CRC checks pass.
- Previous five-source originals:2,089/2,089files match.
- Previous fifteen-source originals:6,437/6,437files match.
- Original Asset:146/146files match.
- Five financial/workflow models match their established canonical hashes.

Evidence: `artifacts/five-new-20261118/preservation.json` and `preservation.log`. The earlier inline audit stopped on a manifest-schema mismatch (`files` can be a count or array); the reusable script handles both `files` and `manifest` arrays. That was an audit-script error, not a damaged source. No failed audit is represented as a pass.

Original scripts/launchers were not executed. Published donor HTML/CSS/compiled modules/media remain immutable. Selected native adapters are new files, and existing native wiring changes are recoverable from the checkpoint. No reset/revert/source rewrite, unrelated deletion, dependency installation, commit, push, merge or deployment occurred. External archived applications, authentication, databases and backups were not opened or changed.
