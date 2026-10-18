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
const embeddedScript = [...template.innerHTML.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
let onEmbeddedReady, onEmbeddedHide, observedEmbeddedBody, disconnectedEmbedded = false;
const embeddedDocument = { readyState: 'loading', body: null, documentElement: { setAttribute() {} },
  querySelector: () => null, addEventListener(name, handler) { if (name === 'DOMContentLoaded') onEmbeddedReady = handler; } };
vm.runInNewContext(embeddedScript, { document: embeddedDocument, requestAnimationFrame: callback => callback(),
  MutationObserver: class { observe(node) { assert.ok(node, 'never observe a null iframe body'); observedEmbeddedBody = node; } disconnect() { disconnectedEmbedded = true; } },
  window: { addEventListener(name, handler) { if (name === 'pagehide') onEmbeddedHide = handler; } } });
assert.equal(observedEmbeddedBody, undefined, 'iframe waits until its body exists');
embeddedDocument.body = { setAttribute() {} }; onEmbeddedReady();
assert.equal(observedEmbeddedBody, embeddedDocument.body);
onEmbeddedHide(); assert.equal(disconnectedEmbedded, true, 'iframe teardown releases its observer');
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

// 普通弧边：执行真实分类循环，覆盖用户标注、弹窗、禁用保存、删除和iframe主动作。
const actionStart = runtime.indexOf("document.querySelectorAll('.btn,.et-usage-panel__button");
const actionEnd = runtime.indexOf('// 加载反馈：只在原登录', actionStart);
const buttons = ['modeToggleBtn', 'copy-node', 'apiOptimizeBtn', 'saveSubBtn', 'loginBtn', 'networkWarningConfirmBtn', 'clear-config', 'iframe-primary'].map(id => ({
  id, disabled: id === 'saveSubBtn', handler: () => {}, attributes: { 'data-kds-button': 'highlight' },
  getAttribute(name) { return this.attributes[name]; }, setAttribute(name, value) { this.attributes[name] = value; }
}));
const handlers = buttons.map(button => button.handler);
vm.runInNewContext(runtime.slice(actionStart, actionEnd), { document: { querySelectorAll: () => buttons } });
for (const [index, button] of buttons.entries()) {
  assert.equal(button.attributes['data-kds-button'], button.id === 'modeToggleBtn' ? 'emphasis' : 'arc', button.id);
  assert.equal(button.handler, handlers[index], 'presentation must not replace handlers');
}
assert.equal(buttons[3].disabled, true, 'disabled save remains disabled');

// 侧栏：叶子匹配、分类匹配、无结果、恢复与简单模式业务隐藏互不混淆。
const filterStart = runtime.indexOf('function filterEtRail()');
const filterEnd = runtime.indexOf('function attachEtRailFilter()', filterStart);
const input = { value: '' }, empty = {}, list = {}, key = {};
const group = { textContent: '配置', dataset: { etGroupStart: '1', etGroupEnd: '3' } };
const filterLinks = ['概览', '优选订阅', 'ECH', '隐藏模块'].map((textContent, index) => ({ textContent, hidden: false, getAttribute() { return ''; }, dataset: { etSectionHidden: String(index === 3) } }));
const nav = {
  querySelector: selector => ({ '.sidebar-filter input': input, '.sidebar-search-empty': empty, '[data-testid="et-zero-rail-list"]': list, '.sidebar-filter kbd': key })[selector],
  querySelectorAll: selector => selector === '.et-zero-rail-link' ? filterLinks : [group]
};
const filterContext = { document: { querySelector: () => nav } };
vm.runInNewContext(runtime.slice(filterStart, filterEnd) + ';globalThis.filter=filterEtRail', filterContext);
input.value = 'ECH'; filterContext.filter();
assert.deepEqual(filterLinks.map(link => link.hidden), [true, true, false, true]);
assert.equal(group.hidden, false);
input.value = '配置'; filterContext.filter();
assert.deepEqual(filterLinks.map(link => link.hidden), [true, false, false, true]);
input.value = '无匹配'; filterContext.filter();
assert.equal(empty.hidden, false); assert.equal(list.hidden, true); assert.equal(group.hidden, true);
input.value = ''; filterContext.filter();
assert.deepEqual(filterLinks.map(link => link.hidden), [false, false, false, true]);
assert.equal(list.hidden, false); assert.equal(key.hidden, false);
console.log('Neutral action classification, disabled/handler preservation and sidebar filtering passed');

const activeStart = runtime.indexOf('function syncEtRailActive()');
const activeEnd = runtime.indexOf('var etRailScrollFrame', activeStart);
const sectionsForSpy = [90, 230, 600].map(top => ({ top, getBoundingClientRect() { return { top: this.top }; } }));
const spyLinks = sectionsForSpy.map(() => ({
  active: false, current: null,
  classList: { toggle() {} }, setAttribute(name, value) { this.current = value; }, removeAttribute() { this.current = null; }
}));
const spyWindow = { scrollY: 0, innerHeight: 816 };
const spyContext = { window: spyWindow, visibleEtSection: () => true, collectEtSections: () => sectionsForSpy,
  document: { documentElement: { scrollHeight: 2000 }, querySelector: () => null, querySelectorAll: () => spyLinks } };
vm.runInNewContext(runtime.slice(activeStart, activeEnd) + ';globalThis.sync=syncEtRailActive', spyContext);
spyContext.sync();
assert.equal(spyLinks[0].current, 'location', 'page top selects overview, not the taller balance card');
sectionsForSpy[0].top = -500; sectionsForSpy[1].top = -350; sectionsForSpy[2].top = 20; spyWindow.scrollY = 580;
spyContext.sync(); assert.equal(spyLinks[2].current, 'location', 'reading start follows actual section geometry');
spyWindow.scrollY = 1184; sectionsForSpy[2].top = 600;
spyContext.sync(); assert.equal(spyLinks[2].current, 'location', 'bottom selects final section even when its heading cannot reach top');
console.log('Sidebar current-section reading origin and page-bottom behavior passed');
