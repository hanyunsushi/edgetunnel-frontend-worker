---
title: Frontend Injection
updated: 2026-10-18
sources:
  - _worker.js#注入前端页面
  - tests/frontend-contract.test.mjs
  - tests/frontend-loading.test.mjs
---

# Frontend Injection

## Responsibility and scope

`注入前端页面` adds Kreeper presentation to upstream `/login` and `/admin` HTML. Proxy, authentication, subscription, KV payloads and upstream save/selection handlers remain outside its ownership. The upstream editor, forms, IDs, names, values and business events remain present.

The implementation is a vanilla DOM/CSS adaptation, not Vue/Naive UI or a copy of React Shell. It preserves EdgeTunnel's flat section navigation instead of introducing QingZhou routes, accounts, nested project menus or APIs. Design rules and runtime/release boundaries belong to [Project Authority](../../agent.md); the [audit matrix](../guides/frontend-design-audit.md) separates computed-style coverage from real interaction tests.

## Presentation layers

| Boundary | Implementation |
| --- | --- |
| Typography | Four bilingual heading/body roles; real Inter and Courier Prime assets under `public/__kreeper-fonts/`; Courier Prime `size-adjust:125.53%`; existing remote font allowlist for CJK/Fraunces |
| Page/surfaces | White page; transparent layout wrapper; `#fafafa` main modules; white nested cards; neutral shadow-only hover |
| Shell | Complete flex sidebar, 264/72px desktop states, 300px mobile drawer, fixed 64px brand/footer, shared glass topbar, independent menu scroll |
| Navigation | Static 11-link shell; anchors rebind after upstream discovery/mode changes; neutral SVGs; desktop collapse/mobile close; keyboard/overlay dismissal |
| Controls | `data-kds-button` classifies normal/emphasis/arc/highlight/delete/text; native disabled semantics retained; field/selector/readonly/checkbox/radio contracts separated |
| Context/feedback | `data-kds-surface`, `data-kds-notice`, `data-kds-badge`, `data-kds-status` classify dynamic markup; notices and code samples are not conflated |
| Usage | Existing authenticated Cloudflare-only form and polling; responsive card/form, real remaining value/percentage, distinct loading/empty/error text; fixed Apple semantic bar colors |
| Dialogs | Shared white 18px modal, viewport-bounded internal scroll, title association, close label, Escape/Tab containment and focus return; specific inner layouts retain their own responsibilities |
| Editor/content | Original line editor/gutter/latency/save preserved; address/code roles use monospace; long native selected options get full explanatory text; tables scroll in local wrappers |
| Embedded optimizer | `onlineOptimizeTemplate` is an independent document: it receives the same CSS and idempotent presentation classifier, without parent authentication state |
| Scroll | Native body scroll; desktop 16px rail and centered 8px thumb; pointer/keyboard controls; mobile removes rail and slot; no Lenis download/wheel interception |
| Authentication | Original password/form/submit retained in the KDS two-column layout; single column below 860px; permanent 28px feedback slot; no fabricated OAuth/register features |

`applyEtDesignSystem` is the idempotent mapping boundary for upstream dynamic nodes. It changes presentation attributes, accessible names and local wrappers only. Chinese classification comments exist in CSS groups, generated markup and JS adapters.

## Initial readiness and motion

The head script observes only initial same-origin GETs for `/admin/config.json`, `/admin/usage.json` and `/admin/cf-usage-config.json`. It forwards the original arguments and original `Response`, observes a cloned body without storing/logging data, skips writes and restores `window.fetch` after preparation. Rejections are terminal states, not a false success.

The runtime waits for DOM readiness, initial tracked requests, fonts/media and two quiet paints. It removes the 20px DotMatrix before Shift5 starts. KDS timings are 189ms overlay, 1008ms clip/text, 50/38ms block offsets and 176/16ms text offsets. Reduced motion keeps readiness but skips reveal movement. The watchdog releases the head gate only when runtime initialization is missing.

The legacy `__edgetunnelLenis*` names remain native-adapter compatibility markers, not an external Lenis dependency.

## Stable locators

`et-zero-shell`, `et-zero-topbar`, `et-zero-brand`, `et-zero-rail`, `et-zero-rail-list`, `et-zero-rail-link-*`, `et-zero-side-index`, `et-usage-panel`, `et-cf-usage-config-toggle`, `common-version-badge-*` remain stable. New controls use `kds-sidebar-collapse`, `kds-page-scrollbar`, `kds-page-scrollbar-thumb`, `kds-auth-layout` or `kds-<upstream-id>`.

## Assets and deployment

Only fixed self-hosted font/license paths use Pages `ASSETS`; no arbitrary file fallback is exposed. Fonts have OFL and copied attribution/license files. `tools/prepare-pages.mjs` creates the explicit release directory with `_worker.js`, `public/` contents and all-routes-through-Worker configuration. Uploading only `_worker.js` now omits required fonts.

## See Also

- [Testing](../guides/testing.md)
- [Design Audit](../guides/frontend-design-audit.md)
- [Deployment](../guides/deployment.md)
- [Request Flow](../architecture/data-flow.md)
