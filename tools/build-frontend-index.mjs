import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { readFileSync } from 'node:fs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const workerPath = resolve(repoRoot, '_worker.js');
const outDir = resolve(repoRoot, '.frontend-index');
const source = readFileSync(workerPath, 'utf8');

function unique(matches) {
	return [...new Set(matches)].sort((a, b) => a.localeCompare(b));
}

function collectAll(regex, mapper = (match) => match[1]) {
	const results = [];
	let match;
	while ((match = regex.exec(source))) results.push(mapper(match));
	return results;
}

function countAll(regex) {
	return collectAll(regex, () => true).length;
}

const routeCandidates = unique([
	...collectAll(/case\s+'([^']+)'\s*:/g),
	...collectAll(/访问路径\s*===\s*'([^']+)'/g).map((route) => '/' + route.replace(/^\/+/, '')),
	...collectAll(/访问路径\.startsWith\('([^']+)\/'\)/g).map((route) => '/' + route.replace(/^\/+/, ''))
]);

const routeMap = routeCandidates.map((route) => ({
	route,
	frontendInjection: route === '/login' || route === '/admin'
}));

const injectedRoutes = collectAll(/注入前端页面\([^,]+,\s*'([^']+)'\)/g);
const classNames = unique(collectAll(/\.([a-zA-Z][a-zA-Z0-9_-]*)(?=[\s,{:#.>])/g));
const testIds = unique([
	...collectAll(/data-testid=["']([^"']+)["']/g),
	...collectAll(/setAttribute\(["']data-testid["'],\s*["']([^"']+)["']\)/g),
	...collectAll(/setAttribute\(["']data-testid["'],\s*["']([^"']+)["']\s*\+\s*\([^)]*index[^)]*\)\)/g, (match) => `${match[1]}<index>`)
]);
const cssVariables = unique(collectAll(/--(et-[a-z0-9-]+)\s*:/g));

const interactionSelectors = [
	{ selector: 'button', count: countAll(/\bbutton\b/g) },
	{ selector: 'a[href]', count: countAll(/\.href\s*=|<a\b[^>]*href=/g) },
	{ selector: 'input', count: countAll(/\binput\b/g) },
	{ selector: 'select', count: countAll(/\bselect\b/g) },
	{ selector: 'textarea', count: countAll(/\btextarea\b/g) },
	{ selector: 'role="button"', count: countAll(/role=["']button["']/g) }
];

const localInjectedLocators = testIds.filter((id) => id.startsWith('et-zero-'));
const guardSummary = {
	hasThemeStyleId: source.includes('id="edgetunnel-creeper-co-theme"'),
	hasInjectionMarker: source.includes('edgetunnel-frontend-injection'),
	hasBrandColor: source.includes('--et-ikb: #002FA7'),
	localInjectedLocatorCount: localInjectedLocators.length,
	proxyControlHookMentionsInInjection: collectAll(
		/(installEtProxyGlobalGuard|enableEtGlobalProxySelection|confirmProxyAddress|confirmSelectProxy|globalSocks5|proxyMode|proxyProtocol)/g,
		(match) => match[1]
	)
};

const registry = {
	generatedAt: new Date().toISOString(),
	worker: '_worker.js',
	routeMap,
	injectedRoutes,
	componentMap: {
		injectionFunction: '注入前端页面',
		themeStyleId: 'edgetunnel-creeper-co-theme',
		shellId: 'edgetunnel-zero-shell',
		brandName: 'Creeper & Ladders'
	},
	classXref: {
		count: classNames.length,
		classes: classNames
	},
	testidRegistry: {
		count: testIds.length,
		testIds,
		localInjectedLocators
	},
	interactionElementStats: interactionSelectors,
	sourceGuards: guardSummary
};

await mkdir(outDir, { recursive: true });
await writeFile(resolve(outDir, 'frontend-index.json'), JSON.stringify(registry, null, 2) + '\n');

const markdown = [
	'# Frontend Index',
	'',
	'Generated from `_worker.js`. This directory is local analysis output and is not a runtime dependency.',
	'',
	'## Routes',
	'',
	...routeMap.map((entry) => `- \`${entry.route}\`${entry.frontendInjection ? ' -> `注入前端页面(...)`' : ''}`),
	'',
	'## Injected Locators',
	'',
	...localInjectedLocators.map((id) => `- \`${id}\``),
	'',
	'## Source Guards',
	'',
	`- Theme style id: ${guardSummary.hasThemeStyleId ? 'present' : 'missing'}`,
	`- Injection marker: ${guardSummary.hasInjectionMarker ? 'present' : 'missing'}`,
	`- IKB brand color: ${guardSummary.hasBrandColor ? 'present' : 'missing'}`,
	`- Proxy-control hook mentions in injection: ${guardSummary.proxyControlHookMentionsInInjection.length}`
].join('\n');

await writeFile(resolve(outDir, 'README.md'), markdown + '\n');

console.log(`frontend index written to ${outDir}`);
