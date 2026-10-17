import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(resolve(repoRoot, '_worker.js'), 'utf8');
const injectionStart = source.indexOf('async function 注入前端页面');
const injectionEnd = source.indexOf('//////////////////////////////////////////////////////HTML伪装页面', injectionStart);
assert.notEqual(injectionStart, -1, 'frontend injection function must exist');
assert.notEqual(injectionEnd, -1, 'frontend injection boundary must exist');
const injection = source.slice(injectionStart, injectionEnd);
const cssStart = injection.indexOf('<style id="edgetunnel-kreeper-co-theme">') + '<style id="edgetunnel-kreeper-co-theme">'.length;
const cssEnd = injection.indexOf('</style>', cssStart);
assert.ok(cssStart > 0 && cssEnd > cssStart, 'KDS stylesheet must be injected once');

const css = injection.slice(cssStart, cssEnd);
for (const [pattern, message] of [
  [/--kds-bg:\s*#fff/, 'KDS page white token must be present'],
  [/--kds-card:\s*#fafafa/, 'KDS first-level module surface must be light gray'],
  [/--kds-surface:\s*#fff/, 'KDS nested module surface must be white'],
  [/--kds-accent:\s*#007aff/, 'KDS Apple blue semantic token must be present'],
  [/--kds-warning:\s*#ff9500/, 'KDS warning semantic token must be present'],
  [/--kds-danger:\s*#ff3b30/, 'KDS danger semantic token must be present'],
  [/--et-font-sans: "Inter"/, 'English body font must use Inter'],
  [/font-family: "Resource Han Rounded CN"/, 'Chinese body font must use Resource Han Rounded CN'],
  [/--et-font-serif: "Fraunces","Source Han Serif SC",serif/, 'heading role must use the KDS English and Chinese heading fonts'],
  [/--et-font-mono: "Courier Prime"/, 'numeric and code role must use a named monospace font'],
  [/min-height:32px !important/, 'desktop controls must use the 32px KDS button geometry'],
  [/body\.et-zero-sidebar-collapsed \.sidebar\.et-zero-rail \{ width:72px !important; \}/, 'collapsed sidebar must use the 72px KDS rail width'],
  [/width:264px !important/, 'expanded sidebar must use the 264px KDS width'],
  [/@media \(max-width:768px\)/, 'layout must define narrow viewport behavior'],
  [/@media \(max-width:480px\)[\s\S]*font-size:16px !important[\s\S]*min-height:44px !important/, 'phone inputs and touch targets must meet KDS minimums'],
  [/\.module,[\s\S]*background:var\(--kds-surface\) !important/, 'nested settings modules must use white KDS surfaces'],
  [/\.card-container[\s\S]*background:var\(--kds-card\) !important/, 'primary page container must use the KDS first-level surface'],
]) {
  assert.match(css, pattern, message);
}
for (const forbidden of ['#f5f4ed', '#c96442', '#d97757', 'Smiley Sans Body', '--et-terracotta']) {
  assert.ok(!css.includes(forbidden), 'retired paper/terracotta styling must not remain: ' + forbidden);
}
assert.ok(!/html\.dark-mode \.(active|active\s*,)/.test(css), 'theme must not recolor every global active state');
assert.match(injection, /id="edgetunnel-kreeper-co-theme"/, 'theme style locator must remain stable');
assert.match(injection, /brandText = 'KreepEdge'/, 'existing public brand presentation must remain');
assert.match(injection, /function ensureEtShell\(\)/, 'existing navigation shell restoration must remain');
assert.match(injection, /function rebuildEtRail\(\)/, 'existing section navigation must remain');
assert.match(injection, /fetch\('\/admin\/usage\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'Cloudflare usage panel must keep the authenticated usage endpoint');
assert.match(injection, /fetch\('\/admin\/cf-usage-config\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'usage configuration must remain masked on read');
assert.match(injection, /fetch\('\/admin\/cf\.json', \{ method: 'POST'/, 'usage configuration must keep the existing authenticated save endpoint');
assert.match(injection, /function patchEtOnlineOptimizeLibrary\(\)/, 'the existing online optimizer compatibility library must remain');
assert.match(injection, /https:\/\/raw\.githubusercontent\.com\/cmliu\/ACL4SSR\/main\/baipiao\.txt/, 'the reverse-proxy optimizer source must remain unchanged');
for (const forbiddenHook of ['saveProxy', 'confirmProxyAddress', 'confirmSelectProxy', 'markModified', 'saveSub', 'saveOptimizeResults']) {
  assert.doesNotMatch(injection, new RegExp(forbiddenHook), 'injection must not intercept upstream business handler: ' + forbiddenHook);
}
assert.doesNotMatch(injection, /\/admin\/oci-node\.json|\/oci-usage|OCI 节点|OCI 出站/, 'admin view must not add retired OCI paths or data');
console.log('Frontend injection contract tests passed');
