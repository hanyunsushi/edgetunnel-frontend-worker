---
title: EdgeTunnel Testing
updated: 2026-09-01
---

# Testing

```bash
npm run check
npm test
npm run index:build
npm run verify
git diff --check
```

## Coverage

- `worker-behavior.test.mjs`: proxy preservation, subscription conversion and authentication compatibility.
- `frontend-contract.test.mjs`: injection marker, design tokens, forbidden control hooks, stable locators, usage percentages/AWS colors, Shift5 route-transition timing and keyboard/programmatic link activation, pending-gated block retention, overview-title/OCI alignment contracts, login/sidebar separation, mode-aware rail labels and button icon/link contracts, plus custom-node card probes.
- `frontend-index.test.mjs`: route map, interaction registry and generated index.

Browser verification is required for real `/login` presentation and for `/admin` changes involving the side rail, forms or save controls. After initialization, read the DOM and confirm there are no console `error`/`warn` entries; this catches injected observer loops that do not affect the HTTP response.

For Shift5 changes, verify the pending class is present before the body-end script settles, the overlay uses `z-index: 9999`, refresh samples show an active `clip-path`/content transform before completion, and the destination DOM clears `shift5-route-transition-pending` after the font/media readiness gate. On `/login`, assert no `.sidebar`, `.et-zero-mobile-toggle` or `.et-zero-mobile-overlay` exists; on `/admin`, assert the page heading and first rail link are both `Kreeproxy设置总览`, the OCI status remains right-aligned at the mobile breakpoint, and simple/expert mode changes rebuild the visible route set.
