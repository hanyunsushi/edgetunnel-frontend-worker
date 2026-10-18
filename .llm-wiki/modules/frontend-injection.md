---
title: Frontend Injection
updated: 2026-10-18
sources:
  - _worker.js#注入前端页面
  - tests/frontend-contract.test.mjs
  - tests/frontend-loading.test.mjs
  - frontend/kreeper/index.ts
  - tools/build-kreeper-ui.mjs
  - tests/frontend-ui.test.mjs
---

# Frontend Injection

## Responsibility and scope

`注入前端页面` adds Kreeper presentation to upstream `/login` and `/admin` HTML. Proxy, authentication, subscription, KV payloads and upstream save/selection handlers remain outside its ownership. The upstream editor, forms, IDs, names, values and business events remain present.

The page remains a DOM/CSS injection. The sidebar alone runs the design system's React Motion tree, with a small adapter for the existing flat anchors; it does not mount Vue/Naive UI or the full QingZhou shell. It preserves EdgeTunnel's flat section navigation instead of introducing QingZhou routes, accounts, nested project menus or APIs. Design rules and runtime/release boundaries belong to [Project Authority](../../agent.md); the [audit matrix](../guides/frontend-design-audit.md) separates computed-style coverage from real interaction tests.

## Presentation layers

| Boundary | Implementation |
| --- | --- |
| Typography | Four bilingual heading/body roles; real Inter and Courier Prime assets under `public/__kreeper-fonts/`; Courier Prime `size-adjust:125.53%`; existing remote font allowlist for CJK/Fraunces |
| Page/surfaces | White page; transparent layout wrapper; `#fafafa` main modules; white nested cards; neutral shadow-only hover |
| Shell | 264/72px desktop states, 300px borderless mobile drawer, fixed 64px brand/footer; 34px/8px filter, 32px/13px menu rows, 16px SVGs, native scroll and shared glass topbar |
| Navigation | Original `SharedLayoutBg`, 360/32/.6 spring, 200ms rail width, 30ms/20ms label stagger and x/opacity variants; 11 stable anchors; independent overview and static groups; leaf/group filtering with same-track empty state; / and Escape; reading-origin scrollspy and aria-current; 40px collapsed faces with shared x=35.5px center; mobile close/focus return |
| Controls | `modeToggleBtn` is explicitly `emphasis` (blue/white, 8px); other page/dialog/iframe actions use `arc`, including primary classes, save/login/confirmation/clear; neutral 18px outline, 32/44px height and native disabled/handlers retained. Sidebar/menu/close/refresh and table headers retain their specialist geometry |
| Context/feedback | `data-kds-surface`, `data-kds-notice`, `data-kds-badge`, `data-kds-status` classify dynamic markup; notices and code samples are not conflated |
| Usage | Existing authenticated Cloudflare-only form and polling; responsive card/form, real remaining value/percentage, distinct loading/empty/error text; fixed Apple semantic bar colors |
| Dialogs | Shared white 18px modal, viewport-bounded internal scroll, title association, close label, Escape/Tab containment and focus return; specific inner layouts retain their own responsibilities |
| Editor/content | Original line editor/gutter/latency/save preserved; address/code roles use monospace; native selects keep their parent, identity/name/value/options/validation and handlers; sibling combobox/listbox presentation uses a neutral 1px trigger, 16px panel, 12px padding and 40px multiline options (44px touch), keyboard/typeahead/disabled/viewport handling; tables scroll in local wrappers |
| Embedded optimizer | `onlineOptimizeTemplate` is an independent document: it receives the same bundled UI, CSS and idempotent presentation classifier, without parent authentication state; starts after iframe DOM readiness, observes only a present body and disconnects on pagehide |
| Scroll | Native body scroll; desktop 16px rail and centered 8px thumb; pointer/keyboard controls; mobile removes rail and slot; no Lenis download/wheel interception |
| Authentication | Original password/form/submit retained in the KDS two-column layout; single column below 860px; permanent 28px feedback slot; no fabricated OAuth/register features |

`applyEtDesignSystem` is the idempotent mapping boundary for upstream dynamic nodes. It changes presentation attributes, accessible names and local wrappers only. Chinese classification comments exist in CSS groups, generated markup and JS adapters.

## Initial readiness and motion

The head script observes only initial same-origin GETs for `/admin/config.json`, `/admin/usage.json` and `/admin/cf-usage-config.json`. It forwards the original arguments and original `Response`, observes a cloned body without storing/logging data, skips writes and restores `window.fetch` after preparation. Rejections are terminal states, not a false success.

The runtime waits for DOM readiness, initial tracked requests, fonts/media and two quiet paints. Initial refresh gates the entire shell (content, sidebar, topbar, authentication layout and page scrollbar). The 20×20px DotMatrix is mounted outside that shell, centered at `50% / 50dvh` with a zero-line-height flex box: neither sidebar width nor the topbar/scrollbar is deducted. It removes the DotMatrix before Shift5 starts. KDS timings are 189ms overlay, 1008ms clip/text, 50/38ms block offsets and 176/16ms text offsets. Reduced motion keeps readiness but skips reveal movement. The watchdog releases the head gate only when runtime initialization is missing.

The legacy `__edgetunnelLenis*` names remain native-adapter compatibility markers, not an external Lenis dependency.

## Stable locators

`et-zero-shell`, `et-zero-topbar`, `et-zero-brand`, `et-zero-rail`, `et-zero-rail-list`, `et-zero-rail-link-*`, `et-zero-side-index`, `et-usage-panel`, `et-cf-usage-config-toggle`, `common-version-badge-*` remain stable. New controls use `kds-select-<upstream-id>`, `kds-sidebar-filter`, `kds-sidebar-collapse`, `kds-page-scrollbar`, `kds-page-scrollbar-thumb`, `kds-auth-layout` or `kds-<upstream-id>`.

## Bundled presentation source

`frontend/kreeper/` contains the adapted source, source hashes, original motion variants/CSS and attribution. Only the Vue content bridge, flat anchor metadata and label mounting are adapted; the `SharedLayoutBg` body is hash-checked against the supplied source. React owns the sidebar menu subtree; the injection layer passes section visibility, query, collapsed/current state and the original scroll callback. Shell reconstruction disposes the old React root/observer. Labels remain mounted while closed x/opacity runs; reduced motion uses the source branch.

`tools/build-kreeper-ui.mjs` bundles pinned React 19.2.0/React DOM 19.2.0/Framer Motion 14.3.0, retains dependency notices and embeds both JS and CSS between `KDS_COMPONENT_BUNDLE_*` markers inside `注入前端页面`. No new Worker route, ASSETS path, CDN script or business dependency is added. `bundle.json` hashes source/build script and embedded output; `npm run ui:check` runs without build dependencies. Rebuild steps belong to [Setup](../guides/setup.md).

## Assets and deployment

Only fixed self-hosted font/license paths use Pages `ASSETS`; no arbitrary file fallback is exposed. Fonts have OFL and copied attribution/license files. `tools/prepare-pages.mjs` creates the explicit release directory with `_worker.js`, `public/` contents and all-routes-through-Worker configuration. Uploading only `_worker.js` now omits required fonts.

## See Also

- [Testing](../guides/testing.md)
- [Design Audit](../guides/frontend-design-audit.md)
- [Deployment](../guides/deployment.md)
- [Request Flow](../architecture/data-flow.md)
