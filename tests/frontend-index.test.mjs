import assert from 'node:assert/strict';
import { readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexDir = resolve(repoRoot, '.frontend-index');

await rm(indexDir, { recursive: true, force: true });
const result = spawnSync(process.execPath, ['tools/build-frontend-index.mjs'], {
	cwd: repoRoot,
	encoding: 'utf8'
});

assert.equal(result.status, 0, result.stderr || result.stdout);

const registry = JSON.parse(await readFile(resolve(indexDir, 'frontend-index.json'), 'utf8'));
const injectedRoutes = registry.routeMap
	.filter((entry) => entry.frontendInjection)
	.map((entry) => entry.route)
	.sort();

assert.deepEqual(injectedRoutes, ['/admin', '/login']);
assert.ok(registry.testidRegistry.localInjectedLocators.includes('et-zero-shell'));
assert.ok(registry.testidRegistry.localInjectedLocators.includes('et-zero-rail-link-<index>'));
assert.equal(registry.sourceGuards.proxyControlHookMentionsInInjection.length, 0);
