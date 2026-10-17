---
title: EdgeTunnel Testing
updated: 2026-09-06
---

# Testing

## Verification levels

| Level | Command | When |
| --- | --- | --- |
| Fast | `npm run check` | After changing `_worker.js` |
| Contract | `npm test` | After Worker, auth, subscription or frontend locator changes |
| Index | `npm run index:build` | After source structure changes or stale index reports |
| Full | `npm run verify` | Before commit, push or deployment; includes fast, contract and index checks |
| Diff | `git diff --check` | Before every commit |

## Coverage

- `worker-behavior.test.mjs`: proxy preservation, subscription conversion and authentication compatibility.
- `frontend-contract.test.mjs`: injection markers, Kreeper design tokens, KDS typography and responsive geometry, forbidden control hooks, stable locators, version-indicator mirroring, static first-paint sidebar navigation, expanded-link versus collapsed-initial-marker visibility, Cloudflare balance percentages/solid color semantics, Shift5 route-transition timing and keyboard/programmatic link activation, pending-gated block retention, login/sidebar separation, mode-aware rail labels and button icon/link contracts, plus upstream form preservation probes.
- `frontend-index.test.mjs`: route map, interaction registry and generated index.

Browser verification is required for real `/login` presentation and for `/admin` changes involving the side rail, forms, save controls, module visibility or transitions. Treat HTTP reachability, DOM contracts, console output and persisted responses as separate checks. After initialization, read the DOM and confirm there are no console `error`/`warn` entries; this catches injected observer loops that do not affect the HTTP response.

For Shift5 changes, verify the pending class is present before the body-end script settles, the overlay uses `z-index: 9999`, refresh samples show an active `clip-path`/content transform before completion, and the destination DOM clears `shift5-route-transition-pending` after the font/media readiness gate. On `/login`, assert no `.sidebar`, `.et-zero-mobile-toggle` or `.et-zero-mobile-overlay` exists; on `/admin`, assert the initial sidebar already contains the complete navigation and is ready before section discovery, then assert the page heading and first rail link are both `KreepEdge设置总览`, the version trigger has no visible gray fill, an outdated source badge mirrors to the header version dot while the footer dot is hidden, the brand title is not a link, the Logo alone returns to top, and the mobile trigger is transparent and hidden while its drawer is open. Also verify simple/expert mode changes only rebind the visible route set, the original node editor/test controls remain present, and the admin injection contains no OCI panel or OCI endpoint. For subscription changes, verify the relevant Worker response and headers without exposing credentials.

## Test ownership

- `worker-behavior.test.mjs` protects proxy preservation, subscription conversion, authentication compatibility and the absence of the retired OCI node, reporter and subscription-header contracts.
- `frontend-contract.test.mjs` protects injected markers, design tokens, stable locators, forbidden upstream hooks, usage semantics and Shift5 lifecycle contracts.
- `frontend-index.test.mjs` protects the route map, interaction registry and generated index.
