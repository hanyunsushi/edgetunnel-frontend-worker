---
title: Frontend Injection
updated: 2026-09-07
sources:
  - _worker.js#注入前端页面
  - tests/frontend-contract.test.mjs
---

# Frontend Injection

## Responsibilities

- Inject `edgetunnel-kreeper-co-theme` CSS.
- Apply `Kreeproxy` branding and the exact `1024×1024` project desktop `/Users/hinaw/Desktop/ko-logo-transparent.png` logo as an embedded PNG data URI for the sidebar, favicon and touch icon.
- Use the website project typography contract: `Smiley Sans Body` + `Resource Han Rounded CN` for body/UI and numeric content, and `Fraunces` + `Source Han Serif SC` for display text.
- Load those fonts through the fixed same-origin `/__kreeper-fonts/*.woff2` allowlist; the Worker proxies only the website project's known font files.
- Keep the website Lottie routes as compatibility assets for other website surfaces, while the sidebar directly renders the Kreeproxy website name and the Sub2API `VersionBadge` trigger/dropdown contract.
- Build a Sub2API `AppSidebar.vue`-compatible navigation shell: `.sidebar`, `.sidebar-header`, `.sidebar-nav`, `.sidebar-section`, `.sidebar-link`, `.sidebar-footer`, desktop 220px/72px collapse states, and the injected desktop brand logo. The shell is mounted only on `/admin`; `/login` has no sidebar. On `/admin`, the first generated link is explicitly `Kreeproxy设置总览` for the upstream page header; the integrated usage card is the second link.
- Group generated section links into Admin interface, Settings and Other; expanded links are text-only while collapsed links expose the `sidebar-initial` marker and hide `sidebar-label`.
- The generated markup keeps all navigation links as direct children of the shared `.sidebar-section`, with Settings and Other represented only by the source subsection title nodes. The brand mark is the source `paper-2` logo container with one runtime PNG data-URI `<img>` (no CSS background duplicate), and the Logo link, container and image each enforce `8px` clipping; it is the only header control that returns to the page top. The initial Shell writes the complete 11-item navigation and only then enters `et-zero-shell-ready`; runtime section discovery only binds stable anchors and labels and never delays/recreates visible navigation. The static brand area uses the source `relative` wrapper, `common-version-badge-button-toggle-dropdown` trigger and `common-version-badge-dropdown` locator. When upstream `#versionBadge.is-outdated` is present, it keeps the page-background trigger and applies the source `VersionBadge.vue` conditional-rendering contract: create the exact text-right two-layer ping indicator only while outdated, then remove the indicator node when current; the source footer pseudo-dot is suppressed. The dropdown's update card and copy/download/changelog controls delegate to the native `#versionInfoModal` actions instead of duplicating update logic.
- Expanded rail links show their complete labels without initial-letter duplicates; collapsed links restore the AppSidebar-style initial markers.
- Sidebar state colors follow the Sub2API source variables: page background `#faf9f5`, hover/active surface `#f0eee6`, active text `#141413`, regular text `#5e5d59`, and section-title text `#87867f`. A rail-specific override prevents legacy global active styles from changing the selected-link color.
- The sidebar version trigger remains text-only on the page surface in both normal and outdated states; an outdated source badge adds only the Sub2API-style 8px dual amber ping beside the version text, with reduced-motion support. Its full Sub2API-style `w-64` panel opens from `bottom-start` with an `8px` offset directly under the version trigger. The page-native `#versionInfoModal` is restyled as the same compact top-right panel while retaining its real copy, Pages download, changelog and close handlers. Reset, QR, copy, chain-proxy, notification, ECH-help and CDN/path/more-proxy controls share the quiet outlined reset treatment while preserving their handlers; the balance panel no longer renders an independent `已更新` badge. Homepage buttons use the website button contract: ink primary, transparent outlined secondary, quiet tertiary, and explicit Clay brand variants, with no decorative pseudo-dot or lift-on-hover. Admin header buttons force the design-system ring so upstream `box-shadow: none` cannot erase their outlines. Admin right-side content shares `--et-surface`; module borders provide separators instead of white card surfaces or shadows. KL settings modules retain rounded corners, decorative colored module SVGs/emoji are hidden while `.collapse-icon` remains visible, module reveal/height animations are disabled so expanded content is immediate, and the network information module defaults to expanded.
- Provide a mobile drawer with `.et-zero-mobile-toggle` and `.et-zero-mobile-overlay`; the trigger uses the Sub2API AppHeader `22px` SVG glyph on a transparent 44px hit area, then hides while `et-zero-mobile-open` is set so the sidebar Logo remains visible and the overlay supplies the close action.
- Load Lenis ESM and provide a native fallback adapter.
- Restore the shell after upstream DOM replacement.
- Expose runtime health markers on `html` for browser verification.
- On `/admin`, insert a self-healing balance card after the KL settings page header and before the module list, backed by `GET /admin/usage.json`: OCI monthly egress and Cloudflare daily requests show remaining balance values and percentages; each bar is a single solid color selected from green to red by its balance percentage, with no internal gradient. The read-only OCI node facts sit before the Cloudflare Analytics configuration, and that configuration is collapsed by default. The upstream standalone `#cfUsageModule` is hidden to avoid a duplicate Cloudflare progress display.
- The custom optimized-node editor remains the upstream line editor and test surface; the injection layer does not replace or wrap its node display, latency testing, or save controls.
- Admin mode switching uses concise `高级模式`/`简单模式` labels with the complete Clay button and design-system hover ring. The button transition uses the website Shift5 route contract; the bottom rail collapse control is removed; the mobile navigation trigger follows the Sub2API light 40px three-line control, and the sidebar brand title scrolls to the top.
- The admin footer no longer exposes dark mode or a separate back-to-top control. The custom optimizer editor keeps one outer frame with a flush ink gutter, and module collapse arrows use the Sub2API caret mask and rotation timing.
- Mode-label synchronization observes only the upstream card's `simple-mode` class and writes text/ARIA values idempotently; it must never observe the button that it mutates. Shell and body lifecycle observers validate their `Node.ELEMENT_NODE` targets and fall back to the watchdog when an observation cannot be installed.
- Shift5 route transitions are installed through an early head pending gate and a body-end runtime. First load/refresh waits for fonts (up to 1.8s), first-screen media and two paints, then fades the paper overlay over 0.3s and reveals current blocks with 1.6s clip-path/expo timing. Pending-gated blocks are retained unless they are truly `display:none`, so inherited `visibility:hidden` from the gate cannot suppress the reveal. Same-origin links, login/ logout submissions and mode changes use the same leave/enter contract. Sidebar collection excludes `.advanced-module` routes while the upstream card has `simple-mode`, and rebuilds after the mode class changes.
- Same-origin link interception ignores only explicit non-primary pointer buttons; keyboard and programmatic clicks without a `button` value retain the Shift5 transition.
- The admin overview heading is normalized to the exact sidebar label `Kreeproxy设置总览`; the OCI status badge keeps a right-aligned header row at the mobile breakpoint so it aligns with the balance status treatment.
- The network information module is expanded on first render. Its outer `.module`, `#network-module-content`, content display state and Sub2API caret rotation are synchronized after upstream clicks, while a user-selected collapsed state is preserved across shell refreshes. Cloudflare statistics configuration uses the same masked caret and rotation contract. Selection highlights use the website Clay treatment. OCI copy states that the backend limit is decimal 10 TB/month and clients that use binary TiB may show approximately 9.09 TiB; byte quota semantics remain unchanged.

## Ownership Boundary

This module may change injected markup, classes, labels and presentation. The OCI status panel reads only its dedicated endpoint, never renders credentials and never writes to KV. The usage panel shows OCI byte/month and Cloudflare request/day values separately, with each metric constrained to its own limit and visual progress bar. The Cloudflare form sends the token only over the authenticated HTTPS session, clears the token field after saving and reads only masked status from `GET /admin/cf-usage-config.json`. Subscription injection adds the OCI AnyTLS node to mixed/Shadowrocket, Sing-box and Clash/Mihomo using each format's native representation; unsupported target formats remain unchanged. This module must not take ownership of proxy selection, subscription saving, KV payloads or upstream form state.

## Stable Locators

The `et-zero-shell`, `et-zero-topbar`, `et-zero-brand`, `et-zero-rail`, `et-zero-rail-list`, dynamic `et-zero-rail-link-*`, `et-zero-side-index`, `et-oci-node-panel`, `et-usage-panel`, and `et-cf-usage-config-toggle` test IDs are compatibility contracts.

## See Also

- [Testing](../guides/testing.md)
- [Request and Injection Flow](../architecture/data-flow.md)

## Interaction Notes

- Button motion follows the exact design-system source timing: color 0.1s ease-in-out, background-color/box-shadow/opacity 0.2s ease-in-out, with no custom control easing.
- The network information module covers four network-card and four latency-card elements with the Sub2API channel-monitor shadow transition, no translate, and no latency-icon rotation.
- Sidebar branding follows the Sub2API header layout contract while using the project's own embedded `ko-logo-transparent.png` asset, direct Kreeproxy `sidebar-brand-title` typography (20px, weight 500, display font), source `VersionBadge` trigger classes/locators and collapsed header/brand transitions; the version trigger keeps the page background in both neutral and outdated states, mirrors the amber dual ping indicator at the version text's right edge, and renders the Sub2API update/source-build card below the trigger without custom copy/download/changelog buttons. The logo link, container and image each clip to the 8px rounded mark surface; Lottie routes remain compatibility assets outside the sidebar.
- Network information cards use the Sub2API channel-monitor hover treatment with no translate or layout change and a restrained 0 8px 28px shadow.
- Buttons use a symmetric 200ms control easing, form focus uses #2c84db, and updated/enabled status badges reverse semantic colors to green background with ivory text.
- Usage bars preserve precise non-zero percentages and render a 2px minimum marker for tiny values.
- Usage bars represent remaining balance and use one solid HSL color selected by balance percentage, from red at 0% to green at 100%; no internal gradient is used.
- Header mode toggle uses a Clay filled action, reset matches the quiet outlined logout treatment, and the three optimization actions use ink-black primary buttons. Decorative QR-code emoji are stripped from QR controls.
- The `全部日志` action is an always-underlined design-system text link. Decorative leading glyphs are stripped from ECH, Cloudflare CDN, subscription conversion and message-notification module buttons as well as the header and QR actions.
- Browser acceptance for admin injection includes a complete DOM read and zero console `error`/`warn` entries after initialization; a successful HTTP response alone is insufficient. The last verified release was deployment `259dd46c-3e35-4f8b-996a-baf4d8cb0dac` from source `013fe6c` on 2026-09-01; current production must be confirmed with Wrangler before being reported. Fresh login verification was clean, and admin refresh samples showed the overlay fade plus progressive `clip-path` reveal before cleanup.
