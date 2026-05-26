import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../_worker.js', import.meta.url), 'utf8');
const runnableSource = source
	.replace('export default {', 'globalThis.__workerDefault = {')
	.concat('\nglobalThis.__testAPI = { 读取config_JSON };\n');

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
	atob,
	btoa,
	fetch: async () => {
		throw new Error('unexpected network request in proxy config test');
	},
	crypto: {
		getRandomValues: webcrypto.getRandomValues.bind(webcrypto),
		subtle: {
			digest: async (algorithm, data) => {
				const name = typeof algorithm === 'string' ? algorithm : algorithm?.name;
				if (String(name).toUpperCase() === 'MD5') {
					return createHash('md5').update(Buffer.from(data)).digest();
				}
				return webcrypto.subtle.digest(algorithm, data);
			}
		}
	}
};

vm.runInNewContext(runnableSource, context, { filename: '_worker.js' });

const baseConfig = {
	TIME: '2026-05-26T00:00:00.000Z',
	HOST: 'creeperxladders.cc.cd',
	HOSTS: ['creeperxladders.cc.cd'],
	UUID: '00000000-0000-4000-8000-000000000000',
	PATH: '/',
	协议类型: 'vless',
	传输协议: 'ws',
	gRPC模式: 'gun',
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
		SUBNAME: 'Creeper & Ladders',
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
			全局: false,
			账号: '142.54.239.1:4145',
			白名单: ['scholar.google.com']
		},
		路径模板: {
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
		}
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

const stored = new Map([['config.json', JSON.stringify(baseConfig)]]);
const writes = new Map();
const env = {
	KV: {
		async get(key) {
			return stored.get(key) ?? null;
		},
		async put(key, value) {
			writes.set(key, value);
		}
	}
};

const config = await context.__testAPI.读取config_JSON(
	env,
	'creeperxladders.cc.cd',
	'00000000-0000-4000-8000-000000000000',
	'Mozilla/5.0'
);

assert.equal(config.反代.SOCKS5.全局, true, 'saved proxy settings should be normalized to global mode');
assert.equal(config.完整节点路径, '/socks5://142.54.239.1:4145');
assert.match(decodeURIComponent(config.LINK), /path=\/socks5:\/\/142\.54\.239\.1:4145/);
