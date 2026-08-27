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
- On `/admin`, add self-healing OCI node status and usage panels backed by `GET /admin/oci-node.json` and `GET /admin/usage.json`, plus a Cloudflare Analytics configuration form that saves through `POST /admin/cf.json`.

## Ownership Boundary

This module may change injected markup, classes, labels and presentation. The OCI status panel reads only its dedicated endpoint, never renders credentials and never writes to KV. The usage panel shows OCI byte/month and Cloudflare request/day values separately. The Cloudflare form sends the token only over the authenticated HTTPS session, clears the token field after saving and reads only masked status from `GET /admin/cf-usage-config.json`. This module must not take ownership of proxy selection, subscription saving, KV payloads or upstream form state.

## Stable Locators

The `et-zero-shell`, `et-zero-topbar`, `et-zero-brand`, `et-zero-rail`, `et-zero-rail-list`, dynamic `et-zero-rail-link-*`, `et-zero-side-index`, `et-oci-node-panel`, and `et-usage-panel` test IDs are compatibility contracts.

## See Also

- [Testing](../guides/testing.md)
- [Request and Injection Flow](../architecture/data-flow.md)
