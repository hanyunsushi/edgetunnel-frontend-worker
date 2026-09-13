import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(resolve(repoRoot, '_worker.js'), 'utf8');

const injectionStart = source.indexOf('async function 注入前端页面');
assert.notEqual(injectionStart, -1, 'frontend injection function must exist');
const injectionEnd = source.indexOf('//////////////////////////////////////////////////////HTML伪装页面', injectionStart);
assert.notEqual(injectionEnd, -1, 'frontend injection function boundary must be discoverable');
const injection = source.slice(injectionStart, injectionEnd);

for (const token of [
	"shell.setAttribute('data-testid', 'et-zero-shell')",
	'data-testid="et-zero-topbar"',
	'data-testid="et-zero-brand"',
	'data-testid="et-zero-brand-mark"',
	'data-testid="et-zero-brand-name"',
	'data-testid="et-zero-rail"',
	'data-testid="et-zero-rail-list"',
	'data-testid="et-zero-side-index"',
	'data-testid="et-zero-rail-link-\' + (index + 1) + \'"',
	"panel.setAttribute('data-testid', 'et-oci-node-panel')",
	"panel.setAttribute('data-testid', 'et-usage-panel')",
	'data-testid="et-cf-usage-config-toggle"',
	'data-testid="et-cf-usage-save"',
	'data-testid="et-cf-usage-clear"'
]) {
	assert.ok(injection.includes(token), `injected UI locator must be present: ${token}`);
}

for (const token of [
	'installEtProxyGlobalGuard',
	'enableEtGlobalProxySelection',
	'confirmProxyAddress',
	'confirmSelectProxy',
	'globalSocks5',
	'proxyMode',
	'proxyProtocol'
]) {
	assert.doesNotMatch(injection, new RegExp(token), `frontend injection must not add proxy-control hook: ${token}`);
}

assert.match(injection, /--et-bg:\s*#f5f4ed/, 'Anthropic parchment background token must be present');
assert.match(injection, /--et-surface:\s*#faf9f5/, 'Anthropic ivory surface token must be present');
assert.match(injection, /--et-accent:\s*#c96442/, 'Anthropic terracotta action token must be present');
assert.match(injection, /--et-focus:\s*#2c84db/, 'design-system keyboard focus token must be present');
assert.match(injection, /font-synthesis-weight:\s*none/, 'font synthesis must be disabled for design-system typography');
assert.match(injection, /@font-face\s*\{[\s\S]*font-family:\s*"Smiley Sans Body"[\s\S]*url\("\/__kreeper-fonts\/smiley\.woff2"\)/, 'website Latin body font must be loaded through the Worker font endpoint');
assert.match(injection, /font-family:\s*"Resource Han Rounded CN"[\s\S]*url\("\/__kreeper-fonts\/resource-(?:regular|medium|bold)\.woff2"\)/, 'website Chinese body font must be loaded through the Worker font endpoint');
assert.match(injection, /font-family:\s*"Fraunces"[\s\S]*url\("\/__kreeper-fonts\/fraunces\.woff2"\)/, 'website display font must be loaded through the Worker font endpoint');
assert.match(injection, /--et-font-serif:\s*"Fraunces", "Source Han Serif SC", serif/, 'display font stack must match the website project');
assert.match(injection, /--et-font-sans:\s*"Smiley Sans Body", "Resource Han Rounded CN", sans-serif/, 'body font stack must match the website project');
assert.match(injection, /--et-font-mono:\s*"Smiley Sans Body", "Resource Han Rounded CN", sans-serif/, 'numeric font stack must match the website project');
assert.doesNotMatch(injection, /Anthropic Sans|Anthropic Serif|Anthropic Mono/, 'obsolete Anthropic font stacks must not remain in the injected frontend');
assert.match(injection, /\.et-oci-node-panel__fact dd \{[\s\S]*font-variant-numeric:\s*tabular-nums/, 'OCI facts must use tabular numeric figures');
assert.match(injection, /\.et-usage-panel__value \{[\s\S]*font-variant-numeric:\s*tabular-nums/, 'usage values must use tabular numeric figures');
assert.doesNotMatch(injection, /PingFang|Microsoft YaHei|Songti|SimSun|Noto Sans CJK|Noto Serif CJK/, 'platform and network CJK fallback fonts must not be in the final injected stacks');
for (const forbiddenThemeToken of [
	'--et-ikb',
	'--et-ikb-dark',
	'#002FA7',
	'#001E6E',
	'0, 47, 167'
]) {
	assert.doesNotMatch(injection, new RegExp(forbiddenThemeToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `IKB/blue theme token must not remain in the injected Anthropic system: ${forbiddenThemeToken}`);
}
assert.match(injection, /id="edgetunnel-kreeper-co-theme"/, 'theme style id must remain stable');
assert.match(injection, /edgetunnel-frontend-injection/, 'injection marker must remain stable');
assert.match(injection, /brandText = 'Kreeproxy'/, 'brand text must use Kreeproxy');
assert.match(injection, /Kreeproxy/, 'Kreeproxy brand text must be present in the injected shell');
assert.match(injection, /brandLogoDataUri/, 'desktop global logo data URI must be wired through a neutral brand variable');
assert.match(injection, /data:image\/png;base64,/, 'desktop logo must use the project PNG data URI');
assert.match(injection, /iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAYAAAB\/HSuD/, 'desktop logo must embed the 1024px project ko-logo-transparent.png source');
assert.doesNotMatch(injection, /iVBORw0KGgoAAAANSUhEUgAAAYAAAAGACAYAAACkx7W\//, 'desktop logo must not use the older 384px PNG source');
assert.match(injection, /<img src="' \+ brandLogoDataUri \+ '"/, 'desktop logo image must receive the runtime data URI rather than a literal template placeholder');
assert.doesNotMatch(injection, /<img src="\\\\\$\{brandLogoDataUri\}"/, 'desktop logo image must not ship the unresolved template placeholder');
assert.match(injection, /--et-brand-logo-url/, 'desktop global logo must be exposed as a CSS variable');
assert.match(injection, /data-et-brand-logo/, 'favicon and touch icon links must be marked as brand logo links');
assert.match(source, /Website品牌资源路径[\s\S]*__kreeper-brand\/lottie\.min\.js/, 'website Lottie runtime must be served through a fixed Worker asset route');
assert.match(source, /Website品牌资源路径[\s\S]*kreeper-logo-lottie-black\.json/, 'website expanded brand animation JSON must be served through a fixed Worker asset route');
assert.doesNotMatch(injection, /data-et-sidebar-lottie|sidebar-brand-motion|kreeper-logo-lottie-black\.json/, 'sidebar brand must not mount the legacy Lottie wordmark');
assert.match(injection, /link\.type = 'image\/png'/, 'favicon and touch icon links must declare the PNG MIME type');
assert.doesNotMatch(injection, /cloudfLogoDataUri|--et-cloudf-logo-url|data-et-cloudf-logo/, 'old Cloudflare-specific logo wiring must be removed');
assert.match(injection, /function ensureEtShell\(\)/, 'shell must be re-creatable after remote page re-renders');
assert.match(injection, /function rebuildEtRail\(\)/, 'rail must be rebuildable after section changes');
assert.match(injection, /<aside class="sidebar et-zero-rail(?: [^"]+)?" data-testid="et-zero-rail"/, 'injected rail must use the Sub2API AppSidebar aside structure');
assert.match(injection, /<aside class="sidebar et-zero-rail w-\[220px\](?: [^"]+)?"/, 'desktop rail must expose the AppSidebar width utility state');
assert.match(injection, /class="sidebar-header" data-testid="et-zero-brand"/, 'injected rail must use the AppSidebar header structure');
assert.match(injection, /class="sidebar-logo flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg" data-testid="et-zero-brand-mark"/, 'brand mark must retain the AppSidebar logo container structure');
assert.match(injection, /function normalizeEtSidebarChrome\(shell\)/, 'sidebar chrome must normalize remote shell markup after each recreation');
assert.match(injection, /var staticTitle = document\.createElement\('span'\);[\s\S]*staticTitle\.setAttribute\('data-testid', 'et-zero-brand-name'\);[\s\S]*brandTitle\.replaceWith\(staticTitle\);/, 'sidebar brand name must be converted to non-interactive text');
assert.match(injection, /<span class="sidebar-brand-title" data-testid="et-zero-brand-name"[^>]*>Kreeproxy<\/span>/, 'sidebar brand name must be static in the initial shell');
assert.doesNotMatch(injection, /<a class="sidebar-brand-title"/, 'initial shell must not render an interactive brand title');
assert.match(injection, /function fillEtShell\(shell\) \{[\s\S]*setEtSidebarReady\(false\);[\s\S]*shell\.innerHTML = [\s\S]*setEtSidebarReady\(true\);/, 'sidebar shell must reveal only after complete static markup is written');
assert.match(injection, /var staticRailSections = \[[\s\S]*'Kreeproxy设置总览'[\s\S]*'查看操作日志'/, 'sidebar labels must be emitted in the initial shell');
assert.match(injection, /data-et-rail-index/, 'static sidebar links must expose their stable indexes before upstream sections settle');
assert.match(injection, /function setEtSidebarReady\(ready\)/, 'sidebar reveal state must be explicit');
assert.doesNotMatch(injection, /scheduleEtSidebarReveal|__edgetunnelSidebarRevealTimer|\}, 180\);/, 'sidebar must not defer a later reveal after rendering');
assert.doesNotMatch(injection, /railLinks\.slice\(sections\.length\)\.forEach\(function \(link\) \{ link\.hidden = true; \}\)/, 'sidebar rebuild must not hide links while upstream sections are still loading');
assert.doesNotMatch(injection, /settingsTitle\.hidden = sections\.length <= 4|otherTitle\.hidden = sections\.length <= 7/, 'sidebar group titles must not appear after a delayed section-discovery pass');
assert.match(injection, /function renderEtVersionBadge\(shell\)[\s\S]*<button data-testid="common-version-badge-button-toggle-dropdown"[^>]*class="flex items-center gap-1\.5 rounded-lg px-2 py-1 text-xs transition-colors(?: [^"]+)?"/, 'version must use the Sub2API VersionBadge trigger structure');
assert.match(injection, /bg-\[var\(--anthropic-raised\)\] text-\[var\(--anthropic-muted\)\]/, 'version trigger must retain the Sub2API neutral raised-surface classes');
assert.match(injection, /\.sidebar-brand \.relative > button \{[\s\S]*background: var\(--et-surface\) !important;/, 'version trigger must not render a visible gray background');
assert.match(injection, /\.sidebar-brand \.relative > button \{[\s\S]*display: flex !important;/, 'version trigger must preserve the Sub2API flex utility instead of the global inline-flex override');
assert.doesNotMatch(injection, /data-testid="et-zero-version-update-indicator"[^>]* hidden/, 'version indicator must not be mounted in the initial no-update state');
assert.match(injection, /function syncEtVersionIndicator\(\)[\s\S]*source\.classList\.contains\('is-outdated'\)[\s\S]*document\.createElement\('span'\)[\s\S]*className = 'relative flex h-2 w-2'[\s\S]*indicator\.remove\(\)/, 'version indicator must follow Sub2API v-if insertion and removal semantics');
assert.match(injection, /var outdatedClasses = \['bg-amber-100', 'text-amber-700', 'hover:bg-amber-200', 'dark:bg-amber-900\/30', 'dark:text-amber-400', 'dark:hover:bg-amber-900\/50'\]/, 'version trigger must retain the exact Sub2API source state classes');
assert.doesNotMatch(injection, /\.sidebar-brand \.relative > button:where\(\[class~="text-amber-700"\],[^}]*\) \{\s*background: #fef3c7 !important;/, 'outdated header badge must not add a yellow button background');
assert.match(injection, /\.sidebar-brand \.relative > button \[data-testid="et-zero-version-update-indicator"\][\s\S]*display: flex !important;[\s\S]*width: 8px !important;[\s\S]*height: 8px !important;[\s\S]*flex: 0 0 8px !important;/, 'outdated header badge must use the exact Sub2API 8px indicator container');
assert.match(injection, /body\[data-et-page="admin"\] \.sidebar-brand \.relative > button \[data-testid="et-zero-version-update-indicator"\] > span[\s\S]*display: flex !important;[\s\S]*width: 100% !important;[\s\S]*height: 100% !important;/, 'outdated indicator layers must preserve the Sub2API computed flex full-size contract');
assert.match(injection, /\.sidebar-brand \.relative > button \[data-testid="et-zero-version-update-indicator"\] > span:last-child[\s\S]*width: 8px !important;[\s\S]*height: 8px !important;/, 'outdated static indicator must remain exactly 8px');
assert.match(injection, /@keyframes et-zero-version-ping[\s\S]*75%, 100% \{ transform: scale\(2\); opacity: 0; \}/, 'outdated indicator must use the Tailwind ping keyframes with an isolated name');
assert.match(injection, /et-zero-version-update-indicator"\] > span:first-child \{\s*opacity: \.75;\s*transform-origin: center !important;/, 'ping opacity must remain keyframe-overridable');
assert.match(injection, /@media \(prefers-reduced-motion: reduce\)[\s\S]*et-zero-version-update-indicator[\s\S]*animation: none !important;/, 'version indicator must honor reduced motion');
assert.match(injection, /\.sidebar-brand > \.relative \{[\s\S]*position: relative;[\s\S]*display: block;/, 'version host positioning must not collapse nested ping indicator spans');
assert.match(injection, /#versionBadge\.is-outdated::after\s*\{\s*display: none !important;/, 'footer outdated indicator must be hidden after mirroring');
assert.match(injection, /data-testid="common-version-badge-dropdown"[^>]*data-sub2api-placement="bottom-start"[^>]*data-sub2api-offset="8" hidden/, 'version badge dropdown must use Sub2API bottom-start placement with an 8px offset');
assert.match(injection, /sidebar-version-dropdown w-64 overflow-hidden rounded-lg border border-accent-200 bg-\[var\(--anthropic-page\)\] shadow-none/, 'version badge dropdown must use the Sub2API panel classes');
assert.match(injection, /function renderEtVersionBadge\(shell\)[\s\S]*data-testid="common-version-badge-link-a"[\s\S]*data-et-version-action="download"[\s\S]*data-testid="et-zero-version-actions"[\s\S]*data-et-version-action="copy"[\s\S]*data-et-version-action="changelog"/, 'header version dropdown must retain the Sub2API update card and expose the native update actions');
assert.match(injection, /function triggerEtVersionAction\(action\)[\s\S]*copy: '#versionInfoModal #versionCopyBtn'[\s\S]*download: '#versionInfoModal \.btn-version-download'[\s\S]*changelog: '#versionInfoModal #versionChangelogToggleBtn'[\s\S]*sourceAction\.click\(\)/, 'header version dropdown actions must delegate to the page-native version actions');
assert.match(injection, /if \(!\/\^v\[0-9\]\+\[\.\]\[0-9\]\+\[\.\]\[0-9\]\+/, 'header version dropdown must validate emitted semantic versions without template escape loss');
assert.match(injection, /#versionInfoModal\.modal-overlay \{[\s\S]*align-items: flex-start !important;[\s\S]*justify-content: flex-end !important;/, 'native version modal must open as a top-right Sub2API-style panel');
assert.match(injection, /#versionInfoModal \.version-info-modal \{[\s\S]*width: 256px !important;[\s\S]*border-radius: 8px !important;[\s\S]*box-shadow: none !important;/, 'native version modal must use the Sub2API dropdown panel dimensions and surface');
assert.match(injection, /#versionInfoModal \.version-info-actions \.btn-version-download \{[\s\S]*background: #fffbeb !important;[\s\S]*color: #b45309 !important;/, 'native download action must use the Sub2API amber update treatment');
assert.match(injection, /renderEtVersionBadge\(shell\);[\s\S]*setEtSidebarReady\(true\);/, 'the complete Sub2API version markup must exist before the sidebar is exposed');
assert.match(injection, /\.sidebar-brand-title\s*\{[\s\S]*font: 500 20px\/21\.6px var\(--et-font-serif\);/, 'sidebar title must use the design-system display font at 20px');
assert.match(injection, /\.sidebar-logo-link\s*\{[\s\S]*border-radius: 8px !important;[\s\S]*overflow: hidden;[\s\S]*clip-path: inset\(0 round 8px\);/, 'sidebar logo link must visibly clip its rounded corners');
assert.match(injection, /\.sidebar-logo\s*\{[\s\S]*flex: 0 0 2\.25rem;[\s\S]*border-radius: 8px !important;[\s\S]*overflow: hidden;[\s\S]*background: var\(--et-paper-2\) !important;[\s\S]*clip-path: inset\(0 round 8px\);[\s\S]*box-shadow: none;[\s\S]*filter: none;/, 'sidebar logo container must use the Sub2API raised surface and rounded-corner contract');
assert.match(injection, /\.sidebar-logo img\s*\{[\s\S]*box-shadow: none;[\s\S]*filter: none;/, 'sidebar logo image must use the source neutral image treatment');
assert.match(injection, /\.sidebar \.et-zero-rail-link \.sidebar-initial\s*\{[\s\S]*display: none !important;/, 'expanded rail links must hide their initial markers');
assert.match(injection, /body\.et-zero-sidebar-collapsed \.sidebar \.et-zero-rail-link \.sidebar-initial\s*\{[\s\S]*display: inline-flex !important;/, 'collapsed rail links must restore their initial markers');
assert.doesNotMatch(injection, /\.sidebar-logo\s*\{[^}]*--et-brand-logo-url/, 'sidebar logo must not double-render the logo as a CSS background');
assert.match(injection, /\.sidebar-header-collapsed\s*\{[\s\S]*padding-left: 18px;[\s\S]*padding-right: 18px;/, 'sidebar header collapse spacing must match AppSidebar source');
assert.match(injection, /\.sidebar-brand-collapsed\s*\{[\s\S]*max-width: 0;[\s\S]*transform: translateX\(-4px\);/, 'sidebar brand collapse animation must match AppSidebar source');
assert.match(injection, /class="sidebar-nav(?: scrollbar-hide)?" aria-label="Page sections"/, 'injected rail must use the AppSidebar nav structure');
assert.doesNotMatch(injection, /et-zero-rail-toggle" data-testid="et-zero-rail-toggle/, 'sidebar rail must not render a bottom collapse control');
assert.match(injection, /\.sidebar-link:hover,[\s\S]*background: #f0eee6 !important;[\s\S]*color: #141413 !important;/, 'sidebar hover and active colors must match Sub2API anthropic-section/fg tokens');
assert.match(injection, /\.sidebar \.et-zero-rail-link:hover,[\s\S]*\.sidebar \.et-zero-rail-link\.is-active:hover[\s\S]*background: #f0eee6 !important;[\s\S]*color: #141413 !important;/, 'rail-specific legacy active rules must not override the AppSidebar hover color');
assert.match(injection, /\.sidebar\.et-zero-rail[\s\S]*background: #faf9f5 !important;/, 'sidebar background must match Sub2API anthropic-page token');
assert.match(injection, /body\.et-zero-sidebar-collapsed \.sidebar\.et-zero-rail\s*\{\s*width: 72px;/, 'desktop rail must support the AppSidebar 72px collapsed state');
assert.match(injection, /data-et-sidebar-group="settings"/, 'rail must expose a settings navigation group');
assert.match(injection, /data-et-sidebar-group="other"/, 'rail must expose an other navigation group');
assert.doesNotMatch(injection, /et-zero-sidebar-settings|et-zero-sidebar-other/, 'settings and other links must not use custom wrapper containers');
assert.match(injection, /staticRailSections\.slice\(0, 4\)\.map\(renderStaticRailLink\)/, 'primary links must be emitted directly into the shared AppSidebar section');
assert.match(injection, /staticRailSections\.slice\(4, 7\)\.map\(function \(label, index\)/, 'settings links must be emitted directly into the shared AppSidebar section');
assert.match(injection, /staticRailSections\.slice\(7\)\.map\(function \(label, index\)/, 'other links must be emitted directly into the shared AppSidebar section');
assert.match(injection, /var list = document\.querySelector\('\[data-testid="et-zero-rail-list"\]'\)/, 'rail rebuild must resolve the shared AppSidebar section through its stable locator');
assert.match(injection, /renderStaticRailLink = function \(label, index\)[\s\S]*sidebar-initial/, 'collapsed AppSidebar links must include an initial marker');
assert.match(injection, /class="sidebar-label et-zero-rail-label"/, 'AppSidebar links must use the shared sidebar-label contract');
assert.match(injection, /function syncEtRailCollapsedState\(\)/, 'AppSidebar collapsed classes and ARIA state must be synchronized at runtime');
assert.match(injection, /sidebar-link-collapsed/, 'AppSidebar links must expose the collapsed state class');
assert.match(injection, /sidebar-label-collapsed/, 'AppSidebar labels must expose the collapsed state class');
assert.match(injection, /function scheduleEtRailRefresh\(\)/, 'rail rebuilds must be debounced through a scheduler');
assert.match(injection, /function setupEtSmoothScroll\(\)/, 'smooth scroll setup must be isolated and reusable');
assert.match(injection, /function installEtLenisFallback\(\)/, 'smooth scroll must expose a native adapter when Lenis is unavailable');
assert.match(injection, /function loadEtLenisModule\(\)/, 'Lenis must be loaded through the ESM module build, not only a classic script tag');
assert.match(injection, /function observeEtShellLife\(\)/, 'shell must be watched and restored if the remote app replaces page chrome');
assert.match(injection, /function markEtRuntimeState\(name, value\)/, 'runtime health markers must be mirrored to DOM attributes for live verification');
assert.match(injection, /window\.__edgetunnelLenis\.scrollTo/, 'rail clicks must route through Lenis scrollTo when available');
assert.match(injection, /import\('https:\/\/cdn\.jsdelivr\.net\/npm\/lenis@1\.3\.13\/dist\/lenis\.mjs'\)/, 'Lenis must use the module file that exports a constructor');
assert.match(injection, /observationRoot\.nodeType === Node\.ELEMENT_NODE[\s\S]*shellLifeObserver\.observe\(observationRoot/, 'shell observer must validate and survive body-level rerenders');
assert.match(injection, /markEtRuntimeState\('lenis-mode', 'lenis'\)/, 'live DOM must expose when Lenis is active');
assert.match(injection, /markEtRuntimeState\('shell-life', 'ready'\)/, 'live DOM must expose that shell self-healing is active');
assert.match(injection, /window\.setInterval\(function \(\) \{\n\s+if \(!document\.querySelector\('\.et-zero-shell'\)\) refreshEtShellLife\(\);/, 'shell watchdog must restore a missing sidebar without user action');
assert.match(injection, /list\.dataset\.signature/, 'rail rebuilds must compare a section signature instead of one-shot readiness');
assert.doesNotMatch(injection, /list\.dataset\.ready\s*===\s*'true'/, 'rail must not permanently skip rebuilds after the first render');
assert.doesNotMatch(injection, /getBoundingClientRect\(\)\.top/, 'rail section signatures must not depend on viewport position while scrolling');
assert.match(injection, /sections\.forEach\(function \(section, index\) \{\n\s+if \(!section\.id\) section\.id = 'et-zero-section-' \+ \(index \+ 1\);\n\s+\}\);\n\s+var signature = etSectionSignature\(sections\);/, 'rail section ids must be stabilized before computing the rebuild signature');
assert.match(injection, /dataset\.etDecorated/, 'reveal decoration must be idempotent so shell refreshes do not replay animations');
assert.doesNotMatch(injection, /wrapper:\s*wrapper\s*===\s*window/, 'Lenis must not bind to a stale page-wrapper container');
assert.doesNotMatch(injection, /content:\s*wrapper\s*===\s*window/, 'Lenis must not bind content to page-wrapper.firstElementChild');
assert.doesNotMatch(injection, /section\.scrollIntoView\(\{\s*behavior:/, 'rail anchor clicks should not bypass Lenis with direct smooth scroll');
assert.doesNotMatch(injection, /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/lenis@1\.3\.13\/dist\/lenis\.min\.js"><\/script>/, 'Lenis module build must not be loaded as a classic script only');
assert.doesNotMatch(injection, /\n\.active,\n/, 'theme CSS must not target every global .active element');
assert.doesNotMatch(injection, /html\.dark-mode \.active,\n/, 'dark theme CSS must not target every global .active element');
assert.match(injection, /function ensureEtOciNodePanel\(\)/, 'admin injection must provide a self-healing OCI status panel');
assert.match(injection, /fetch\('\/admin\/oci-node\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'OCI panel must use the authenticated, uncached OCI endpoint');
assert.match(injection, /现有 ACL4SSR 规则/, 'OCI panel must make the existing routing ownership explicit');
assert.doesNotMatch(injection, /data-et-oci-value.*password|password.*data-et-oci-value/, 'OCI status panel must not render the OCI password');
assert.match(injection, /function ensureEtUsagePanel\(\)/, 'admin injection must provide a self-healing usage panel');
assert.match(injection, /fetch\('\/admin\/usage\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'usage panel must use the authenticated, uncached usage endpoint');
assert.match(injection, /OCI 出站/, 'usage panel must distinguish OCI byte usage');
assert.match(injection, /Cloudflare Worker/, 'usage panel must distinguish Cloudflare request usage');
assert.match(injection, /function setEtUsageProgress\(panel, name, used, limit\)/, 'usage panel must render each metric through an independent progress update');
assert.match(injection, /\.et-usage-panel__progress-bar \{[\s\S]*display: block;[\s\S]*transition: width \.28s var\(--et-ease\);/, 'usage progress fills must accept dynamic widths');
assert.match(injection, /percentage\.toFixed\(6\)/, 'usage progress must preserve small non-zero percentages');
assert.match(injection, /data-et-usage-active="true"/, 'small non-zero usage must retain a visible progress marker');
assert.match(injection, /data-et-usage-progress="oci"/, 'usage panel must include a dedicated OCI progress bar');
assert.match(injection, /data-et-usage-progress="cf"/, 'usage panel must include a dedicated Cloudflare progress bar');
assert.match(injection, /data-et-usage-percent/, 'usage panel must expose a visible percentage label for each metric');
assert.match(injection, /background-image: none !important;/, 'usage progress bars must remain solid fills');
assert.match(injection, /var hue = Math\.round\(percentage \* 1\.2\);[\s\S]*setProperty\('background-color', 'hsl\('/, 'usage progress color must be selected as one solid color by balance percentage');
assert.match(injection, /SUBSCRIPTION BALANCE/, 'usage panel must use balance wording');
assert.match(injection, /pageHeader\.insertAdjacentElement\('afterend', panel\)/, 'usage panel must be placed below the KL settings page header');
assert.match(injection, /host\.querySelector\('\.page-header, \.header'\)/, 'usage panel must recognize the upstream KL settings header');
assert.match(injection, /var klHeader = document\.querySelector\('\.card-container > \.header, \.card-container > \.page-header/, 'KL settings header must be identified as the first sidebar section');
assert.match(injection, /var usagePanel = document\.getElementById\('kreeper-usage-panel'\)/, 'usage panel must be available as the second sidebar section');
assert.match(injection, /\[klHeader, usagePanel\]\.forEach\(function \(section\)/, 'sidebar section order must start with KL settings then usage');
assert.match(injection, /staticRailSections = \[[\s\S]*'Kreeproxy设置总览',[\s\S]*'余额'/, 'first sidebar item must be emitted as Kreeproxy overview before runtime section discovery');
assert.match(injection, /\.module-title \.collapse-icon \{[\s\S]*display: inline-block !important;/, 'module collapse controls must remain visible after decorative SVG removal');
assert.match(injection, /\.module-title \.collapse-icon \{[\s\S]*background-color: currentColor !important;[\s\S]*mask:/, 'module collapse controls must use the design-system caret mask');
assert.match(injection, /\.module\.collapsed \.module-title \.collapse-icon \{[\s\S]*transform: translateY\(1px\) rotate\(-90deg\) !important;/, 'module collapse controls must rotate with the Sub2API caret motion');
assert.match(injection, /\.module-title \.collapse-icon \{[\s\S]*transition: transform \.2s ease-in-out !important;/, 'module collapse controls must animate with the Sub2API timing');
assert.match(injection, /::selection \{[\s\S]*background: color-mix\(in srgb, var\(--et-accent-2\) 50%, transparent\) !important;[\s\S]*color: var\(--et-ink\) !important;/, 'text selection must use the website Clay highlight treatment');
assert.match(injection, /body\[data-et-page="admin"\] \.module,\nbody\[data-et-page="admin"\] \.module \*[,\s\S]*animation: none !important;/, 'admin modules must not animate on expand or reveal content with a delay');
assert.match(injection, /function stripEtModuleTitleIcons\(\)/, 'module title icon cleanup must be applied to every upstream module');
assert.match(injection, /value\.replace\(\/\^\\\\s\*\[\^\\\\p\{L\}\\\\p\{N\}\]\*\/u, ''\)/, 'module title icon cleanup must preserve Unicode title text after template escaping');
assert.match(injection, /function disableEtModuleAnimationRuntime\(\)[\s\S]*window\.animateSectionHeight = function \(content, expand\)/, 'upstream height animation must be replaced with immediate module visibility changes');
assert.match(injection, /function stripEtHeaderButtonIcons\(\)/, 'header action labels must remove decorative emoji icons');
assert.match(injection, /if \(button\.textContent !== nextText\) button\.textContent = nextText;/, 'mode label sync must be idempotent before writing button text');
assert.match(injection, /if \(button\.getAttribute\('aria-label'\) !== nextLabel\) button\.setAttribute\('aria-label', nextLabel\);/, 'mode label sync must be idempotent before writing aria labels');
assert.doesNotMatch(injection, /modeObserver[\s\S]*observe\(button,/, 'mode observer must not observe the same button it mutates');
assert.match(injection, /modeObserver\.observe\(card, \{ attributes: true, attributeFilter: \['class'\] \}\)/, 'mode observer must follow the upstream mode class instead of button text mutations');
assert.match(injection, /var observationRoot = document\.documentElement;[\s\S]*observationRoot\.nodeType === Node\.ELEMENT_NODE[\s\S]*shellLifeObserver\.observe\(observationRoot/, 'shell observer must validate its document root before observing');
assert.match(injection, /var nextBody = document\.body;[\s\S]*nextBody\.nodeType !== Node\.ELEMENT_NODE[\s\S]*brandObserver\.observe\(observedEtBody/, 'body observer must validate a current body before observing');
assert.match(injection, /stripEtHeaderButtonIcons\(\);[\s\S]*expandEtNetworkModule\(\);[\s\S]*decorateEtElements\(\);[\s\S]*scheduleEtRailRefresh\(\);/, 'brand and network cleanup must rerun after upstream DOM replacement');
assert.match(injection, /function expandEtNetworkModule\(\)/, 'network information module must have an explicit expanded default state');
assert.match(injection, /function revealEtNetworkValues\(\)[\s\S]*data-raw-value[\s\S]*et-zero-network-visible/, 'network information cards must show resolved values by default');
assert.match(injection, /function observeEtNetworkValues\(\)/, 'network value observer must be installed');
assert.match(injection, /attributeFilter: \['data-raw-value'\]/, 'network value observer must watch asynchronous value population');
assert.match(injection, /observer\.observe\(cards,/, 'network value observer must observe the network cards container');
assert.match(injection, /module\.dataset\.etNetworkModule = 'true'/, 'network information module must expose a stable runtime state marker');
assert.match(injection, /module\.classList\.toggle\('collapsed', !!networkCollapsed\)/, 'network information collapse must synchronize the outer module state');
assert.match(injection, /module\.dataset\.etNetworkUserToggled = 'true'/, 'network information collapse must preserve the user-selected state across refreshes');
assert.match(injection, /document\.addEventListener\('click', function \(event\) \{[\s\S]*closest\('\.module-title'\)/, 'module title clicks must settle expanded content immediately');
assert.match(injection, /--button-bg: var\(--et-fg\)/, 'buttons must use the design-system ink primary base');
assert.match(injection, /\.btn-secondary,[\s\S]*--button-bg: transparent/, 'secondary buttons must use the design-system transparent base');
assert.match(injection, /\.btn-tertiary,[\s\S]*--button-bg: transparent[\s\S]*--button-fg: var\(--et-muted\)/, 'tertiary buttons must use the design-system quiet treatment');
assert.match(injection, /body\[data-et-page="admin"\] \.header-buttons button\.btn[\s\S]*box-shadow: 0 0 0 var\(--button-spacer\)/, 'header buttons must retain the visible design-system ring over upstream rules');
assert.match(injection, /var nextText = simple \? '高级模式' : '简单模式';/, 'mode toggle must use concise advanced/simple labels');
assert.match(injection, /function syncEtModeLabel\(\)/, 'mode toggle label must resync after upstream mode transitions');
assert.match(injection, /function observeEtModeLabel\(\)[\s\S]*modeObserver\.observe\(card,/, 'mode toggle label must follow upstream mode class changes');
assert.match(injection, /\.btn-brand,[\s\S]*--button-bg: var\(--et-accent-2\)/, 'Clay must be limited to explicit brand actions');
assert.match(injection, /transition: color \.1s ease-in-out, background-color \.2s ease-in-out, box-shadow \.2s ease-in-out, opacity \.2s ease-in-out !important;/, 'buttons must use the exact design-system release timing');
assert.doesNotMatch(injection, /--et-control-ease/, 'buttons must not use a custom easing token in place of the design-system timing');
assert.match(injection, /\.network-cards-container \.network-card,\s*\.latency-cards \.latency-card \{[\s\S]*transition: box-shadow 0\.25s ease !important;[\s\S]*\.latency-cards \.latency-card:hover,[\s\S]*box-shadow: 0 8px 28px rgba\(0, 0, 0, \.08\) !important;[\s\S]*transform: none !important;/, 'all eight network test cards must match the Sub2 channel-monitor hover treatment');
assert.match(injection, /\.latency-cards \.latency-card \.latency-card-icon-wrapper,[\s\S]*\.latency-cards \.latency-card:hover \.latency-card-icon-wrapper,[\s\S]*transform: none !important;[\s\S]*transition: none !important;/, 'latency test icons must not rotate or animate on card hover');
assert.match(injection, /\.network-cards-container \.network-card \.network-card-title \.status-indicator \{[\s\S]*width: 8px !important;[\s\S]*height: 8px !important;[\s\S]*border-radius: 50% !important;[\s\S]*background: #22c55e !important;[\s\S]*box-shadow: none !important;/, 'network status points must use compact green default geometry without badge glow');
assert.match(injection, /\.network-cards-container \.network-card \.network-card-title \.status-indicator\.status-success \{[\s\S]*background: #22c55e !important;[\s\S]*border-color: #22c55e !important;/, 'successful network status points must use standard green');
assert.match(injection, /\.network-cards-container \.network-card \.network-card-title \.status-indicator\.status-warning \{[\s\S]*background: #eab308 !important;[\s\S]*border-color: #eab308 !important;/, 'warning network status points must use standard yellow');
assert.match(injection, /\.network-cards-container \.network-card \.network-card-title \.status-indicator\.status-error \{[\s\S]*background: #ef4444 !important;[\s\S]*border-color: #ef4444 !important;/, 'error network status points must use standard red');
assert.match(injection, /\.subscription-link-wrapper \.btn-container \{[\s\S]*display: flex !important;[\s\S]*gap: 12px !important;/, 'subscription QR and copy buttons must keep a visible horizontal gap');
assert.doesNotMatch(injection, /latency-bars|latency-bar|renderEtLatencyBars|animateEtLatencyBars/, 'latency bar chart injection must be removed');
assert.doesNotMatch(injection, /\.latency-cards \.latency-graph-container \.latency-ecg \{[\s\S]*display: none !important;/, 'legacy latency wave graphs must remain available');
assert.doesNotMatch(injection, /et-usage-panel__status/, 'usage panel must not render the removed updated badge');
assert.match(injection, /\.et-oci-node-panel\[data-et-oci-state="enabled"\] \.et-oci-node-panel__status[\s\S]*background: var\(--et-green\);[\s\S]*color: var\(--et-surface\);/, 'enabled OCI status must use the reversed green treatment');
assert.match(injection, /button::before,[\s\S]*button::after,[\s\S]*display: none !important;/, 'button pseudo-dot decorations must be removed');
assert.match(injection, /\.header-buttons \.btn-mode-toggle[\s\S]*--button-bg: var\(--et-accent-2\)/, 'mode toggle must use the Clay filled treatment');
assert.match(injection, /\.header-buttons \.btn-reset[\s\S]*--button-bg: transparent[\s\S]*--button-fg: var\(--et-muted\)/, 'reset action must use the quiet outlined treatment');
assert.match(injection, /\.btn-qrcode,[\s\S]*\.subscription-link-wrapper \.btn-primary,[\s\S]*\.btn-chain-proxy,[\s\S]*#exploreHTTPSBtn[\s\S]*--button-bg: transparent[\s\S]*--button-border: var\(--et-line-strong\)/, 'marked secondary controls must share the quiet outlined treatment');
assert.match(injection, /\.header-buttons \.btn-primary:not\(\.btn-reset\)[\s\S]*--button-bg: transparent/, 'logout must use the quiet tertiary treatment');
assert.match(injection, /body\[data-et-page="admin"\] \.card-container,[\s\S]*border-radius: var\(--et-radius-card\) !important;/, 'KL settings page modules must retain rounded corners');
assert.match(injection, /\.card-container \.module-title > svg,[\s\S]*display: none !important;/, 'decorative colored module SVG icons must be removed from the main page');
assert.match(injection, /data-et-usage-oci-node/, 'OCI node facts must be contained within the usage panel');
assert.match(injection, /<details class="et-usage-panel__config">/, 'Cloudflare statistics configuration must be collapsed by default');
assert.match(injection, /\.et-usage-panel__config-summary::after \{[\s\S]*width: 18px;[\s\S]*-webkit-mask:/, 'Cloudflare statistics configuration must use the shared caret icon');
assert.match(injection, /十进制 TB 月度余额[\s\S]*约 9\.09 TiB/, 'OCI balance wording must explain decimal TB versus client TiB display');
assert.match(injection, /var hue = Math\.round\(percentage \* 1\.2\);[\s\S]*setProperty\('background-color',[\s\S]*'important'\)/, 'usage balance bars must use a solid runtime color from red to green');
assert.match(injection, /document\.visibilityState === 'hidden'[\s\S]*window\.setInterval\(refresh, 30000\)[\s\S]*visibilitychange/, 'admin balance must refresh every 30 seconds while visible and refresh when returning to the foreground');
assert.match(injection, /#cfUsageModule\s*\{\s*display: none !important;/, 'the standalone upstream Cloudflare progress module must be hidden');
assert.match(injection, /const 前端注入PendingScript = `<script>[\s\S]*shift5-route-transition-pending/, 'Shift5 pending gate must be installed before first paint');
assert.match(injection, /\.shift5-route-transition\s*\{[\s\S]*z-index: 9999[\s\S]*background: var\(--et-bg\)/, 'Shift5 overlay must cover the viewport with the page surface');
assert.match(injection, /block\.animate\(\[\{ clipPath: 'inset\(0 0 100% 0\)' \}[\s\S]*duration: 1600[\s\S]*cubic-bezier\(\.16,1,\.3,1\)/, 'Shift5 blocks must use the website clip-path timing contract');
assert.match(injection, /if \(style\.display === 'none'\) return false;\s*return shift5Root\.classList\.contains\('shift5-route-transition-pending'\) \|\| style\.visibility !== 'hidden';/, 'Shift5 must not filter pending-gated blocks before the reveal starts');
assert.match(injection, /node\.animate\(\[\{ transform: 'translateY\(100%\)', opacity: 0 \}[\s\S]*delay: 280/, 'Shift5 content must rise in with the website timing contract');
assert.match(injection, /startEtShift5Leave\(url\.href\)/, 'same-origin page links must use the Shift5 leave transition');
assert.match(injection, /event\.button != null && event\.button !== 0/, 'route transitions must allow keyboard or programmatic clicks without a button value while ignoring non-primary pointers');
assert.match(injection, /function runEtShift5ModeTransition\(\)/, 'mode changes must use the Shift5 transition');
assert.match(injection, /window\.toggleUserMode = function \(\) \{ runEtShift5ModeTransition\(\); \}/, 'mode button must be wired to the Shift5 transition');
assert.match(injection, /html\.shift5-route-transition-pending body > [*]:not\(#edgetunnel-zero-shell\):not\(\.shift5-route-transition\)/, 'pending gate must hide page content until reveal');
assert.match(injection, /body\[data-et-page="login"\] \.sidebar,[\s\S]*display: none !important;/, 'login page must not expose the sidebar');
assert.match(injection, /body\[data-et-page="login"\] \.et-zero-shell\s*\{\s*display: none !important;/, 'login shell must remain hidden');
assert.match(injection, /function syncEtOverviewTitle\(root\)[\s\S]*Kreeproxy设置总览/, 'admin page title must match the first sidebar label exactly');
assert.match(injection, /#pageTitle::after \{\s*content: none !important;/, 'admin overview title must not add a decorative suffix that differs from the sidebar label');
assert.match(injection, /\.et-oci-node-panel__head \{[\s\S]*flex-direction: row;[\s\S]*justify-content: space-between;/, 'OCI status must remain aligned to the panel header right edge on mobile');
assert.match(injection, /var selectors = '\.header-buttons button, #modeToggleBtn, \.btn-reset, \.btn-qrcode, \.btn-all-logs, \.btn-ech-help, \.btn-notification-config, \.btn-clear-config, \.module button'/, 'ECH and notification buttons must share icon cleanup');
assert.match(injection, /body\[data-et-page="admin"\] \.btn-all-logs\s*\{[\s\S]*background: transparent !important;[\s\S]*text-decoration: underline !important;/, 'all logs must use the design-system underlined text action');
assert.match(injection, /body\[data-et-page="admin"\] \.header-buttons \.btn-mode-toggle\s*\{[\s\S]*--button-bg: var\(--et-accent-2\)[\s\S]*box-shadow: 0 0 0 var\(--button-spacer\)/, 'mode button must use the complete Clay button contract');
assert.match(injection, /function installEtModeTransitionHook\(\)[\s\S]*document\.addEventListener\('click'/, 'mode hook must intercept the upstream mode click before its legacy transition');
assert.match(injection, /if \(card && card\.classList\.contains\('simple-mode'\) && node\.classList\.contains\('advanced-module'\)\) return false;/, 'sidebar and Shift5 blocks must hide advanced routes in simple mode');
assert.match(injection, /body\[data-et-page="admin"\] \.page-wrapper,[\s\S]*background: var\(--et-surface\) !important;[\s\S]*box-shadow: none !important;/, 'admin right-side components must share one Sub2API-like surface');
assert.match(injection, /body\[data-et-page="admin"\] \.module,[\s\S]*border-width: 0 0 1px !important;/, 'admin component hierarchy must be separated by rules instead of white cards');
assert.doesNotMatch(injection, /et-zero-rail-index' \+ String\(index \+ 1\)/, 'sidebar navigation must not prepend numbered icon-like markers');
assert.match(injection, /fetch\('\/admin\/cf-usage-config\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'usage panel must read only the masked Cloudflare usage configuration');
assert.match(injection, /fetch\('\/admin\/cf\.json', \{ method: 'POST'/, 'usage panel must save Cloudflare usage credentials through the authenticated endpoint');
assert.match(injection, /tokenInput\.value = ''/, 'Cloudflare usage token must be cleared from the form after saving');
assert.match(injection, /function patchEtOnlineOptimizeLibrary\(\)/, 'online optimizer must patch the upstream IP library list');
assert.doesNotMatch(injection, /ensureEtNodeCards|et-node-card-view|data-et-node-action/, 'custom node editor must remain the upstream display and test surface');
assert.match(injection, /\.sidebar\.et-zero-rail \.sidebar-footer,[\s\S]*\.sidebar\.et-zero-rail \.et-zero-rail-toggle\s*\{\s*display: none !important;/, 'sidebar footer collapse control must be removed at every viewport');
assert.match(injection, /\.et-zero-mobile-toggle\s*\{[\s\S]*width: 44px;[\s\S]*background: transparent !important;[\s\S]*box-shadow: none !important;/, 'mobile rail toggle must use the Sub2API transparent 44px hit area');
assert.match(injection, /mobileToggle\.innerHTML = '<svg aria-hidden="true" fill="none" viewBox="0 0 32 32"[\s\S]*stroke-dasharray="12 63"/, 'mobile rail toggle must use the Sub2API AppHeader menu glyph');
assert.match(injection, /body\.et-zero-mobile-open \.et-zero-mobile-toggle\s*\{[\s\S]*visibility: hidden;[\s\S]*pointer-events: none;/, 'open mobile drawer must leave the Sub2-style sidebar logo unobstructed');
assert.match(injection, /function removeEtDeprecatedControls\(\)[\s\S]*#themeToggle[\s\S]*scrollToTop/, 'theme and back-to-top controls must be removed from the admin footer');
assert.match(injection, /function attachEtBrandHomeLinks\(\)[\s\S]*document\.querySelectorAll\('\.sidebar-home-link'\)[\s\S]*nativeEtScrollTo\(0, \{ root: getEtScrollRoot\(\), immediate: true \}\)/, 'only the sidebar logo must provide the back-to-top action');
assert.match(injection, /#subCustomEditor\s*\{[\s\S]*border: 1px solid var\(--et-sand\) !important;[\s\S]*border-radius: 8px !important;/, 'custom editor must use one outer frame');
assert.match(injection, /#subCustomEditor textarea\s*\{[\s\S]*border: 0 !important;[\s\S]*border-radius: 0 !important;/, 'custom editor textarea must not add a nested border');
assert.match(injection, /#subCustomEditor \.gutter\s*\{[\s\S]*margin: -1px 0 -1px -1px !important;[\s\S]*border-radius: 8px 0 0 8px !important;[\s\S]*background: var\(--et-ink\) !important;/, 'custom editor gutter must fill the frame with flush rounded corners');
assert.match(injection, /反代优选列表 v4/, 'online optimizer must expose the restored reverse-proxy IP library');
assert.match(injection, /https:\/\/raw\.githubusercontent\.com\/cmliu\/ACL4SSR\/main\/baipiao\.txt/, 'reverse-proxy IP library must use the baipiao source');
assert.match(source, /const ECHLINK参数 = '';/, 'direct mixed links must omit the incompatible ECH URI hint for optimized IPs');
