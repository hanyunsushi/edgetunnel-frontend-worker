---
title: Frontend Injection
updated: 2026-08-07
sources:
  - _worker.js#注入前端页面
  - tests/frontend-contract.test.mjs
---

# Frontend Injection

## Responsibilities

- Inject `edgetunnel-kreeper-co-theme` CSS.
- Apply `Kreeper & Ladders` branding and the embedded logo/favicon.
- Build a stable desktop/mobile navigation rail from upstream sections.
- Load Lenis ESM and provide a native fallback adapter.
- Restore the shell after upstream DOM replacement.
- Expose runtime health markers on `html` for browser verification.

## Ownership Boundary

This module may change injected markup, classes, labels and presentation. It must not take ownership of proxy selection, subscription saving, KV payloads or upstream form state.

## Stable Locators

The `et-zero-shell`, `et-zero-topbar`, `et-zero-brand`, `et-zero-rail`, `et-zero-rail-list`, dynamic `et-zero-rail-link-*`, and `et-zero-side-index` test IDs are compatibility contracts.

## See Also

- [Testing](../guides/testing.md)
- [Request and Injection Flow](../architecture/data-flow.md)
