import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function loadWorkerSource() {
	if (process.env.WORKER_SOURCE_REF) {
		return execFileSync('git', ['show', `${process.env.WORKER_SOURCE_REF}:_worker.js`], {
			cwd: repoRoot,
			encoding: 'utf8'
		});
	}
	if (process.env.WORKER_SOURCE) return readFile(process.env.WORKER_SOURCE, 'utf8');
	return readFile(resolve(repoRoot, '_worker.js'), 'utf8');
}

const source = await loadWorkerSource();
const runnableSource = source
	.replace('export default {', 'globalThis.__workerDefault = {')
	.concat('\nglobalThis.__testAPI = { 读取config_JSON, 注入前端页面, 校验Edge用户UUID };\n');

const context = {
	console,
	performance,
	TextEncoder,
	TextDecoder,
	URL,
	URLSearchParams,
	Response,
	Headers,
	Request,
	FormData,
	Blob,
	AbortController,
	atob,
	btoa,
	setTimeout,
	clearTimeout,
	crypto: {
		getRandomValues: webcrypto.getRandomValues.bind(webcrypto),
		randomUUID: webcrypto.randomUUID.bind(webcrypto),
		 subtle: {
			importKey: webcrypto.subtle.importKey.bind(webcrypto.subtle),
			sign: webcrypto.subtle.sign.bind(webcrypto.subtle),
			digest: async (algorithm, data) => {
				const name = typeof algorithm === 'string' ? algorithm : algorithm?.name;
				if (String(name).toUpperCase() === 'MD5') {
					return createHash('md5').update(Buffer.from(data)).digest();
				}
				return webcrypto.subtle.digest(algorithm, data);
			}
		}
	},
	fetch: async (input) => {
		throw new Error(`unexpected network request in worker behavior test: ${input}`);
	}
};

vm.runInNewContext(runnableSource, context, { filename: '_worker.js' });

const proxyTemplates = {
	PROXYIP: 'proxyip={{IP:PORT}}',
	SOCKS5: {
		全局: 'socks5://{{IP:PORT}}',
		标准: 'socks5={{IP:PORT}}'
	},
	HTTP: {
		全局: 'http://{{IP:PORT}}',
		标准: 'http={{IP:PORT}}'
	},
	HTTPS: {
		全局: 'https://{{IP:PORT}}',
		标准: 'https={{IP:PORT}}'
	},
	TURN: {
		全局: 'turn://{{IP:PORT}}',
		标准: 'turn={{IP:PORT}}'
	},
	SSTP: {
		全局: 'sstp://{{IP:PORT}}',
		标准: 'sstp={{IP:PORT}}'
	}
};

function makeConfig({ globalProxy = false } = {}) {
	return {
		TIME: '2026-05-26T00:00:00.000Z',
		HOST: 'creeperxladders.pages.dev',
		HOSTS: ['creeperxladders.pages.dev'],
		UUID: '00000000-0000-4000-8000-000000000000',
		PATH: '/',
		协议类型: 'vless',
		传输协议: 'ws',
		gRPC模式: 'gun',
		gRPCUserAgent: 'RegressionTest/1.0',
		跳过证书验证: false,
		启用0RTT: false,
		TLS分片: null,
		随机路径: false,
		ECH: false,
		ECHConfig: {
			DNS: 'https://dns.alidns.com/dns-query',
			SNI: 'cloudflare-ech.com'
		},
		SS: {
			加密方式: 'aes-128-gcm',
			TLS: true
		},
		Fingerprint: 'chrome',
		优选订阅生成: {
			local: true,
			本地IP库: {
				随机IP: true,
				随机数量: 16,
				指定端口: -1
			},
			SUB: null,
			SUBNAME: 'KreepEdge',
			SUBUpdateTime: 3,
			TOKEN: 'test-token'
		},
		订阅转换配置: {
			SUBAPI: 'https://example.invalid',
			SUBCONFIG: 'https://example.invalid/config.ini',
			SUBEMOJI: false
		},
		反代: {
			PROXYIP: 'auto',
			SOCKS5: {
				启用: 'socks5',
				全局: globalProxy,
				账号: '142.54.239.1:4145',
				白名单: ['scholar.google.com']
			},
			路径模板: proxyTemplates
		},
		TG: {
			启用: false,
			BotToken: null,
			ChatID: null
		},
		CF: {
			Email: null,
			GlobalAPIKey: null,
			AccountID: null,
			APIToken: null,
			UsageAPI: null,
			Usage: {
				success: false,
				pages: 0,
				workers: 0,
				total: 0,
				max: 100000
			}
		}
	};
}

function createKV(initialConfig = makeConfig()) {
	const store = new Map([['config.json', JSON.stringify(initialConfig)]]);
	return {
		store,
		kv: {
			async get(key) {
				return store.get(key) ?? null;
			},
			async put(key, value) {
				store.set(key, value);
			}
		}
	};
}

function withCf(request) {
	Object.defineProperty(request, 'cf', {
		value: {
			asn: 0,
			asOrganization: 'Test Network',
			city: 'Test City',
			colo: 'SJC',
			country: 'US'
		}
	});
	return request;
}

async function readConfigFromKV(storedConfig) {
	const { kv } = createKV(storedConfig);
	return context.__testAPI.读取config_JSON(
		{ KV: kv },
		'creeperxladders.pages.dev',
		'00000000-0000-4000-8000-000000000000',
		'RegressionTest/1.0'
	);
}

// 品牌标识 / 数字展示：只读字体路由不需要ADMIN，不读取KV，也不暴露任意静态路径。
for (const method of ['GET', 'HEAD']) {
  let assetRequest;
  const response = await context.__workerDefault.fetch(new Request('https://example.test/__kreeper-fonts/inter.ttf', { method }), {
    ASSETS: { fetch: async request => { assetRequest = request; return new Response(method === 'HEAD' ? null : 'font bytes'); } },
    KV: { get: () => { throw new Error('font route must not read KV'); } }
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'font/ttf');
  assert.equal(assetRequest.method, method);
}
const nonGlobalConfig = await readConfigFromKV(makeConfig({ globalProxy: false }));
assert.equal(nonGlobalConfig.反代.SOCKS5.全局, false, 'non-global SOCKS5 setting must be preserved');
assert.equal(nonGlobalConfig.完整节点路径, '/socks5=142.54.239.1:4145');
assert.match(decodeURIComponent(nonGlobalConfig.LINK), /path=\/socks5=142\.54\.239\.1:4145/);

const globalConfig = await readConfigFromKV(makeConfig({ globalProxy: true }));
assert.equal(globalConfig.反代.SOCKS5.全局, true, 'global SOCKS5 setting must be preserved');
assert.equal(globalConfig.完整节点路径, '/socks5://142.54.239.1:4145');
assert.match(decodeURIComponent(globalConfig.LINK), /path=\/socks5:\/\/142\.54\.239\.1:4145/);

assert.equal(nonGlobalConfig.ALPN, '', 'legacy settings must not force ALPN');
assert.equal(new URL(nonGlobalConfig.LINK).searchParams.has('alpn'), false);
assert.equal(nonGlobalConfig.连接复用.启用, false, 'multiplexing must stay opt-in');

const identity = '12345678-1234-4234-9234-123456789abc';
const nodeHost = 'creeperxladders.pages.dev';
const nodeSettings = makeConfig();
nodeSettings.ALPN = ' h2,http/1.1 ';
nodeSettings.优选订阅生成.本地IP库.随机IP = false;
nodeSettings.连接复用 = { 启用: true, xmux: { maxConnections: 6 } };
const testCtx = { waitUntil() {} };
const { store: nodeStore, kv: nodeKV } = createKV(nodeSettings);
const nodeEnv = { ADMIN: 'test-admin', UUID: identity, PROXYIP: 'auto', KV: nodeKV };
const pinnedPath = '/custom?proxyip=203.0.113.9%3A443';
const customUri = `vless://00000000-0000-4000-8000-000000000000@203.0.113.8:443?security=tls&type=ws&host=creeperxladders.pages.dev&sni=creeperxladders.pages.dev&path=${encodeURIComponent(pinnedPath)}#Pinned-egress`;
await nodeKV.put('ADD.txt', `198.51.100.2:443#Generated\n${customUri}`);
const nodeToken = (await context.__testAPI.读取config_JSON(nodeEnv, nodeHost, identity)).优选订阅生成.TOKEN;
const versionResponse = await context.__workerDefault.fetch(withCf(new Request(`https://${nodeHost}/version?uuid=${identity}`)), nodeEnv, testCtx);
assert.equal((await versionResponse.json()).Version, 20261110232646, 'the existing version API stays numeric');

for (const transport of ['ws', 'grpc', 'xhttp']) {
	nodeSettings.传输协议 = transport;
	await nodeKV.put('config.json', JSON.stringify(nodeSettings));
	const configBeforeRead = nodeStore.get('config.json');
	const config = await context.__testAPI.读取config_JSON(nodeEnv, nodeHost, identity);
	assert.equal(nodeStore.get('config.json'), configBeforeRead, 'reading legacy or new options must not rewrite stored settings');
	const panel = new URL(config.LINK);
	const mixed = await context.__workerDefault.fetch(withCf(new Request(`https://${nodeHost}/sub?b64&token=${nodeToken}`, { headers: { 'User-Agent': 'Shadowrocket/2.2' } })), nodeEnv, testCtx);
	assert.equal(mixed.status, 200);
	const links = atob(await mixed.text()).split('\n');
	const generated = new URL(links.find(link => link.endsWith('#Generated')));
	const pinned = links.find(link => link.endsWith('#Pinned-egress'));
	assert.equal(pinned, customUri.replace('00000000-0000-4000-8000-000000000000', identity), 'custom complete node link must preserve the per-node route and parameters');
	for (const link of [panel, generated]) {
		assert.equal(link.searchParams.get('alpn'), 'h2,http/1.1');
		assert.equal(link.searchParams.get('type'), transport);
		if (transport !== 'xhttp') {
			assert.equal(link.searchParams.has('extra'), false, 'must not add xmux to WS or gRPC');
			continue;
		}
		assert.deepEqual(JSON.parse(link.searchParams.get('extra')).xmux, {
			maxConnections: 6, maxConcurrency: 0, cMaxReuseTimes: 0,
			hMaxRequestTimes: 0, hMaxReusableSecs: 3600, hKeepAlivePeriod: 0
		});
		const extra = JSON.parse(link.searchParams.get('extra'));
		assert.equal(extra.xPaddingHeader, identity.slice(1, 7));
		assert.equal(extra.xPaddingKey, `_${identity.slice(25, 31)}`);
	}
}
delete nodeSettings.连接复用;
await nodeKV.put('config.json', JSON.stringify(nodeSettings));
const optOut = new URL((await context.__testAPI.读取config_JSON(nodeEnv, nodeHost, identity)).LINK);
assert.equal('xmux' in JSON.parse(optOut.searchParams.get('extra')), false, 'old XHTTP configurations must not turn mux on');

const edgeCredential = await context.__testAPI.校验Edge用户UUID('00000000-0000-402a-adc4-e557ecff1e44', 'test-secret');
assert.equal(edgeCredential?.userID, 42n, 'Worker must decode the QingZhou-generated Edge user id');
assert.equal(edgeCredential?.uuid, '00000000-0000-402a-adc4-e557ecff1e44', 'Worker must preserve the canonical Edge credential');
const largerEdgeCredential = await context.__testAPI.校验Edge用户UUID('00000000-001e-4240-a18e-2d99f7621eb5', 'test-secret');
assert.equal(largerEdgeCredential?.userID, 123456n, 'Worker must preserve IDs across the UUID version nibble');
const maxEdgeCredential = await context.__testAPI.校验Edge用户UUID('ffffffff-ffff-4fff-9f36-604627750b7d', 'test-secret');
assert.equal(typeof maxEdgeCredential?.userID, 'bigint', 'Worker must decode the full declared 60-bit id range without Number precision loss');

assert.doesNotMatch(source, /oci-usage-current\.json|添加OCI节点|读取OCI用量|构造OCIAnyTLS链接/, 'EdgeTunnel must not retain the legacy OCI import or reporter implementation');
assert.match(source, /访问路径 === 'oci-usage' \|\| 访问路径 === 'admin\/oci-node\.json'/, 'retired OCI routes must be explicitly intercepted before normal routing');

for (const path of ['/oci-usage', '/admin/oci-node.json']) {
	const retiredResponse = await context.__workerDefault.fetch(
		withCf(new Request(`https://creeperxladders.pages.dev${path}`)),
		{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: createKV().kv },
		{ waitUntil() {} }
	);
	assert.equal(retiredResponse.status, 410, `${path} must no longer fall through to a default page or legacy OCI handler`);
	assert.equal(retiredResponse.headers.get('Cache-Control'), 'no-store');
}

const loginTrimResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			'User-Agent': 'RegressionTest/trim-login'
		},
		body: 'password=%20test-admin%20'
	})),
	{ ADMIN: '\ttest-admin\n', PROXYIP: 'auto', KV: createKV().kv },
	{ waitUntil() {} }
);
assert.equal(loginTrimResponse.status, 200, 'login should accept the configured ADMIN after trimming surrounding whitespace');
assert.match(loginTrimResponse.headers.get('Content-Type') || '', /application\/json/, 'successful login should return JSON instead of the login HTML');
assert.ok(loginTrimResponse.headers.get('Set-Cookie')?.includes('auth='), 'trimmed login should set an auth cookie');

const loginJsonResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'User-Agent': 'RegressionTest/json-login'
		},
		body: JSON.stringify({ password: '\u200Btest-admin\uFEFF' })
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: createKV().kv },
	{ waitUntil() {} }
);
assert.equal(loginJsonResponse.status, 200, 'login should accept JSON passwords after removing invisible clipboard characters');
assert.match(loginJsonResponse.headers.get('Content-Type') || '', /application\/json/, 'successful JSON login should return JSON');
assert.ok(loginJsonResponse.headers.get('Set-Cookie')?.includes('auth='), 'JSON login should set an auth cookie');

const loginAliasResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			'User-Agent': 'RegressionTest/alias-login'
		},
		body: 'Password=test-admin'
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: createKV().kv },
	{ waitUntil() {} }
);
assert.equal(loginAliasResponse.status, 200, 'login should accept case-compatible password field names from browser form serialization');
assert.match(loginAliasResponse.headers.get('Content-Type') || '', /application\/json/, 'successful alias login should return JSON');
assert.ok(loginAliasResponse.headers.get('Set-Cookie')?.includes('auth='), 'alias login should set an auth cookie');

const postedConfig = makeConfig({ globalProxy: false });
postedConfig.反代.SOCKS5.启用 = 'http';
postedConfig.反代.SOCKS5.账号 = '198.51.100.8:8080';
const { store, kv } = createKV(makeConfig({ globalProxy: true }));
const ua = 'RegressionTest/1.0';
const loginResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			'User-Agent': ua
		},
		body: 'password=test-admin'
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(loginResponse.status, 200);
const authCookie = loginResponse.headers.get('Set-Cookie')?.match(/auth=([^;]+)/)?.[1];
assert.ok(authCookie, 'login should return an auth cookie for admin config POST');

const loginWithStaleCookieResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			'Cookie': 'auth=stale-local-browser-cookie',
			'User-Agent': ua
		},
		body: 'password=test-admin'
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(loginWithStaleCookieResponse.status, 200, 'login POST must validate the submitted password before considering stale local cookies');
assert.match(loginWithStaleCookieResponse.headers.get('Content-Type') || '', /application\/json/, 'stale-cookie login should return JSON success instead of the login HTML');
assert.ok(loginWithStaleCookieResponse.headers.get('Set-Cookie')?.includes('auth='), 'stale-cookie login should refresh the auth cookie');

const loginWithExistingAuthResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			'Cookie': `auth=${authCookie}`,
			'User-Agent': ua
		},
		body: 'password=test-admin'
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(loginWithExistingAuthResponse.status, 200, 'login POST with an existing auth cookie must still validate the submitted password');
assert.match(loginWithExistingAuthResponse.headers.get('Content-Type') || '', /application\/json/, 'existing-auth login POST should return JSON success instead of redirect-followed HTML');

const adminChangedUAResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/config.json', {
		headers: {
			'Cookie': `auth=${authCookie}`,
			'User-Agent': 'RegressionTest/changed-ua'
		}
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.notEqual(adminChangedUAResponse.status, 302, 'auth cookies must survive browser User-Agent changes between login and admin navigation');

const adminDuplicateCookieResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/config.json', {
		headers: {
			'Cookie': `auth=stale-local-browser-cookie; auth=${authCookie}`,
			'User-Agent': ua
		}
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(adminDuplicateCookieResponse.status, 200, 'admin auth should accept a valid auth cookie even when stale duplicate cookies are present');

const saveResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/config.json', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Cookie': `auth=${authCookie}`,
			'User-Agent': ua
		},
		body: JSON.stringify(postedConfig)
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(saveResponse.status, 200);
assert.deepEqual(JSON.parse(store.get('config.json')), postedConfig, 'admin config POST must store the submitted proxy config as-is');

const usageReadResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/usage.json', {
		headers: { 'Cookie': `auth=${authCookie}`, 'User-Agent': ua }
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(usageReadResponse.status, 200, 'authenticated admins should be able to read the combined usage endpoint');
const usageRead = await usageReadResponse.json();
assert.equal('oci' in usageRead, false, 'EdgeTunnel usage must not expose OCI balance data');
assert.equal(usageRead.cloudflare.unit, 'requests/day');

const cfUsageConfigRead = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/cf-usage-config.json', {
		headers: { 'Cookie': `auth=${authCookie}`, 'User-Agent': ua }
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(cfUsageConfigRead.status, 200, 'authenticated admins should be able to read the masked Cloudflare usage configuration');
assert.deepEqual(await cfUsageConfigRead.json(), { accountId: '', configured: false, mode: 'none' }, 'Cloudflare usage configuration reads must not expose credentials');

const injectedResponse = await context.__testAPI.注入前端页面(new Response(
	'<!doctype html><html><head><title>edgetunnel</title></head><body><main class="card-container"><h1>Edge Tunnel</h1><p>Ready</p></main></body></html>',
	{ headers: { 'Content-Type': 'text/html; charset=utf-8' } }
), 'admin');
const injectedHtml = await injectedResponse.text();
assert.match(injectedHtml, /KreepEdge/);
assert.match(injectedHtml, /et-zero-rail/);
assert.match(injectedHtml, /panel\.id = 'kreeper-usage-panel'/, 'admin injection must provide the independent usage panel');
assert.match(injectedHtml, /fetch\('\/admin\/usage\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'usage panel must use the authenticated, uncached endpoint');
assert.doesNotMatch(injectedHtml, /oci-node|OCI 出站|OCI 节点|\/admin\/oci-node\.json|\/oci-usage/, 'admin injection must not render or request legacy OCI data');
assert.match(injectedHtml, /data-et-cf-usage-form/, 'usage panel must provide a Cloudflare usage configuration form');
assert.match(injectedHtml, /fetch\('\/admin\/cf\.json', \{ method: 'POST'/, 'Cloudflare usage form must save through the existing authenticated endpoint');

const upstreamControls = '<form id="proxySettings"><input id="nodePATH" name="PATH" onchange="markModified(\'config\')"><textarea id="customIPs" name="ADD.txt"></textarea><button id="saveSubBtn" onclick="saveSub()">Save subscription</button></form>';
const preservedControlsResponse = await context.__testAPI.注入前端页面(new Response(
	'<!doctype html><html><head><title>admin</title></head><body><main class="card-container">' + upstreamControls + '</main></body></html>',
	{ headers: { 'Content-Type': 'text/html; charset=utf-8' } }
), 'admin');
const preservedControlsHtml = await preservedControlsResponse.text();
assert.ok(preservedControlsHtml.includes(upstreamControls), 'frontend styling must preserve upstream form markup, fields, and save handlers byte-for-byte');

const injectedBodyLiteralResponse = await context.__testAPI.注入前端页面(new Response(
	'<!doctype html><html><head><title>edgetunnel</title></head><body><script>window.__bodyLiteral = "</body>";</script><main class="card-container"><h1>Edge Tunnel</h1><p>Ready</p></main></body></html>',
	{ headers: { 'Content-Type': 'text/html; charset=utf-8' } }
), 'admin');
const injectedBodyLiteralHtml = await injectedBodyLiteralResponse.text();
const upstreamScriptEndIndex = injectedBodyLiteralHtml.indexOf('</script>');
const injectionRuntimeIndex = injectedBodyLiteralHtml.indexOf("document.body.setAttribute('data-et-page', 'admin')");
assert.ok(injectionRuntimeIndex > upstreamScriptEndIndex, 'frontend runtime script must be inserted before the real closing body tag, not inside an upstream script string literal');

for (const token of [
	'installEtProxyGlobalGuard',
	'enableEtGlobalProxySelection',
	'markModified',
	'saveProxy',
	'confirmProxyAddress',
	'confirmSelectProxy',
	'globalSocks5',
	'proxyMode',
	'proxyProtocol'
]) {
	assert.doesNotMatch(injectedHtml, new RegExp(token), `frontend injection must not add proxy-control hook: ${token}`);
}

assert.doesNotMatch(injectedHtml, /querySelectorAll\('button,\s*\.btn/, 'frontend injection must not mutate admin button text');
// 弹层允许样式分类和ARIA补全，但不能覆写正文或原生按钮业务。
const adapter = injectedHtml.slice(injectedHtml.indexOf('function applyEtDesignSystem'), injectedHtml.indexOf('function setupEtAuthentication'));
assert.doesNotMatch(adapter, /(?:modal|title|button)\.(?:innerHTML|textContent)\s*=/, 'modal classification must not replace original content');
assert.doesNotMatch(injectedHtml, /\n\.active,\n/, 'theme CSS must not target every global .active element');
assert.doesNotMatch(injectedHtml, /html\.dark-mode \.active,\n/, 'dark theme CSS must not target every global .active element');

const convertedConfig = makeConfig();
convertedConfig.优选订阅生成.本地IP库.随机IP = false;
convertedConfig.订阅转换配置.SUBAPI = 'https://subapi.example.test';
convertedConfig.订阅转换配置.SUBCONFIG = 'https://subconfig.example.test/config.ini';
const { kv: convertedKV } = createKV(convertedConfig);
await convertedKV.put('ADD.txt', '104.19.54.22:443#US 官方优选 153ms\n198.41.223.42:443#US 官方优选 153ms');

let capturedConvertUrl = null;
let capturedConvertUA = null;
const originalFetch = context.fetch;
context.fetch = async (input, options) => {
	const requestUrl = typeof input === 'string' ? input : input.url;
	if (requestUrl.startsWith('https://subapi.example.test/sub?')) {
		capturedConvertUrl = new URL(requestUrl);
		capturedConvertUA = new Headers(options?.headers).get('User-Agent');
		return new Response('proxies:\n  - name: "Existing node"\n    type: vless\n    server: example.com\n    port: 443\nproxy-groups:\n  - name: 🚀 节点选择\n    type: select\n    proxies:\n      - "Existing node"\n      - DIRECT\nrules:\n  - MATCH,🚀 节点选择\n', {
			status: 200,
			headers: { 'Content-Type': 'application/x-yaml; charset=utf-8' }
		});
	}
	throw new Error(`unexpected network request in conversion test: ${requestUrl}`);
};

try {
	const convertEnv = { ADMIN: 'test-admin', UUID: identity, PROXYIP: 'auto', KV: convertedKV };
	const convertedToken = (await context.__testAPI.读取config_JSON(convertEnv, nodeHost, identity)).优选订阅生成.TOKEN;
	const convertedResponse = await context.__workerDefault.fetch(
		withCf(new Request(`https://creeperxladders.pages.dev/sub?token=${convertedToken}&clash`, {
			headers: { 'User-Agent': 'ClashMetaForAndroid/2.10' }
		})),
		convertEnv,
		{ waitUntil() {} }
	);
	assert.equal(convertedResponse.status, 200);
	assert.equal(convertedResponse.headers.get('Subscription-Userinfo'), null, 'subscription responses must not expose the removed OCI byte allowance');
	assert.ok(capturedConvertUrl, 'clash subscription should request the external converter');
	const sourceUrl = new URL(capturedConvertUrl.searchParams.get('url'));
	assert.equal(sourceUrl.pathname, '/sub');
	assert.equal(sourceUrl.searchParams.get('target'), 'mixed');
	assert.ok(sourceUrl.searchParams.get('token'), 'converter source URL must include its dedicated token');
	assert.ok(sourceUrl.searchParams.get('cnIspCode'), 'converter source URL must keep operator context');
	assert.equal(capturedConvertUrl.searchParams.get('list'), 'false', 'converter URL must preserve SUBLIST default');
	assert.equal(capturedConvertUrl.searchParams.has('expand'), false, 'legacy config must keep the converter default');
	assert.match(capturedConvertUA, /Uid\/0x000000 Version\/20261110232646$/);
	assert.doesNotMatch(capturedConvertUA, /234567/, 'do not send UUID-derived markers to the converter');
	const convertedText = await convertedResponse.text();
	assert.doesNotMatch(convertedText, /140\.245\.43\.76:8881|💎 OCI|kreeper-oci-node|oci-node/i, 'converted Clash output must not contain the removed OCI node');
	assert.match(convertedText, /- MATCH,🚀 节点选择/, 'converter output must preserve its rules');
	const firstVersion = sourceUrl.searchParams.get('edgetunnelConfigVersion') || '';
	assert.match(firstVersion, /^[a-f0-9]{16}$/);

	await convertedKV.put('ADD.txt', '162.159.36.100:443#US 官方优选 153ms');
	capturedConvertUrl = null;
	const changedResponse = await context.__workerDefault.fetch(
		withCf(new Request(`https://creeperxladders.pages.dev/sub?token=${convertedToken}&clash`, {
			headers: { 'User-Agent': 'ClashMetaForAndroid/2.10' }
		})),
		convertEnv,
		{ waitUntil() {} }
	);
	assert.equal(changedResponse.status, 200);
	const changedSourceUrl = new URL(capturedConvertUrl.searchParams.get('url'));
	assert.notEqual(changedSourceUrl.searchParams.get('edgetunnelConfigVersion'), firstVersion, 'converter source version must change when ADD.txt changes');

	convertedConfig.ALPN = 'h2';
	convertedConfig.订阅转换配置.EXPAND = false;
	await convertedKV.put('config.json', JSON.stringify(convertedConfig));
	const explicitResponse = await context.__workerDefault.fetch(
		withCf(new Request(`https://${nodeHost}/sub?token=${convertedToken}&clash`)), convertEnv, testCtx
	);
	assert.equal(explicitResponse.status, 200);
	assert.equal(capturedConvertUrl.searchParams.get('expand'), 'false');
	const explicitSourceVersion = new URL(capturedConvertUrl.searchParams.get('url')).searchParams.get('edgetunnelConfigVersion');
	assert.notEqual(explicitSourceVersion, changedSourceUrl.searchParams.get('edgetunnelConfigVersion'), 'converter source version must change when ALPN changes');

	convertedConfig.传输协议 = 'xhttp';
	convertedConfig.连接复用 = { 启用: true, xmux: { maxConnections: 4 } };
	async function getXhttpSourceVersion() {
		await convertedKV.put('config.json', JSON.stringify(convertedConfig));
		const response = await context.__workerDefault.fetch(
			withCf(new Request(`https://${nodeHost}/sub?token=${convertedToken}&clash`)), convertEnv, testCtx
		);
		assert.equal(response.status, 200);
		return new URL(capturedConvertUrl.searchParams.get('url')).searchParams.get('edgetunnelConfigVersion');
	}
	const xhttpSourceVersion = await getXhttpSourceVersion();
	convertedConfig.连接复用.xmux.maxConnections = 6;
	assert.notEqual(await getXhttpSourceVersion(), xhttpSourceVersion, 'converter source version must change when XHTTP mux settings change');
} finally {
	context.fetch = originalFetch;
}

const observedAgents = [];
await nodeKV.put('ADD.txt', 'https://feed.example.test/ip.txt\nsub://generator.example.test');
context.fetch = async (input, options) => {
	const url = new URL(input);
	observedAgents.push(new Headers(options?.headers).get('User-Agent'));
	if (url.hostname === 'feed.example.test') return new Response('203.0.113.3:443#Feed');
	if (url.hostname === 'generator.example.test') return new Response(btoa(customUri));
	throw new Error(`unexpected feed origin: ${url.origin}`);
};
try {
	const response = await context.__workerDefault.fetch(withCf(new Request(`https://${nodeHost}/sub?b64&token=${nodeToken}`)), nodeEnv, testCtx);
	assert.equal(response.status, 200);
	const result = atob(await response.text());
	assert.match(result, /203\.0\.113\.3:443/);
	assert.match(result, /203\.0\.113\.8:443/);
	assert.equal(observedAgents.length, 2);
	for (const ua of observedAgents) assert.match(ua, /^v2rayN\/edgetunnel .+ Uid\/0x000000 Version\/20261110232646$/);
} finally {
	context.fetch = originalFetch;
}
