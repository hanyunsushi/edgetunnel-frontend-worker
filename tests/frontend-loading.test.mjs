import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../_worker.js', import.meta.url), 'utf8');
const start = source.indexOf('async function 注入前端页面');
const end = source.indexOf('//////////////////////////////////////////////////////HTML伪装页面', start);
const context = { Response, Headers, Version: '2026-08-11' };
vm.runInNewContext(source.slice(start, end) + ';globalThis.inject=注入前端页面', context);
const rendered = await (await context.inject(new Response('<html><head></head><body></body></html>', { headers: { 'Content-Type': 'text/html' } }))).text();
const scripts = [...rendered.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
for (const script of scripts) new vm.Script(script); // Outer Worker syntax alone cannot catch broken generated JS.
const pendingScript = scripts[0];
const calls = [];
let resolveRequest;
const originalResponse = new Response('{"ready":true}', { headers: { 'Content-Type': 'application/json' } });
const nativeFetch = (...args) => { calls.push(args); return new Promise(resolve => { resolveRequest = resolve; }); };
const classes = new Set();
let watchdog;
const window = { fetch: nativeFetch, setTimeout: callback => { watchdog = callback; } };
const head = { window, URL, Set, Promise, location: { href: 'https://example.test/admin', origin: 'https://example.test' }, document: { documentElement: { classList: { add: name => classes.add(name), remove: name => classes.delete(name) } } } };
vm.runInNewContext(pendingScript, head);
assert.ok(classes.has('shift5-route-transition-pending'));
const options = { headers: { 'X-Test': 'unchanged' } };
const responsePromise = window.fetch('/admin/config.json?test', options);
assert.equal(calls[0][0], '/admin/config.json?test');
assert.equal(calls[0][1], options, 'tracker must forward original options by identity');
assert.equal(window.__kdsPageRequests.pending.size, 1, 'slow request keeps preparing');
window.__kdsReadyRuntime = true;
watchdog();
assert.ok(classes.has('shift5-route-transition-pending'), 'watchdog must not reveal unfinished data');
resolveRequest(originalResponse);
assert.equal(await responsePromise, originalResponse, 'do not replace the original business response');
await Promise.all(Array.from(window.__kdsPageRequests.pending));
await Promise.resolve();
assert.equal(window.__kdsPageRequests.pending.size, 0);
window.fetch('/admin/config.json', { method: 'POST', body: 'unchanged' });
assert.equal(window.__kdsPageRequests.pending.size, 0, 'writes are never tracked or wrapped');
window.__kdsPageRequests.restore();
assert.equal(window.fetch, nativeFetch, 'global fetch must be restored');
for (const name of ['inter.ttf', 'courier-prime.ttf', 'courier-prime-bold.ttf']) {
  const bytes = await readFile(new URL('../public/__kreeper-fonts/' + name, import.meta.url));
  assert.equal(bytes.readUInt32BE(0), 0x00010000, `${name} must be a real TTF`);
}
console.log('Rendered script, initial readiness, original request/response identity and real font assets passed');
const runtime = scripts[1];
const patchStart = runtime.indexOf('function patchEtOnlineOptimizeLibrary');
const patchEnd = runtime.indexOf('\n\tpatchEtOnlineOptimizeLibrary();', patchStart);
const template = { innerHTML: '<main>fixture</main><script>const IP_LIBRARIES = [];</script>', dataset: {} };
const patchContext = {
  document: { body: {}, getElementById: id => id === 'onlineOptimizeTemplate' ? template : { textContent: ':root{--kds-bg:#fff}' } },
  applyEtDesignSystem: function applyEtDesignSystem() {}
};
vm.runInNewContext(runtime.slice(patchStart, patchEnd) + ';patchEtOnlineOptimizeLibrary();', patchContext);
assert.ok(template.innerHTML.includes('<style data-kds-embedded-style>'), 'HTML template fragments have no head/body but still require real theme insertion');
assert.ok(template.innerHTML.includes('setAttribute("data-kds-embedded"'), 'iframe must activate its own theme scope');
for (const match of template.innerHTML.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
console.log('Headless template fragment theme insertion passed');
const collectStart = runtime.indexOf('function collectEtSections');
const collectEnd = runtime.indexOf('\n\tfunction etSectionSignature', collectStart);
const header = { id: 'header' }, network = { id: 'network' }, links = { id: 'links' };
let usage = null;
const sectionContext = { document: { querySelector: () => header, getElementById: () => usage, querySelectorAll: () => [{ id: 'cfUsageModule' }, network, links] } };
vm.runInNewContext(runtime.slice(collectStart, collectEnd) + ';globalThis.collect=collectEtSections', sectionContext);
assert.equal(sectionContext.collect()[1], null, 'missing usage must keep its slot, not shift the following links');
assert.equal(sectionContext.collect()[2], network);
usage = { id: 'usage' };
assert.equal(sectionContext.collect()[2], network, 'async usage insertion must not remap the network link');
console.log('Stable section slots before/after asynchronous usage insertion passed');
