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
	.concat('\nglobalThis.__testAPI = { 读取config_JSON, 注入前端页面, 标准化OCI节点, 构造OCIAnyTLS链接, 添加OCI节点到Mixed订阅, 添加OCI节点到Singbox订阅, 添加OCI节点到Clash订阅, 标准化OCI用量, 读取OCI用量 };\n');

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
	atob,
	btoa,
	setTimeout,
	clearTimeout,
	crypto: {
		getRandomValues: webcrypto.getRandomValues.bind(webcrypto),
		randomUUID: webcrypto.randomUUID.bind(webcrypto),
		subtle: {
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
			SUBNAME: 'Kreeproxy',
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

const nonGlobalConfig = await readConfigFromKV(makeConfig({ globalProxy: false }));
assert.equal(nonGlobalConfig.反代.SOCKS5.全局, false, 'non-global SOCKS5 setting must be preserved');
assert.equal(nonGlobalConfig.完整节点路径, '/socks5=142.54.239.1:4145');
assert.match(decodeURIComponent(nonGlobalConfig.LINK), /path=\/socks5=142\.54\.239\.1:4145/);

const globalConfig = await readConfigFromKV(makeConfig({ globalProxy: true }));
assert.equal(globalConfig.反代.SOCKS5.全局, true, 'global SOCKS5 setting must be preserved');
assert.equal(globalConfig.完整节点路径, '/socks5://142.54.239.1:4145');
assert.match(decodeURIComponent(globalConfig.LINK), /path=\/socks5:\/\/142\.54\.239\.1:4145/);

const ociNode = {
	enabled: true,
	server: '140.245.43.76',
	port: 8881,
	password: 'oci-secret',
	sni: 'addons.mozilla.org',
	clientFingerprint: 'chrome',
	fingerprint: '23:5B:51',
	udp: true,
	skipCertVerify: false
};
assert.equal(context.__testAPI.标准化OCI节点(ociNode).value.server, ociNode.server, 'OCI node validation should preserve the server');
const ociMixed = context.__testAPI.添加OCI节点到Mixed订阅('vless://existing@edge.example:443?security=tls#Existing\n', ociNode);
assert.match(ociMixed, /anytls:\/\/oci-secret@140\.245\.43\.76:8881\?peer=addons\.mozilla\.org&udp=1&hpkp=23%3A5B%3A51#%F0%9F%92%8E%20OCI-/i, 'mixed subscription should include a Shadowrocket-compatible AnyTLS URI with certificate pinning');
assert.doesNotMatch(ociMixed, /(?:^|[?&])(?:sni|fp|insecure)=/i, 'mixed AnyTLS URI should not use non-Shadowrocket TLS parameter names');
assert.equal(context.__testAPI.添加OCI节点到Mixed订阅(ociMixed, ociNode).match(/anytls:\/\//g).length, 1, 'mixed AnyTLS insertion should be idempotent');
const ociSingbox = context.__testAPI.添加OCI节点到Singbox订阅(JSON.stringify({ outbounds: [{ type: 'selector', tag: '🚀 节点选择', outbounds: ['DIRECT'] }] }), ociNode);
const ociSingboxJSON = JSON.parse(ociSingbox);
assert.equal(ociSingboxJSON.outbounds.filter(outbound => outbound.tag === '💎 OCI-🇸🇬Singapore').length, 1, 'sing-box subscription should include OCI exactly once');
assert.ok(ociSingboxJSON.outbounds.find(outbound => outbound.tag === '🚀 节点选择').outbounds.includes('💎 OCI-🇸🇬Singapore'), 'sing-box selector should include OCI');
assert.equal(JSON.parse(context.__testAPI.添加OCI节点到Singbox订阅(ociSingbox, ociNode)).outbounds.filter(outbound => outbound.tag === '💎 OCI-🇸🇬Singapore').length, 1, 'sing-box AnyTLS insertion should be idempotent');
const ociClash = context.__testAPI.添加OCI节点到Clash订阅('proxies:\nproxy-groups:\n  - name: 🚀 节点选择\n    type: select\n    proxies:\n      - DIRECT\nrules: []\n', ociNode);
assert.match(ociClash, /name: "💎 OCI-🇸🇬Singapore"/);
assert.match(ociClash, /type: anytls/);
assert.match(ociClash, /server: "140\.245\.43\.76"/);
assert.match(ociClash, /# kreeper-oci-node-selection\n      - "💎 OCI-🇸🇬Singapore"\n      - DIRECT/);
assert.equal((ociClash.match(/name: "💎 OCI-🇸🇬Singapore"/g) || []).length, 1, 'OCI node should be inserted once');
assert.equal(context.__testAPI.添加OCI节点到Clash订阅(ociClash, ociNode).match(/name: "💎 OCI-🇸🇬Singapore"/g).length, 1, 'OCI insertion should be idempotent');
const converterAlreadyAddedOCI = context.__testAPI.添加OCI节点到Clash订阅('proxies:\n  - name: "💎 OCI-🇸🇬Singapore"\n    type: anytls\n    server: old.example\n    port: 443\n  - name: "Existing node"\n    type: vless\nproxy-groups:\n  - name: 🚀 节点选择\n    type: select\n    proxies:\n      - "💎 OCI-🇸🇬Singapore"\n      - "Existing node"\nrules: []\n', ociNode);
assert.equal((converterAlreadyAddedOCI.match(/name: "💎 OCI-🇸🇬Singapore"/g) || []).length, 1, 'Clash OCI injection should replace a converter-provided OCI definition');
assert.equal((converterAlreadyAddedOCI.match(/^      - "💎 OCI-🇸🇬Singapore"$/gm) || []).length, 1, 'Clash OCI selector should contain one canonical OCI reference');
assert.doesNotMatch(converterAlreadyAddedOCI, /old\.example/, 'stale converter OCI definition must not survive replacement');
const currentUsageMonth = new Date().toISOString().slice(0, 7);
assert.equal(context.__testAPI.标准化OCI用量({ month: currentUsageMonth, usedBytes: 123456789, interface: 'ens3' }).value.usedBytes, 123456789, 'OCI usage should retain integer byte totals');
assert.ok(context.__testAPI.标准化OCI用量({ month: '2000-01', usedBytes: 1 }).error, 'OCI usage should reject stale months');
assert.ok(context.__testAPI.标准化OCI用量({ month: currentUsageMonth, usedBytes: 10_000_000_000_001 }).error, 'OCI usage should reject values above the monthly allowance');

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

const ociSaveResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/oci-node.json', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Cookie': `auth=${authCookie}`,
			'User-Agent': ua
		},
		body: JSON.stringify(ociNode)
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(ociSaveResponse.status, 200, 'OCI node should have an independent admin save endpoint');
assert.deepEqual(JSON.parse(store.get('oci-node.json')), ociNode, 'OCI node must persist independently from config.json');

const ociReadResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/oci-node.json', {
		headers: { 'Cookie': `auth=${authCookie}`, 'User-Agent': ua }
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(ociReadResponse.status, 200);
const maskedOCI = await ociReadResponse.json();
assert.equal(maskedOCI.password, '********', 'OCI password must be masked by the admin read endpoint');

const rejectedUsageReport = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/oci-usage', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ month: currentUsageMonth, usedBytes: 1024, interface: 'ens3' })
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv, OCI_USAGE_TOKEN: 'usage-secret' },
	{ waitUntil() {} }
);
assert.equal(rejectedUsageReport.status, 401, 'OCI usage reports must require their dedicated token');

const acceptedUsageReport = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/oci-usage', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer usage-secret' },
		body: JSON.stringify({ month: currentUsageMonth, usedBytes: 123456789, interface: 'ens3' })
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv, OCI_USAGE_TOKEN: 'usage-secret' },
	{ waitUntil() {} }
);
assert.equal(acceptedUsageReport.status, 200, 'OCI usage reports with the dedicated token should be stored');
assert.equal(JSON.parse(store.get('oci-usage-current.json')).usedBytes, 123456789, 'OCI usage must remain isolated from the node configuration');

const usageReadResponse = await context.__workerDefault.fetch(
	withCf(new Request('https://creeperxladders.pages.dev/admin/usage.json', {
		headers: { 'Cookie': `auth=${authCookie}`, 'User-Agent': ua }
	})),
	{ ADMIN: 'test-admin', PROXYIP: 'auto', KV: kv },
	{ waitUntil() {} }
);
assert.equal(usageReadResponse.status, 200, 'authenticated admins should be able to read the combined usage endpoint');
const usageRead = await usageReadResponse.json();
assert.equal(usageRead.oci.usedBytes, 123456789);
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
assert.match(injectedHtml, /Kreeproxy/);
assert.match(injectedHtml, /et-zero-rail/);
assert.match(injectedHtml, /panel\.id = 'kreeper-usage-panel'/, 'admin injection must provide the independent usage panel');
assert.match(injectedHtml, /fetch\('\/admin\/usage\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'usage panel must use the authenticated, uncached endpoint');
assert.match(injectedHtml, /data-et-cf-usage-form/, 'usage panel must provide a Cloudflare usage configuration form');
assert.match(injectedHtml, /fetch\('\/admin\/cf\.json', \{ method: 'POST'/, 'Cloudflare usage form must save through the existing authenticated endpoint');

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
assert.doesNotMatch(injectedHtml, /querySelectorAll\([^)]*\.modal/, 'frontend injection must not mutate modal text');
assert.doesNotMatch(injectedHtml, /\n\.active,\n/, 'theme CSS must not target every global .active element');
assert.doesNotMatch(injectedHtml, /html\.dark-mode \.active,\n/, 'dark theme CSS must not target every global .active element');

const convertedConfig = makeConfig();
convertedConfig.优选订阅生成.本地IP库.随机IP = false;
convertedConfig.订阅转换配置.SUBAPI = 'https://subapi.example.test';
convertedConfig.订阅转换配置.SUBCONFIG = 'https://subconfig.example.test/config.ini';
const { kv: convertedKV } = createKV(convertedConfig);
await convertedKV.put('ADD.txt', '104.19.54.22:443#US 官方优选 153ms\n198.41.223.42:443#US 官方优选 153ms');
await convertedKV.put('oci-node.json', JSON.stringify(ociNode));

let capturedConvertUrl = null;
const originalFetch = context.fetch;
context.fetch = async (input) => {
	const requestUrl = typeof input === 'string' ? input : input.url;
	if (requestUrl.startsWith('https://subapi.example.test/sub?')) {
		capturedConvertUrl = new URL(requestUrl);
		return new Response('proxies:\n  - name: "Existing node"\n    type: vless\n    server: example.com\n    port: 443\nproxy-groups:\n  - name: 🚀 节点选择\n    type: select\n    proxies:\n      - "Existing node"\n      - DIRECT\nrules:\n  - MATCH,🚀 节点选择\n', {
			status: 200,
			headers: { 'Content-Type': 'application/x-yaml; charset=utf-8' }
		});
	}
	throw new Error(`unexpected network request in conversion test: ${requestUrl}`);
};

try {
	const convertedToken = (await readConfigFromKV(convertedConfig)).优选订阅生成.TOKEN;
	const convertedResponse = await context.__workerDefault.fetch(
		withCf(new Request(`https://creeperxladders.pages.dev/sub?token=${convertedToken}&clash`, {
			headers: { 'User-Agent': 'ClashMetaForAndroid/2.10' }
		})),
		{ ADMIN: 'test-admin', UUID: '00000000-0000-4000-8000-000000000000', PROXYIP: 'auto', KV: convertedKV },
		{ waitUntil() {} }
	);
	assert.equal(convertedResponse.status, 200);
	assert.equal(convertedResponse.headers.get('Subscription-Userinfo'), 'upload=0; download=0; total=10000000000000; expire=4102329600', 'subscription usage must represent only OCI byte usage');
	assert.ok(capturedConvertUrl, 'clash subscription should request the external converter');
	const sourceUrl = new URL(capturedConvertUrl.searchParams.get('url'));
	assert.equal(sourceUrl.pathname, '/sub');
	assert.equal(sourceUrl.searchParams.get('target'), 'mixed');
	assert.ok(sourceUrl.searchParams.get('token'), 'converter source URL must include its dedicated token');
	assert.ok(sourceUrl.searchParams.get('cnIspCode'), 'converter source URL must keep operator context');
	assert.equal(capturedConvertUrl.searchParams.get('list'), 'false', 'converter URL must preserve SUBLIST default');
	const convertedText = await convertedResponse.text();
	assert.equal((convertedText.match(/name: "💎 OCI-🇸🇬Singapore"/g) || []).length, 1, 'converted Clash output must contain OCI exactly once');
	assert.match(convertedText, /# kreeper-oci-node-selection\n      - "💎 OCI-🇸🇬Singapore"/);
	assert.match(convertedText, /- MATCH,🚀 节点选择/, 'OCI injection must preserve converter rules');
	const firstVersion = sourceUrl.searchParams.get('edgetunnelConfigVersion') || '';
	assert.match(firstVersion, /^[a-f0-9]{16}$/);

	await convertedKV.put('ADD.txt', '162.159.36.100:443#US 官方优选 153ms');
	capturedConvertUrl = null;
	const changedResponse = await context.__workerDefault.fetch(
		withCf(new Request(`https://creeperxladders.pages.dev/sub?token=${convertedToken}&clash`, {
			headers: { 'User-Agent': 'ClashMetaForAndroid/2.10' }
		})),
		{ ADMIN: 'test-admin', UUID: '00000000-0000-4000-8000-000000000000', PROXYIP: 'auto', KV: convertedKV },
		{ waitUntil() {} }
	);
	assert.equal(changedResponse.status, 200);
	const changedSourceUrl = new URL(capturedConvertUrl.searchParams.get('url'));
	assert.notEqual(changedSourceUrl.searchParams.get('edgetunnelConfigVersion'), firstVersion, 'converter source version must change when ADD.txt changes');
} finally {
	context.fetch = originalFetch;
}
