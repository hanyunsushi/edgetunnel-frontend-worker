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
	'data-testid="et-zero-rail-toggle"',
	'data-testid="et-zero-rail"',
	'data-testid="et-zero-rail-list"',
	'data-testid="et-zero-side-index"',
	"link.setAttribute('data-testid', 'et-zero-rail-link-' + (index + 1))"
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

assert.match(injection, /--et-ikb:\s*#002FA7/, 'IKB brand color must remain the theme variable');
assert.match(injection, /id="edgetunnel-creeper-co-theme"/, 'theme style id must remain stable');
assert.match(injection, /edgetunnel-frontend-injection/, 'injection marker must remain stable');
assert.match(injection, /Creeper &amp; Ladders|Creeper & Ladders/, 'brand text must remain present');
assert.doesNotMatch(injection, /\n\.active,\n/, 'theme CSS must not target every global .active element');
assert.doesNotMatch(injection, /html\.dark-mode \.active,\n/, 'dark theme CSS must not target every global .active element');
