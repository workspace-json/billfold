# Provenance

Billfold is an authored checkout scenario. Its application code is maintained as ordinary
TypeScript source; its workspace evidence will be derived from the repository history.

The history builder is the source of truth for the reproducible commit sequence. Every
evidence command recorded in `.agents/workspace.json` must be runnable from the repository
root and reproduce its recorded output exactly.

Generated fields are produced by the published generator. The `manual` section records
human-authored context and executable evidence envelopes; it does not claim measured
strength where none was measured.
