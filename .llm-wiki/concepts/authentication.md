---
title: Authentication Compatibility
updated: 2026-08-07
sources:
  - _worker.js
  - tests/worker-behavior.test.mjs
---

# Authentication Compatibility

## Login Input

The login handler accepts supported form/JSON input variants, normalizes password boundaries without logging the value, and validates the current submission before stale cookie state.

## Cookie Baseline

New auth cookies derive from `KEY + ADMIN` rather than User-Agent. Validation accepts a valid candidate among duplicate `auth` cookies and temporarily supports the old UA-bound form for migration.

## Diagnostic Order

1. Confirm that the Pages project has `ADMIN` and `KV` bindings without reading secret values.
2. Compare private-window and existing-profile behavior.
3. Inspect duplicate/stale cookies and extension-induced User-Agent differences.
4. Use regression tests before changing auth derivation.

## See Also

- [Testing](../guides/testing.md)
