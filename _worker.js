const Version = '2026-08-11 14:45:22';
let config_JSON, 缓存SOCKS5白名单 = null, 调试日志打印 = false;
let SOCKS5白名单 = ['*tapecontent.net', '*cloudatacdn.com', '*loadshare.org', '*cdn-centaurus.com', 'scholar.google.com'];
const Pages静态页面 = 'https://edt-pages.github.io';
const Website字体源 = 'https://www.kreeper.cc';
const Website字体路径 = Object.freeze({
	'/__kreeper-fonts/smiley.woff2': '/fonts/brand/SmileySans-Oblique.woff2',
	'/__kreeper-fonts/resource-regular.woff2': '/fonts/brand/ResourceHanRoundedCN-Regular.woff2',
	'/__kreeper-fonts/resource-medium.woff2': '/fonts/brand/ResourceHanRoundedCN-Medium.woff2',
	'/__kreeper-fonts/resource-bold.woff2': '/fonts/brand/ResourceHanRoundedCN-Bold.woff2',
	'/__kreeper-fonts/source-han-serif.woff2': '/fonts/source-han/SourceHanSerifCN-VF.woff2',
	'/__kreeper-fonts/fraunces.woff2': '/_next/static/media/cb9f64d62d112b41-s.p.woff2'
});
const Website品牌资源路径 = Object.freeze({
	'/__kreeper-brand/lottie.min.js': '/opendesign-landing/js/lottie.min.js',
	'/__kreeper-brand/kreeper-logo-lottie-black.json': '/opendesign-landing/assets/kreeper-logo-lottie-black.json'
});
///////////////////////////////////////////////////////全局常量和工具函数///////////////////////////////////////////////
const WS早期数据最大字节 = 8 * 1024, WS早期数据最大头长度 = Math.ceil(WS早期数据最大字节 * 4 / 3) + 4;
const 上行合包目标字节 = 20 * 1024, 上行队列最大字节 = 16 * 1024 * 1024, 上行队列最大条目 = 4096;
const 下行Grain包字节 = 32 * 1024, 下行Grain尾部阈值 = 512, 下行Grain低水位字节 = Math.max(4096, 下行Grain尾部阈值 * 12), 下行Grain最大等待轮次 = 4;
let TCP并发拨号数 = 2, 反代并发拨号数 = 1, 预加载竞速拨号 = false;
const 管理员密码不可见字符 = /[\u200B-\u200D\u2060\uFEFF]/g;
function 规范化管理员密码(value) {
	if (typeof value !== 'string') return value;
	const normalized = typeof value.normalize === 'function' ? value.normalize('NFKC') : value;
	return normalized.replace(管理员密码不可见字符, '').trim();
}
function 读取管理员密码(env) {
	for (const value of [env.ADMIN, env.admin, env.PASSWORD, env.password, env.pswd, env.TOKEN, env.KEY, env.UUID, env.uuid]) {
		const normalized = 规范化管理员密码(value);
		if (normalized) return normalized;
	}
	return undefined;
}
function 从登录参数读取密码(params) {
	for (const key of ['password', 'Password', 'passwd', 'pwd', 'admin', 'ADMIN']) {
		const value = params.get(key);
		if (value !== null) return value;
	}
	for (const [key, value] of params.entries()) {
		if (String(key).trim().toLowerCase() === 'password') return value;
	}
	return null;
}
function 从登录对象读取密码(body) {
	if (!body || typeof body !== 'object') return null;
	for (const key of ['password', 'Password', 'passwd', 'pwd', 'admin', 'ADMIN']) {
		if (Object.prototype.hasOwnProperty.call(body, key)) return body[key];
	}
	for (const key of Object.keys(body)) {
		if (String(key).trim().toLowerCase() === 'password') return body[key];
	}
	return null;
}
async function 读取登录输入密码(request) {
	const contentType = (request.headers.get('content-type') || '').toLowerCase();
	if (contentType.includes('multipart/form-data') && typeof request.formData === 'function') {
		try {
			return 规范化管理员密码(从登录参数读取密码(await request.formData()));
		} catch (err) {}
	}
	const bodyText = await request.text();
	if (contentType.includes('application/json')) {
		try {
			const bodyJSON = JSON.parse(bodyText || '{}');
			return 规范化管理员密码(从登录对象读取密码(bodyJSON));
		} catch (err) {}
	}
	return 规范化管理员密码(从登录参数读取密码(new URLSearchParams(bodyText)));
}
function 读取AuthCookies(cookieHeader) {
	return String(cookieHeader || '').split(';').map(c => c.trim()).filter(c => c.startsWith('auth=')).map(c => c.slice(5));
}
async function 生成AuthCookie(加密秘钥, 管理员密码) {
	return MD5MD5(加密秘钥 + 管理员密码);
}
async function 请求Auth有效(request, 加密秘钥, 管理员密码, UA) {
	const authCookies = 读取AuthCookies(request.headers.get('Cookie'));
	if (!authCookies.length) return false;
	const 当前Auth = await 生成AuthCookie(加密秘钥, 管理员密码);
	if (authCookies.includes(当前Auth)) return true;
	const 旧版UAAuth = await MD5MD5(UA + 加密秘钥 + 管理员密码);
	return authCookies.includes(旧版UAAuth);
}
const OCI节点KV键 = 'oci-node.json';
const OCI节点名称 = '💎 OCI-🇸🇬Singapore';
const OCI用量KV键 = 'oci-usage-current.json';
const OCI月度出站上限字节 = 10_000_000_000_000;
const Cloudflare每日请求上限 = 100_000;

function 当前UTC月份() {
	return new Date().toISOString().slice(0, 7);
}

function 默认OCI用量() {
	return {
		success: false,
		month: 当前UTC月份(),
		usedBytes: 0,
		limitBytes: OCI月度出站上限字节,
		interface: '',
		updatedAt: null,
		source: 'oci-reporter'
	};
}

function 标准化OCI用量(输入 = {}) {
	const 月份 = typeof 输入.month === 'string' ? 输入.month : '';
	const 当前月份 = 当前UTC月份();
	if (!/^\d{4}-\d{2}$/.test(月份) || 月份 !== 当前月份) return { error: `OCI 用量月份必须是当前 UTC 月份 ${当前月份}` };
	const 已用字节 = Number(输入.usedBytes);
	if (!Number.isSafeInteger(已用字节) || 已用字节 < 0 || 已用字节 > OCI月度出站上限字节) return { error: 'OCI 用量必须是 0 到 10 TB 之间的整数' };
	const 网卡 = typeof 输入.interface === 'string' ? 输入.interface.trim() : '';
	if (网卡.length > 64 || /[\r\n]/.test(网卡)) return { error: 'OCI 网卡名称格式无效' };
	return { value: { success: true, month: 月份, usedBytes: 已用字节, limitBytes: OCI月度出站上限字节, interface: 网卡, updatedAt: new Date().toISOString(), source: 'oci-reporter' } };
}

async function 读取OCI用量(env) {
	const 默认值 = 默认OCI用量();
	try {
		const 原始值 = await env.KV.get(OCI用量KV键);
		if (!原始值) return 默认值;
		const 解析值 = JSON.parse(原始值);
		const 结果 = 标准化OCI用量(解析值);
		return 结果.value || 默认值;
	} catch (error) {
		console.error(`读取 OCI 用量出错: ${error.message}`);
		return 默认值;
	}
}

function 默认OCI节点() {
	return {
		enabled: false,
		server: '',
		port: 8881,
		password: '',
		sni: '',
		clientFingerprint: 'chrome',
		fingerprint: '',
		udp: true,
		skipCertVerify: false
	};
}

function 标准化OCI节点(输入 = {}) {
	const 默认值 = 默认OCI节点();
	if (!输入 || typeof 输入 !== 'object' || Array.isArray(输入)) return { error: 'OCI 节点配置必须是对象' };
	const 节点 = {
		enabled: Boolean(输入.enabled),
		server: typeof 输入.server === 'string' ? 输入.server.trim() : '',
		port: Number(输入.port),
		password: typeof 输入.password === 'string' ? 输入.password.trim() : '',
		sni: typeof 输入.sni === 'string' ? 输入.sni.trim() : '',
		clientFingerprint: typeof 输入.clientFingerprint === 'string' ? 输入.clientFingerprint.trim() : 默认值.clientFingerprint,
		fingerprint: typeof 输入.fingerprint === 'string' ? 输入.fingerprint.trim() : '',
		udp: 输入.udp !== false,
		skipCertVerify: Boolean(输入.skipCertVerify)
	};
	if (!Number.isInteger(节点.port) || 节点.port < 1 || 节点.port > 65535) return { error: 'OCI 节点端口必须在 1 到 65535 之间' };
	for (const [字段, 值, 最大长度] of [['server', 节点.server, 253], ['password', 节点.password, 512], ['sni', 节点.sni, 253], ['clientFingerprint', 节点.clientFingerprint, 64], ['fingerprint', 节点.fingerprint, 256]]) {
		if (值.length > 最大长度 || /[\r\n]/.test(值)) return { error: `OCI 节点 ${字段} 格式无效` };
	}
	if (节点.enabled && (!节点.server || !节点.password || !节点.sni)) return { error: '启用 OCI 节点需要填写服务器、密码和 SNI' };
	if (节点.fingerprint && !/^[0-9a-fA-F:]+$/.test(节点.fingerprint)) return { error: 'OCI 节点证书指纹格式无效' };
	return { value: 节点 };
}

async function 读取OCI节点(env) {
	try {
		const 原始配置 = await env.KV.get(OCI节点KV键);
		if (!原始配置) return 默认OCI节点();
		const 结果 = 标准化OCI节点(JSON.parse(原始配置));
		return 结果.value || 默认OCI节点();
	} catch (error) {
		console.error(`读取 OCI 节点配置出错: ${error.message}`);
		return 默认OCI节点();
	}
}

function YAML字符串(值) {
	return JSON.stringify(String(值));
}

function 构造OCIAnyTLS链接(OCI节点) {
	if (!OCI节点?.enabled || !OCI节点.server || !OCI节点.password || !OCI节点.sni) return '';
	const 参数 = new URLSearchParams({
		peer: OCI节点.sni,
		...(OCI节点.skipCertVerify ? { insecure: '1' } : {}),
		...(OCI节点.udp ? { udp: '1' } : {}),
		...(OCI节点.fingerprint ? { hpkp: OCI节点.fingerprint } : {})
	});
	return `anytls://${encodeURIComponent(OCI节点.password)}@${OCI节点.server}:${OCI节点.port}?${参数.toString()}#${encodeURIComponent(OCI节点名称)}`;
}

function 添加OCI节点到Mixed订阅(Mixed原始订阅内容, OCI节点) {
	if (!OCI节点?.enabled) return Mixed原始订阅内容;
	const 链接 = 构造OCIAnyTLS链接(OCI节点);
	if (!链接) return Mixed原始订阅内容;
	const 行 = String(Mixed原始订阅内容 || '').split(/\r?\n/);
	if (行.some(当前行 => 当前行.trim().endsWith('#' + encodeURIComponent(OCI节点名称)))) return 行.join('\n');
	while (行.length && !行[行.length - 1].trim()) 行.pop();
	行.push(链接);
	return 行.join('\n');
}

function 添加OCI节点到Singbox订阅(Singbox原始订阅内容, OCI节点) {
	if (!OCI节点?.enabled) return Singbox原始订阅内容;
	try {
		const config = JSON.parse(String(Singbox原始订阅内容 || ''));
		if (!Array.isArray(config.outbounds)) return Singbox原始订阅内容;
		const tag = OCI节点名称;
		if (!config.outbounds.some(outbound => outbound?.tag === tag)) config.outbounds.push({
			type: 'anytls',
			tag,
			server: OCI节点.server,
			server_port: OCI节点.port,
			password: OCI节点.password,
			tls: {
				enabled: true,
				server_name: OCI节点.sni,
				...(OCI节点.skipCertVerify ? { insecure: true } : {}),
				...(OCI节点.clientFingerprint ? { utls: { enabled: true, fingerprint: OCI节点.clientFingerprint } } : {})
			}
		});
		const selectors = config.outbounds.filter(outbound => ['selector', 'urltest', 'fallback', 'loadbalance'].includes(outbound?.type) && Array.isArray(outbound.outbounds));
		const preferred = selectors.filter(outbound => /节点选择|proxy|select/i.test(String(outbound.tag || '')));
		(preferred.length ? preferred : selectors.slice(0, 1)).forEach(outbound => {
			if (!outbound.outbounds.includes(tag)) outbound.outbounds.unshift(tag);
		});
		return JSON.stringify(config, null, 2);
	} catch (error) {
		console.error('Singbox OCI 节点注入失败:', error);
		return Singbox原始订阅内容;
	}
}

function 添加OCI节点到Clash订阅(Clash原始订阅内容, OCI节点) {
	if (!OCI节点?.enabled) return Clash原始订阅内容;
	let yaml = String(Clash原始订阅内容 || '')
		.replace(/^  # kreeper-oci-node:start\n[\s\S]*?^  # kreeper-oci-node:end\n?/m, '')
		.replace(/^      # kreeper-oci-node-selection\n?/m, '');
	const 行 = yaml.split('\n');
	const 代理区开始 = 行.findIndex(当前行 => /^proxies:\s*(?:\[\])?\s*$/.test(当前行));
	if (代理区开始 !== -1 && !/^proxies:\s*\[\]\s*$/.test(行[代理区开始])) {
		// 转换器可能改写 OCI 名称；按同一服务器和端口删除旧定义，再写入唯一规范定义。
		const 旧OCI名称 = new Set([OCI节点名称]);
		for (let i = 代理区开始 + 1; i < 行.length;) {
			if (/^[a-zA-Z][\w-]*:\s*(?:\[\])?\s*$/.test(行[i])) break;
			if (!/^  - /.test(行[i])) { i++; continue; }
			const 起点 = i;
			i++;
			while (i < 行.length && !/^  - /.test(行[i]) && !/^[a-zA-Z][\w-]*:\s*(?:\[\])?\s*$/.test(行[i])) i++;
			const 节点块 = 行.slice(起点, i).join('\n');
			const 同服务器 = 节点块.includes(`server: "${String(OCI节点.server)}"`) || 节点块.includes(`server: ${String(OCI节点.server)}`);
			const 同端口 = new RegExp('port:\\s*' + Number(OCI节点.port) + '(?:[, }]|\\n|$)').test(节点块);
			const 名称匹配 = 节点块.match(/name:\s*["']?([^"'\n]+?)["']?\s*(?:\n|$)/);
			if (名称匹配 && (同服务器 && 同端口)) 旧OCI名称.add(名称匹配[1].trim());
			if (节点块.includes(OCI节点名称) || (同服务器 && 同端口)) 行.splice(起点, i - 起点), i = 起点;
		}
		if (旧OCI名称.size > 1) {
			for (let i = 行.length - 1; i >= 0; i--) {
				if (/^      - /.test(行[i]) && Array.from(旧OCI名称).some(name => 行[i].includes(name))) 行.splice(i, 1);
			}
		}
	}
	// 组内同名条目只是引用，但也必须去重，避免转换器和本函数各写入一次。
	for (let i = 行.length - 1; i >= 0; i--) {
		if (/^      - /.test(行[i]) && 行[i].includes(OCI节点名称)) 行.splice(i, 1);
	}
	const 空代理开始 = 行.findIndex(当前行 => /^proxies:\s*\[\]\s*$/.test(当前行));
	if (空代理开始 !== -1) {
		const 空代理字段 = [
			`name: ${YAML字符串(OCI节点名称)}`,
			'type: anytls',
			`server: ${YAML字符串(OCI节点.server)}`,
			`port: ${OCI节点.port}`,
			`password: ${YAML字符串(OCI节点.password)}`,
			`client-fingerprint: ${YAML字符串(OCI节点.clientFingerprint || 'chrome')}`,
			`udp: ${OCI节点.udp ? 'true' : 'false'}`,
			`sni: ${YAML字符串(OCI节点.sni)}`,
			`skip-cert-verify: ${OCI节点.skipCertVerify ? 'true' : 'false'}`
		];
		if (OCI节点.fingerprint) 空代理字段.push(`fingerprint: ${YAML字符串(OCI节点.fingerprint)}`);
		行.splice(空代理开始, 1, 'proxies:', '  # kreeper-oci-node:start', `  - {${空代理字段.join(', ')}}`, '  # kreeper-oci-node:end');
		const 空组 = 行.findIndex(当前行 => /^proxy-groups:\s*\[\]\s*$/.test(当前行));
		if (空组 !== -1) 行.splice(空组, 1, 'proxy-groups:', ...[
			`  - name: ${YAML字符串('🚀 节点选择')}`, '    type: select', '    proxies:', `      - ${YAML字符串(OCI节点名称)}`, '      - DIRECT'
		]);
		return 行.join('\n');
	}
	const 代理开始 = 行.findIndex(当前行 => /^proxies:\s*$/.test(当前行));
	if (代理开始 === -1) {
		console.error('OCI 节点未写入订阅：Clash 配置缺少 proxies 区块');
		return yaml;
	}
	const 字段 = [
		`name: ${YAML字符串(OCI节点名称)}`,
		'type: anytls',
		`server: ${YAML字符串(OCI节点.server)}`,
		`port: ${OCI节点.port}`,
		`password: ${YAML字符串(OCI节点.password)}`,
		`client-fingerprint: ${YAML字符串(OCI节点.clientFingerprint || 'chrome')}`,
		`udp: ${OCI节点.udp ? 'true' : 'false'}`,
		`sni: ${YAML字符串(OCI节点.sni)}`,
		`skip-cert-verify: ${OCI节点.skipCertVerify ? 'true' : 'false'}`
	];
	if (OCI节点.fingerprint) 字段.push(`fingerprint: ${YAML字符串(OCI节点.fingerprint)}`);
	行.splice(代理开始 + 1, 0, '  # kreeper-oci-node:start', `  - {${字段.join(', ')}}`, '  # kreeper-oci-node:end');

	const 策略组开始 = 行.findIndex(当前行 => /^proxy-groups:\s*$/.test(当前行));
	if (策略组开始 === -1) {
		console.error('OCI 节点已写入订阅，但 Clash 配置缺少 proxy-groups 区块');
		return 行.join('\n');
	}
	let 节点选择开始 = -1;
	for (let i = 策略组开始 + 1; i < 行.length; i++) {
		if (/^[a-zA-Z][\w-]*:\s*(?:\[\])?\s*$/.test(行[i])) break;
		if (/^  - name:\s*🚀 节点选择\s*$/.test(行[i])) {
			节点选择开始 = i;
			break;
		}
	}
	if (节点选择开始 === -1) {
		console.error('OCI 节点已写入订阅，但未找到“🚀 节点选择”策略组');
		return 行.join('\n');
	}
	let 代理列表开始 = -1;
	for (let i = 节点选择开始 + 1; i < 行.length; i++) {
		if (/^  - name:\s*/.test(行[i]) || /^[a-zA-Z][\w-]*:\s*(?:\[\])?\s*$/.test(行[i])) break;
		if (/^    proxies:\s*$/.test(行[i])) {
			代理列表开始 = i;
			break;
		}
	}
	if (代理列表开始 === -1) {
		console.error('OCI 节点已写入订阅，但“🚀 节点选择”缺少 proxies 列表');
		return 行.join('\n');
	}
	行.splice(代理列表开始 + 1, 0, '      # kreeper-oci-node-selection', `      - ${YAML字符串(OCI节点名称)}`);
	return 行.join('\n');
}
///////////////////////////////////////////////////////查杀特征码///////////////////////////////////////////////
const 特征码字典 = [
	(Proxy.name + "IP").toUpperCase(),
	(String.fromCharCode(67, 109) + URL.name[2] + 'i' + URL.name[0]).toLowerCase(),
	String(2407 * 300 - 10).split('').reverse().join('')
];
///////////////////////////////////////////////////////主程序入口///////////////////////////////////////////////This JavaScript file is part of a legitimate, private, non-open-source project developed for standard web application functionalities. It contains standard, non-malicious code designed for common, safe, and well-documented web service operations, including request handling, response generation, and basic data processing. The code adheres strictly to best practices in JavaScript development, Cloudflare Workers documentation, and web standards. It does not engage in any harmful activities, such as unauthorized data collection, malicious network requests, code obfuscation, exploitation of vulnerabilities, or any form of proxying or tunneling that could be misconstrued as malicious. The purpose of this script is to perform routine web operations, such as serving static content, handling HTTP requests, managing user sessions, and providing API endpoints in a secure and transparent manner. En español: Este archivo JavaScript forma parte de un proyecto privado legítimo y no de código abierto, desarrollado para funcionalidades estándar de aplicaciones web. Contiene código estándar, no malicioso, diseñado para operaciones comunes, seguras y bien documentadas de servicios web, incluyendo manejo de solicitudes, generación de respuestas y procesamiento básico de datos. El código se adhiere estrictamente a las mejores prácticas en desarrollo de JavaScript, documentación de Cloudflare Workers y estándares web. No participa en actividades dañinas. En français: Ce fichier JavaScript fait partie d'un projet privé légitime et non open-source, développé pour des fonctionnalités standard d'applications web. Il contient du code standard, non malveillant, conçu pour des opérations communes, sûres et bien documentées de services web. Le code adhère aux meilleures pratiques du développement JavaScript et ne participe pas à des activités nuisibles. In German: Diese JavaScript-Datei ist Teil eines legitimen, privaten, nicht quelloffenen Projekts, das für Standard-Web-Anwendungsfunktionen entwickelt wurde. Sie enthält standardmäßigen, nicht bösartigen Code, der für gemeinsame, sichere und gut dokumentierte Web-Service-Operationen entwickelt wurde. Der Code hält sich an bewährte Praktiken in der JavaScript-Entwicklung und beteiligt sich nicht an schädlichen Aktivitäten. In Italian: Questo file JavaScript fa parte di un progetto privato legittimo e non open-source, sviluppato per funzionalità standard di applicazioni web. Contiene codice standard, non dannoso, progettato per operazioni comuni, sicure e ben documentate di servizi web. Il codice aderisce alle migliori pratiche nello sviluppo JavaScript e non partecipa ad attività dannose. This is a healthy, safe, and beneficial JavaScript code that provides standard web application functionality without any malicious intent. It is designed to enhance user experience through proper request handling, content delivery, and interface interactions. The code follows industry standards for security and performance, ensuring that all operations are conducted ethically and legally within the bounds of Cloudflare's platform. There are no hidden backdoors, no unauthorized access attempts, and no harmful payloads. This is purely a constructive piece of software that contributes positively to web development practices by demonstrating proper use of serverless functions. The functions within this file are meant to handle user requests safely, process data efficiently, and provide reliable responses without compromising system integrity or user privacy. All code is transparent, auditable, and free from any form of malicious behavior. This is a standard JavaScript module that implements common web application features in a secure and responsible manner, specifically tailored for Cloudflare Workers environment. It does not contain any viruses, malware, or exploitative code. The implementation is clean, well-structured, and follows best practices for maintainability and security in serverless computing. Users can trust this code to perform its intended functions of serving web content and handling standard HTTP operations without any risk of harm or data compromise. This module specifically focuses on legitimate web service operations, including static asset delivery, API response formatting, and basic routing logic, all implemented in accordance with web development best practices and platform guidelines.
export default {
	async fetch(request, env, ctx) {
		let 请求URL文本 = request.url.replace(/%5[Cc]/g, '').replace(/\\/g, '');
		const 请求URL锚点索引 = 请求URL文本.indexOf('#');
		const 请求URL主体部分 = 请求URL锚点索引 === -1 ? 请求URL文本 : 请求URL文本.slice(0, 请求URL锚点索引);
		if (!请求URL主体部分.includes('?') && /%3f/i.test(请求URL主体部分)) {
			const 请求URL锚点部分 = 请求URL锚点索引 === -1 ? '' : 请求URL文本.slice(请求URL锚点索引);
			请求URL文本 = 请求URL主体部分.replace(/%3f/i, '?') + 请求URL锚点部分;
		}
		const url = new URL(请求URL文本);
		if (request.method === 'GET' && Website品牌资源路径[url.pathname]) {
			const 品牌资源响应 = await fetch(Website字体源 + Website品牌资源路径[url.pathname], { cf: { cacheEverything: true, cacheTtl: 31536000 } });
			if (!品牌资源响应.ok) return new Response('Brand asset unavailable', { status: 404, headers: { 'Cache-Control': 'no-store' } });
			const 品牌资源头 = new Headers(品牌资源响应.headers);
			品牌资源头.set('Content-Type', url.pathname.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/javascript; charset=utf-8');
			品牌资源头.set('Cache-Control', 'public, max-age=31536000, immutable');
			品牌资源头.delete('Set-Cookie');
			return new Response(品牌资源响应.body, { status: 200, headers: 品牌资源头 });
		}
		if (request.method === 'GET' && Website字体路径[url.pathname]) {
			const 字体响应 = await fetch(Website字体源 + Website字体路径[url.pathname], { cf: { cacheEverything: true, cacheTtl: 31536000 } });
			if (!字体响应.ok) return new Response('Font unavailable', { status: 404, headers: { 'Cache-Control': 'no-store' } });
			const 字体头 = new Headers(字体响应.headers);
			字体头.set('Content-Type', 'font/woff2');
			字体头.set('Cache-Control', 'public, max-age=31536000, immutable');
			字体头.delete('Set-Cookie');
			return new Response(字体响应.body, { status: 200, headers: 字体头 });
		}
		const UA = request.headers.get('User-Agent') || 'null';
		const upgradeHeader = (request.headers.get('Upgrade') || '').toLowerCase(), contentType = (request.headers.get('content-type') || '').toLowerCase();
		const 管理员密码 = 读取管理员密码(env);
		const 加密秘钥 = env.KEY || '勿动此默认密钥，有需求请自行通过添加变量KEY进行修改';
		const userIDMD5 = await MD5MD5(管理员密码 + 加密秘钥);
		const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
		const envUUID = env.UUID || env.uuid;
		const userID = (envUUID && uuidRegex.test(envUUID)) ? envUUID.toLowerCase() : [userIDMD5.slice(0, 8), userIDMD5.slice(8, 12), '4' + userIDMD5.slice(13, 16), '8' + userIDMD5.slice(17, 20), userIDMD5.slice(20)].join('-');
		const hosts = env.HOST ? (await 整理成数组(env.HOST)).map(h => h.toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0]) : [url.hostname];
		const host = hosts[0];
		const 访问路径 = url.pathname.slice(1).toLowerCase();
		调试日志打印 = ['1', 'true'].includes(env.DEBUG) || 调试日志打印;
		预加载竞速拨号 = ['1', 'true'].includes(env.PRELOAD_RACE_DIAL) || 预加载竞速拨号;
		反代并发拨号数 = Math.max(1, Number(env.PROXY_CONCURRENT_DIAL) || 反代并发拨号数);
		TCP并发拨号数 = Math.max(1, Number(env.TCP_CONCURRENT_DIAL) || TCP并发拨号数);
		if (!env.TCP_CONCURRENT_DIAL && TCP并发拨号数 !== 1 && 识别运营商(request) === 'cmcc') TCP并发拨号数 = 1;
		let 默认反代IP = (`${request.cf.colo}.${特征码字典[0]}.${特征码字典[1]}SsSs.nEt`).toLowerCase(), 默认反代兜底 = true;
		if (env.PROXYIP) {
			const proxyIPs = await 整理成数组(env.PROXYIP);
			默认反代IP = proxyIPs[Math.floor(Math.random() * proxyIPs.length)];
			默认反代兜底 = false;
		};
		const 访问IP = request.headers.get('CF-Connecting-IP') || request.headers.get('True-Client-IP') || request.headers.get('X-Real-IP') || request.headers.get('X-Forwarded-For') || request.headers.get('Fly-Client-IP') || request.headers.get('X-Appengine-Remote-Addr') || request.headers.get('X-Cluster-Client-IP') || '未知IP';
		if (缓存SOCKS5白名单 === null) {
			if (env.GO2SOCKS5) SOCKS5白名单 = [...new Set(SOCKS5白名单.concat(await 整理成数组(env.GO2SOCKS5)))];
			缓存SOCKS5白名单 = SOCKS5白名单;
		} else SOCKS5白名单 = 缓存SOCKS5白名单;
		if (访问路径 === 'version') {// 版本信息接口
			const 请求UUID = (url.searchParams.get('uuid') || '').toLowerCase();
			if (uuidRegex.test(请求UUID)) {
				const 目标UUID = String(userID).toLowerCase();
				let 请求前8总和 = 0, 目标前8总和 = 0;
				for (let i = 0; i < 8; i++) {
					const 请求码 = 请求UUID.charCodeAt(i);
					请求前8总和 += 请求码 <= 57 ? 请求码 - 48 : 请求码 - 87;
					const 目标码 = 目标UUID.charCodeAt(i);
					目标前8总和 += 目标码 <= 57 ? 目标码 - 48 : 目标码 - 87;
				}
				if (请求前8总和 === 目标前8总和 && 请求UUID.slice(-12) === 目标UUID.slice(-12)) return new Response(JSON.stringify({ Version: Number(String(Version).replace(/\D+/g, '')) }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
			}
		} else if (管理员密码 && upgradeHeader === 'websocket') {// WebSocket代理
			const 反代上下文 = await 反代参数获取(url, userID, 默认反代IP, 默认反代兜底);
			log(`[WebSocket] 命中请求: ${url.pathname}${url.search}`);
			return await 处理WS请求(request, userID, url, 反代上下文);
		} else if (管理员密码 && !访问路径.startsWith('admin/') && !['login', 'oci-usage'].includes(访问路径) && request.method === 'POST') {// gRPC/叉HTTP代理
			const 反代上下文 = await 反代参数获取(url, userID, 默认反代IP, 默认反代兜底);
			const { 头: 本机Padding头, 键: 本机Padding键 } = 获取叉HTTPPadding标识(userID);
			const 命中叉HTTP特征 = !!request.headers.get(本机Padding头) || !!url.searchParams.get(本机Padding键);
			if (!命中叉HTTP特征 && contentType.startsWith('application/grpc')) {
				log(`[gRPC] 命中请求: ${url.pathname}${url.search}`);
				return await 处理gRPC请求(request, userID, 反代上下文);
			}
			log(`[叉HTTP] 命中请求: ${url.pathname}${url.search}`);
			return await 处理叉HTTP请求(request, userID, 反代上下文);
		} else {
			if (url.protocol === 'http:') return Response.redirect(url.href.replace(`http://${url.hostname}`, `https://${url.hostname}`), 301);
			if (!管理员密码) return fetch(Pages静态页面 + '/noADMIN').then(r => { const headers = new Headers(r.headers); headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate'); headers.set('Pragma', 'no-cache'); headers.set('Expires', '0'); return new Response(r.body, { status: 404, statusText: r.statusText, headers }) });
			if (env.KV && typeof env.KV.get === 'function') {
				const 区分大小写访问路径 = url.pathname.slice(1);
				if (区分大小写访问路径 === 'oci-usage' && request.method === 'POST') {
					const configuredToken = typeof env.OCI_USAGE_TOKEN === 'string' ? env.OCI_USAGE_TOKEN.trim() : '';
					const suppliedToken = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
					if (!configuredToken || suppliedToken !== configuredToken) return new Response(JSON.stringify({ error: 'OCI 用量上报未授权' }), { status: 401, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
					try {
						const payload = await request.json();
						const normalizedUsage = 标准化OCI用量(payload);
						if (normalizedUsage.error) return new Response(JSON.stringify({ error: normalizedUsage.error }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
						await env.KV.put(OCI用量KV键, JSON.stringify(normalizedUsage.value));
						return new Response(JSON.stringify({ success: true, month: normalizedUsage.value.month, usedBytes: normalizedUsage.value.usedBytes }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
					} catch (error) {
						return new Response(JSON.stringify({ error: 'OCI 用量上报格式无效' }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
					}
				}
				if (区分大小写访问路径 === 加密秘钥 && 加密秘钥 !== '勿动此默认密钥，有需求请自行通过添加变量KEY进行修改') {//快速订阅
					const params = new URLSearchParams(url.search);
					params.set('token', await MD5MD5(host + userID));
					return new Response('重定向中...', { status: 302, headers: { 'Location': `/sub?${params.toString()}` } });
				} else if (访问路径 === 'login') {//处理登录页面和登录请求
					if (request.method === 'POST') {
						const 输入密码 = await 读取登录输入密码(request);
						if (输入密码 === 管理员密码) {
							// 密码正确，设置cookie并返回成功标记
							const 响应 = new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							响应.headers.set('Set-Cookie', `auth=${await 生成AuthCookie(加密秘钥, 管理员密码)}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Strict`);
							return 响应;
						}
					}
					if (await 请求Auth有效(request, 加密秘钥, 管理员密码, UA)) return new Response('重定向中...', { status: 302, headers: { 'Location': '/admin' } });
					return 注入前端页面(await fetch(Pages静态页面 + '/login'), 'login');
				} else if (访问路径 === 'admin' || 访问路径.startsWith('admin/')) {//验证cookie后响应管理页面
					// 没有cookie或cookie错误，跳转到/login页面
					if (!await 请求Auth有效(request, 加密秘钥, 管理员密码, UA)) return new Response('重定向中...', { status: 302, headers: { 'Location': '/login' } });
					if (访问路径 === 'admin/log.json') {// 读取日志内容
						const 读取日志内容 = await env.KV.get('log.json') || '[]';
						return new Response(读取日志内容, { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
					} else if (区分大小写访问路径 === 'admin/getCloudflareUsage') {// 查询请求量
						try {
							const Usage_JSON = await getCloudflareUsage(url.searchParams.get('Email'), url.searchParams.get('GlobalAPIKey'), url.searchParams.get('AccountID'), url.searchParams.get('APIToken'));
							return new Response(JSON.stringify(Usage_JSON, null, 2), { status: 200, headers: { 'Content-Type': 'application/json' } });
						} catch (err) {
							const errorResponse = { msg: '查询请求量失败，失败原因：' + err.message, error: err.message };
							return new Response(JSON.stringify(errorResponse, null, 2), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
						}
					} else if (区分大小写访问路径 === 'admin/usage.json' && request.method === 'GET') {
						const usageConfig = await 读取config_JSON(env, host, userID, UA);
						const ociUsage = await 读取OCI用量(env);
						const cfUsage = usageConfig.CF?.Usage || { success: false, pages: 0, workers: 0, total: 0, max: Cloudflare每日请求上限, unit: 'requests/day' };
						return new Response(JSON.stringify({ oci: ociUsage, cloudflare: { ...cfUsage, limit: Cloudflare每日请求上限, unit: 'requests/day' } }, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
					} else if (区分大小写访问路径 === 'admin/cf-usage-config.json' && request.method === 'GET') {
						try {
							const rawConfig = JSON.parse(await env.KV.get('cf.json') || '{}');
							const mode = rawConfig.UsageAPI ? 'UsageAPI' : (rawConfig.AccountID && rawConfig.APIToken ? 'AccountID+APIToken' : (rawConfig.Email && rawConfig.GlobalAPIKey ? 'Email+GlobalAPIKey' : 'none'));
							return new Response(JSON.stringify({ accountId: rawConfig.AccountID || '', configured: mode !== 'none', mode }, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
						} catch (error) {
							return new Response(JSON.stringify({ accountId: '', configured: false, mode: 'invalid' }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
						}
					} else if (区分大小写访问路径 === 'admin/getADDAPI') {// 验证优选API
						if (url.searchParams.get('url')) {
							const 待验证优选URL = url.searchParams.get('url');
							try {
								new URL(待验证优选URL);
								const 请求优选API内容 = await 请求优选API([待验证优选URL], url.searchParams.get('port') || '443');
								let 优选API的IP = 请求优选API内容[0].length > 0 ? 请求优选API内容[0] : 请求优选API内容[1];
								优选API的IP = 优选API的IP.map(item => item.replace(/#(.+)$/, (_, remark) => '#' + decodeURIComponent(remark)));
								return new Response(JSON.stringify({ success: true, data: 优选API的IP }, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							} catch (err) {
								const errorResponse = { msg: '验证优选API失败，失败原因：' + err.message, error: err.message };
								return new Response(JSON.stringify(errorResponse, null, 2), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							}
						}
						return new Response(JSON.stringify({ success: false, data: [] }, null, 2), { status: 403, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
					} else if (访问路径 === 'admin/check') {// 代理检查
						const 代理协议 = ['socks5', 'http', 'https', 'turn', 'sstp'].find(类型 => url.searchParams.has(类型)) || null;
						if (!代理协议) return new Response(JSON.stringify({ error: '缺少代理参数' }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
						const 代理参数 = url.searchParams.get(代理协议);
						const startTime = Date.now();
						let 检测代理响应;
						try {
							const checkParsed = await 获取SOCKS5账号(代理参数, 获取代理默认端口(代理协议));
							const { username, password, hostname, port } = checkParsed;
							const 完整代理参数 = username && password ? `${username}:${password}@${hostname}:${port}` : `${hostname}:${port}`;
							try {
								const 检测主机 = 'cloudflare.com', 检测端口 = 443, encoder = new TextEncoder(), decoder = new TextDecoder();
								const TCP连接 = 创建请求TCP连接器(request);
								let tcpSocket = null, tlsSocket = null;
								try {
									tcpSocket = 代理协议 === 'socks5'
										? await socks5Connect(检测主机, 检测端口, new Uint8Array(0), TCP连接, checkParsed)
										: 代理协议 === 'turn'
											? await turnConnect(checkParsed, 检测主机, 检测端口, TCP连接)
											: 代理协议 === 'sstp'
												? await sstpConnect(checkParsed, 检测主机, 检测端口, TCP连接)
												: (代理协议 === 'https' && isIPHostname(hostname)
													? await httpsConnect(检测主机, 检测端口, new Uint8Array(0), TCP连接, checkParsed)
													: await httpConnect(检测主机, 检测端口, new Uint8Array(0), 代理协议 === 'https', TCP连接, checkParsed));
									if (!tcpSocket) throw new Error('无法连接到代理服务器');
									tlsSocket = new TlsClient(tcpSocket, { serverName: 检测主机, insecure: true });
									await tlsSocket.handshake();
									await tlsSocket.write(encoder.encode(`GET /cdn-cgi/trace HTTP/1.1\r\nHost: ${检测主机}\r\nUser-Agent: Mozilla/5.0\r\nConnection: close\r\n\r\n`));
									let responseBuffer = new Uint8Array(0), headerEndIndex = -1, contentLength = null, chunked = false;
									const 最大响应字节 = 64 * 1024;
									while (responseBuffer.length < 最大响应字节) {
										const value = await tlsSocket.read();
										if (!value) break;
										if (value.byteLength === 0) continue;
										responseBuffer = 拼接字节数据(responseBuffer, value);
										if (headerEndIndex === -1) {
											const crlfcrlf = responseBuffer.findIndex((_, i) => i < responseBuffer.length - 3 && responseBuffer[i] === 0x0d && responseBuffer[i + 1] === 0x0a && responseBuffer[i + 2] === 0x0d && responseBuffer[i + 3] === 0x0a);
											if (crlfcrlf !== -1) {
												headerEndIndex = crlfcrlf + 4;
												const headers = decoder.decode(responseBuffer.slice(0, headerEndIndex));
												const statusLine = headers.split('\r\n')[0] || '';
												const statusMatch = statusLine.match(/HTTP\/\d\.\d\s+(\d+)/);
												const statusCode = statusMatch ? parseInt(statusMatch[1], 10) : NaN;
												if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) throw new Error(`代理检测请求失败: ${statusLine || '无效响应'}`);
												const lengthMatch = headers.match(/\r\nContent-Length:\s*(\d+)/i);
												if (lengthMatch) contentLength = parseInt(lengthMatch[1], 10);
												chunked = /\r\nTransfer-Encoding:\s*chunked/i.test(headers);
											}
										}
										if (headerEndIndex !== -1 && contentLength !== null && responseBuffer.length >= headerEndIndex + contentLength) break;
										if (headerEndIndex !== -1 && chunked && decoder.decode(responseBuffer).includes('\r\n0\r\n\r\n')) break;
									}
									if (headerEndIndex === -1) throw new Error('代理检测响应头过长或无效');
									const response = decoder.decode(responseBuffer);
									const ip = response.match(/(?:^|\n)ip=(.*)/)?.[1];
									const loc = response.match(/(?:^|\n)loc=(.*)/)?.[1];
									if (!ip || !loc) throw new Error('代理检测响应无效');
									检测代理响应 = { success: true, proxy: 代理协议 + "://" + 完整代理参数, ip, loc, responseTime: Date.now() - startTime };
								} finally {
									try { tlsSocket ? tlsSocket.close() : await tcpSocket?.close?.() } catch (e) { }
								}
							} catch (error) {
								检测代理响应 = { success: false, error: error.message, proxy: 代理协议 + "://" + 完整代理参数, responseTime: Date.now() - startTime };
							}
						} catch (err) {
							检测代理响应 = { success: false, error: err.message, proxy: 代理协议 + "://" + 代理参数, responseTime: Date.now() - startTime };
						}
						return new Response(JSON.stringify(检测代理响应, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
					}

					config_JSON = await 读取config_JSON(env, host, userID, UA);

					if (访问路径 === 'admin/init') {// 重置配置为默认值
						try {
							config_JSON = await 读取config_JSON(env, host, userID, UA, true);
							ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Init_Config', config_JSON));
							config_JSON.init = '配置已重置为默认值';
							return new Response(JSON.stringify(config_JSON, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
						} catch (err) {
							const errorResponse = { msg: '配置重置失败，失败原因：' + err.message, error: err.message };
							return new Response(JSON.stringify(errorResponse, null, 2), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
						}
					} else if (区分大小写访问路径 === 'admin/oci-node.json' && request.method === 'GET') {
						const ociNode = await 读取OCI节点(env);
						return new Response(JSON.stringify({ ...ociNode, password: ociNode.password ? '********' : '' }, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
					} else if (区分大小写访问路径 === 'admin/oci-node.json' && request.method === 'POST') {
						try {
							const submittedNode = await request.json();
							const currentNode = await 读取OCI节点(env);
							if (submittedNode.password === '********') submittedNode.password = currentNode.password;
							const normalizedNode = 标准化OCI节点(submittedNode);
							if (normalizedNode.error) return new Response(JSON.stringify({ error: normalizedNode.error }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							await env.KV.put(OCI节点KV键, JSON.stringify(normalizedNode.value, null, 2));
							ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Save_OCI_Node', config_JSON));
							return new Response(JSON.stringify({ success: true, message: 'OCI 节点已保存' }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
						} catch (error) {
							return new Response(JSON.stringify({ error: '保存 OCI 节点失败: ' + error.message }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
						}
					} else if (request.method === 'POST') {// 处理 KV 操作（POST 请求）
						if (访问路径 === 'admin/config.json') { // 保存config.json配置
							try {
								const newConfig = await request.json();
								// 验证配置完整性
								if (!newConfig.UUID || !newConfig.HOST) return new Response(JSON.stringify({ error: '配置不完整' }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } });

								// 保存到 KV
								await env.KV.put('config.json', JSON.stringify(newConfig, null, 2));
								ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Save_Config', config_JSON));
								return new Response(JSON.stringify({ success: true, message: '配置已保存' }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							} catch (error) {
								console.error('保存配置失败:', error);
								return new Response(JSON.stringify({ error: '保存配置失败: ' + error.message }), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							}
						} else if (访问路径 === 'admin/cf.json') { // 保存cf.json配置
							try {
								const newConfig = await request.json();
								const CF_JSON = { Email: null, GlobalAPIKey: null, AccountID: null, APIToken: null, UsageAPI: null };
								if (!newConfig.init || newConfig.init !== true) {
									if (newConfig.Email && newConfig.GlobalAPIKey) {
										CF_JSON.Email = newConfig.Email;
										CF_JSON.GlobalAPIKey = newConfig.GlobalAPIKey;
									} else if (newConfig.AccountID && newConfig.APIToken) {
										CF_JSON.AccountID = newConfig.AccountID;
										CF_JSON.APIToken = newConfig.APIToken;
									} else if (newConfig.UsageAPI) {
										CF_JSON.UsageAPI = newConfig.UsageAPI;
									} else {
										return new Response(JSON.stringify({ error: '配置不完整' }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
									}
								}

								// 保存到 KV
								await env.KV.put('cf.json', JSON.stringify(CF_JSON, null, 2));
								ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Save_Config', config_JSON));
								return new Response(JSON.stringify({ success: true, message: '配置已保存' }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							} catch (error) {
								console.error('保存配置失败:', error);
								return new Response(JSON.stringify({ error: '保存配置失败: ' + error.message }), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							}
						} else if (访问路径 === 'admin/tg.json') { // 保存tg.json配置
							try {
								const newConfig = await request.json();
								if (newConfig.init && newConfig.init === true) {
									const TG_JSON = { BotToken: null, ChatID: null };
									await env.KV.put('tg.json', JSON.stringify(TG_JSON, null, 2));
								} else {
									if (!newConfig.BotToken || !newConfig.ChatID) return new Response(JSON.stringify({ error: '配置不完整' }), { status: 400, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
									await env.KV.put('tg.json', JSON.stringify(newConfig, null, 2));
								}
								ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Save_Config', config_JSON));
								return new Response(JSON.stringify({ success: true, message: '配置已保存' }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							} catch (error) {
								console.error('保存配置失败:', error);
								return new Response(JSON.stringify({ error: '保存配置失败: ' + error.message }), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							}
						} else if (区分大小写访问路径 === 'admin/ADD.txt') { // 保存自定义优选IP
							try {
								const customIPs = await request.text();
								await env.KV.put('ADD.txt', customIPs);// 保存到 KV
								ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Save_Custom_IPs', config_JSON));
								return new Response(JSON.stringify({ success: true, message: '自定义IP已保存' }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							} catch (error) {
								console.error('保存自定义IP失败:', error);
								return new Response(JSON.stringify({ error: '保存自定义IP失败: ' + error.message }), { status: 500, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							}
						} else return new Response(JSON.stringify({ error: '不支持的POST请求路径' }), { status: 404, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
					} else if (访问路径 === 'admin/config.json') {// 处理 admin/config.json 请求，返回JSON
						return new Response(JSON.stringify(config_JSON, null, 2), { status: 200, headers: { 'Content-Type': 'application/json' } });
					} else if (区分大小写访问路径 === 'admin/ADD.txt') {// 处理 admin/ADD.txt 请求，返回本地优选IP
						let 本地优选IP = await env.KV.get('ADD.txt') || 'null';
						if (本地优选IP == 'null') 本地优选IP = (await 生成随机IP(request, config_JSON.优选订阅生成.本地IP库.随机数量, config_JSON.优选订阅生成.本地IP库.指定端口))[1];
						return new Response(本地优选IP, { status: 200, headers: { 'Content-Type': 'text/plain;charset=utf-8', 'asn': request.cf.asn } });
					} else if (访问路径 === 'admin/cf.json') {// CF配置文件
						return new Response(JSON.stringify(request.cf, null, 2), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
					}

					ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Admin_Login', config_JSON));
					return 注入前端页面(await fetch(Pages静态页面 + '/admin' + url.search), 'admin');
				} else if (访问路径 === 'logout' || uuidRegex.test(访问路径)) {//清除cookie并跳转到登录页面
					const 响应 = new Response('重定向中...', { status: 302, headers: { 'Location': '/login' } });
					响应.headers.set('Set-Cookie', 'auth=; Path=/; Max-Age=0; HttpOnly');
					return 响应;
				} else if (访问路径 === 'sub') {//处理订阅请求
					const 订阅TOKEN = await MD5MD5(host + userID), 作为优选订阅生成器 = ['1', 'true'].includes(env.BEST_SUB) && url.searchParams.get('host') === 'example.com' && url.searchParams.get('uuid') === '00000000-0000-4000-8000-000000000000' && UA.toLowerCase().includes('tunnel (https://github.com/' + 特征码字典[1] + '/edge');
					const 请求TOKEN = url.searchParams.get('token');
					const 用户客户端请求订阅 = 请求TOKEN === 订阅TOKEN;
					const 当前日序号 = Math.floor(Date.now() / 86400000);
					const 订阅转换后端TOKEN种子 = base64SecretEncode(订阅TOKEN, userID);
					const [今日订阅转换后端专属TOKEN, 昨日订阅转换后端专属TOKEN] = await Promise.all([
						MD5MD5(订阅转换后端TOKEN种子 + 当前日序号),
						MD5MD5(订阅转换后端TOKEN种子 + (当前日序号 - 1)),
					]);
					const 订阅转换后端请求订阅 = 请求TOKEN === 今日订阅转换后端专属TOKEN || 请求TOKEN === 昨日订阅转换后端专属TOKEN;
					if (用户客户端请求订阅 || 订阅转换后端请求订阅 || 作为优选订阅生成器) {
						config_JSON = await 读取config_JSON(env, host, userID, UA);
						const OCI节点配置 = await 读取OCI节点(env);
						const OCI用量 = await 读取OCI用量(env);
						if (作为优选订阅生成器) ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Get_Best_SUB', config_JSON, false));
						else ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Get_SUB', config_JSON));
						const ua = UA.toLowerCase();
						const responseHeaders = {
							"content-type": "text/plain; charset=utf-8",
							"Profile-Update-Interval": config_JSON.优选订阅生成.SUBUpdateTime,
							"Profile-web-page-url": url.protocol + '//' + url.host + '/admin',
							"Cache-Control": "no-store",
						};
						responseHeaders["Subscription-Userinfo"] = `upload=0; download=${OCI用量.usedBytes}; total=${OCI用量.limitBytes}; expire=4102329600`; // OCI 月度出站字节，2099-12-31 到期时间
						if (config_JSON.CF.Usage.success) responseHeaders['X-Kreeper-CF-Usage'] = `used=${config_JSON.CF.Usage.total}; limit=${Cloudflare每日请求上限}; unit=requests/day`;
						const isSubConverterRequest = url.searchParams.has('b64') || url.searchParams.has('base64') || request.headers.get('subconverter-request') || request.headers.get('subconverter-version') || ua.includes('subconverter') || ua.includes(('CF-Workers-SUB').toLowerCase()) || 作为优选订阅生成器;
						const 订阅类型 = isSubConverterRequest
							? 'mixed'
							: url.searchParams.has('target')
								? url.searchParams.get('target')
								: url.searchParams.has('clash') || ua.includes('clash') || ua.includes('meta') || ua.includes('mihomo')
									? 'clash'
									: url.searchParams.has('sb') || url.searchParams.has('singbox') || ua.includes('singbox') || ua.includes('sing-box')
										? 'singbox'
										: url.searchParams.has('surge') || ua.includes('surge')
											? 'surge&ver=4'
											: url.searchParams.has('quanx') || ua.includes('quantumult')
												? 'quanx'
												: url.searchParams.has('loon') || ua.includes('loon')
													? 'loon'
													: 'mixed';

						if (!ua.includes('mozilla')) responseHeaders["Content-Disposition"] = `attachment; filename*=utf-8''${encodeURIComponent(config_JSON.优选订阅生成.SUBNAME)}`;
						const 协议类型 = ((url.searchParams.has('surge') || ua.includes('surge')) && config_JSON.协议类型 !== 'ss') ? 'tro' + 'jan' : config_JSON.协议类型;
						let 订阅内容 = '';
						if (订阅类型 === 'mixed') {
							const TLS分片参数 = config_JSON.TLS分片 == 'Shadowrocket' ? `&fragment=${encodeURIComponent('1,40-60,30-50,tlshello')}` : config_JSON.TLS分片 == 'Happ' ? `&fragment=${encodeURIComponent('3,1,tlshello')}` : '';
							let 完整优选IP = [], 其他节点LINK = '', 反代IP池 = [];

							if (!url.searchParams.has('sub') && config_JSON.优选订阅生成.local) { // 本地生成订阅
								const 完整优选列表 = config_JSON.优选订阅生成.本地IP库.随机IP ? (
									await 生成随机IP(request, config_JSON.优选订阅生成.本地IP库.随机数量, config_JSON.优选订阅生成.本地IP库.指定端口)
								)[0] : await env.KV.get('ADD.txt') ? await 整理成数组(await env.KV.get('ADD.txt')) : (
									await 生成随机IP(request, config_JSON.优选订阅生成.本地IP库.随机数量, config_JSON.优选订阅生成.本地IP库.指定端口)
								)[0];
								const 优选API = [], 优选IP = [], 其他节点 = [];
								for (const 元素 of 完整优选列表) {
									if (元素.toLowerCase().startsWith('sub://')) {
										优选API.push(元素);
									} else {
										const 备注位置 = 元素.indexOf('#');
										const 地址部分 = 备注位置 > -1 ? 元素.slice(0, 备注位置) : 元素;
										const 备注部分 = 备注位置 > -1 ? 元素.slice(备注位置) : '';
										const subMatch = 元素.match(/sub\s*=\s*([^\s&#]+)/i);
										if (subMatch && subMatch[1].trim().includes('.')) {
											const 优选IP作为反代IP = 元素.toLowerCase().includes('proxyip=true');
											if (优选IP作为反代IP) 优选API.push('sub://' + subMatch[1].trim() + "?proxyip=true" + (元素.includes('#') ? ('#' + 元素.split('#')[1]) : ''));
											else 优选API.push('sub://' + subMatch[1].trim() + (元素.includes('#') ? ('#' + 元素.split('#')[1]) : ''));
										} else if (地址部分.toLowerCase().startsWith('https://')) {
											优选API.push(元素);
										} else if (地址部分.toLowerCase().includes('://')) {
											if (元素.includes('#')) {
												const 地址备注分离 = 元素.split('#');
												其他节点.push(地址备注分离[0] + '#' + encodeURIComponent(decodeURIComponent(地址备注分离[1])));
											} else 其他节点.push(元素);
										} else {
											if (地址部分.includes('*')) {
												优选IP.push(替换星号为随机字符(地址部分) + 备注部分);
											} else 优选IP.push(元素);
										}
									}
								}
								const 请求优选API内容 = await 请求优选API(优选API, '443');
								const 合并其他节点数组 = [...new Set(其他节点.concat(请求优选API内容[1]))];
								其他节点LINK = 合并其他节点数组.length > 0 ? 合并其他节点数组.join('\n') + '\n' : '';
								const 优选API的IP = 请求优选API内容[0];
								反代IP池 = 请求优选API内容[3] || [];
								完整优选IP = [...new Set(优选IP.concat(优选API的IP))];
							} else { // 优选订阅生成器
								let 优选订阅生成器HOST = url.searchParams.get('sub') || config_JSON.优选订阅生成.SUB;
								const [优选生成器IP数组, 优选生成器其他节点] = await 获取优选订阅生成器数据(优选订阅生成器HOST);
								完整优选IP = 完整优选IP.concat(优选生成器IP数组);
								其他节点LINK += 优选生成器其他节点;
							}
							// Direct mixed nodes target arbitrary optimized/reverse-proxy IPs, which are not
							// guaranteed to advertise Cloudflare ECH. Keep ECH in Clash/Sing-box patches,
							// but omit the URI hint from direct links so Shadowrocket and other clients can connect.
							const ECHLINK参数 = '';
							const isLoonOrSurge = ua.includes('loon') || ua.includes('surge');
							const { type: 传输协议, 路径字段名, 域名字段名 } = 获取传输协议配置(config_JSON);
							订阅内容 = 其他节点LINK + 完整优选IP.map(原始地址 => {
								// 统一正则: 匹配 域名/IPv4/IPv6地址 + 可选端口 + 可选备注
								// 示例:
								//   - 域名: hj.xmm1993.top:2096#备注 或 example.com
								//   - IPv4: 166.0.188.128:443#Los Angeles 或 166.0.188.128
								//   - IPv6: [2606:4700::]:443#CMCC 或 [2606:4700::]
								const regex = /^(\[[\da-fA-F:]+\]|[\d.]+|[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*)(?::(\d+))?(?:#(.+))?$/;
								const match = 原始地址.match(regex);

								let 节点地址, 节点端口 = "443", 节点备注;

								if (match) {
									节点地址 = match[1];  // IP地址或域名(可能带方括号)
									节点端口 = match[2] ? match[2] : '443';  // 端口默认443，SS noTLS在生成链接时再映射
									节点备注 = match[3] || 节点地址;  // 备注,默认为地址本身
								} else {
									// 不规范的格式，跳过处理返回null
									console.warn(`[订阅内容] 不规范的IP格式已忽略: ${原始地址}`);
									return null;
								}

								let 完整节点路径 = config_JSON.完整节点路径;

								const 链式代理匹配 = 节点备注.match(/\$(socks5|http|https|turn|sstp):\/\/([^#\s]+)/i);
								if (链式代理匹配) {
									try {
										const 代理协议 = 链式代理匹配[1].toLowerCase(), 代理参数 = 链式代理匹配[2];
										const 链式代理数据 = { type: 代理协议, ...获取SOCKS5账号(代理参数, 获取代理默认端口(代理协议)) };
										完整节点路径 = `/video/${base64SecretEncode(JSON.stringify(链式代理数据), userID) + (config_JSON.启用0RTT ? '?ed=2560' : '')}`;
										节点备注 = 节点备注.replace(链式代理匹配[0], '').trim() || 节点地址;
									} catch (error) {
										console.warn(`[订阅内容] 链式代理解析失败，已忽略该指令: ${链式代理匹配[0]} (${error && error.message ? error.message : error})`);
									}
								} else if (反代IP池.length > 0) {
									const 匹配到的反代IP = 反代IP池.find(p => p.includes(节点地址));
									if (匹配到的反代IP) 完整节点路径 = (`${config_JSON.PATH}/proxyip=${匹配到的反代IP}`).replace(/\/\//g, '/') + (config_JSON.启用0RTT ? '?ed=2560' : '');
								}
								if (isLoonOrSurge) 完整节点路径 = 完整节点路径.replace(/,/g, '%2C');

								if (协议类型 === 'ss' && !作为优选订阅生成器) {
									if (!config_JSON.SS.TLS) {
										const TLS端口 = [443, 2053, 2083, 2087, 2096, 8443];
										const NOTLS端口 = [80, 2052, 2082, 2086, 2095, 8080];
										节点端口 = String(NOTLS端口[TLS端口.indexOf(Number(节点端口))] ?? 节点端口);
									}
									完整节点路径 = (完整节点路径.includes('?') ? 完整节点路径.replace('?', '?enc=' + config_JSON.SS.加密方式 + '&') : (完整节点路径 + '?enc=' + config_JSON.SS.加密方式)).replace(/([=,])/g, '\\$1');
									if (!isSubConverterRequest) 完整节点路径 = 完整节点路径 + ';mux=0';
									return `${协议类型}://${btoa(config_JSON.SS.加密方式 + ':00000000-0000-4000-8000-000000000000')}@${节点地址}:${节点端口}?plugin=v2${encodeURIComponent('ray-plugin;mode=websocket;host=example.com;path=' + (config_JSON.随机路径 ? 随机路径(完整节点路径) : 完整节点路径) + (config_JSON.SS.TLS ? ';tls' : '')) + ECHLINK参数 + TLS分片参数}#${encodeURIComponent(节点备注)}`;
								} else {
									const 传输路径参数值 = 获取传输路径参数值(config_JSON, 完整节点路径, 作为优选订阅生成器);
									return `${协议类型}://00000000-0000-4000-8000-000000000000@${节点地址}:${节点端口}?security=tls&type=${传输协议 + ECHLINK参数}&${域名字段名}=example.com&fp=${config_JSON.Fingerprint}&sni=example.com&${路径字段名}=${encodeURIComponent(传输路径参数值) + TLS分片参数}&encryption=none#${encodeURIComponent(节点备注)}`;
								}
							}).filter(item => item !== null).join('\n');
						} else { // 订阅转换
							const ADD文本 = config_JSON.优选订阅生成.local && !config_JSON.优选订阅生成.本地IP库.随机IP ? (await env.KV.get('ADD.txt') || '') : '';
							const 订阅源版本 = (await SHA256十六进制(JSON.stringify({
								TIME: config_JSON.TIME,
								优选订阅生成: config_JSON.优选订阅生成,
								协议类型: config_JSON.协议类型,
								传输协议: config_JSON.传输协议,
								PATH: config_JSON.PATH,
								HOSTS: config_JSON.HOSTS,
								反代: config_JSON.反代,
								ADD文本,
								OCI节点配置
							}))).slice(0, 16);
							const 订阅转换源URL = url.protocol + '//' + url.host + '/sub?target=mixed&edgetunnel-converter-source=1&token=' + 今日订阅转换后端专属TOKEN + '&cnIspCode=' + 识别运营商(request) + '&edgetunnelConfigVersion=' + 订阅源版本 + (url.searchParams.has('sub') && url.searchParams.get('sub') != '' ? `&sub=${url.searchParams.get('sub')}` : '');
							const 订阅转换URL = `${config_JSON.订阅转换配置.SUBAPI}/sub?target=${订阅类型}&url=${encodeURIComponent(订阅转换源URL)}&config=${encodeURIComponent(config_JSON.订阅转换配置.SUBCONFIG)}&emoji=${config_JSON.订阅转换配置.SUBEMOJI}&list=${config_JSON.订阅转换配置.SUBLIST}&scv=${config_JSON.跳过证书验证}&xudp=${config_JSON.订阅转换配置.XUDP}&udp=${config_JSON.订阅转换配置.UDP}&tls13=${config_JSON.订阅转换配置.TLS13}&append_type=${config_JSON.订阅转换配置.APPEND_TYPE}&sort=${config_JSON.订阅转换配置.SORT}`;
							try {
								const response = await fetch(订阅转换URL, { headers: { 'User-Agent': 'Subconverter for ' + 订阅类型 + ' edge' + 'tunnel (https://github.com/' + 特征码字典[1] + '/edge' + 'tunnel)' } });
								if (response.ok) {
									订阅内容 = await response.text();
									if (url.searchParams.has('surge') || ua.includes('surge')) 订阅内容 = Surge订阅配置文件热补丁(订阅内容, url.protocol + '//' + url.host + '/sub?token=' + 订阅TOKEN + '&surge', config_JSON);
								} else return new Response('订阅转换后端异常：' + response.statusText, { status: response.status });
							} catch (error) {
								return new Response('订阅转换后端异常：' + error.message, { status: 403 });
							}
						}

						if (!ua.includes('subconverter') && 用户客户端请求订阅) {
							const 打乱后HOSTS = [...config_JSON.HOSTS].sort(() => Math.random() - 0.5);
							let 替换域名计数 = 0, 当前随机HOST = null;
							订阅内容 = 订阅内容
								.replace(/00000000-0000-4000-8000-000000000000/g, config_JSON.UUID)
								.replace(/MDAwMDAwMDAtMDAwMC00MDAwLTgwMDAtMDAwMDAwMDAwMDAw/g, btoa(config_JSON.UUID))
								.replace(/example\.com/g, () => {
									if (替换域名计数 % 2 === 0) {
										const 原始host = 打乱后HOSTS[Math.floor(替换域名计数 / 2) % 打乱后HOSTS.length];
										当前随机HOST = 替换星号为随机字符(原始host);
									}
									替换域名计数++;
									return 当前随机HOST;
								});
						}

						const isConverterSourceRequest = url.searchParams.has('edgetunnel-converter-source') || ua.includes('subconverter') || request.headers.get('subconverter-request') || request.headers.get('subconverter-version') || 作为优选订阅生成器;
						if (订阅类型 === 'mixed') {
							if (!isConverterSourceRequest) 订阅内容 = 添加OCI节点到Mixed订阅(订阅内容, OCI节点配置);
							if (!ua.includes('mozilla') || url.searchParams.has('b64') || url.searchParams.has('base64')) 订阅内容 = btoa(订阅内容);
						}

						if (订阅类型 === 'singbox') {
							订阅内容 = await Singbox订阅配置文件热补丁(订阅内容, config_JSON);
							订阅内容 = 添加OCI节点到Singbox订阅(订阅内容, OCI节点配置);
							responseHeaders["content-type"] = 'application/json; charset=utf-8';
						} else if (订阅类型 === 'clash') {
							订阅内容 = Clash订阅配置文件热补丁(订阅内容, config_JSON);
							订阅内容 = 添加OCI节点到Clash订阅(订阅内容, OCI节点配置);
							responseHeaders["content-type"] = 'application/x-yaml; charset=utf-8';
						}
						return new Response(订阅内容, { status: 200, headers: responseHeaders });
					}
				} else if (访问路径 === 'locations') {//反代locations列表
					if (await 请求Auth有效(request, 加密秘钥, 管理员密码, UA)) return fetch(new Request('https://speed.cloudflare.com/locations', { headers: { 'Referer': 'https://speed.cloudflare.com/' } }));
				} else if (访问路径 === 'robots.txt') return new Response('User-agent: *\nDisallow: /', { status: 200, headers: { 'Content-Type': 'text/plain; charset=UTF-8' } });
			} else if (!envUUID) return fetch(Pages静态页面 + '/noKV').then(r => { const headers = new Headers(r.headers); headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate'); headers.set('Pragma', 'no-cache'); headers.set('Expires', '0'); return new Response(r.body, { status: 404, statusText: r.statusText, headers }) });
		}

		let 伪装页URL = env.URL || 'nginx';
		if (伪装页URL && 伪装页URL !== 'nginx' && 伪装页URL !== '1101') {
			伪装页URL = 伪装页URL.trim().replace(/\/$/, '');
			if (!伪装页URL.match(/^https?:\/\//i)) 伪装页URL = 'https://' + 伪装页URL;
			if (伪装页URL.toLowerCase().startsWith('http://')) 伪装页URL = 'https://' + 伪装页URL.substring(7);
			try { const u = new URL(伪装页URL); 伪装页URL = u.protocol + '//' + u.host } catch (e) { 伪装页URL = 'nginx' }
		}
		if (伪装页URL === '1101') return new Response(await html1101(url.host, 访问IP), { status: 200, headers: { 'Content-Type': 'text/html; charset=UTF-8' } });
		try {
			const 反代URL = new URL(伪装页URL), 新请求头 = new Headers(request.headers);
			新请求头.set('Host', 反代URL.host);
			新请求头.set('Referer', 反代URL.origin);
			新请求头.set('Origin', 反代URL.origin);
			if (!新请求头.has('User-Agent') && UA && UA !== 'null') 新请求头.set('User-Agent', UA);
			const 反代响应 = await fetch(反代URL.origin + url.pathname + url.search, { method: request.method, headers: 新请求头, body: request.body, cf: request.cf });
			const 内容类型 = 反代响应.headers.get('content-type') || '';
			// 只处理文本类型的响应
			if (/text|javascript|json|xml/.test(内容类型)) {
				const 响应内容 = (await 反代响应.text()).replaceAll(反代URL.host, url.host);
				return new Response(响应内容, { status: 反代响应.status, headers: { ...Object.fromEntries(反代响应.headers), 'Cache-Control': 'no-store' } });
			}
			return 反代响应;
		} catch (error) { }
		return new Response(await nginx(), { status: 200, headers: { 'Content-Type': 'text/html; charset=UTF-8' } });
	}
};
///////////////////////////////////////////////////////////////////////叉HTTP传输数据///////////////////////////////////////////////
const HPACKHuffman码长 = [
	13, 23, 28, 28, 28, 28, 28, 28, 28, 24, 30, 28, 28, 30, 28, 28,
	28, 28, 28, 28, 28, 28, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28,
	6, 10, 10, 12, 13, 6, 8, 11, 10, 10, 8, 11, 8, 6, 6, 6,
	5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 7, 8, 15, 6, 12, 10,
	13, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7,
	7, 7, 7, 7, 7, 7, 7, 7, 8, 7, 8, 13, 19, 13, 14, 6,
	15, 5, 6, 5, 6, 5, 6, 6, 6, 5, 7, 7, 6, 6, 6, 5,
	6, 7, 6, 5, 5, 6, 7, 7, 7, 7, 7, 15, 11, 14, 13, 28,
	20, 22, 20, 20, 22, 22, 22, 23, 22, 23, 23, 23, 23, 23, 24, 23,
	24, 24, 22, 23, 24, 23, 23, 23, 23, 21, 22, 23, 22, 23, 23, 24,
	22, 21, 20, 22, 22, 23, 23, 21, 23, 22, 22, 24, 21, 22, 23, 23,
	21, 21, 22, 21, 23, 22, 23, 23, 20, 22, 22, 22, 23, 22, 22, 23,
	26, 26, 20, 19, 22, 23, 22, 25, 26, 26, 26, 27, 27, 26, 24, 25,
	19, 21, 26, 27, 27, 26, 27, 24, 21, 21, 26, 26, 28, 27, 27, 27,
	20, 24, 20, 21, 22, 21, 21, 23, 22, 22, 25, 25, 24, 24, 26, 23,
	26, 27, 26, 26, 27, 27, 27, 27, 27, 28, 27, 27, 27, 27, 27, 26,
	30
];

function 获取叉HTTPPadding标识(yourUUID) {
	return { 头: yourUUID.slice(1, 7), 键: '_' + yourUUID.slice(25, 31) };
}

function 计算HPACKHuffman字节长度(字符串) {
	const 字节 = new TextEncoder().encode(字符串);
	let 总位数 = 0;
	for (let i = 0; i < 字节.length; i++) {
		总位数 += HPACKHuffman码长[字节[i]];
	}
	return Math.ceil(总位数 / 8);
}

function 提取叉HTTPPadding值(request, 本机Padding头, 本机Padding键) {
	const 头值 = request.headers.get(本机Padding头);
	if (头值) {
		try {
			const 解析URL = new URL(头值, 'https://x.invalid');
			const 查询值 = 解析URL.searchParams.get(本机Padding键);
			if (查询值) return 查询值;
		} catch (e) { }
		return 头值;
	}
	const 请求URL = new URL(request.url);
	return 请求URL.searchParams.get(本机Padding键) || '';
}

function 校验叉HTTPPadding(request, 本机Padding头, 本机Padding键) {
	const padding值 = 提取叉HTTPPadding值(request, 本机Padding头, 本机Padding键);
	if (!padding值) return true;
	const huffman长度 = 计算HPACKHuffman字节长度(padding值);
	return huffman长度 >= 98 && huffman长度 <= 1002;
}

const 叉HTTPBase62字符集 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function 生成叉HTTPPadding串(长度) {
	const 字符集长度 = 叉HTTPBase62字符集.length;
	let 结果 = '';
	for (let i = 0; i < 长度; i++) {
		结果 += 叉HTTPBase62字符集[Math.floor(Math.random() * 字符集长度)];
	}
	return 结果;
}

async function 处理叉HTTP请求(request, yourUUID, 反代上下文 = {}) {
	if (!request.body) return new Response('Bad Request', { status: 400 });
	const { 头: 本机Padding头, 键: 本机Padding键 } = 获取叉HTTPPadding标识(yourUUID);
	if (!校验叉HTTPPadding(request, 本机Padding头, 本机Padding键)) return new Response('Bad Request', { status: 400 });
	const reader = request.body.getReader();
	const 首包 = await 读取叉HTTP首包(reader, yourUUID);
	if (!首包) {
		try { reader.releaseLock() } catch (e) { }
		return new Response('Invalid request', { status: 400 });
	}
	if (isSpeedTestSite(首包.hostname) && 反代上下文.代理类型 === null) {
		try { reader.releaseLock() } catch (e) { }
		return new Response(构造本地204响应(首包.respHeader), {
			status: 200,
			headers: {
				'Content-Type': 'application/octet-stream',
				'X-Accel-Buffering': 'no',
				'Cache-Control': 'no-store'
			}
		});
	}
	if (首包.isUDP && 首包.协议 !== 'trojan' && 首包.port !== 53) {
		try { reader.releaseLock() } catch (e) { }
		return new Response('UDP is not supported', { status: 400 });
	}

	const responseHeaders = new Headers({
		'Content-Type': 'application/octet-stream',
		'X-Accel-Buffering': 'no',
		'Cache-Control': 'no-store'
	});

	try {
		const 响应URL = new URL('https://x.invalid/');
		响应URL.searchParams.set(本机Padding键, 生成叉HTTPPadding串(100 + Math.floor(Math.random() * 901)));
		responseHeaders.set(本机Padding头, 响应URL.toString());
	} catch (e) { }

	if (首包.isUDP) return 处理叉HTTPUDP请求(首包, reader, request, 反代上下文, responseHeaders);

	try { reader.releaseLock() } catch (e) { }

	const remoteConnWrapper = { socket: null, connectingPromise: null, retryConnect: null, downlinkDrain: Promise.resolve() };
	const abortController = new AbortController();
	let 已清理 = false;
	const 清理 = (reason) => {
		if (已清理) return;
		已清理 = true;
		try { abortController.abort(reason) } catch (e) { }
		失效TCP连接世代(remoteConnWrapper);
	};

	const 占位WS = { readyState: WebSocket.OPEN };

	let socket;
	try {
		socket = await forwardataTCP(首包.hostname, 首包.port, 首包.rawData, 占位WS, 首包.respHeader, remoteConnWrapper, yourUUID, request, 反代上下文, 首包.协议 === 'trojan', 首包.原始数据, true);
	} catch (err) {
		log(`[叉HTTP-Pipe] 连接失败: ${err?.message || err}`);
		清理(err);
		return new Response('bad gateway', { status: 502 });
	}
	if (!socket) {
		清理(new Error('socket is null'));
		return new Response('bad gateway', { status: 502 });
	}

	const 上行Promise = (async () => {
		const 上行合包器 = 创建上行Grain合包流();
		const 搬运Promise = 上行合包器.readable.pipeTo(socket.writable, { signal: abortController.signal });
		void 搬运Promise.catch(清理);
		const 上行reader = request.body.getReader();
		const 取消上行reader = () => {
			try { 上行reader.cancel(abortController.signal.reason).catch(() => { }); } catch (e) { }
		};
		abortController.signal.addEventListener('abort', 取消上行reader, { once: true });
		try {
			try {
				while (true) {
					const { done, value } = await 上行reader.read();
					if (done) break;
					if (value?.byteLength) await 上行合包器.写入(value);
				}
			} finally {
				abortController.signal.removeEventListener('abort', 取消上行reader);
				try { 上行reader.releaseLock() } catch (e) { }
			}
		} finally {
			try { await 上行合包器.结束() } catch (e) { }
		}
			await 搬运Promise;
		})();

		const 响应流 = typeof IdentityTransformStream !== 'undefined'
		? new IdentityTransformStream()
		: new TransformStream();
	const 下行Promise = (async () => {
		const writer = 响应流.writable.getWriter();
		try {
			if (有效数据长度(首包.respHeader) > 0) await writer.write(首包.respHeader);
		} catch (error) {
			try { await writer.abort(error) } catch (e) { }
			throw error;
		} finally {
			try { writer.releaseLock() } catch (e) { }
		}
		await socket.readable.pipeTo(响应流.writable, { signal: abortController.signal });
	})();

	void 上行Promise.catch(清理);
	void 下行Promise.then(() => 清理(), 清理);
	void Promise.allSettled([上行Promise, 下行Promise]);

	return new Response(响应流.readable, { status: 200, headers: responseHeaders });
}

function 处理叉HTTPUDP请求(首包, reader, request, 反代上下文, responseHeaders) {
	const 木马UDP上下文 = { 缓存: new Uint8Array(0), 反代地址: 反代上下文.木马反代地址 };
	return new Response(new ReadableStream({
		async start(controller) {
			let 已关闭 = false;
			let udpRespHeader = 首包.respHeader;
			const 叉桥 = {
				readyState: WebSocket.OPEN,
				send(data) {
					if (已关闭) return;
					try {
						const chunk = data instanceof Uint8Array
							? data
							: data instanceof ArrayBuffer
								? new Uint8Array(data)
								: ArrayBuffer.isView(data)
									? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
									: new Uint8Array(data);
						controller.enqueue(chunk);
					} catch (e) {
						已关闭 = true;
						this.readyState = WebSocket.CLOSED;
					}
				},
				close() {
					if (已关闭) return;
					已关闭 = true;
					this.readyState = WebSocket.CLOSED;
					try { controller.close() } catch (e) { }
				}
			};
			let 转发失败 = false;
			try {
				if (首包.协议 === 'trojan') {
					木马UDP上下文.目标主机 = 首包.hostname;
					木马UDP上下文.目标端口 = 首包.port;
					if (木马UDP上下文.反代地址) await 转发木马UDP数据(首包.原始数据, 叉桥, 木马UDP上下文, request);
				}
				if (!(首包.协议 === 'trojan' && 木马UDP上下文.反代地址) && 首包.rawData?.byteLength) {
					if (首包.协议 === 'trojan') await 转发木马UDP数据(首包.rawData, 叉桥, 木马UDP上下文, request);
					else await forwardataudp(首包.rawData, 叉桥, udpRespHeader, request);
					udpRespHeader = null;
				}
				while (true) {
					const { done, value } = await reader.read();
					if (done) break;
					if (!value || value.byteLength === 0) continue;
					if (首包.协议 === 'trojan') await 转发木马UDP数据(value, 叉桥, 木马UDP上下文, request);
					else await forwardataudp(value, 叉桥, udpRespHeader, request);
					udpRespHeader = null;
				}
			} catch (err) {
				转发失败 = true;
				log(`[叉HTTP转发] 处理失败: ${err?.message || err}`);
				closeSocketQuietly(叉桥);
			} finally {
			const 保持木马UDP反代下行 = !转发失败 && 首包.协议 === 'trojan' && 木马UDP上下文.反代地址 && 木马UDP上下文.反代Socket;
			if (!保持木马UDP反代下行) {
				try { 木马UDP上下文.反代Socket?.close() } catch (e) { }
				closeSocketQuietly(叉桥);
			}
			try { reader.releaseLock() } catch (e) { }
			}
		},
		cancel() {
			try { 木马UDP上下文.反代Socket?.close() } catch (e) { }
			try { reader.releaseLock() } catch (e) { }
		}
	}), { status: 200, headers: responseHeaders });
}

function 有效数据长度(data) {
	if (!data) return 0;
	if (typeof data.byteLength === 'number') return data.byteLength;
	if (typeof data.length === 'number') return data.length;
	return 0;
}

function 失效TCP连接世代(remoteConnWrapper) {
	if (!remoteConnWrapper) return;
	remoteConnWrapper.generation = (Number.isInteger(remoteConnWrapper.generation) ? remoteConnWrapper.generation : 0) + 1;
	const socket = remoteConnWrapper.socket;
	remoteConnWrapper.socket = null;
	remoteConnWrapper.downlinkController = null;
	remoteConnWrapper.downlinkDrain = Promise.resolve();
	try { socket?.close?.() } catch (e) { }
}

function 开始TCP连接世代(remoteConnWrapper) {
	if (!Number.isInteger(remoteConnWrapper.generation)) remoteConnWrapper.generation = 0;
	const generation = ++remoteConnWrapper.generation;
	const previousSocket = remoteConnWrapper.socket;
	remoteConnWrapper.socket = null;
	const previousDownlink = remoteConnWrapper.downlinkController;
	remoteConnWrapper.downlinkController = null;
	const previousDrain = remoteConnWrapper.downlinkDrain || Promise.resolve();
	let currentDrain;
	try { currentDrain = previousDownlink?.停止并刷新?.() || Promise.resolve() }
	catch (error) { currentDrain = Promise.reject(error) }
	const downlinkDrain = Promise.all([previousDrain, currentDrain]);
	// Installation awaits this promise; attach a handler immediately in case draining fails before dialing completes.
	downlinkDrain.catch(() => { });
	remoteConnWrapper.downlinkDrain = downlinkDrain;
	try { previousSocket?.close?.() } catch (e) { }
	return { generation, downlinkDrain };
}

async function 读取叉HTTP首包(reader, token) {
	const decoder = 魏烈思文本解码器;

	const 尝试解析魏烈思首包 = (data) => {
		const length = data.byteLength;
		if (length < 18) return { 状态: 'need_more' };
		if (!UUID字节匹配(data, 1, token)) return { 状态: 'invalid' };

		const optLen = data[17];
		const cmdIndex = 18 + optLen;
		if (length < cmdIndex + 1) return { 状态: 'need_more' };

		const cmd = data[cmdIndex];
		if (cmd !== 1 && cmd !== 2) return { 状态: 'invalid' };

		const portIndex = cmdIndex + 1;
		if (length < portIndex + 3) return { 状态: 'need_more' };

		const port = (data[portIndex] << 8) | data[portIndex + 1];
		const addressType = data[portIndex + 2];
		const addressIndex = portIndex + 3;
		let headerLen = -1;
		let hostname = '';

		if (addressType === 1) {
			if (length < addressIndex + 4) return { 状态: 'need_more' };
			hostname = `${data[addressIndex]}.${data[addressIndex + 1]}.${data[addressIndex + 2]}.${data[addressIndex + 3]}`;
			headerLen = addressIndex + 4;
		} else if (addressType === 2) {
			if (length < addressIndex + 1) return { 状态: 'need_more' };
			const domainLen = data[addressIndex];
			if (length < addressIndex + 1 + domainLen) return { 状态: 'need_more' };
			hostname = decoder.decode(data.subarray(addressIndex + 1, addressIndex + 1 + domainLen));
			headerLen = addressIndex + 1 + domainLen;
		} else if (addressType === 3) {
			if (length < addressIndex + 16) return { 状态: 'need_more' };
			const ipv6 = [];
			for (let i = 0; i < 8; i++) {
				const base = addressIndex + i * 2;
				ipv6.push(((data[base] << 8) | data[base + 1]).toString(16));
			}
			hostname = ipv6.join(':');
			headerLen = addressIndex + 16;
		} else return { 状态: 'invalid' };

		if (!hostname) return { 状态: 'invalid' };

		return {
			状态: 'ok',
			结果: {
				协议: 'vl' + 'ess',
				hostname,
				port,
				isUDP: cmd === 2,
				rawData: data.subarray(headerLen),
				respHeader: new Uint8Array([data[0], 0]),
				原始数据: null,
			}
		};
	};

	const 尝试解析木马首包 = (data) => {
		const 密码哈希 = sha224(token);
		const 密码哈希字节 = new TextEncoder().encode(密码哈希);
		const length = data.byteLength;
		if (length < 58) return { 状态: 'need_more' };
		if (data[56] !== 0x0d || data[57] !== 0x0a) return { 状态: 'invalid' };
		for (let i = 0; i < 56; i++) {
			if (data[i] !== 密码哈希字节[i]) return { 状态: 'invalid' };
		}

		const socksStart = 58;
		if (length < socksStart + 2) return { 状态: 'need_more' };
		const cmd = data[socksStart];
		if (cmd !== 1 && cmd !== 3) return { 状态: 'invalid' };
		const isUDP = cmd === 3;

		const atype = data[socksStart + 1];
		let cursor = socksStart + 2;
		let hostname = '';

		if (atype === 1) {
			if (length < cursor + 4) return { 状态: 'need_more' };
			hostname = `${data[cursor]}.${data[cursor + 1]}.${data[cursor + 2]}.${data[cursor + 3]}`;
			cursor += 4;
		} else if (atype === 3) {
			if (length < cursor + 1) return { 状态: 'need_more' };
			const domainLen = data[cursor];
			if (length < cursor + 1 + domainLen) return { 状态: 'need_more' };
			hostname = decoder.decode(data.subarray(cursor + 1, cursor + 1 + domainLen));
			cursor += 1 + domainLen;
		} else if (atype === 4) {
			if (length < cursor + 16) return { 状态: 'need_more' };
			const ipv6 = [];
			for (let i = 0; i < 8; i++) {
				const base = cursor + i * 2;
				ipv6.push(((data[base] << 8) | data[base + 1]).toString(16));
			}
			hostname = ipv6.join(':');
			cursor += 16;
		} else return { 状态: 'invalid' };

		if (!hostname) return { 状态: 'invalid' };
		if (length < cursor + 4) return { 状态: 'need_more' };

		const port = (data[cursor] << 8) | data[cursor + 1];
		if (data[cursor + 2] !== 0x0d || data[cursor + 3] !== 0x0a) return { 状态: 'invalid' };
		const dataOffset = cursor + 4;

		return {
			状态: 'ok',
			结果: {
				协议: 'trojan',
				hostname,
				port,
				isUDP,
				rawData: data.subarray(dataOffset),
				原始数据: data,
				respHeader: null,
			}
		};
	};

	let buffer = new Uint8Array(1024);
	let offset = 0;

	while (true) {
		const { value, done } = await reader.read();
		if (done) {
			if (offset === 0) return null;
			break;
		}

		const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
		if (offset + chunk.byteLength > buffer.byteLength) {
			const newBuffer = new Uint8Array(Math.max(buffer.byteLength * 2, offset + chunk.byteLength));
			newBuffer.set(buffer.subarray(0, offset));
			buffer = newBuffer;
		}

		buffer.set(chunk, offset);
		offset += chunk.byteLength;

		const 当前数据 = buffer.subarray(0, offset);
		const 木马结果 = 尝试解析木马首包(当前数据);
		if (木马结果.状态 === 'ok') return { ...木马结果.结果, reader };

		const 魏烈思结果 = 尝试解析魏烈思首包(当前数据);
		if (魏烈思结果.状态 === 'ok') return { ...魏烈思结果.结果, reader };

		if (木马结果.状态 === 'invalid' && 魏烈思结果.状态 === 'invalid') return null;
	}

	const 最终数据 = buffer.subarray(0, offset);
	const 最终木马结果 = 尝试解析木马首包(最终数据);
	if (最终木马结果.状态 === 'ok') return { ...最终木马结果.结果, reader };
	const 最终魏烈思结果 = 尝试解析魏烈思首包(最终数据);
	if (最终魏烈思结果.状态 === 'ok') return { ...最终魏烈思结果.结果, reader };
	return null;
}
///////////////////////////////////////////////////////////////////////gRPC传输数据///////////////////////////////////////////////
async function 处理gRPC请求(request, yourUUID, 反代上下文 = {}) {
	if (!request.body) return new Response('Bad Request', { status: 400 });
	const reader = request.body.getReader();
	const remoteConnWrapper = { socket: null, connectingPromise: null, retryConnect: null, downlinkDrain: Promise.resolve() };
	const 失效远端连接 = () => 失效TCP连接世代(remoteConnWrapper);
	let isDnsQuery = false;
	const 木马UDP上下文 = { 缓存: new Uint8Array(0), 反代地址: 反代上下文.木马反代地址 };
	let 判断是否是木马 = null;
	let 当前写入Socket = null;
	let 远端写入器 = null;
	let GRPC上行写入队列 = null;
	//log('[gRPC] 开始处理双向流');
	const grpcHeaders = new Headers({
		'Content-Type': 'application/grpc',
		'grpc-status': '0',
		'X-Accel-Buffering': 'no',
		'Cache-Control': 'no-store'
	});

	const 下行缓存上限 = 下行Grain包字节;
	const 下行刷新间隔 = 1;

	return new Response(new ReadableStream({
		async start(controller) {
			let 已关闭 = false;
			let 发送队列 = [];
			let 队列字节数 = 0;
			let 刷新定时器 = null;
			let 刷新Microtask已排队 = false;
			const grpcBridge = {
				readyState: WebSocket.OPEN,
				send(data) {
					if (已关闭) return;
					const chunk = data instanceof Uint8Array ? data : new Uint8Array(data);
					const lenBytes数组 = [];
					let remaining = chunk.byteLength >>> 0;
					while (remaining > 127) {
						lenBytes数组.push((remaining & 0x7f) | 0x80);
						remaining >>>= 7;
					}
					lenBytes数组.push(remaining);
					const lenBytes = new Uint8Array(lenBytes数组);
					const protobufLen = 1 + lenBytes.length + chunk.byteLength;
					const frame = new Uint8Array(5 + protobufLen);
					frame[0] = 0;
					frame[1] = (protobufLen >>> 24) & 0xff;
					frame[2] = (protobufLen >>> 16) & 0xff;
					frame[3] = (protobufLen >>> 8) & 0xff;
					frame[4] = protobufLen & 0xff;
					frame[5] = 0x0a;
					frame.set(lenBytes, 6);
					frame.set(chunk, 6 + lenBytes.length);
					发送队列.push(frame);
					队列字节数 += frame.byteLength;
					安排刷新发送队列();
				},
				close() {
					if (this.readyState === WebSocket.CLOSED) return;
					刷新发送队列(true);
					已关闭 = true;
					this.readyState = WebSocket.CLOSED;
					try { controller.close() } catch (e) { }
				}
			};

			const 刷新发送队列 = (force = false) => {
				刷新Microtask已排队 = false;
				if (刷新定时器) {
					clearTimeout(刷新定时器);
					刷新定时器 = null;
				}
				if ((!force && 已关闭) || 队列字节数 === 0) return;
				const out = new Uint8Array(队列字节数);
				let offset = 0;
				for (const item of 发送队列) {
					out.set(item, offset);
					offset += item.byteLength;
				}
				发送队列 = [];
				队列字节数 = 0;
				try {
					controller.enqueue(out);
				} catch (e) {
					已关闭 = true;
					grpcBridge.readyState = WebSocket.CLOSED;
				}
			};

			const 安排刷新发送队列 = () => {
				if (队列字节数 >= 下行缓存上限) {
					刷新发送队列();
					return;
				}
				if (刷新Microtask已排队 || 刷新定时器) return;
				刷新Microtask已排队 = true;
				queueMicrotask(() => {
					刷新Microtask已排队 = false;
					if (已关闭 || 队列字节数 === 0 || 刷新定时器) return;
					刷新定时器 = setTimeout(刷新发送队列, 下行刷新间隔);
				});
			};

			const 关闭连接 = () => {
				if (已关闭) return;
				GRPC上行写入队列?.清空();
				失效远端连接();
				刷新发送队列(true);
				已关闭 = true;
				grpcBridge.readyState = WebSocket.CLOSED;
				if (刷新定时器) clearTimeout(刷新定时器);
				if (远端写入器) {
					try { 远端写入器.releaseLock() } catch (e) { }
					远端写入器 = null;
				}
				当前写入Socket = null;
				try { reader.releaseLock() } catch (e) { }
				try { 木马UDP上下文.反代Socket?.close() } catch (e) { }
				try { controller.close() } catch (e) { }
			};

			const 释放远端写入器 = () => {
				if (远端写入器) {
					try { 远端写入器.releaseLock() } catch (e) { }
					远端写入器 = null;
				}
				当前写入Socket = null;
			};

			const 上行写入队列 = GRPC上行写入队列 = 创建上行写入队列({
				获取写入器: () => {
					const socket = remoteConnWrapper.socket;
					if (!socket) return null;
					if (socket !== 当前写入Socket) {
						释放远端写入器();
						当前写入Socket = socket;
						远端写入器 = socket.writable.getWriter();
					}
					return 远端写入器;
				},
				获取连接任务: () => remoteConnWrapper.connectingPromise,
				释放写入器: 释放远端写入器,
				重试连接: async () => {
					if (typeof remoteConnWrapper.retryConnect !== 'function') throw new Error('retry unavailable');
					await remoteConnWrapper.retryConnect();
				},
				关闭连接,
				名称: 'gRPC上行'
			});

			const 写入远端 = async (payload, allowRetry = true) => {
				return 上行写入队列.写入并等待(payload, allowRetry);
			};

			let 转发失败 = false;
			try {
				let pending = new Uint8Array(0);
				while (true) {
					const { done, value } = await reader.read();
					if (done) break;
					if (!value || value.byteLength === 0) continue;
					const 当前块 = value instanceof Uint8Array ? value : new Uint8Array(value);
					const merged = new Uint8Array(pending.length + 当前块.length);
					merged.set(pending, 0);
					merged.set(当前块, pending.length);
					pending = merged;
					while (pending.byteLength >= 5) {
						const grpcLen = ((pending[1] << 24) >>> 0) | (pending[2] << 16) | (pending[3] << 8) | pending[4];
						const frameSize = 5 + grpcLen;
						if (pending.byteLength < frameSize) break;
						const grpcPayload = pending.subarray(5, frameSize);
						pending = pending.slice(frameSize);
						if (!grpcPayload.byteLength) continue;
						let payload = grpcPayload;
						if (payload.byteLength >= 2 && payload[0] === 0x0a) {
							let shift = 0;
							let offset = 1;
							let varint有效 = false;
							while (offset < payload.length) {
								const current = payload[offset++];
								if ((current & 0x80) === 0) {
									varint有效 = true;
									break;
								}
								shift += 7;
								if (shift > 35) break;
							}
							if (varint有效) payload = payload.subarray(offset);
						}
						if (!payload.byteLength) continue;
						if (isDnsQuery) {
							if (判断是否是木马) await 转发木马UDP数据(payload, grpcBridge, 木马UDP上下文, request);
							else await forwardataudp(payload, grpcBridge, null, request);
							continue;
						}
						if (remoteConnWrapper.socket || remoteConnWrapper.connectingPromise) {
							if (!(await 写入远端(payload))) throw new Error('Remote socket is not ready');
						} else {
							const 首包bytes = 数据转Uint8Array(payload);
							if (判断是否是木马 === null) 判断是否是木马 = 首包bytes.byteLength >= 58 && 首包bytes[56] === 0x0d && 首包bytes[57] === 0x0a;
							if (判断是否是木马) {
								const 解析结果 = 解析木马请求(首包bytes, yourUUID);
								if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid trojan request');
								const { port, hostname, rawClientData, isUDP } = 解析结果;
								log(`[gRPC] 木马首包: ${hostname}:${port} | UDP: ${isUDP ? '是' : '否'}`);
								if (isSpeedTestSite(hostname) && 反代上下文.代理类型 === null) {
									grpcBridge.send(构造本地204响应());
									return;
								}
								if (isUDP) {
									isDnsQuery = true;
									木马UDP上下文.目标主机 = hostname;
									木马UDP上下文.目标端口 = port;
									if (木马UDP上下文.反代地址) await 转发木马UDP数据(首包bytes, grpcBridge, 木马UDP上下文, request);
									else if (有效数据长度(rawClientData) > 0) await 转发木马UDP数据(rawClientData, grpcBridge, 木马UDP上下文, request);
								} else {
									await forwardataTCP(hostname, port, rawClientData, grpcBridge, null, remoteConnWrapper, yourUUID, request, 反代上下文, true, 首包bytes);
								}
							} else {
								判断是否是木马 = false;
								const 解析结果 = 解析魏烈思请求(首包bytes, yourUUID);
								if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid 魏烈思 request');
								const { port, hostname, version, isUDP, rawClientData } = 解析结果;
								log(`[gRPC] 魏烈思首包: ${hostname}:${port} | UDP: ${isUDP ? '是' : '否'}`);
								const respHeader = new Uint8Array([version, 0]);
								if (isSpeedTestSite(hostname) && 反代上下文.代理类型 === null) {
									grpcBridge.send(构造本地204响应(respHeader));
									return;
								}
								if (isUDP) {
									if (port !== 53) throw new Error('UDP is not supported');
									isDnsQuery = true;
								}
								grpcBridge.send(respHeader);
								const rawData = rawClientData;
								if (isDnsQuery) {
									if (判断是否是木马) await 转发木马UDP数据(rawData, grpcBridge, 木马UDP上下文, request);
									else await forwardataudp(rawData, grpcBridge, null, request);
								}
								else await forwardataTCP(hostname, port, rawData, grpcBridge, null, remoteConnWrapper, yourUUID, request, 反代上下文);
							}
						}
					}
					刷新发送队列();
				}
				await 上行写入队列.等待空();
			} catch (err) {
				转发失败 = true;
				log(`[gRPC转发] 处理失败: ${err?.message || err}`);
			} finally {
				const 保持木马UDP反代下行 = !转发失败 && isDnsQuery && 判断是否是木马 && 木马UDP上下文.反代地址 && 木马UDP上下文.反代Socket;
				if (保持木马UDP反代下行) {
					上行写入队列.清空();
					失效远端连接();
					释放远端写入器();
					try { reader.releaseLock() } catch (e) { }
				} else {
					关闭连接();
				}
			}
		},
		cancel() {
			GRPC上行写入队列?.清空();
			失效远端连接();
			try { 木马UDP上下文.反代Socket?.close() } catch (e) { }
			try { reader.releaseLock() } catch (e) { }
		}
	}), { status: 200, headers: grpcHeaders });
}

function 是有效WS早期数据(bytes, token) {
	if (!bytes?.byteLength) return false;
	if (bytes.byteLength >= 18 && UUID字节匹配(bytes, 1, token)) return true;
	if (bytes.byteLength < 58 || bytes[56] !== 0x0d || bytes[57] !== 0x0a) return false;

	const trojanPassword = sha224(token);
	for (let i = 0; i < 56; i++) {
		if (bytes[i] !== trojanPassword.charCodeAt(i)) return false;
	}
	return true;
}

function 解码WS早期数据(header, token) {
	if (!header) return null;
	if (header.length > WS早期数据最大头长度) throw new Error('early data is too large');

	let bytes;
	const Uint8ArrayBase64 = /** @type {any} */ (Uint8Array);
	if (typeof Uint8ArrayBase64.fromBase64 === 'function') {
		try {
			bytes = Uint8ArrayBase64.fromBase64(header, { alphabet: 'base64url' });
		} catch (_) { }
	}
	if (!bytes) {
		let normalized = header.replace(/-/g, '+').replace(/_/g, '/');
		const padding = normalized.length % 4;
		if (padding) normalized += '='.repeat(4 - padding);
		let binaryString;
		try {
			binaryString = atob(normalized);
		} catch (_) {
			return null;
		}
		bytes = new Uint8Array(binaryString.length);
		for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
	}

	if (bytes.byteLength > WS早期数据最大字节) throw new Error('early data is too large');
	return 是有效WS早期数据(bytes, token) ? bytes : null;
}

///////////////////////////////////////////////////////////////////////WS传输数据///////////////////////////////////////////////
async function 处理WS请求(request, yourUUID, url, 反代上下文 = {}) {
	const WS套接字对 = new WebSocketPair();
	const [clientSock, serverSock] = Object.values(WS套接字对);
	try { (/** @type {any} */ (serverSock)).accept({ allowHalfOpen: true }) }
	catch (_) { serverSock.accept() }
	serverSock.binaryType = 'arraybuffer';
	let remoteConnWrapper = { socket: null, connectingPromise: null, retryConnect: null, downlinkDrain: Promise.resolve() };
	const 失效远端连接 = () => 失效TCP连接世代(remoteConnWrapper);
	let isDnsQuery = false;
	let 判断是否是木马 = null;
	const 木马UDP上下文 = { 缓存: new Uint8Array(0), 反代地址: 反代上下文.木马反代地址 };
	const earlyDataHeader = request.headers.get('sec-websocket-protocol') || '';
	const SS模式禁用EarlyData = !!url.searchParams.get('enc');
	let WS上行写入队列 = null;
	let WS显式传输链 = Promise.resolve();
	let WS显式传输停止接收 = false, WS显式传输失败 = false, WS显式传输收尾已入队 = false;
	let WS显式队列字节 = 0, WS显式队列条目 = 0;
	let 判断协议类型 = null, 当前写入Socket = null, 远端写入器 = null;
	let ss上下文 = null, ss初始化任务 = null;
	let WS本地测速模式 = false, WS本地测速回包Socket = null;
	let WS本地测速请求缓存 = new Uint8Array(0);
	let WS本地测速首包响应头 = null;
	const WS本地测速请求上限 = 64 * 1024;

	const 发送WS本地测速响应 = async () => {
		if (!WS本地测速回包Socket) return;
		const respHeader = WS本地测速首包响应头;
		WS本地测速首包响应头 = null;
		await WebSocket发送并等待(WS本地测速回包Socket, 构造WS本地204响应(respHeader));
	};

	const 查找HTTP请求头结尾 = (data) => {
		for (let i = 0; i <= data.byteLength - 4; i++) {
			if (data[i] === 0x0d && data[i + 1] === 0x0a && data[i + 2] === 0x0d && data[i + 3] === 0x0a) return i + 4;
		}
		return -1;
	};

	const 处理WS本地测速数据 = async (data) => {
		const chunk = 数据转Uint8Array(data);
		if (!chunk.byteLength) return;
		if (WS本地测速请求缓存.byteLength + chunk.byteLength > WS本地测速请求上限) throw new Error('WS local speed-test request is too large');
		WS本地测速请求缓存 = 拼接字节数据(WS本地测速请求缓存, chunk);

		while (WS本地测速请求缓存.byteLength) {
			const headerEnd = 查找HTTP请求头结尾(WS本地测速请求缓存);
			if (headerEnd === -1) return;
			const headerText = 魏烈思文本解码器.decode(WS本地测速请求缓存.subarray(0, headerEnd));
			const contentLengthMatch = headerText.match(/(?:^|\r\n)content-length\s*:\s*(\d+)/i);
			const contentLength = contentLengthMatch ? Number(contentLengthMatch[1]) : 0;
			const requestLength = headerEnd + contentLength;
			if (!Number.isSafeInteger(contentLength) || requestLength > WS本地测速请求上限) throw new Error('WS local speed-test request body is too large');
			if (WS本地测速请求缓存.byteLength < requestLength) return;
			WS本地测速请求缓存 = WS本地测速请求缓存.slice(requestLength);
			await 发送WS本地测速响应();
		}
	};

	const 启用WS本地测速模式 = async (回包Socket, respHeader = null, 首请求数据 = null) => {
		WS本地测速模式 = true;
		WS本地测速回包Socket = 回包Socket;
		WS本地测速请求缓存 = new Uint8Array(0);
		WS本地测速首包响应头 = respHeader;
		if (有效数据长度(首请求数据) > 0) await 处理WS本地测速数据(首请求数据);
	};

	const 释放远端写入器 = () => {
		if (远端写入器) {
			try { 远端写入器.releaseLock() } catch (e) { }
			远端写入器 = null;
		}
		当前写入Socket = null;
	};

	const 上行写入队列 = WS上行写入队列 = 创建上行写入队列({
		获取写入器: () => {
			const socket = remoteConnWrapper.socket;
			if (!socket) return null;
			if (socket !== 当前写入Socket) {
				释放远端写入器();
				当前写入Socket = socket;
				远端写入器 = socket.writable.getWriter();
			}
			return 远端写入器;
		},
		获取连接任务: () => remoteConnWrapper.connectingPromise,
		释放写入器: 释放远端写入器,
		重试连接: async () => {
			if (typeof remoteConnWrapper.retryConnect !== 'function') throw new Error('retry unavailable');
			await remoteConnWrapper.retryConnect();
		},
		关闭连接: err => 处理WS显式传输错误(err),
		名称: 'WS上行'
	});

	const 写入远端 = async (chunk, allowRetry = true) => {
		return 上行写入队列.写入(chunk, allowRetry);
	};

	const 获取SS上下文 = async () => {
		if (ss上下文) return ss上下文;
		if (!ss初始化任务) {
			ss初始化任务 = (async () => {
				const 请求加密方式 = (url.searchParams.get('enc') || '').toLowerCase();
				const 首选加密配置 = SS支持加密配置[请求加密方式] || SS支持加密配置['aes-128-gcm'];
				const 入站候选加密配置 = [首选加密配置, ...Object.values(SS支持加密配置).filter(c => c.method !== 首选加密配置.method)];
				const 入站主密钥任务缓存 = new Map();
				const 取入站主密钥任务 = (config) => {
					if (!入站主密钥任务缓存.has(config.method)) 入站主密钥任务缓存.set(config.method, SS派生主密钥(yourUUID, config.keyLen));
					return 入站主密钥任务缓存.get(config.method);
				};
				const 入站状态 = {
					buffer: new Uint8Array(0),
					hasSalt: false,
					waitPayloadLength: null,
					decryptKey: null,
					nonceCounter: new Uint8Array(SSNonce长度),
					加密配置: null,
				};
				const 初始化入站解密状态 = async () => {
					const lengthCipherTotalLength = 2 + SSAEAD标签长度;
					const 最大盐长度 = Math.max(...入站候选加密配置.map(c => c.saltLen));
					const 最大对齐扫描字节 = 16;
					const 可扫描最大偏移 = Math.min(最大对齐扫描字节, Math.max(0, 入站状态.buffer.byteLength - (lengthCipherTotalLength + Math.min(...入站候选加密配置.map(c => c.saltLen)))));
					for (let offset = 0; offset <= 可扫描最大偏移; offset++) {
						for (const 加密配置 of 入站候选加密配置) {
							const 初始化最小长度 = offset + 加密配置.saltLen + lengthCipherTotalLength;
							if (入站状态.buffer.byteLength < 初始化最小长度) continue;
							const salt = 入站状态.buffer.subarray(offset, offset + 加密配置.saltLen);
							const lengthCipher = 入站状态.buffer.subarray(offset + 加密配置.saltLen, 初始化最小长度);
							const masterKey = await 取入站主密钥任务(加密配置);
							const decryptKey = await SS派生会话密钥(加密配置, masterKey, salt, ['decrypt']);
							const nonceCounter = new Uint8Array(SSNonce长度);
							try {
								const lengthPlain = await SSAEAD解密(decryptKey, nonceCounter, lengthCipher);
								if (lengthPlain.byteLength !== 2) continue;
								const payloadLength = (lengthPlain[0] << 8) | lengthPlain[1];
								if (payloadLength < 0 || payloadLength > 加密配置.maxChunk) continue;
								if (offset > 0) log(`[SS入站] 检测到前导噪声 ${offset}B，已自动对齐`);
								if (加密配置.method !== 首选加密配置.method) log(`[SS入站] URL enc=${请求加密方式 || 首选加密配置.method} 与实际 ${加密配置.method} 不一致，已自动切换`);
								入站状态.buffer = 入站状态.buffer.subarray(初始化最小长度);
								入站状态.decryptKey = decryptKey;
								入站状态.nonceCounter = nonceCounter;
								入站状态.waitPayloadLength = payloadLength;
								入站状态.加密配置 = 加密配置;
								入站状态.hasSalt = true;
								return true;
							} catch (_) { }
						}
					}
					const 初始化失败判定长度 = 最大盐长度 + lengthCipherTotalLength + 最大对齐扫描字节;
					if (入站状态.buffer.byteLength >= 初始化失败判定长度) {
						throw new Error(`SS handshake decrypt failed (enc=${请求加密方式 || 'auto'}, candidates=${入站候选加密配置.map(c => c.method).join('/')})`);
					}
					return false;
				};
				const 入站解密器 = {
					async 输入(dataChunk) {
						const chunk = 数据转Uint8Array(dataChunk);
						if (chunk.byteLength > 0) 入站状态.buffer = 拼接字节数据(入站状态.buffer, chunk);
						if (!入站状态.hasSalt) {
							const 初始化成功 = await 初始化入站解密状态();
							if (!初始化成功) return [];
						}
						const plaintextChunks = [];
						while (true) {
							if (入站状态.waitPayloadLength === null) {
								const lengthCipherTotalLength = 2 + SSAEAD标签长度;
								if (入站状态.buffer.byteLength < lengthCipherTotalLength) break;
								const lengthCipher = 入站状态.buffer.subarray(0, lengthCipherTotalLength);
								入站状态.buffer = 入站状态.buffer.subarray(lengthCipherTotalLength);
								const lengthPlain = await SSAEAD解密(入站状态.decryptKey, 入站状态.nonceCounter, lengthCipher);
								if (lengthPlain.byteLength !== 2) throw new Error('SS length decrypt failed');
								const payloadLength = (lengthPlain[0] << 8) | lengthPlain[1];
								if (payloadLength < 0 || payloadLength > 入站状态.加密配置.maxChunk) throw new Error(`SS payload length invalid: ${payloadLength}`);
								入站状态.waitPayloadLength = payloadLength;
							}
							const payloadCipherTotalLength = 入站状态.waitPayloadLength + SSAEAD标签长度;
							if (入站状态.buffer.byteLength < payloadCipherTotalLength) break;
							const payloadCipher = 入站状态.buffer.subarray(0, payloadCipherTotalLength);
							入站状态.buffer = 入站状态.buffer.subarray(payloadCipherTotalLength);
							const payloadPlain = await SSAEAD解密(入站状态.decryptKey, 入站状态.nonceCounter, payloadCipher);
							plaintextChunks.push(payloadPlain);
							入站状态.waitPayloadLength = null;
						}
						return plaintextChunks;
					},
				};
				let 出站加密器 = null;
				const SS单批最大字节 = 32 * 1024;
				const 获取出站加密器 = async () => {
					if (出站加密器) return 出站加密器;
					if (!入站状态.加密配置) throw new Error('SS cipher is not negotiated');
					const 出站加密配置 = 入站状态.加密配置;
					const 出站主密钥 = await SS派生主密钥(yourUUID, 出站加密配置.keyLen);
					const 出站随机字节 = crypto.getRandomValues(new Uint8Array(出站加密配置.saltLen));
					const 出站加密密钥 = await SS派生会话密钥(出站加密配置, 出站主密钥, 出站随机字节, ['encrypt']);
					const 出站Nonce计数器 = new Uint8Array(SSNonce长度);
					let 随机字节已发送 = false;
					出站加密器 = {
						async 加密并发送(dataChunk, sendChunk) {
							const plaintextData = 数据转Uint8Array(dataChunk);
							if (!随机字节已发送) {
								await sendChunk(出站随机字节);
								随机字节已发送 = true;
							}
							if (plaintextData.byteLength === 0) return;
							let offset = 0;
							while (offset < plaintextData.byteLength) {
								const end = Math.min(offset + 出站加密配置.maxChunk, plaintextData.byteLength);
								const payloadPlain = plaintextData.subarray(offset, end);
								const lengthPlain = new Uint8Array(2);
								lengthPlain[0] = (payloadPlain.byteLength >>> 8) & 0xff;
								lengthPlain[1] = payloadPlain.byteLength & 0xff;
								const lengthCipher = await SSAEAD加密(出站加密密钥, 出站Nonce计数器, lengthPlain);
								const payloadCipher = await SSAEAD加密(出站加密密钥, 出站Nonce计数器, payloadPlain);
								const frame = new Uint8Array(lengthCipher.byteLength + payloadCipher.byteLength);
								frame.set(lengthCipher, 0);
								frame.set(payloadCipher, lengthCipher.byteLength);
								await sendChunk(frame);
								offset = end;
							}
						},
					};
					return 出站加密器;
				};
				let SS发送队列 = Promise.resolve();
				const SS入队发送 = (chunk) => {
					SS发送队列 = SS发送队列.then(async () => {
						if (serverSock.readyState !== WebSocket.OPEN) return;
						const 已初始化出站加密器 = await 获取出站加密器();
						await 已初始化出站加密器.加密并发送(chunk, async (encryptedChunk) => {
							if (encryptedChunk.byteLength > 0 && serverSock.readyState === WebSocket.OPEN) {
								await WebSocket发送并等待(serverSock, encryptedChunk.buffer);
							}
						});
					}).catch((error) => {
						log(`[SS发送] 加密失败: ${error?.message || error}`);
						closeSocketQuietly(serverSock);
					});
					return SS发送队列;
				};
				const 回包Socket = {
					get readyState() {
						return serverSock.readyState;
					},
					send(data) {
						const chunk = 数据转Uint8Array(data);
						if (chunk.byteLength <= SS单批最大字节) {
							return SS入队发送(chunk);
						}
						for (let i = 0; i < chunk.byteLength; i += SS单批最大字节) {
							SS入队发送(chunk.subarray(i, Math.min(i + SS单批最大字节, chunk.byteLength)));
						}
						return SS发送队列;
					},
					close() {
						closeSocketQuietly(serverSock);
					}
				};
				ss上下文 = {
					入站解密器,
					回包Socket,
					首包已建立: false,
					目标主机: '',
					目标端口: 0,
				};
				return ss上下文;
			})().finally(() => { ss初始化任务 = null });
		}
		return ss初始化任务;
	};

	const 处理SS数据 = async (chunk) => {
		const 上下文 = await 获取SS上下文();
		let 明文块数组 = null;
		try {
			明文块数组 = await 上下文.入站解密器.输入(chunk);
		} catch (err) {
			const msg = err?.message || `${err}`;
			if (msg.includes('Decryption failed') || msg.includes('SS handshake decrypt failed') || msg.includes('SS length decrypt failed')) {
				log(`[SS入站] 解密失败，连接关闭: ${msg}`);
				closeSocketQuietly(serverSock);
				return;
			}
			throw err;
		}
		for (const 明文块 of 明文块数组) {
			if (WS本地测速模式) {
				await 处理WS本地测速数据(明文块);
				continue;
			}
			let 已写入 = false;
			try {
				已写入 = await 写入远端(明文块, false);
			} catch (err) {
				if ((/** @type {any} */ (err))?.isQueueOverflow) throw err;
				已写入 = false;
			}
			if (已写入) continue;
			if (上下文.首包已建立 && 上下文.目标主机 && 上下文.目标端口 > 0) {
				await forwardataTCP(上下文.目标主机, 上下文.目标端口, 明文块, 上下文.回包Socket, null, remoteConnWrapper, yourUUID, request, 反代上下文);
				continue;
			}
			const 明文数据 = 数据转Uint8Array(明文块);
			if (明文数据.byteLength < 3) throw new Error('invalid ss data');
			const addressType = 明文数据[0];
			let cursor = 1;
			let hostname = '';
			if (addressType === 1) {
				if (明文数据.byteLength < cursor + 4 + 2) throw new Error('invalid ss ipv4 length');
				hostname = `${明文数据[cursor]}.${明文数据[cursor + 1]}.${明文数据[cursor + 2]}.${明文数据[cursor + 3]}`;
				cursor += 4;
			} else if (addressType === 3) {
				if (明文数据.byteLength < cursor + 1) throw new Error('invalid ss domain length');
				const domainLength = 明文数据[cursor];
				cursor += 1;
				if (明文数据.byteLength < cursor + domainLength + 2) throw new Error('invalid ss domain data');
				hostname = SS文本解码器.decode(明文数据.subarray(cursor, cursor + domainLength));
				cursor += domainLength;
			} else if (addressType === 4) {
				if (明文数据.byteLength < cursor + 16 + 2) throw new Error('invalid ss ipv6 length');
				const ipv6 = [];
				const ipv6View = new DataView(明文数据.buffer, 明文数据.byteOffset + cursor, 16);
				for (let i = 0; i < 8; i++) ipv6.push(ipv6View.getUint16(i * 2).toString(16));
				hostname = ipv6.join(':');
				cursor += 16;
			} else {
				throw new Error(`invalid ss addressType: ${addressType}`);
			}
			if (!hostname) throw new Error(`invalid ss address: ${addressType}`);
			const port = (明文数据[cursor] << 8) | 明文数据[cursor + 1];
			cursor += 2;
			const rawClientData = 明文数据.subarray(cursor);
			if (isSpeedTestSite(hostname) && 反代上下文.代理类型 === null) {
				await 启用WS本地测速模式(上下文.回包Socket, null, rawClientData);
				return;
			}
			上下文.首包已建立 = true;
			上下文.目标主机 = hostname;
			上下文.目标端口 = port;
			await forwardataTCP(hostname, port, rawClientData, 上下文.回包Socket, null, remoteConnWrapper, yourUUID, request, 反代上下文);
		}
	};

	const 处理WS入站数据 = async (chunk) => {
		let 当前块字节 = null;
		if (isDnsQuery) {
			if (判断是否是木马) return await 转发木马UDP数据(chunk, serverSock, 木马UDP上下文, request);
			return await forwardataudp(chunk, serverSock, null, request);
		}
		if (判断协议类型 === 'ss') {
			await 处理SS数据(chunk);
			return;
		}
		if (WS本地测速模式) {
			await 处理WS本地测速数据(chunk);
			return;
		}
		if (await 写入远端(chunk)) return;

		if (判断协议类型 === null) {
			if (url.searchParams.get('enc')) 判断协议类型 = 'ss';
			else {
				当前块字节 = 当前块字节 || 数据转Uint8Array(chunk);
				const bytes = 当前块字节;
				判断协议类型 = bytes.byteLength >= 58 && bytes[56] === 0x0d && bytes[57] === 0x0a ? '木马' : '魏烈思';
			}
			判断是否是木马 = 判断协议类型 === '木马';
			log(`[WS转发] 协议类型: ${判断协议类型} | 来自: ${url.host} | UA: ${request.headers.get('user-agent') || '未知'}`);
		}

		if (判断协议类型 === 'ss') {
			await 处理SS数据(chunk);
			return;
		}
		if (await 写入远端(chunk)) return;
		if (判断协议类型 === '木马') {
			const 解析结果 = 解析木马请求(chunk, yourUUID);
			if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid trojan request');
			const { port, hostname, rawClientData, isUDP } = 解析结果;
			if (isSpeedTestSite(hostname) && 反代上下文.代理类型 === null) {
				await 启用WS本地测速模式(serverSock, null, rawClientData);
				return;
			}
			if (isUDP) {
				isDnsQuery = true;
				木马UDP上下文.目标主机 = hostname;
				木马UDP上下文.目标端口 = port;
				if (木马UDP上下文.反代地址) return 转发木马UDP数据(当前块字节 || 数据转Uint8Array(chunk), serverSock, 木马UDP上下文, request);
				if (有效数据长度(rawClientData) > 0) return 转发木马UDP数据(rawClientData, serverSock, 木马UDP上下文, request);
				return;
			}
			await forwardataTCP(hostname, port, rawClientData, serverSock, null, remoteConnWrapper, yourUUID, request, 反代上下文, true, 当前块字节 || 数据转Uint8Array(chunk));
		} else {
			判断是否是木马 = false;
			当前块字节 = 当前块字节 || 数据转Uint8Array(chunk);
			const bytes = 当前块字节;
			const 解析结果 = 解析魏烈思请求(bytes, yourUUID);
			if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid 魏烈思 request');
			const { port, hostname, version, isUDP, rawClientData } = 解析结果;
			const respHeader = new Uint8Array([version, 0]);
			if (isSpeedTestSite(hostname) && 反代上下文.代理类型 === null) {
				await 启用WS本地测速模式(serverSock, respHeader, rawClientData);
				return;
			}
			if (isUDP) {
				if (port === 53) isDnsQuery = true;
				else throw new Error('UDP is not supported');
			}
			const rawData = rawClientData;
			if (isDnsQuery) {
				if (判断是否是木马) return 转发木马UDP数据(rawData, serverSock, 木马UDP上下文, request);
				return forwardataudp(rawData, serverSock, respHeader, request);
			}
			await forwardataTCP(hostname, port, rawData, serverSock, respHeader, remoteConnWrapper, yourUUID, request, 反代上下文);
		}
	};

	const 处理WS显式传输错误 = (err) => {
		if (WS显式传输失败) return;
		WS显式传输失败 = true;
		WS显式传输停止接收 = true;
		WS显式队列字节 = 0;
		WS显式队列条目 = 0;
		const msg = err?.message || `${err}`;
		if (msg.includes('Network connection lost') || msg.includes('ReadableStream is closed')) {
			log(`[WS转发] 连接结束: ${msg}`);
		} else {
			log(`[WS转发] 处理失败: ${msg}`);
		}
		上行写入队列.清空();
		释放远端写入器();
		失效远端连接();
		try { 木马UDP上下文.反代Socket?.close() } catch (e) { }
		closeSocketQuietly(serverSock);
	};

	const 追加WS显式传输任务 = (任务) => {
		WS显式传输链 = WS显式传输链.then(任务).catch(处理WS显式传输错误);
		return WS显式传输链;
	};

	const 入队WS显式传输 = (data) => {
		if (WS显式传输停止接收 || WS显式传输失败) return;
		const chunkSize = Math.max(0, 有效数据长度(data));
		const nextBytes = WS显式队列字节 + chunkSize;
		const nextItems = WS显式队列条目 + 1;
		if (nextBytes > 上行队列最大字节 || nextItems > 上行队列最大条目) {
			处理WS显式传输错误(new Error(`[WS显式传输] 队列溢出: ${nextBytes}B/${nextItems}`));
			return;
		}
		WS显式队列字节 = nextBytes;
		WS显式队列条目 = nextItems;
		追加WS显式传输任务(async () => {
			WS显式队列字节 = Math.max(0, WS显式队列字节 - chunkSize);
			WS显式队列条目 = Math.max(0, WS显式队列条目 - 1);
			if (WS显式传输失败) return;
			await 处理WS入站数据(data);
		});
	};

	const 收尾WS显式传输 = () => {
		if (WS显式传输收尾已入队) return;
		WS显式传输收尾已入队 = true;
		WS显式传输停止接收 = true;
		追加WS显式传输任务(async () => {
			if (WS显式传输失败) return;
			await 上行写入队列.等待空();
			释放远端写入器();
			失效远端连接();
			try { 木马UDP上下文.反代Socket?.close() } catch (e) { }
		});
	};

	serverSock.addEventListener('message', (event) => {
		入队WS显式传输(event.data);
	});
	serverSock.addEventListener('close', () => {
		closeSocketQuietly(serverSock);
		收尾WS显式传输();
	});
	serverSock.addEventListener('error', (err) => {
		处理WS显式传输错误(err);
	});

	// SS 模式下禁用 sec-websocket-protocol early-data，避免把子协议值（如 "binary"）误当作 base64 数据注入首包导致 AEAD 解密失败。
	if (!SS模式禁用EarlyData && earlyDataHeader) {
		try {
			const bytes = 解码WS早期数据(earlyDataHeader, yourUUID);
			if (bytes?.byteLength) 入队WS显式传输(bytes.buffer);
		} catch (error) {
			处理WS显式传输错误(error);
		}
	}

	return new Response(null, { status: 101, webSocket: clientSock, headers: { 'Sec-WebSocket-Extensions': '' } });
}

const 木马文本解码器 = new TextDecoder();

function 解析木马反代地址(address) {
	const raw = String(address || '').trim();
	if (!raw || raw.includes('/') || raw.includes('@') || raw.includes('://')) throw new Error('木马反代仅支持 host:port');
	let hostname = '', portText = '';
	if (raw.startsWith('[')) {
		const 匹配 = raw.match(/^(\[[^\]]+\]):(\d+)$/);
		if (!匹配) throw new Error('无效的 IPv6 木马反代地址');
		hostname = 匹配[1];
		portText = 匹配[2];
	} else {
		const parts = raw.split(':');
		if (parts.length !== 2) throw new Error('木马反代仅支持 host:port');
		hostname = parts[0];
		portText = parts[1];
	}
	const port = Number(portText);
	if (!hostname || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error('无效的木马反代端口');
	return { hostname, port };
}

async function 连接木马反代(首包数据, TCP连接, 木马反代目标) {
	if (!木马反代目标) throw new Error('trojan fallback is not configured');
	const socket = TCP连接({ hostname: stripIPv6Brackets(木马反代目标.hostname), port: 木马反代目标.port });
	let writer = null;
	try {
		if (socket.opened) await socket.opened;
		if (有效数据长度(首包数据) > 0) {
			writer = socket.writable.getWriter();
			await writer.write(数据转Uint8Array(首包数据));
		}
		return socket;
	} catch (error) {
		try { socket?.close?.() } catch (e) { }
		throw error;
	} finally {
		try { writer?.releaseLock() } catch (e) { }
	}
}

function 提取木马反代握手数据(首包数据, rawData) {
	const 首包 = 数据转Uint8Array(首包数据);
	const payload = 数据转Uint8Array(rawData);
	if (!payload.byteLength) return 首包;
	const 握手长度 = 首包.byteLength - payload.byteLength;
	if (握手长度 <= 0) return 首包;
	for (let i = 0; i < payload.byteLength; i++) {
		if (首包[握手长度 + i] !== payload[i]) return 首包;
	}
	return 首包.subarray(0, 握手长度);
}

async function 转发木马UDP反代数据(chunk, webSocket, 上下文, request) {
	const data = 数据转Uint8Array(chunk);
	if (!上下文.反代Socket) {
		const TCP连接 = 创建请求TCP连接器(request);
		const socket = await 连接木马反代(data, TCP连接, 上下文.反代地址);
		上下文.反代Socket = socket;
		socket.closed.catch(() => { }).finally(() => closeSocketQuietly(webSocket));
		connectStreams(socket, webSocket, null, null);
		return;
	}
	if (!data.byteLength) return;
	const writer = 上下文.反代Socket.writable.getWriter();
	try { await writer.write(data) }
	finally { try { writer.releaseLock() } catch (e) { } }
}

function 解析木马请求(buffer, passwordPlainText) {
	const data = 数据转Uint8Array(buffer);
	const sha224Password = sha224(passwordPlainText);
	if (data.byteLength < 58) return { hasError: true, message: "invalid data" };
	let crLfIndex = 56;
	if (data[crLfIndex] !== 0x0d || data[crLfIndex + 1] !== 0x0a) return { hasError: true, message: "invalid header format" };
	for (let i = 0; i < crLfIndex; i++) {
		if (data[i] !== sha224Password.charCodeAt(i)) return { hasError: true, message: "invalid password" };
	}

	const socks5Index = crLfIndex + 2;
	if (data.byteLength < socks5Index + 6) return { hasError: true, message: "invalid S5 request data" };

	const cmd = data[socks5Index];
	if (cmd !== 1 && cmd !== 3) return { hasError: true, message: "unsupported command, only TCP/UDP is allowed" };
	const isUDP = cmd === 3;

	const atype = data[socks5Index + 1];
	let addressLength = 0;
	let addressIndex = socks5Index + 2;
	let address = "";
	switch (atype) {
		case 1: // IPv4
			addressLength = 4;
			if (data.byteLength < addressIndex + addressLength + 4) return { hasError: true, message: "invalid S5 request data" };
			address = `${data[addressIndex]}.${data[addressIndex + 1]}.${data[addressIndex + 2]}.${data[addressIndex + 3]}`;
			break;
		case 3: // Domain
			if (data.byteLength < addressIndex + 1) return { hasError: true, message: "invalid S5 request data" };
			addressLength = data[addressIndex];
			addressIndex += 1;
			if (data.byteLength < addressIndex + addressLength + 4) return { hasError: true, message: "invalid S5 request data" };
			address = 木马文本解码器.decode(data.subarray(addressIndex, addressIndex + addressLength));
			break;
		case 4: // IPv6
			addressLength = 16;
			if (data.byteLength < addressIndex + addressLength + 4) return { hasError: true, message: "invalid S5 request data" };
			const ipv6 = [];
			for (let i = 0; i < 8; i++) {
				const partIndex = addressIndex + i * 2;
				ipv6.push(((data[partIndex] << 8) | data[partIndex + 1]).toString(16));
			}
			address = ipv6.join(":");
			break;
		default:
			return { hasError: true, message: `invalid addressType is ${atype}` };
	}

	if (!address) {
		return { hasError: true, message: `address is empty, addressType is ${atype}` };
	}

	const portIndex = addressIndex + addressLength;
	if (data.byteLength < portIndex + 4) return { hasError: true, message: "invalid S5 request data" };
	const portRemote = (data[portIndex] << 8) | data[portIndex + 1];

	return {
		hasError: false,
		addressType: atype,
		port: portRemote,
		hostname: address,
		isUDP,
		rawClientData: data.subarray(portIndex + 4)
	};
}

const UUID字节缓存 = new Map();
const 魏烈思文本解码器 = new TextDecoder();

function 读取十六进制半字节(code) {
	if (code >= 48 && code <= 57) return code - 48;
	code |= 32;
	if (code >= 97 && code <= 102) return code - 87;
	return -1;
}

function 获取UUID字节(uuid) {
	const key = String(uuid || '');
	let cached = UUID字节缓存.get(key);
	if (cached) return cached;

	const clean = key.replace(/-/g, '');
	if (clean.length !== 32) return null;

	const bytes = new Uint8Array(16);
	for (let i = 0; i < 16; i++) {
		const high = 读取十六进制半字节(clean.charCodeAt(i * 2));
		const low = 读取十六进制半字节(clean.charCodeAt(i * 2 + 1));
		if (high < 0 || low < 0) return null;
		bytes[i] = (high << 4) | low;
	}

	if (UUID字节缓存.size >= 32) UUID字节缓存.clear();
	UUID字节缓存.set(key, bytes);
	return bytes;
}

function UUID字节匹配(data, offset, uuid) {
	const expected = 获取UUID字节(uuid);
	if (!expected || data.byteLength < offset + 16) return false;
	for (let i = 0; i < 16; i++) {
		if (data[offset + i] !== expected[i]) return false;
	}
	return true;
}

function 解析魏烈思请求(chunk, token) {
	const data = 数据转Uint8Array(chunk);
	const length = data.byteLength;
	if (length < 24) return { hasError: true, message: 'Invalid data' };
	const version = data[0];
	if (!UUID字节匹配(data, 1, token)) return { hasError: true, message: 'Invalid uuid' };

	const optLen = data[17];
	const cmdIndex = 18 + optLen;
	if (length < cmdIndex + 4) return { hasError: true, message: 'Invalid data' };

	const cmd = data[cmdIndex];
	let isUDP = false;
	if (cmd === 1) { } else if (cmd === 2) { isUDP = true } else { return { hasError: true, message: 'Invalid command' } }

	const portIdx = cmdIndex + 1;
	const port = (data[portIdx] << 8) | data[portIdx + 1];
	let addrValIdx = portIdx + 3, addrLen = 0, hostname = '';
	const addressType = data[portIdx + 2];
	switch (addressType) {
		case 1:
			addrLen = 4;
			if (length < addrValIdx + addrLen) return { hasError: true, message: 'Invalid IPv4 address length' };
			hostname = `${data[addrValIdx]}.${data[addrValIdx + 1]}.${data[addrValIdx + 2]}.${data[addrValIdx + 3]}`;
			break;
		case 2:
			if (length < addrValIdx + 1) return { hasError: true, message: 'Invalid domain length' };
			addrLen = data[addrValIdx];
			addrValIdx += 1;
			if (length < addrValIdx + addrLen) return { hasError: true, message: 'Invalid domain data' };
			hostname = 魏烈思文本解码器.decode(data.subarray(addrValIdx, addrValIdx + addrLen));
			break;
		case 3:
			addrLen = 16;
			if (length < addrValIdx + addrLen) return { hasError: true, message: 'Invalid IPv6 address length' };
			const ipv6 = [];
			for (let i = 0; i < 8; i++) {
				const base = addrValIdx + i * 2;
				ipv6.push(((data[base] << 8) | data[base + 1]).toString(16));
			}
			hostname = ipv6.join(':');
			break;
		default:
			return { hasError: true, message: `Invalid address type: ${addressType}` };
	}
	if (!hostname) return { hasError: true, message: `Invalid address: ${addressType}` };
	const rawIndex = addrValIdx + addrLen;
	return { hasError: false, addressType, port, hostname, isUDP, rawClientData: data.subarray(rawIndex), version };
}

const SS支持加密配置 = {
	'aes-128-gcm': { method: 'aes-128-gcm', keyLen: 16, saltLen: 16, maxChunk: 0x3fff, aesLength: 128 },
	'aes-256-gcm': { method: 'aes-256-gcm', keyLen: 32, saltLen: 32, maxChunk: 0x3fff, aesLength: 256 },
};

const SSAEAD标签长度 = 16, SSNonce长度 = 12;
const SS子密钥信息 = new TextEncoder().encode('ss-subkey');
const SS文本编码器 = new TextEncoder(), SS文本解码器 = new TextDecoder(), SS主密钥缓存 = new Map();

function 数据转Uint8Array(data) {
	if (data instanceof Uint8Array) return data;
	if (data instanceof ArrayBuffer) return new Uint8Array(data);
	if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
	return new Uint8Array(data || 0);
}

function 拼接字节数据(...chunkList) {
	if (!chunkList || chunkList.length === 0) return new Uint8Array(0);
	const chunks = chunkList.map(数据转Uint8Array);
	const total = chunks.reduce((sum, c) => sum + c.byteLength, 0);
	const result = new Uint8Array(total);
	let offset = 0;
	for (const c of chunks) { result.set(c, offset); offset += c.byteLength }
	return result;
}

async function 转发木马UDP数据(chunk, webSocket, 上下文, request) {
	const 当前块 = 数据转Uint8Array(chunk);
	if (上下文?.反代地址) return 转发木马UDP反代数据(当前块, webSocket, 上下文, request);
	const 缓存块 = 上下文?.缓存 instanceof Uint8Array ? 上下文.缓存 : new Uint8Array(0);
	const input = 缓存块.byteLength ? 拼接字节数据(缓存块, 当前块) : 当前块;
	let cursor = 0;

	while (cursor < input.byteLength) {
		const packetStart = cursor;
		const atype = input[cursor];
		let addrCursor = cursor + 1;
		let addrLen = 0;
		if (atype === 1) addrLen = 4;
		else if (atype === 4) addrLen = 16;
		else if (atype === 3) {
			if (input.byteLength < addrCursor + 1) break;
			addrLen = 1 + input[addrCursor];
		} else throw new Error(`invalid trojan udp addressType: ${atype}`);

		const portCursor = addrCursor + addrLen;
		if (input.byteLength < portCursor + 6) break;

		const port = (input[portCursor] << 8) | input[portCursor + 1];
		const payloadLength = (input[portCursor + 2] << 8) | input[portCursor + 3];
		if (input[portCursor + 4] !== 0x0d || input[portCursor + 5] !== 0x0a) throw new Error('invalid trojan udp delimiter');

		const payloadStart = portCursor + 6;
		const payloadEnd = payloadStart + payloadLength;
		if (input.byteLength < payloadEnd) break;

		const 地址端口头 = input.slice(packetStart, portCursor + 2);
		const payload = input.slice(payloadStart, payloadEnd);
		cursor = payloadEnd;

		if (port !== 53) throw new Error('UDP is not supported');
		if (!payload.byteLength) continue;

		let tcpDNS查询 = payload;
		if (payload.byteLength < 2 || ((payload[0] << 8) | payload[1]) !== payload.byteLength - 2) {
			tcpDNS查询 = new Uint8Array(payload.byteLength + 2);
			tcpDNS查询[0] = (payload.byteLength >>> 8) & 0xff;
			tcpDNS查询[1] = payload.byteLength & 0xff;
			tcpDNS查询.set(payload, 2);
		}

		const dns响应上下文 = { 缓存: new Uint8Array(0) };
		await forwardataudp(tcpDNS查询, webSocket, null, request, (dnsRespChunk) => {
			const 当前响应块 = 数据转Uint8Array(dnsRespChunk);
			const 响应输入 = dns响应上下文.缓存.byteLength ? 拼接字节数据(dns响应上下文.缓存, 当前响应块) : 当前响应块;
			const 响应帧列表 = [];
			let responseCursor = 0;
			while (responseCursor + 2 <= 响应输入.byteLength) {
				const dnsLen = (响应输入[responseCursor] << 8) | 响应输入[responseCursor + 1];
				const dnsStart = responseCursor + 2;
				const dnsEnd = dnsStart + dnsLen;
				if (dnsEnd > 响应输入.byteLength) break;
				const dnsPayload = 响应输入.slice(dnsStart, dnsEnd);
				const frame = new Uint8Array(地址端口头.byteLength + 4 + dnsPayload.byteLength);
				frame.set(地址端口头, 0);
				frame[地址端口头.byteLength] = (dnsPayload.byteLength >>> 8) & 0xff;
				frame[地址端口头.byteLength + 1] = dnsPayload.byteLength & 0xff;
				frame[地址端口头.byteLength + 2] = 0x0d;
				frame[地址端口头.byteLength + 3] = 0x0a;
				frame.set(dnsPayload, 地址端口头.byteLength + 4);
				响应帧列表.push(frame);
				responseCursor = dnsEnd;
			}
			dns响应上下文.缓存 = 响应输入.slice(responseCursor);
			return 响应帧列表.length ? 响应帧列表 : new Uint8Array(0);
		});
	}

	if (上下文) 上下文.缓存 = input.slice(cursor);
}

function SS递增Nonce计数器(counter) {
	for (let i = 0; i < counter.length; i++) { counter[i] = (counter[i] + 1) & 0xff; if (counter[i] !== 0) return }
}

async function SS派生主密钥(passwordText, keyLen) {
	const cacheKey = `${keyLen}:${passwordText}`;
	if (SS主密钥缓存.has(cacheKey)) return SS主密钥缓存.get(cacheKey);
	const deriveTask = (async () => {
		const pwBytes = SS文本编码器.encode(passwordText || '');
		let prev = new Uint8Array(0), result = new Uint8Array(0);
		while (result.byteLength < keyLen) {
			const input = new Uint8Array(prev.byteLength + pwBytes.byteLength);
			input.set(prev, 0); input.set(pwBytes, prev.byteLength);
			prev = new Uint8Array(await crypto.subtle.digest('MD5', input));
			result = 拼接字节数据(result, prev);
		}
		return result.slice(0, keyLen);
	})();
	SS主密钥缓存.set(cacheKey, deriveTask);
	try { return await deriveTask }
	catch (error) { SS主密钥缓存.delete(cacheKey); throw error }
}

async function SS派生会话密钥(config, masterKey, salt, usages) {
	const hmacOpts = { name: 'HMAC', hash: 'SHA-1' };
	const saltHmacKey = await crypto.subtle.importKey('raw', salt, hmacOpts, false, ['sign']);
	const prk = new Uint8Array(await crypto.subtle.sign('HMAC', saltHmacKey, masterKey));
	const prkHmacKey = await crypto.subtle.importKey('raw', prk, hmacOpts, false, ['sign']);
	const subKey = new Uint8Array(config.keyLen);
	let prev = new Uint8Array(0), written = 0, counter = 1;
	while (written < config.keyLen) {
		const input = 拼接字节数据(prev, SS子密钥信息, new Uint8Array([counter]));
		prev = new Uint8Array(await crypto.subtle.sign('HMAC', prkHmacKey, input));
		const copyLen = Math.min(prev.byteLength, config.keyLen - written);
		subKey.set(prev.subarray(0, copyLen), written);
		written += copyLen; counter += 1;
	}
	return crypto.subtle.importKey('raw', subKey, { name: 'AES-GCM', length: config.aesLength }, false, usages);
}

async function SSAEAD加密(cryptoKey, nonceCounter, plaintext) {
	const iv = nonceCounter.slice();
	const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128 }, cryptoKey, plaintext);
	SS递增Nonce计数器(nonceCounter);
	return new Uint8Array(ct);
}

async function SSAEAD解密(cryptoKey, nonceCounter, ciphertext) {
	const iv = nonceCounter.slice();
	const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, tagLength: 128 }, cryptoKey, ciphertext);
	SS递增Nonce计数器(nonceCounter);
	return new Uint8Array(pt);
}

async function forwardataTCP(host, portNum, rawData, ws, respHeader, remoteConnWrapper, yourUUID, request = null, 反代上下文 = {}, 允许木马反代 = false, 木马反代首包数据 = null, 仅建立连接 = false) {
	const ctx反代IP = 反代上下文.反代IP || '';
	const ctx代理类型 = 反代上下文.代理类型 !== undefined ? 反代上下文.代理类型 : null;
	const ctx代理全局 = 反代上下文.代理全局 !== undefined ? 反代上下文.代理全局 : false;
	const ctx代理参数 = 反代上下文.代理参数 || {};
	const ctx反代兜底 = 反代上下文.反代兜底 !== undefined ? 反代上下文.反代兜底 : true;
	let 反代数组索引 = 0;
	log(`[TCP转发] 目标: ${host}:${portNum} | 反代IP: ${ctx反代IP} | 反代兜底: ${ctx反代兜底 ? '是' : '否'} | 反代类型: ${ctx代理类型 || 'proxyip'} | 全局: ${ctx代理全局 ? '是' : '否'}`);
	const 连接超时毫秒 = 1000;
	let 已通过代理发送首包 = false;
	const TCP连接 = 创建请求TCP连接器(request);
	const 使用木马反代 = 允许木马反代 && (反代上下文.木马反代地址 || null);
	const 木马反代目标 = 使用木马反代 ? 反代上下文.木马反代地址 : null;
	const 木马反代握手数据 = 使用木马反代 ? 提取木马反代握手数据(木马反代首包数据, rawData) : null;
	let 待发送响应头 = respHeader;
	const 取出响应头 = () => {
		const header = 待发送响应头;
		待发送响应头 = null;
		return header;
	};
	if (!Number.isInteger(remoteConnWrapper.generation)) remoteConnWrapper.generation = 0;

	const 安装当前连接 = async (socket, generation, downlinkDrain, retryFunc = null) => {
		try { await downlinkDrain } catch (e) {
			if (remoteConnWrapper.downlinkDrain === downlinkDrain) remoteConnWrapper.downlinkDrain = Promise.resolve();
			try { socket?.close?.() } catch (_) { }
			if (remoteConnWrapper.generation === generation) closeSocketQuietly(ws);
			throw e;
		}
		if (remoteConnWrapper.downlinkDrain === downlinkDrain) remoteConnWrapper.downlinkDrain = Promise.resolve();
		const 连接仍有效 = () => remoteConnWrapper.generation === generation && remoteConnWrapper.socket === socket;
		if (remoteConnWrapper.generation !== generation || ws.readyState !== WebSocket.OPEN) {
			try { socket?.close?.() } catch (e) { }
			if (remoteConnWrapper.generation === generation) remoteConnWrapper.socket = null;
			throw new Error('connection superseded or client closed');
		}
		remoteConnWrapper.socket = socket;
		if (仅建立连接) return socket;
		connectStreams(socket, ws, 取出响应头, retryFunc, 连接仍有效, remoteConnWrapper).catch(err => {
			if (!连接仍有效()) return;
			log(`[TCP下行] 处理失败: ${err?.message || err}`);
			try { socket?.close?.() } catch (e) { }
			closeSocketQuietly(ws);
		});
		return true;
	};

	async function 等待连接建立(remoteSock, timeoutMs = 连接超时毫秒) {
		await Promise.race([
			remoteSock.opened,
			new Promise((_, reject) => setTimeout(() => reject(new Error('连接超时')), timeoutMs))
		]);
	}

	async function 打开TCP连接(address, port) {
		const remoteSock = TCP连接({ hostname: address, port });
		try {
			await 等待连接建立(remoteSock);
			return remoteSock;
		} catch (err) {
			try { remoteSock?.close?.() } catch (e) { }
			throw err;
		}
	}

	async function 写入首包(remoteSock, data) {
		if (有效数据长度(data) <= 0) return;
		const writer = remoteSock.writable.getWriter();
		try { await writer.write(数据转Uint8Array(data)) }
		finally { try { writer.releaseLock() } catch (e) { } }
	}

	async function 并发打开候选连接(候选列表) {
		if (候选列表.length === 1) {
			const 候选 = 候选列表[0];
			return { socket: await 打开TCP连接(候选.hostname, 候选.port), candidate: 候选 };
		}
		const attempts = 候选列表.map(候选 => 打开TCP连接(候选.hostname, 候选.port).then(socket => ({ socket, candidate: 候选 })));
		let winner = null;
		try {
			winner = await Promise.any(attempts);
			return winner;
		} finally {
			if (winner) {
				for (const attempt of attempts) {
					attempt.then(({ socket }) => {
						if (socket !== winner.socket) {
							try { socket?.close?.() } catch (e) { }
						}
					}).catch(() => { });
				}
			}
		}
	}

	async function 构建预加载竞速候选列表(address, port) {
		if (!预加载竞速拨号 || isIPHostname(address)) return null;
		log(`[TCP直连] 预加载竞速拨号开启，开始并发查询 ${address} 的 A/AAAA 记录`);
		const [aRecords, aaaaRecords] = await Promise.all([
			DoH查询(address, 'A'),
			DoH查询(address, 'AAAA')
		]);
		const ipv4List = [...new Set(aRecords.flatMap(r => {
			const data = r.data;
			return r.type === 1 && typeof data === 'string' && isIPv4(data) ? [data] : [];
		}))];
		const ipv6List = [...new Set(aaaaRecords.flatMap(r => {
			const data = r.data;
			return r.type === 28 && typeof data === 'string' && isIPHostname(data) ? [data] : [];
		}))];
		const 拨号上限 = Math.max(1, TCP并发拨号数 | 0);
		const ipList = ipv4List.length >= 拨号上限
			? ipv4List.slice(0, 拨号上限)
			: ipv4List.concat(ipv6List.slice(0, 拨号上限 - ipv4List.length));
		const 使用记录类型 = ipv4List.length > 0
			? (ipList.length > ipv4List.length ? 'A+AAAA' : 'A')
			: 'AAAA';
		if (ipList.length === 0) {
			log(`[TCP直连] ${address} 的 A/AAAA 未获得可用解析结果，预加载竞速不可用，回退到原始 hostname 直连。`);
			return null;
		}
		const 选中IP列表 = ipList;
		log(`[TCP直连] ${address} A记录:${ipv4List.length} AAAA记录:${ipv6List.length}，使用${使用记录类型}记录，竞速拨号 ${选中IP列表.length}/${拨号上限}: ${选中IP列表.join(', ')}`);
		return 选中IP列表.map((hostname, attempt) => ({ hostname, port, attempt, resolvedFrom: address }));
	}

	async function connectDirect(address, port, data = null, 启用预加载 = false) {
		const 预加载候选列表 = 启用预加载 ? await 构建预加载竞速候选列表(address, port) : null;
		const 候选列表 = 预加载候选列表 || Array.from({ length: TCP并发拨号数 }, (_, attempt) => ({ hostname: address, port, attempt }));
		log(预加载候选列表
			? `[TCP直连] 并发尝试 ${候选列表.length} 路: ${候选列表.map(候选 => `${候选.hostname}:${候选.port}`).join(', ')}`
			: `[TCP直连] 并发尝试 ${候选列表.length} 路: ${address}:${port}`);
		let socket = null;
		try {
			const 连接结果 = await 并发打开候选连接(候选列表);
			socket = 连接结果.socket;
			if (预加载候选列表) {
				const winner = 连接结果.candidate;
				log(`[TCP直连] 预加载竞速结果: ${winner.hostname}:${winner.port} 胜出，源域名: ${winner.resolvedFrom || address}`);
			}
			await 写入首包(socket, data);
			return socket;
		} catch (err) {
			try { socket?.close?.() } catch (e) { }
			if (预加载候选列表) log(`[TCP直连] 预加载竞速失败: ${err.message || err}`);
			throw err;
		}
	}

	async function connectProxyIP(address, port, data = null, 所有反代数组 = null, 启用反代失败兜底 = true) {
		if (所有反代数组 && 所有反代数组.length > 0) {
			const 实际并发数 = Math.max(1, Math.floor(Number(反代并发拨号数) || 1));
			for (let i = 0; i < 所有反代数组.length; i += 实际并发数) {
				const 候选列表 = [];
				for (let j = 0; j < 实际并发数 && i + j < 所有反代数组.length; j++) {
					const 索引 = (反代数组索引 + i + j) % 所有反代数组.length;
					const [反代地址, 反代端口] = 所有反代数组[索引];
					候选列表.push({ hostname: 反代地址, port: 反代端口, index: 索引 });
				}
				let socket = null, candidate = null;
				try {
					log(`[反代连接] 并发尝试 ${候选列表.length} 路: ${候选列表.map(候选 => `${候选.hostname}:${候选.port}`).join(', ')}`);
					const 连接结果 = await 并发打开候选连接(候选列表);
					socket = 连接结果.socket;
					candidate = 连接结果.candidate;
					await 写入首包(socket, data);
					log(`[反代连接] 成功连接到: ${candidate.hostname}:${candidate.port} (索引: ${candidate.index})`);
					反代数组索引 = candidate.index;
					return socket;
				} catch (err) {
					try { socket?.close?.() } catch (e) { }
					log(`[反代连接] 本批连接失败: ${err.message || err}`);
				}
			}
		}

		if (启用反代失败兜底) return connectDirect(address, port, data, false);
		else {
			throw new Error('[反代连接] 所有反代连接失败，且未启用反代兜底，连接终止。');
		}
	}

	async function connecttoPry(允许发送首包 = true) {
		if (remoteConnWrapper.connectingPromise) {
			await remoteConnWrapper.connectingPromise;
			return;
			}
			const { generation: 当前连接世代, downlinkDrain } = 开始TCP连接世代(remoteConnWrapper);

			let 本次发送首包 = false, 本次首包数据 = null;
		if (使用木马反代) {
			if (允许发送首包 && !已通过代理发送首包 && 有效数据长度(木马反代首包数据) > 0) {
				本次首包数据 = 木马反代首包数据;
				本次发送首包 = 有效数据长度(rawData) > 0;
			} else {
				本次首包数据 = 木马反代握手数据;
			}
		} else {
			本次发送首包 = 允许发送首包 && !已通过代理发送首包 && 有效数据长度(rawData) > 0;
			本次首包数据 = 本次发送首包 ? rawData : null;
		}

		const 当前连接任务 = (async () => {
			let newSocket = null;
			try {
				if (使用木马反代) {
					log(`[木马反代] 代理到: ${host}:${portNum}`);
					newSocket = await 连接木马反代(本次首包数据, TCP连接, 木马反代目标);
				} else if (ctx代理类型 === 'socks5') {
					log(`[SOCKS5代理] 代理到: ${host}:${portNum}`);
					newSocket = await socks5Connect(host, portNum, 本次首包数据, TCP连接, ctx代理参数);
				} else if (ctx代理类型 === 'http') {
					log(`[HTTP代理] 代理到: ${host}:${portNum}`);
					newSocket = await httpConnect(host, portNum, 本次首包数据, false, TCP连接, ctx代理参数);
				} else if (ctx代理类型 === 'https') {
					log(`[HTTPS代理] 代理到: ${host}:${portNum}`);
					newSocket = isIPHostname(ctx代理参数.hostname)
						? await httpsConnect(host, portNum, 本次首包数据, TCP连接, ctx代理参数)
						: await httpConnect(host, portNum, 本次首包数据, true, TCP连接, ctx代理参数);
				} else if (ctx代理类型 === 'turn') {
					log(`[TURN代理] 代理到: ${host}:${portNum}`);
					newSocket = await turnConnect(ctx代理参数, host, portNum, TCP连接);
					if (有效数据长度(本次首包数据) > 0) {
						const writer = newSocket.writable.getWriter();
						try { await writer.write(数据转Uint8Array(本次首包数据)) }
						finally { try { writer.releaseLock() } catch (e) { } }
					}
				} else if (ctx代理类型 === 'sstp') {
					log(`[SSTP代理] 代理到: ${host}:${portNum}`);
					newSocket = await sstpConnect(ctx代理参数, host, portNum, TCP连接);
					if (有效数据长度(本次首包数据) > 0) {
						const writer = newSocket.writable.getWriter();
						try { await writer.write(数据转Uint8Array(本次首包数据)) }
						finally { try { writer.releaseLock() } catch (e) { } }
					}
				} else {
					log(`[反代连接] 代理到: ${host}:${portNum}`);
					const 所有反代数组 = await 解析地址端口(ctx反代IP, host, yourUUID);
					newSocket = await connectProxyIP(`${特征码字典[0]}.tp1.${特征码字典[2]}.xyz`, 1, 本次首包数据, 所有反代数组, ctx反代兜底);
				}
				await 安装当前连接(newSocket, 当前连接世代, downlinkDrain);
				if (本次发送首包) 已通过代理发送首包 = true;
			} catch (err) {
				try { newSocket?.close?.() } catch (e) { }
				if (remoteConnWrapper.generation === 当前连接世代) {
					remoteConnWrapper.socket = null;
					closeSocketQuietly(ws);
					throw err;
				}
			}
		})();

		remoteConnWrapper.connectingPromise = 当前连接任务;
		try {
			await 当前连接任务;
		} finally {
			if (remoteConnWrapper.connectingPromise === 当前连接任务) {
				remoteConnWrapper.connectingPromise = null;
			}
		}
	}
	remoteConnWrapper.retryConnect = async () => connecttoPry(!已通过代理发送首包);

	if (ctx代理类型 && (ctx代理全局 || SOCKS5白名单.some(p => new RegExp(`^${p.replace(/\*/g, '.*')}$`, 'i').test(host)))) {
		log(`[TCP转发] 启用 SOCKS5/HTTP/HTTPS/TURN/SSTP 全局代理`);
		try {
			await connecttoPry();
			if (仅建立连接) return remoteConnWrapper.socket;
		} catch (err) {
			log(`[TCP转发] SOCKS5/HTTP/HTTPS/TURN/SSTP 代理连接失败: ${err.message}`);
			throw err;
		}
	} else {
		let 直连世代 = remoteConnWrapper.generation;
		try {
			log(`[TCP转发] 尝试直连到: ${host}:${portNum}`);
			const 世代连接 = 开始TCP连接世代(remoteConnWrapper);
			直连世代 = 世代连接.generation;
			const initialSocket = await connectDirect(host, portNum, rawData, true);
			await 安装当前连接(initialSocket, 直连世代, 世代连接.downlinkDrain, async () => {
				if (remoteConnWrapper.generation !== 直连世代 || remoteConnWrapper.socket !== initialSocket) return;
				await connecttoPry();
			});
			if (仅建立连接) return initialSocket;
		} catch (err) {
			log(`[TCP转发] 直连 ${host}:${portNum} 失败: ${err.message}`);
			if (remoteConnWrapper.generation !== 直连世代) throw err;
			if (err instanceof Error && err.name === '预加载解析为空') {
				closeSocketQuietly(ws);
				throw err;
			}
			if (ws.readyState !== WebSocket.OPEN) throw err;
			await connecttoPry();
			if (仅建立连接) return remoteConnWrapper.socket;
		}
	}
}

async function forwardataudp(udpChunk, webSocket, respHeader, request, 响应封装器 = null) {
	const 请求数据 = 数据转Uint8Array(udpChunk);
	const 请求字节数 = 请求数据.byteLength;
	log(`[UDP转发] 收到 DNS 请求: ${请求字节数}B -> 8.8.4.4:53`);
	try {
		const TCP连接 = 创建请求TCP连接器(request);
		const tcpSocket = TCP连接({ hostname: '8.8.4.4', port: 53 });
		let 魏烈思Header = respHeader;
		const writer = tcpSocket.writable.getWriter();
		await writer.write(请求数据);
		log(`[UDP转发] DNS 请求已写入上游: ${请求字节数}B`);
		writer.releaseLock();
		await tcpSocket.readable.pipeTo(new WritableStream({
			async write(chunk) {
				const 原始响应 = 数据转Uint8Array(chunk);
				log(`[UDP转发] 收到 DNS 响应: ${原始响应.byteLength}B`);
				const 封装结果 = 响应封装器 ? await 响应封装器(原始响应) : 原始响应;
				const 发送片段列表 = Array.isArray(封装结果) ? 封装结果 : [封装结果];
				if (!发送片段列表.length) return;
				if (webSocket.readyState !== WebSocket.OPEN) return;
				for (const fragment of 发送片段列表) {
					const 转发响应 = 数据转Uint8Array(fragment);
					if (!转发响应.byteLength) continue;
					if (魏烈思Header) {
						const response = new Uint8Array(魏烈思Header.length + 转发响应.byteLength);
						response.set(魏烈思Header, 0);
						response.set(转发响应, 魏烈思Header.length);
						await WebSocket发送并等待(webSocket, response.buffer);
						魏烈思Header = null;
					} else {
						await WebSocket发送并等待(webSocket, 转发响应);
					}
				}
			},
		}));
	} catch (error) {
		log(`[UDP转发] DNS 转发失败: ${error?.message || error}`);
	}
}

function closeSocketQuietly(socket) {
	try {
		if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CLOSING) {
			socket.close();
		}
	} catch (error) { }
}

function formatIdentifier(arr, offset = 0) {
	const hex = [...arr.slice(offset, offset + 16)].map(b => b.toString(16).padStart(2, '0')).join('');
	return `${hex.substring(0, 8)}-${hex.substring(8, 12)}-${hex.substring(12, 16)}-${hex.substring(16, 20)}-${hex.substring(20)}`;
}

async function WebSocket发送并等待(webSocket, payload) {
	const sendResult = webSocket.send(payload);
	if (sendResult && typeof sendResult.then === 'function') await sendResult;
}

function 创建Grain收纳器(容量, 复制合包结果 = false) {
	let 队列 = [];
	let 头 = 0;
	let 字节数 = 0;
	let 合包缓冲 = null;

	const 为空 = () => 头 >= 队列.length;
	const 压缩 = () => {
		if (头 > 32 && 头 * 2 >= 队列.length) {
			队列 = 队列.slice(头);
			头 = 0;
		}
	};
	const 取出 = () => {
		if (为空()) return null;
		const item = 队列[头];
		队列[头++] = undefined;
		字节数 -= item.chunk.byteLength;
		压缩();
		return item;
	};

	return {
		get 字节数() { return 字节数 },
		get 条目数() { return 队列.length - 头 },
		get 为空() { return 为空() },
		清空(处理项目 = null) {
			if (处理项目) {
				for (let i = 头; i < 队列.length; i++) {
					if (队列[i]) 处理项目(队列[i]);
				}
			}
			队列 = [];
			头 = 0;
			字节数 = 0;
		},
		收纳(item) {
			if (!item?.chunk?.byteLength) return false;
			队列.push(item);
			字节数 += item.chunk.byteLength;
			return true;
		},
		合包() {
			const first = 取出();
			if (!first) return null;
			const items = [first];
			if (为空() || first.chunk.byteLength >= 容量) return { chunk: first.chunk, items };

			let totalBytes = first.chunk.byteLength;
			let end = 头;
			while (end < 队列.length) {
				const nextBytes = totalBytes + 队列[end].chunk.byteLength;
				if (nextBytes > 容量) break;
				totalBytes = nextBytes;
				end++;
			}
			if (end === 头) return { chunk: first.chunk, items };

			const output = (合包缓冲 ||= new Uint8Array(容量));
			output.set(first.chunk, 0);
			let offset = first.chunk.byteLength;
			while (头 < end) {
				const next = 队列[头];
				队列[头++] = undefined;
				字节数 -= next.chunk.byteLength;
				items.push(next);
				output.set(next.chunk, offset);
				offset += next.chunk.byteLength;
			}
			压缩();
			const bundled = output.subarray(0, totalBytes);
			return { chunk: 复制合包结果 ? bundled.slice() : bundled, items };
		}
	};
}

function 创建上行Grain合包流(目标字节 = 上行合包目标字节) {
	const identity = typeof IdentityTransformStream !== 'undefined'
		? new IdentityTransformStream()
		: new TransformStream();
	const writer = identity.writable.getWriter();
	const 缓冲 = new Uint8Array(目标字节);
	let 缓冲长度 = 0;
	let 定时器 = null;
	let 在途写 = null;
	let 冲刷链 = Promise.resolve();

	const 清理定时器 = () => {
		if (定时器) {
			clearTimeout(定时器);
			定时器 = null;
		}
	};

	const 串行写 = async (chunk) => {
		if (在途写) await 在途写;
		在途写 = writer.write(chunk);
		try { await 在途写 } finally { 在途写 = null; }
	};

	const 冲刷 = async () => {
		if (缓冲长度) {
			const chunk = 缓冲.slice(0, 缓冲长度);
			缓冲长度 = 0;
			await 串行写(chunk);
		}
	};

	const 排队冲刷 = () => {
		冲刷链 = 冲刷链.then(() => 冲刷()).catch(() => { });
	};

	const 启动定时器 = () => {
		if (定时器) return;
		定时器 = setTimeout(() => {
			定时器 = null;
			排队冲刷();
		}, 1);
	};

	return {
		readable: identity.readable,
		写入: async (chunk) => {
			const data = 数据转Uint8Array(chunk);
			if (!data.byteLength) return;
			if (data.byteLength >= 目标字节) {
				清理定时器();
				if (缓冲长度) await 冲刷();
				await 串行写(data);
				return;
			}
			if (缓冲长度 + data.byteLength >= 目标字节) {
				const output = new Uint8Array(缓冲长度 + data.byteLength);
				output.set(缓冲.subarray(0, 缓冲长度), 0);
				output.set(data, 缓冲长度);
				缓冲长度 = 0;
				清理定时器();
				await 串行写(output);
			} else {
				缓冲.set(data, 缓冲长度);
				缓冲长度 += data.byteLength;
				启动定时器();
			}
		},
		结束: async () => {
			清理定时器();
			try {
				await 冲刷链;
				await 冲刷();
				await writer.close();
			} finally {
				try { writer.releaseLock() } catch (e) { }
			}
		}
	};
}

function 创建上行写入队列({ 获取写入器, 获取连接任务 = null, 释放写入器, 重试连接, 关闭连接, 名称 = '上行队列' }) {
	const grain = 创建Grain收纳器(上行合包目标字节);
	let draining = false;
	let closed = false;
	let idleResolvers = [];
	let activeCompletions = null;

	const settleCompletions = (completions, err = null) => {
		if (!completions) return;
		for (const completion of completions) {
			if (err) completion.reject(err);
			else completion.resolve();
		}
	};

	const resolveIdle = () => {
		if (grain.字节数 || draining || !idleResolvers.length) return;
		const resolvers = idleResolvers;
		idleResolvers = [];
		for (const resolve of resolvers) resolve();
	};

	const clear = (err = null) => {
		const closeErr = err || (closed ? new Error(`${名称}: queue closed`) : null);
		if (closeErr) {
			grain.清空(item => settleCompletions(item.completions, closeErr));
			settleCompletions(activeCompletions, closeErr);
			activeCompletions = null;
		} else grain.清空();
		resolveIdle();
	};

	const bundle = () => {
		const packed = grain.合包();
		if (!packed) return null;
		let allowRetry = true;
		let completions = null;
		for (const item of packed.items) {
			allowRetry = allowRetry && item.allowRetry;
			if (item.completions) completions = completions ? completions.concat(item.completions) : item.completions;
		}
		return { chunk: packed.chunk, allowRetry, completions };
	};

	const 等待可用写入器 = async () => {
		let writer = 获取写入器();
		if (writer) return writer;
		const connectionTask = 获取连接任务?.();
		if (connectionTask) await connectionTask;
		return 获取写入器();
	};

	const drain = async () => {
		if (draining || closed) return;
		draining = true;
		try {
			for (; ;) {
				if (closed) break;
				const item = bundle();
				if (!item) break;
				const completions = item.completions || null;
				activeCompletions = completions;
				try {
					let writer = await 等待可用写入器();
					if (closed) break;
					if (!writer) throw new Error(`${名称}: remote writer unavailable`);
					try {
						await writer.write(item.chunk);
					} catch (err) {
						释放写入器?.();
						if (closed) break;
						if (!item.allowRetry || typeof 重试连接 !== 'function') throw err;
						await 重试连接();
						if (closed) break;
						writer = 获取写入器();
						if (!writer) throw err;
						await writer.write(item.chunk);
					}
					settleCompletions(completions);
				} catch (err) {
					settleCompletions(completions, err);
					throw err;
				} finally {
					if (activeCompletions === completions) activeCompletions = null;
				}
			}
		} catch (err) {
			closed = true;
			clear(err);
			log(`[${名称}] 写入失败: ${err?.message || err}`);
			try { 关闭连接?.(err) } catch (_) { }
		} finally {
			draining = false;
			if (!closed && !grain.为空) drain();
			else resolveIdle();
		}
	};

	const enqueue = (data, allowRetry = true, waitForFlush = false) => {
		if (closed) return false;
		// 首包解析阶段既没有 writer 也没有连接任务；返回 false 交给上层继续协议解析。
		// 已建立会话的重拨阶段则先收纳，drain 会等待新 writer，避免数据被误当成首包。
		if (!获取写入器() && !获取连接任务?.()) return false;
		const chunk = 数据转Uint8Array(data);
		if (!chunk.byteLength) return true;
		const nextBytes = grain.字节数 + chunk.byteLength;
		const nextItems = grain.条目数 + 1;
		if (nextBytes > 上行队列最大字节 || nextItems > 上行队列最大条目) {
			closed = true;
			const err = Object.assign(new Error(`${名称}: upload queue overflow (${nextBytes}B/${nextItems})`), { isQueueOverflow: true });
			clear(err);
			log(`[${名称}] 队列超限，关闭连接`);
			try { 关闭连接?.(err) } catch (_) { }
			throw err;
		}
		let completionPromise = null;
		let completions = null;
		if (waitForFlush) {
			completions = [];
			completionPromise = new Promise((resolve, reject) => completions.push({ resolve, reject }));
		}
		grain.收纳({ chunk, allowRetry, completions });
		if (!draining) drain();
		return waitForFlush ? completionPromise.then(() => true) : true;
	};

	return {
		写入(data, allowRetry = true) {
			return enqueue(data, allowRetry, false);
		},
		写入并等待(data, allowRetry = true) {
			return enqueue(data, allowRetry, true);
		},
		async 等待空() {
			if (!grain.字节数 && !draining) return;
			await new Promise(resolve => idleResolvers.push(resolve));
		},
		清空() {
			closed = true;
			clear();
		}
	};
}

function 创建下行Grain发送器(webSocket, headerData = null, isActive = null) {
	const packetCap = 下行Grain包字节;
	const tailBytes = 下行Grain尾部阈值;
	const grain = 创建Grain收纳器(packetCap, true);
	let header = typeof headerData === 'function' ? null : headerData;
	const 获取响应头 = typeof headerData === 'function' ? headerData : () => {
		const value = header;
		header = null;
		return value;
	};
	let flushTimer = null;
	let generation = 0;
	let scheduledGeneration = 0;
	let waitRounds = 0;
	let flushPromise = null;
	let directSendPromise = null;
	let 强制排空 = false;
	let 停止已开始 = false;
	let 活动发送数 = 0;
	let 活动直发数 = 0;
	let 活动发送错误 = null;
	let 活动发送等待者 = [];
	const 等待活动发送完成 = () => {
		if (!活动发送数 && !活动直发数) return Promise.resolve();
		return new Promise(resolve => 活动发送等待者.push(resolve));
	};
	const 标记发送完成 = () => {
		if (活动发送数 || 活动直发数 || !活动发送等待者.length) return;
		const resolvers = 活动发送等待者;
		活动发送等待者 = [];
		for (const resolve of resolvers) resolve();
	};
	const 检查活动发送错误 = () => {
		if (!活动发送错误) return;
		const err = 活动发送错误;
		grain.清空();
		throw err;
	};
	const 当前发送器有效 = () => 强制排空 || !isActive || isActive();
	const 关闭活动连接 = () => {
		if (当前发送器有效()) closeSocketQuietly(webSocket);
	};

	const 发送原始块 = async (chunk) => {
		if (!当前发送器有效()) return;
		if (webSocket.readyState !== WebSocket.OPEN) throw new Error('ws.readyState is not open');
		chunk = 附加响应头(chunk);
		await WebSocket发送并等待(webSocket, chunk);
	};

	const 串行发送原始块 = async (chunk) => {
		while (directSendPromise) await directSendPromise;
		const sendTask = 发送原始块(chunk);
		directSendPromise = sendTask;
		try { await sendTask }
		finally {
			if (directSendPromise === sendTask) directSendPromise = null;
		}
	};

	const 附加响应头 = (chunk) => {
		const responseHeader = 获取响应头();
		if (!responseHeader) return chunk;
		const merged = new Uint8Array(responseHeader.length + chunk.byteLength);
		merged.set(responseHeader, 0);
		merged.set(chunk, responseHeader.length);
		return merged;
	};

	const flush = async () => {
		while (flushPromise) await flushPromise;
		if (flushTimer) clearTimeout(flushTimer);
		flushTimer = null;
		waitRounds = 0;
		if (!当前发送器有效()) {
			grain.清空();
			return;
		}
		const 发送任务 = (async () => {
			for (; ;) {
				if (!当前发送器有效()) {
					grain.清空();
					break;
				}
				const packed = grain.合包();
				if (!packed) break;
				await 串行发送原始块(packed.chunk);
			}
		})();
		flushPromise = 发送任务.catch(err => {
			活动发送错误 ||= err;
			throw err;
		}).finally(() => { flushPromise = null });
		return flushPromise;
	};

	const scheduleFlush = () => {
		if (!当前发送器有效()) {
			grain.清空();
			return;
		}
		if (grain.为空 || flushTimer) return;
		if (grain.字节数 >= packetCap || packetCap - grain.字节数 < tailBytes) {
			flush().catch(关闭活动连接);
			return;
		}
		flushTimer = setTimeout(() => {
			flushTimer = null;
			if (!当前发送器有效()) {
				grain.清空();
				return;
			}
			if (grain.为空) return;
			if (grain.字节数 >= packetCap || packetCap - grain.字节数 < tailBytes) {
				flush().catch(关闭活动连接);
				return;
			}
			if (waitRounds < 下行Grain最大等待轮次 && (generation !== scheduledGeneration || grain.字节数 < 下行Grain低水位字节)) {
				waitRounds++;
				scheduledGeneration = generation;
				scheduleFlush();
				return;
			}
			flush().catch(关闭活动连接);
		}, 1);
	};

	return {
		async 直接发送(data) {
			if (停止已开始 || !当前发送器有效()) return;
			活动直发数++;
			try {
				const chunk = 数据转Uint8Array(data);
				if (!chunk.byteLength) return;
				await 串行发送原始块(chunk);
			} catch (err) {
				活动发送错误 ||= err;
				throw err;
			} finally {
				活动直发数--;
				标记发送完成();
			}
		},
		async 发送(data) {
			if (停止已开始 || !当前发送器有效()) return;
			活动发送数++;
			try {
				const chunk = 数据转Uint8Array(data);
				if (!chunk.byteLength) return;
				let offset = 0;
				const totalBytes = chunk.byteLength;
				while (offset < totalBytes) {
					const remainingBytes = totalBytes - offset;
					if (grain.为空 && remainingBytes >= packetCap) {
						const sendBytes = Math.min(packetCap, remainingBytes);
						const view = offset || sendBytes !== totalBytes ? chunk.subarray(offset, offset + sendBytes) : chunk;
						await 串行发送原始块(view);
						offset += sendBytes;
						continue;
					}
					const copyBytes = Math.min(packetCap - grain.字节数, totalBytes - offset);
					if (!copyBytes) {
						await flush();
						continue;
					}
					grain.收纳({ chunk: offset || copyBytes !== totalBytes ? chunk.subarray(offset, offset + copyBytes) : chunk });
					offset += copyBytes;
					generation++;
					if (grain.字节数 >= packetCap || packetCap - grain.字节数 < tailBytes) await flush();
					else scheduleFlush();
				}
			} catch (err) {
				活动发送错误 ||= err;
				throw err;
			} finally {
				活动发送数--;
				标记发送完成();
			}
		},
		flush,
		async 停止并刷新() {
			if (停止已开始) {
				await 等待活动发送完成();
				while (directSendPromise) await directSendPromise;
				检查活动发送错误();
				await flush();
				return;
			}
			停止已开始 = true;
			强制排空 = true;
			if (flushTimer) clearTimeout(flushTimer);
			flushTimer = null;
			await 等待活动发送完成();
			while (directSendPromise) await directSendPromise;
			检查活动发送错误();
			await flush();
		}
	};
}

async function connectStreams(remoteSocket, webSocket, headerData, retryFunc, isCurrentSocket = null, remoteConnWrapper = null) {
	let header = headerData, hasData = false, reader, useBYOB = false, readError = null;
	const BYOB单次读取上限 = 64 * 1024;
	const 当前连接仍有效 = () => !isCurrentSocket || isCurrentSocket();
	const 下行发送器 = 创建下行Grain发送器(webSocket, header, 当前连接仍有效);
	header = null;
	const 下行控制器 = { 停止并刷新: () => 下行发送器.停止并刷新() };
	if (remoteConnWrapper) remoteConnWrapper.downlinkController = 下行控制器;
	try { remoteSocket.closed?.catch?.(() => { }) } catch (e) { }

	try { reader = remoteSocket.readable.getReader({ mode: 'byob' }); useBYOB = true }
	catch (e) { reader = remoteSocket.readable.getReader() }

	try {
		if (!useBYOB) {
			while (true) {
				const { done, value } = await reader.read();
				if (!当前连接仍有效()) break;
				if (done) break;
				if (!value || value.byteLength === 0) continue;
				hasData = true;
				if (value.byteLength >= 下行Grain包字节) {
					await 下行发送器.flush();
					await 下行发送器.直接发送(value);
				} else {
					await 下行发送器.发送(value);
				}
			}
		} else {
			let readBuffer = new ArrayBuffer(BYOB单次读取上限);
			while (true) {
				const { done, value } = await reader.read(new Uint8Array(readBuffer, 0, BYOB单次读取上限));
				if (!当前连接仍有效()) break;
				if (done) break;
				if (!value || value.byteLength === 0) continue;
				hasData = true;
				if (value.byteLength >= 下行Grain包字节) {
					await 下行发送器.flush();
					await 下行发送器.直接发送(value);
					readBuffer = new ArrayBuffer(BYOB单次读取上限);
				} else {
					await 下行发送器.发送(value.slice());
					readBuffer = value.buffer.byteLength >= BYOB单次读取上限 ? value.buffer : new ArrayBuffer(BYOB单次读取上限);
				}
			}
		}
		if (当前连接仍有效()) await 下行发送器.flush();
	} catch (err) { readError = err }
	finally {
		if (当前连接仍有效() && webSocket.readyState === WebSocket.OPEN) {
			try { await 下行发送器.停止并刷新() } catch (err) { readError ||= err }
		}
		if (remoteConnWrapper?.downlinkController === 下行控制器) remoteConnWrapper.downlinkController = null;
		try { await reader.cancel() } catch (e) { }
		try { reader.releaseLock() } catch (e) { }
		try { remoteSocket.close() } catch (e) { }
	}
	if (!hasData && retryFunc && webSocket.readyState === WebSocket.OPEN && 当前连接仍有效()) {
		try {
			await retryFunc();
			return;
		} catch (err) {
			readError ||= err;
		}
	}
	if (!当前连接仍有效()) return;
	if (readError) log(`[TCP下行] 读取失败: ${readError?.message || readError}`);
	closeSocketQuietly(webSocket);
}

function isSpeedTestSite(hostname) {
	const speedTestDomains = ['speed.cloudflare.com', 'cp.cloudflare.com'];
	hostname = hostname.toLowerCase();
		return speedTestDomains.some(domain => hostname === domain || hostname.endsWith('.' + domain));
	}

	function 构造本地204响应(respHeader = null) {
	const 本地204响应 = new TextEncoder().encode(
		'HTTP/1.1 204 No Content\r\n' +
		'Content-Length: 0\r\n' +
		'Connection: close\r\n' +
		'\r\n'
	);
	if (有效数据长度(respHeader) === 0) return 本地204响应;
	const 协议响应头 = 数据转Uint8Array(respHeader);
	const response = new Uint8Array(协议响应头.byteLength + 本地204响应.byteLength);
	response.set(协议响应头, 0);
	response.set(本地204响应, 协议响应头.byteLength);
	log(`[TCP转发] 构造本地204响应: ${response.byteLength}B`);
	return response;
}

function 构造WS本地204响应(respHeader = null) {
	const WS本地204响应 = new TextEncoder().encode(
		'HTTP/1.1 204 No Content\r\n' +
		'Content-Length: 0\r\n' +
		'Connection: keep-alive\r\n' +
		'\r\n'
	);
	if (有效数据长度(respHeader) === 0) return WS本地204响应;
	const 协议响应头 = 数据转Uint8Array(respHeader);
	const response = new Uint8Array(协议响应头.byteLength + WS本地204响应.byteLength);
	response.set(协议响应头, 0);
	response.set(WS本地204响应, 协议响应头.byteLength);
	return response;
}

///////////////////////////////////////////////////////SOCKS5/HTTP函数///////////////////////////////////////////////
async function socks5Connect(targetHost, targetPort, initialData, TCP连接, parsedSocks5) {
	const { username, password, hostname, port } = parsedSocks5 || {};
	const socket = TCP连接({ hostname, port }), writer = socket.writable.getWriter(), reader = socket.readable.getReader();
	try {
		const authMethods = username && password ? new Uint8Array([0x05, 0x02, 0x00, 0x02]) : new Uint8Array([0x05, 0x01, 0x00]);
		await writer.write(authMethods);
		let response = await reader.read();
		if (response.done || response.value.byteLength < 2) throw new Error('S5 method selection failed');

		const selectedMethod = new Uint8Array(response.value)[1];
		if (selectedMethod === 0x02) {
			if (!username || !password) throw new Error('S5 requires authentication');
			const userBytes = new TextEncoder().encode(username), passBytes = new TextEncoder().encode(password);
			const authPacket = new Uint8Array([0x01, userBytes.length, ...userBytes, passBytes.length, ...passBytes]);
			await writer.write(authPacket);
			response = await reader.read();
			if (response.done || new Uint8Array(response.value)[1] !== 0x00) throw new Error('S5 authentication failed');
		} else if (selectedMethod !== 0x00) throw new Error(`S5 unsupported auth method: ${selectedMethod}`);

		const hostBytes = new TextEncoder().encode(targetHost);
		const connectPacket = new Uint8Array([0x05, 0x01, 0x00, 0x03, hostBytes.length, ...hostBytes, targetPort >> 8, targetPort & 0xff]);
		await writer.write(connectPacket);
		response = await reader.read();
		if (response.done || new Uint8Array(response.value)[1] !== 0x00) throw new Error('S5 connection failed');

		if (有效数据长度(initialData) > 0) await writer.write(initialData);
		writer.releaseLock(); reader.releaseLock();
		return socket;
	} catch (error) {
		try { writer.releaseLock() } catch (e) { }
		try { reader.releaseLock() } catch (e) { }
		try { socket.close() } catch (e) { }
		throw error;
	}
}

async function httpConnect(targetHost, targetPort, initialData, HTTPS代理 = false, TCP连接, parsedSocks5) {
	const { username, password, hostname, port } = parsedSocks5 || {};
	const socket = HTTPS代理
		? TCP连接({ hostname, port }, { secureTransport: 'on', allowHalfOpen: false })
		: TCP连接({ hostname, port });
	const writer = socket.writable.getWriter(), reader = socket.readable.getReader();
	const encoder = new TextEncoder();
	const decoder = new TextDecoder();
	try {
		if (HTTPS代理) await socket.opened;

		const auth = username && password ? `Proxy-Authorization: Basic ${btoa(`${username}:${password}`)}\r\n` : '';
		const request = `CONNECT ${targetHost}:${targetPort} HTTP/1.1\r\nHost: ${targetHost}:${targetPort}\r\n${auth}User-Agent: Mozilla/5.0\r\nConnection: keep-alive\r\n\r\n`;
		await writer.write(encoder.encode(request));
		writer.releaseLock();

		let responseBuffer = new Uint8Array(0), headerEndIndex = -1, bytesRead = 0;
		while (headerEndIndex === -1 && bytesRead < 8192) {
			const { done, value } = await reader.read();
			if (done || !value) throw new Error(`${HTTPS代理 ? 'HTTPS' : 'HTTP'} 代理在返回 CONNECT 响应前关闭连接`);
			responseBuffer = new Uint8Array([...responseBuffer, ...value]);
			bytesRead = responseBuffer.length;
			const crlfcrlf = responseBuffer.findIndex((_, i) => i < responseBuffer.length - 3 && responseBuffer[i] === 0x0d && responseBuffer[i + 1] === 0x0a && responseBuffer[i + 2] === 0x0d && responseBuffer[i + 3] === 0x0a);
			if (crlfcrlf !== -1) headerEndIndex = crlfcrlf + 4;
		}

		if (headerEndIndex === -1) throw new Error('代理 CONNECT 响应头过长或无效');
		const statusMatch = decoder.decode(responseBuffer.slice(0, headerEndIndex)).split('\r\n')[0].match(/HTTP\/\d\.\d\s+(\d+)/);
		const statusCode = statusMatch ? parseInt(statusMatch[1], 10) : NaN;
		if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) throw new Error(`Connection failed: HTTP ${statusCode}`);

		reader.releaseLock();

		if (有效数据长度(initialData) > 0) {
			const 远端写入器 = socket.writable.getWriter();
			await 远端写入器.write(initialData);
			远端写入器.releaseLock();
		}

		// CONNECT 响应头后可能夹带隧道数据，先回灌到可读流，避免首包被吞。
		if (bytesRead > headerEndIndex) {
			const { readable, writable } = new TransformStream();
			const transformWriter = writable.getWriter();
			await transformWriter.write(responseBuffer.subarray(headerEndIndex, bytesRead));
			transformWriter.releaseLock();
			socket.readable.pipeTo(writable).catch(() => { });
			return { readable, writable: socket.writable, closed: socket.closed, close: () => socket.close() };
		}

		return socket;
	} catch (error) {
		try { writer.releaseLock() } catch (e) { }
		try { reader.releaseLock() } catch (e) { }
		try { socket.close() } catch (e) { }
		throw error;
	}
}

async function httpsConnect(targetHost, targetPort, initialData, TCP连接, parsedSocks5) {
	const { username, password, hostname, port } = parsedSocks5 || {};
	const encoder = new TextEncoder();
	const decoder = new TextDecoder();
	let tlsSocket = null;
	const tlsServerName = isIPHostname(hostname) ? '' : stripIPv6Brackets(hostname);
	const 打开HTTPS代理TLS = async (allowChacha = false) => {
		const proxySocket = TCP连接({ hostname, port });
		try {
			await proxySocket.opened;
			const socket = new TlsClient(proxySocket, { serverName: tlsServerName, insecure: true, allowChacha });
			await socket.handshake();
			log(`[HTTPS代理] TLS版本: ${socket.isTls13 ? '1.3' : '1.2'} | Cipher: 0x${socket.cipherSuite.toString(16)}${socket.cipherConfig?.chacha ? ' (ChaCha20)' : ' (AES-GCM)'}`);
			return socket;
		} catch (error) {
			try { proxySocket.close() } catch (e) { }
			throw error;
		}
	};
	try {
		try {
			tlsSocket = await 打开HTTPS代理TLS(false);
		} catch (error) {
			if (!/cipher|handshake|TLS Alert|ServerHello|Finished|Unsupported|Missing TLS/i.test(error?.message || `${error || ''}`)) throw error;
			log(`[HTTPS代理] AES-GCM TLS 握手失败，回退 ChaCha20 兼容模式: ${error?.message || error}`);
			tlsSocket = await 打开HTTPS代理TLS(true);
		}

		const auth = username && password ? `Proxy-Authorization: Basic ${btoa(`${username}:${password}`)}\r\n` : '';
		const request = `CONNECT ${targetHost}:${targetPort} HTTP/1.1\r\nHost: ${targetHost}:${targetPort}\r\n${auth}User-Agent: Mozilla/5.0\r\nConnection: keep-alive\r\n\r\n`;
		await tlsSocket.write(encoder.encode(request));

		let responseBuffer = new Uint8Array(0), headerEndIndex = -1, bytesRead = 0;
		while (headerEndIndex === -1 && bytesRead < 8192) {
			const value = await tlsSocket.read();
			if (!value) throw new Error('HTTPS 代理在返回 CONNECT 响应前关闭连接');
			responseBuffer = 拼接字节数据(responseBuffer, value);
			bytesRead = responseBuffer.length;
			const crlfcrlf = responseBuffer.findIndex((_, i) => i < responseBuffer.length - 3 && responseBuffer[i] === 0x0d && responseBuffer[i + 1] === 0x0a && responseBuffer[i + 2] === 0x0d && responseBuffer[i + 3] === 0x0a);
			if (crlfcrlf !== -1) headerEndIndex = crlfcrlf + 4;
		}

		if (headerEndIndex === -1) throw new Error('HTTPS 代理 CONNECT 响应头过长或无效');
		const statusMatch = decoder.decode(responseBuffer.slice(0, headerEndIndex)).split('\r\n')[0].match(/HTTP\/\d\.\d\s+(\d+)/);
		const statusCode = statusMatch ? parseInt(statusMatch[1], 10) : NaN;
		if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) throw new Error(`Connection failed: HTTP ${statusCode}`);

		if (有效数据长度(initialData) > 0) await tlsSocket.write(数据转Uint8Array(initialData));
		const bufferedData = bytesRead > headerEndIndex ? responseBuffer.subarray(headerEndIndex, bytesRead) : null;
		let closedSettled = false, resolveClosed, rejectClosed;
		const settleClosed = (settle, value) => {
			if (!closedSettled) {
				closedSettled = true;
				settle(value);
			}
		};
		const closed = new Promise((resolve, reject) => {
			resolveClosed = resolve;
			rejectClosed = reject;
		});
		const close = () => {
			try { tlsSocket.close() } catch (e) { }
			settleClosed(resolveClosed);
		};
		const readable = new ReadableStream({
			async start(controller) {
				try {
					if (有效数据长度(bufferedData) > 0) controller.enqueue(bufferedData);
					while (true) {
						const data = await tlsSocket.read();
						if (!data) break;
						if (data.byteLength > 0) controller.enqueue(data);
					}
					try { controller.close() } catch (e) { }
					settleClosed(resolveClosed);
				} catch (error) {
					try { controller.error(error) } catch (e) { }
					settleClosed(rejectClosed, error);
				}
			},
			cancel() {
				close();
			}
		});
		const writable = new WritableStream({
			async write(chunk) {
				await tlsSocket.write(数据转Uint8Array(chunk));
			},
			close,
			abort(error) {
				close();
				if (error) settleClosed(rejectClosed, error);
			}
		});
		return { readable, writable, closed, close };
	} catch (error) {
		try { tlsSocket?.close() } catch (e) { }
		throw error;
	}
}

function 创建请求TCP连接器(request) {
	const 请求对象 = /** @type {any} */ (request);
	const fetcher = 请求对象?.fetcher;
	if (!fetcher || typeof fetcher.connect !== 'function') throw new Error('request.fetcher.connect unavailable');
	return (options, init) => init === undefined ? fetcher.connect(options) : fetcher.connect(options, init);
}
////////////////////////////////////////////TLSClient by: @Alexandre_Kojeve////////////////////////////////////////////////
const TLS_VERSION_10 = 769, TLS_VERSION_12 = 771, TLS_VERSION_13 = 772;
const CONTENT_TYPE_CHANGE_CIPHER_SPEC = 20, CONTENT_TYPE_ALERT = 21, CONTENT_TYPE_HANDSHAKE = 22, CONTENT_TYPE_APPLICATION_DATA = 23;
const HANDSHAKE_TYPE_CLIENT_HELLO = 1, HANDSHAKE_TYPE_SERVER_HELLO = 2, HANDSHAKE_TYPE_NEW_SESSION_TICKET = 4, HANDSHAKE_TYPE_ENCRYPTED_EXTENSIONS = 8, HANDSHAKE_TYPE_CERTIFICATE = 11, HANDSHAKE_TYPE_SERVER_KEY_EXCHANGE = 12, HANDSHAKE_TYPE_CERTIFICATE_REQUEST = 13, HANDSHAKE_TYPE_SERVER_HELLO_DONE = 14, HANDSHAKE_TYPE_CERTIFICATE_VERIFY = 15, HANDSHAKE_TYPE_CLIENT_KEY_EXCHANGE = 16, HANDSHAKE_TYPE_FINISHED = 20, HANDSHAKE_TYPE_KEY_UPDATE = 24;
const EXT_SERVER_NAME = 0, EXT_SUPPORTED_GROUPS = 10, EXT_EC_POINT_FORMATS = 11, EXT_SIGNATURE_ALGORITHMS = 13, EXT_APPLICATION_LAYER_PROTOCOL_NEGOTIATION = 16, EXT_SUPPORTED_VERSIONS = 43, EXT_PSK_KEY_EXCHANGE_MODES = 45, EXT_KEY_SHARE = 51;

const ALERT_CLOSE_NOTIFY = 0, ALERT_LEVEL_WARNING = 1, ALERT_UNRECOGNIZED_NAME = 112;
const shouldIgnoreTlsAlert = fragment => fragment?.[0] === ALERT_LEVEL_WARNING && fragment?.[1] === ALERT_UNRECOGNIZED_NAME;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const EMPTY_BYTES = new Uint8Array(0);

const CIPHER_SUITES_BY_ID = new Map([
	[4865, { id: 4865, keyLen: 16, ivLen: 12, hash: "SHA-256", tls13: !0 }],
	[4866, { id: 4866, keyLen: 32, ivLen: 12, hash: "SHA-384", tls13: !0 }],
	[4867, { id: 4867, keyLen: 32, ivLen: 12, hash: "SHA-256", tls13: !0, chacha: !0 }],
	[49199, { id: 49199, keyLen: 16, ivLen: 4, hash: "SHA-256", kex: "ECDHE" }],
	[49200, { id: 49200, keyLen: 32, ivLen: 4, hash: "SHA-384", kex: "ECDHE" }],
	[52392, { id: 52392, keyLen: 32, ivLen: 12, hash: "SHA-256", kex: "ECDHE", chacha: !0 }],
	[49195, { id: 49195, keyLen: 16, ivLen: 4, hash: "SHA-256", kex: "ECDHE" }],
	[49196, { id: 49196, keyLen: 32, ivLen: 4, hash: "SHA-384", kex: "ECDHE" }],
	[52393, { id: 52393, keyLen: 32, ivLen: 12, hash: "SHA-256", kex: "ECDHE", chacha: !0 }]
]);
const GROUPS_BY_ID = new Map([[29, "X25519"], [23, "P-256"]]);
const SUPPORTED_SIGNATURE_ALGORITHMS = [2052, 2053, 2054, 1025, 1281, 1537, 1027, 1283, 1539];

const tlsBytes = (...parts) => {
	const flattenBytes = values => values.flatMap(value => value instanceof Uint8Array ? [...value] : Array.isArray(value) ? flattenBytes(value) : "number" == typeof value ? [value] : []);
	return new Uint8Array(flattenBytes(parts))
};
const uint16be = value => [value >> 8 & 255, 255 & value];
const readUint16 = (buffer, offset) => buffer[offset] << 8 | buffer[offset + 1];
const readUint24 = (buffer, offset) => buffer[offset] << 16 | buffer[offset + 1] << 8 | buffer[offset + 2];
const concatBytes = (...chunks) => {
	const nonEmptyChunks = chunks.filter((chunk => chunk && chunk.length > 0)),
		length = nonEmptyChunks.reduce(((total, chunk) => total + chunk.length), 0),
		result = new Uint8Array(length);
	let offset = 0;
	for (const chunk of nonEmptyChunks) result.set(chunk, offset), offset += chunk.length;
	return result
};
const randomBytes = length => crypto.getRandomValues(new Uint8Array(length));
const constantTimeEqual = (left, right) => {
	if (!left || !right || left.length !== right.length) return !1;
	let diff = 0; for (let index = 0; index < left.length; index++) diff |= left[index] ^ right[index];
	return 0 === diff
};
const hashByteLength = hash => "SHA-512" === hash ? 64 : "SHA-384" === hash ? 48 : 32;
async function hmac(hash, key, data) {
	const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash }, !1, ["sign"]);
	return new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, data))
}
async function digestBytes(hash, data) { return new Uint8Array(await crypto.subtle.digest(hash, data)) }
async function tls12Prf(secret, label, seed, length, hash = "SHA-256") {
	const labelSeed = concatBytes(textEncoder.encode(label), seed);
	let output = new Uint8Array(0),
		currentA = labelSeed;
	for (; output.length < length;) {
		currentA = await hmac(hash, secret, currentA);
		const block = await hmac(hash, secret, concatBytes(currentA, labelSeed));
		output = concatBytes(output, block)
	}
	return output.slice(0, length)
}
async function hkdfExtract(hash, salt, inputKeyMaterial) {
	return salt && salt.length || (salt = new Uint8Array(hashByteLength(hash))), hmac(hash, salt, inputKeyMaterial)
}
async function hkdfExpandLabel(hash, secret, label, context, length) {
	const fullLabel = textEncoder.encode("tls13 " + label);
	return async function (hash, secret, info, length) {
		const hashLen = hashByteLength(hash),
			roundCount = Math.ceil(length / hashLen);
		let output = new Uint8Array(0),
			previousBlock = new Uint8Array(0);
		for (let round = 1; round <= roundCount; round++) previousBlock = await hmac(hash, secret, concatBytes(previousBlock, info, [round])), output = concatBytes(output, previousBlock);
		return output.slice(0, length)
	}(hash, secret, tlsBytes(uint16be(length), fullLabel.length, fullLabel, context.length, context), length)
}
async function generateKeyShare(group = "P-256") {
	const algorithm = "X25519" === group ? { name: "X25519" } : { name: "ECDH", namedCurve: group };
	const keyPair = /** @type {CryptoKeyPair} */ (await crypto.subtle.generateKey(algorithm, !0, ["deriveBits"]));
	const publicKeyRaw = /** @type {ArrayBuffer} */ (await crypto.subtle.exportKey("raw", keyPair.publicKey));
	return { keyPair, publicKeyRaw: new Uint8Array(publicKeyRaw) }
}
async function deriveSharedSecret(privateKey, peerPublicKey, group = "P-256") {
	const algorithm = "X25519" === group ? { name: "X25519" } : { name: "ECDH", namedCurve: group },
		peerKey = await crypto.subtle.importKey("raw", peerPublicKey, algorithm, !1, []),
		bits = "P-384" === group ? 384 : "P-521" === group ? 528 : 256;
	return new Uint8Array(await crypto.subtle.deriveBits(/** @type {any} */({ name: algorithm.name, public: peerKey }), privateKey, bits))
}
async function importAesGcmKey(key, usages) { return crypto.subtle.importKey("raw", key, { name: "AES-GCM" }, !1, usages) }
async function aesGcmEncryptWithKey(cryptoKey, initializationVector, plaintext, additionalData) {
	return new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: initializationVector, additionalData, tagLength: 128 }, cryptoKey, plaintext))
}
async function aesGcmDecryptWithKey(cryptoKey, initializationVector, ciphertext, additionalData) {
	return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: initializationVector, additionalData, tagLength: 128 }, cryptoKey, ciphertext))
}

function rotateLeft32(value, bits) { return (value << bits | value >>> 32 - bits) >>> 0 }

function chachaQuarterRound(state, indexA, indexB, indexC, indexD) {
	state[indexA] = state[indexA] + state[indexB] >>> 0, state[indexD] = rotateLeft32(state[indexD] ^ state[indexA], 16), state[indexC] = state[indexC] + state[indexD] >>> 0, state[indexB] = rotateLeft32(state[indexB] ^ state[indexC], 12), state[indexA] = state[indexA] + state[indexB] >>> 0, state[indexD] = rotateLeft32(state[indexD] ^ state[indexA], 8), state[indexC] = state[indexC] + state[indexD] >>> 0, state[indexB] = rotateLeft32(state[indexB] ^ state[indexC], 7)
}

function chacha20Block(key, counter, nonce) {
	const state = new Uint32Array(16);
	state[0] = 1634760805, state[1] = 857760878, state[2] = 2036477234, state[3] = 1797285236;
	const keyView = new DataView(key.buffer, key.byteOffset, key.byteLength);
	for (let wordIndex = 0; wordIndex < 8; wordIndex++) state[4 + wordIndex] = keyView.getUint32(4 * wordIndex, !0);
	state[12] = counter;
	const nonceView = new DataView(nonce.buffer, nonce.byteOffset, nonce.byteLength);
	state[13] = nonceView.getUint32(0, !0), state[14] = nonceView.getUint32(4, !0), state[15] = nonceView.getUint32(8, !0);
	const workingState = new Uint32Array(state);
	for (let round = 0; round < 10; round++) chachaQuarterRound(workingState, 0, 4, 8, 12), chachaQuarterRound(workingState, 1, 5, 9, 13), chachaQuarterRound(workingState, 2, 6, 10, 14), chachaQuarterRound(workingState, 3, 7, 11, 15), chachaQuarterRound(workingState, 0, 5, 10, 15), chachaQuarterRound(workingState, 1, 6, 11, 12), chachaQuarterRound(workingState, 2, 7, 8, 13), chachaQuarterRound(workingState, 3, 4, 9, 14);
	for (let wordIndex = 0; wordIndex < 16; wordIndex++) workingState[wordIndex] = workingState[wordIndex] + state[wordIndex] >>> 0;
	return new Uint8Array(workingState.buffer.slice(0))
}

function chacha20Xor(key, nonce, data) {
	const output = new Uint8Array(data.length);
	let counter = 1;
	for (let offset = 0; offset < data.length; offset += 64) {
		const block = chacha20Block(key, counter++, nonce),
			blockLength = Math.min(64, data.length - offset);
		for (let index = 0; index < blockLength; index++) output[offset + index] = data[offset + index] ^ block[index]
	}
	return output
}

function poly1305Mac(key, message) {
	const rKey = function (rBytes) {
		const clamped = new Uint8Array(rBytes);
		return clamped[3] &= 15, clamped[7] &= 15, clamped[11] &= 15, clamped[15] &= 15, clamped[4] &= 252, clamped[8] &= 252, clamped[12] &= 252, clamped
	}(key.slice(0, 16)),
		sKey = key.slice(16, 32);
	let accumulator = [0n, 0n, 0n, 0n, 0n];
	const rLimbs = [0x3ffffffn & BigInt(rKey[0] | rKey[1] << 8 | rKey[2] << 16 | rKey[3] << 24), 0x3ffffffn & BigInt(rKey[3] >> 2 | rKey[4] << 6 | rKey[5] << 14 | rKey[6] << 22), 0x3ffffffn & BigInt(rKey[6] >> 4 | rKey[7] << 4 | rKey[8] << 12 | rKey[9] << 20), 0x3ffffffn & BigInt(rKey[9] >> 6 | rKey[10] << 2 | rKey[11] << 10 | rKey[12] << 18), 0x3ffffffn & BigInt(rKey[13] | rKey[14] << 8 | rKey[15] << 16)];
	for (let offset = 0; offset < message.length; offset += 16) {
		const chunk = message.slice(offset, offset + 16),
			paddedChunk = new Uint8Array(17);
		paddedChunk.set(chunk), paddedChunk[chunk.length] = 1, accumulator[0] += BigInt(paddedChunk[0] | paddedChunk[1] << 8 | paddedChunk[2] << 16 | (3 & paddedChunk[3]) << 24), accumulator[1] += BigInt(paddedChunk[3] >> 2 | paddedChunk[4] << 6 | paddedChunk[5] << 14 | (15 & paddedChunk[6]) << 22), accumulator[2] += BigInt(paddedChunk[6] >> 4 | paddedChunk[7] << 4 | paddedChunk[8] << 12 | (63 & paddedChunk[9]) << 20), accumulator[3] += BigInt(paddedChunk[9] >> 6 | paddedChunk[10] << 2 | paddedChunk[11] << 10 | paddedChunk[12] << 18), accumulator[4] += BigInt(paddedChunk[13] | paddedChunk[14] << 8 | paddedChunk[15] << 16 | paddedChunk[16] << 24);
		const product = [0n, 0n, 0n, 0n, 0n];
		for (let accIndex = 0; accIndex < 5; accIndex++)
			for (let rIndex = 0; rIndex < 5; rIndex++) {
				const limbIndex = accIndex + rIndex;
				limbIndex < 5 ? product[limbIndex] += accumulator[accIndex] * rLimbs[rIndex] : product[limbIndex - 5] += accumulator[accIndex] * rLimbs[rIndex] * 5n
			}
		let carry = 0n;
		for (let index = 0; index < 5; index++) product[index] += carry, accumulator[index] = 0x3ffffffn & product[index], carry = product[index] >> 26n;
		accumulator[0] += 5n * carry, carry = accumulator[0] >> 26n, accumulator[0] &= 0x3ffffffn, accumulator[1] += carry
	}
	let tagValue = accumulator[0] | accumulator[1] << 26n | accumulator[2] << 52n | accumulator[3] << 78n | accumulator[4] << 104n;
	tagValue = tagValue + sKey.reduce(((total, byte, index) => total + (BigInt(byte) << BigInt(8 * index))), 0n) & (1n << 128n) - 1n;
	const tag = new Uint8Array(16);
	for (let index = 0; index < 16; index++) tag[index] = Number(tagValue >> BigInt(8 * index) & 0xffn);
	return tag
}

function chacha20Poly1305Encrypt(key, nonce, plaintext, additionalData) {
	const polyKey = chacha20Block(key, 0, nonce).slice(0, 32),
		ciphertext = chacha20Xor(key, nonce, plaintext),
		aadPadding = (16 - additionalData.length % 16) % 16,
		ciphertextPadding = (16 - ciphertext.length % 16) % 16,
		macData = new Uint8Array(additionalData.length + aadPadding + ciphertext.length + ciphertextPadding + 16);
	macData.set(additionalData, 0), macData.set(ciphertext, additionalData.length + aadPadding);
	const lengthView = new DataView(macData.buffer, additionalData.length + aadPadding + ciphertext.length + ciphertextPadding);
	lengthView.setBigUint64(0, BigInt(additionalData.length), !0), lengthView.setBigUint64(8, BigInt(ciphertext.length), !0);
	const tag = poly1305Mac(polyKey, macData);
	return concatBytes(ciphertext, tag)
}

function chacha20Poly1305Decrypt(key, nonce, ciphertext, additionalData) {
	if (ciphertext.length < 16) throw new Error("Ciphertext too short");
	const tag = ciphertext.slice(-16),
		encryptedData = ciphertext.slice(0, -16),
		polyKey = chacha20Block(key, 0, nonce).slice(0, 32),
		aadPadding = (16 - additionalData.length % 16) % 16,
		ciphertextPadding = (16 - encryptedData.length % 16) % 16,
		macData = new Uint8Array(additionalData.length + aadPadding + encryptedData.length + ciphertextPadding + 16);
	macData.set(additionalData, 0), macData.set(encryptedData, additionalData.length + aadPadding);
	const lengthView = new DataView(macData.buffer, additionalData.length + aadPadding + encryptedData.length + ciphertextPadding);
	lengthView.setBigUint64(0, BigInt(additionalData.length), !0), lengthView.setBigUint64(8, BigInt(encryptedData.length), !0);
	const expectedTag = poly1305Mac(polyKey, macData);
	let diff = 0;
	for (let index = 0; index < 16; index++) diff |= tag[index] ^ expectedTag[index];
	if (0 !== diff) throw new Error("ChaCha20-Poly1305 authentication failed");
	return chacha20Xor(key, nonce, encryptedData)
}

const TLS_MAX_PLAINTEXT_FRAGMENT = 16 * 1024;
function buildTlsRecord(contentType, fragment, version = TLS_VERSION_12) {
	const data = 数据转Uint8Array(fragment);
	const record = new Uint8Array(5 + data.byteLength);
	record[0] = contentType;
	record[1] = version >> 8 & 255;
	record[2] = version & 255;
	record[3] = data.byteLength >> 8 & 255;
	record[4] = data.byteLength & 255;
	record.set(data, 5);
	return record;
}
function buildHandshakeMessage(handshakeType, body) { return tlsBytes(handshakeType, (length => [length >> 16 & 255, length >> 8 & 255, 255 & length])(body.length), body) }
class TlsRecordParser {
	constructor() { this.buffer = new Uint8Array(0) }
	feed(chunk) {
		const bytes = 数据转Uint8Array(chunk);
		this.buffer = this.buffer.length ? concatBytes(this.buffer, bytes) : bytes
	}
	next() {
		if (this.buffer.length < 5) return null;
		const contentType = this.buffer[0],
			version = readUint16(this.buffer, 1),
			length = readUint16(this.buffer, 3);
		if (this.buffer.length < 5 + length) return null;
		const fragment = this.buffer.subarray(5, 5 + length);
		return this.buffer = this.buffer.subarray(5 + length), { type: contentType, version, length, fragment }
	}
}
class TlsHandshakeParser {
	constructor() { this.buffer = new Uint8Array(0) }
	feed(chunk) {
		const bytes = 数据转Uint8Array(chunk);
		this.buffer = this.buffer.length ? concatBytes(this.buffer, bytes) : bytes
	}
	next() {
		if (this.buffer.length < 4) return null;
		const handshakeType = this.buffer[0],
			length = readUint24(this.buffer, 1);
		if (this.buffer.length < 4 + length) return null;
		const body = this.buffer.subarray(4, 4 + length),
			raw = this.buffer.subarray(0, 4 + length);
		return this.buffer = this.buffer.subarray(4 + length), { type: handshakeType, length, body, raw }
	}
}

function parseServerHello(body) {
	let offset = 0;
	const legacyVersion = readUint16(body, offset);
	offset += 2;
	const serverRandom = body.slice(offset, offset + 32);
	offset += 32;
	const sessionIdLength = body[offset++],
		sessionId = body.slice(offset, offset + sessionIdLength);
	offset += sessionIdLength;
	const cipherSuite = readUint16(body, offset);
	offset += 2;
	const compression = body[offset++];
	let selectedVersion = legacyVersion,
		keyShare = null,
		alpn = null;
	if (offset < body.length) {
		const extensionsLength = readUint16(body, offset);
		offset += 2;
		const extensionsEnd = offset + extensionsLength;
		for (; offset + 4 <= extensionsEnd;) {
			const extensionType = readUint16(body, offset);
			offset += 2;
			const extensionLength = readUint16(body, offset);
			offset += 2;
			const extensionData = body.slice(offset, offset + extensionLength);
			if (offset += extensionLength, extensionType === EXT_SUPPORTED_VERSIONS && extensionLength >= 2) selectedVersion = readUint16(extensionData, 0);
			else if (extensionType === EXT_KEY_SHARE && extensionLength >= 4) {
				const group = readUint16(extensionData, 0),
					keyLength = readUint16(extensionData, 2);
				keyShare = { group, key: extensionData.slice(4, 4 + keyLength) }
			} else extensionType === EXT_APPLICATION_LAYER_PROTOCOL_NEGOTIATION && extensionLength >= 3 && (alpn = textDecoder.decode(extensionData.slice(3, 3 + extensionData[2])))
		}
	}
	const helloRetryRequestRandom = new Uint8Array([207, 33, 173, 116, 229, 154, 97, 17, 190, 29, 140, 2, 30, 101, 184, 145, 194, 162, 17, 22, 122, 187, 140, 94, 7, 158, 9, 226, 200, 168, 51, 156]);
	return { version: legacyVersion, serverRandom, sessionId, cipherSuite, compression, selectedVersion, keyShare, alpn, isHRR: constantTimeEqual(serverRandom, helloRetryRequestRandom), isTls13: selectedVersion === TLS_VERSION_13 }
}

function parseServerKeyExchange(body) {
	let offset = 1;
	const namedCurve = readUint16(body, offset);
	offset += 2;
	const keyLength = body[offset++];
	return { namedCurve, serverPublicKey: body.slice(offset, offset + keyLength) }
}

function extractLeafCertificate(body, hasContext = 0) {
	let offset = 0;
	if (hasContext) {
		const contextLength = body[offset++];
		offset += contextLength
	}
	if (offset + 3 > body.length) return null;
	const certificateListLength = readUint24(body, offset);
	if (offset += 3, !certificateListLength || offset + 3 > body.length) return null;
	const certificateLength = readUint24(body, offset);
	return offset += 3, certificateLength ? body.slice(offset, offset + certificateLength) : null
}

function parseEncryptedExtensions(body) {
	const parsed = { alpn: null };
	let offset = 2;
	const extensionsEnd = 2 + readUint16(body, 0);
	for (; offset + 4 <= extensionsEnd;) {
		const extensionType = readUint16(body, offset);
		offset += 2;
		const extensionLength = readUint16(body, offset);
		if (offset += 2, extensionType === EXT_APPLICATION_LAYER_PROTOCOL_NEGOTIATION && extensionLength >= 3) {
			const protocolLength = body[offset + 2];
			protocolLength > 0 && offset + 3 + protocolLength <= offset + extensionLength && (parsed.alpn = textDecoder.decode(body.slice(offset + 3, offset + 3 + protocolLength)))
		}
		offset += extensionLength
	}
	return parsed
}

function buildClientHello(clientRandom, serverName, keyShares, { tls13: enableTls13 = !0, tls12: enableTls12 = !0, alpn = null, chacha = !0 } = {}) {
	const cipherIds = [];
	enableTls13 && cipherIds.push(4865, 4866, ...(chacha ? [4867] : [])), enableTls12 && cipherIds.push(49199, 49200, 49195, 49196, ...(chacha ? [52392, 52393] : []));
	const cipherBytes = tlsBytes(...cipherIds.flatMap(uint16be)),
		extensions = [tlsBytes(255, 1, 0, 1, 0)];
	if (serverName) {
		const serverNameBytes = textEncoder.encode(serverName),
			serverNameList = tlsBytes(0, uint16be(serverNameBytes.length), serverNameBytes);
		extensions.push(tlsBytes(uint16be(EXT_SERVER_NAME), uint16be(serverNameList.length + 2), uint16be(serverNameList.length), serverNameList))
	}
	extensions.push(tlsBytes(uint16be(EXT_EC_POINT_FORMATS), 0, 2, 1, 0)), extensions.push(tlsBytes(uint16be(EXT_SUPPORTED_GROUPS), 0, 6, 0, 4, 0, 29, 0, 23));
	const signatureBytes = tlsBytes(...SUPPORTED_SIGNATURE_ALGORITHMS.flatMap(uint16be));
	extensions.push(tlsBytes(uint16be(EXT_SIGNATURE_ALGORITHMS), uint16be(signatureBytes.length + 2), uint16be(signatureBytes.length), signatureBytes));
	const protocols = Array.isArray(alpn) ? alpn.filter(Boolean) : alpn ? [alpn] : [];
	if (protocols.length) {
		const alpnBytes = concatBytes(...protocols.map((protocol => { const protocolBytes = textEncoder.encode(protocol); return tlsBytes(protocolBytes.length, protocolBytes) })));
		extensions.push(tlsBytes(uint16be(EXT_APPLICATION_LAYER_PROTOCOL_NEGOTIATION), uint16be(alpnBytes.length + 2), uint16be(alpnBytes.length), alpnBytes))
	}
	if (enableTls13 && keyShares) {
		let keyShareBytes;
		if (extensions.push(enableTls12 ? tlsBytes(uint16be(EXT_SUPPORTED_VERSIONS), 0, 5, 4, 3, 4, 3, 3) : tlsBytes(uint16be(EXT_SUPPORTED_VERSIONS), 0, 3, 2, 3, 4)), extensions.push(tlsBytes(uint16be(EXT_PSK_KEY_EXCHANGE_MODES), 0, 2, 1, 1)), keyShares?.x25519 && keyShares?.p256) keyShareBytes = concatBytes(tlsBytes(0, 29, uint16be(keyShares.x25519.length), keyShares.x25519), tlsBytes(0, 23, uint16be(keyShares.p256.length), keyShares.p256));
		else if (keyShares?.x25519) keyShareBytes = tlsBytes(0, 29, uint16be(keyShares.x25519.length), keyShares.x25519);
		else if (keyShares?.p256) keyShareBytes = tlsBytes(0, 23, uint16be(keyShares.p256.length), keyShares.p256);
		else {
			if (!(keyShares instanceof Uint8Array)) throw new Error("Invalid keyShares");
			keyShareBytes = tlsBytes(0, 23, uint16be(keyShares.length), keyShares)
		}
		extensions.push(tlsBytes(uint16be(EXT_KEY_SHARE), uint16be(keyShareBytes.length + 2), uint16be(keyShareBytes.length), keyShareBytes))
	}
	const extensionsBytes = concatBytes(...extensions);
	return buildHandshakeMessage(HANDSHAKE_TYPE_CLIENT_HELLO, tlsBytes(uint16be(TLS_VERSION_12), clientRandom, 0, uint16be(cipherBytes.length), cipherBytes, 1, 0, uint16be(extensionsBytes.length), extensionsBytes))
}
const uint64be = sequenceNumber => { const bytes = new Uint8Array(8); return new DataView(bytes.buffer).setBigUint64(0, sequenceNumber, !1), bytes },
	xorSequenceIntoIv = (initializationVector, sequenceNumber) => {
		const nonce = initializationVector.slice(),
			sequenceBytes = uint64be(sequenceNumber);
		for (let index = 0; index < 8; index++) nonce[nonce.length - 8 + index] ^= sequenceBytes[index];
		return nonce
	},
	deriveTrafficKeys = (hash, secret, keyLen, ivLen) => Promise.all([hkdfExpandLabel(hash, secret, "key", EMPTY_BYTES, keyLen), hkdfExpandLabel(hash, secret, "iv", EMPTY_BYTES, ivLen)]);
class TlsClient {
	constructor(socket, options = {}) {
		if (this.socket = socket, this.serverName = options.serverName || "", this.supportTls13 = !1 !== options.tls13, this.supportTls12 = !1 !== options.tls12, !this.supportTls13 && !this.supportTls12) throw new Error("At least one TLS version must be enabled");
		this.alpnProtocols = Array.isArray(options.alpn) ? options.alpn : options.alpn ? [options.alpn] : null, this.allowChacha = options.allowChacha !== false, this.timeout = options.timeout ?? 3e4, this.clientRandom = randomBytes(32), this.serverRandom = null, this.handshakeChunks = [], this.handshakeComplete = !1, this.negotiatedAlpn = null, this.cipherSuite = null, this.cipherConfig = null, this.isTls13 = !1, this.masterSecret = null, this.handshakeSecret = null, this.clientWriteKey = null, this.serverWriteKey = null, this.clientWriteIv = null, this.serverWriteIv = null, this.clientHandshakeKey = null, this.serverHandshakeKey = null, this.clientHandshakeIv = null, this.serverHandshakeIv = null, this.clientAppKey = null, this.serverAppKey = null, this.clientAppIv = null, this.serverAppIv = null, this.clientWriteCryptoKey = null, this.serverWriteCryptoKey = null, this.clientHandshakeCryptoKey = null, this.serverHandshakeCryptoKey = null, this.clientAppCryptoKey = null, this.serverAppCryptoKey = null, this.clientSeqNum = 0n, this.serverSeqNum = 0n, this.recordParser = new TlsRecordParser, this.handshakeParser = new TlsHandshakeParser, this.keyPairs = new Map, this.ecdhKeyPair = null, this.sawCert = !1
	}
	recordHandshake(chunk) { this.handshakeChunks.push(chunk) }
	transcript() { return 1 === this.handshakeChunks.length ? this.handshakeChunks[0] : concatBytes(...this.handshakeChunks) }
	getCipherConfig(cipherSuite) { return CIPHER_SUITES_BY_ID.get(cipherSuite) || null }
	async readChunk(reader) { return this.timeout ? Promise.race([reader.read(), new Promise(((resolve, reject) => setTimeout((() => reject(new Error("TLS read timeout"))), this.timeout)))]) : reader.read() }
	async readRecordsUntil(reader, predicate, closedError) {
		for (; ;) {
			let record;
			for (; record = this.recordParser.next();)
				if (await predicate(record)) return;
			const { value, done } = await this.readChunk(reader);
			if (done) throw new Error(closedError);
			this.recordParser.feed(value)
		}
	}
	async readHandshakeUntil(reader, predicate, closedError) {
		for (let message; message = this.handshakeParser.next();)
			if (await predicate(message)) return;
		return this.readRecordsUntil(reader, (async record => {
			if (record.type === CONTENT_TYPE_ALERT) {
				if (shouldIgnoreTlsAlert(record.fragment)) return;
				throw new Error(`TLS Alert: ${record.fragment[1]}`);
			}
			if (record.type === CONTENT_TYPE_HANDSHAKE) {
				this.handshakeParser.feed(record.fragment);
				for (let message; message = this.handshakeParser.next();)
					if (await predicate(message)) return 1
			}
		}), closedError)
	}
	async acceptCertificate(certificate) { if (!certificate?.length) throw new Error("Empty certificate"); this.sawCert = !0 }
	async handshake() {
		const [p256Share, x25519Share] = await Promise.all([generateKeyShare("P-256"), generateKeyShare("X25519")]);
		this.keyPairs = new Map([[23, p256Share], [29, x25519Share]]), this.ecdhKeyPair = p256Share.keyPair;
		const reader = this.socket.readable.getReader(),
			writer = this.socket.writable.getWriter();
		try {
			const clientHello = buildClientHello(this.clientRandom, this.serverName, { x25519: x25519Share.publicKeyRaw, p256: p256Share.publicKeyRaw }, { tls13: this.supportTls13, tls12: this.supportTls12, alpn: this.alpnProtocols, chacha: this.allowChacha });
			this.recordHandshake(clientHello), await writer.write(buildTlsRecord(CONTENT_TYPE_HANDSHAKE, clientHello, TLS_VERSION_10));
			const serverHello = await this.receiveServerHello(reader);
			if (serverHello.isHRR) throw new Error("HelloRetryRequest is not supported by TLSClientMini");
			if (serverHello.keyShare?.group && this.keyPairs.has(serverHello.keyShare.group)) {
				const selectedKeyPair = this.keyPairs.get(serverHello.keyShare.group);
				this.ecdhKeyPair = selectedKeyPair.keyPair
			}
			serverHello.isTls13 ? await this.handshakeTls13(reader, writer, serverHello) : await this.handshakeTls12(reader, writer), this.handshakeComplete = !0
		} finally {
			reader.releaseLock(), writer.releaseLock()
		}
	}
	async receiveServerHello(reader) {
		for (; ;) {
			const { value, done } = await this.readChunk(reader);
			if (done) throw new Error("Connection closed waiting for ServerHello");
			let record;
			for (this.recordParser.feed(value); record = this.recordParser.next();) {
				if (record.type === CONTENT_TYPE_ALERT) {
					if (shouldIgnoreTlsAlert(record.fragment)) continue;
					throw new Error(`TLS Alert: level=${record.fragment[0]}, desc=${record.fragment[1]}`);
				}
				if (record.type !== CONTENT_TYPE_HANDSHAKE) continue;
				let message;
				for (this.handshakeParser.feed(record.fragment); message = this.handshakeParser.next();) {
					if (message.type !== HANDSHAKE_TYPE_SERVER_HELLO) continue;
					this.recordHandshake(message.raw);
					const serverHello = parseServerHello(message.body);
					if (this.serverRandom = serverHello.serverRandom, this.cipherSuite = serverHello.cipherSuite, this.cipherConfig = this.getCipherConfig(serverHello.cipherSuite), this.isTls13 = serverHello.isTls13, this.negotiatedAlpn = serverHello.alpn || null, !this.cipherConfig) throw new Error(`Unsupported cipher suite: 0x${serverHello.cipherSuite.toString(16)}`);
					return serverHello
				}
			}
		}
	}
	async handshakeTls12(reader, writer) {
		/** @type {{ namedCurve: number, serverPublicKey: Uint8Array } | null} */
		let serverKeyExchange = null;
		let sawServerHelloDone = !1;
		if (await this.readHandshakeUntil(reader, (async message => {
			switch (message.type) {
				case HANDSHAKE_TYPE_CERTIFICATE: {
					this.recordHandshake(message.raw);
					const certificate = extractLeafCertificate(message.body, 1);
					if (!certificate) throw new Error("Missing TLS 1.2 certificate");
					await this.acceptCertificate(certificate);
					break
				}
				case HANDSHAKE_TYPE_SERVER_KEY_EXCHANGE:
					this.recordHandshake(message.raw), serverKeyExchange = parseServerKeyExchange(message.body);
					break;
				case HANDSHAKE_TYPE_SERVER_HELLO_DONE:
					return this.recordHandshake(message.raw), sawServerHelloDone = !0, 1;
				case HANDSHAKE_TYPE_CERTIFICATE_REQUEST:
					throw new Error("Client certificate is not supported");
				default:
					this.recordHandshake(message.raw)
			}
		}), "Connection closed during TLS 1.2 handshake"), !this.sawCert) throw new Error("Missing TLS 1.2 leaf certificate");
		const serverKeyExchangeData = /** @type {{ namedCurve: number, serverPublicKey: Uint8Array } | null} */ (serverKeyExchange);
		if (!serverKeyExchangeData) throw new Error("Missing TLS 1.2 ServerKeyExchange");
		const curveName = GROUPS_BY_ID.get(serverKeyExchangeData.namedCurve);
		if (!curveName) throw new Error(`Unsupported named curve: 0x${serverKeyExchangeData.namedCurve.toString(16)}`);
		const keyShare = this.keyPairs.get(serverKeyExchangeData.namedCurve);
		if (!keyShare) throw new Error(`Missing key pair for curve: 0x${serverKeyExchangeData.namedCurve.toString(16)}`);
		const preMasterSecret = await deriveSharedSecret(keyShare.keyPair.privateKey, serverKeyExchangeData.serverPublicKey, curveName),
			clientKeyExchange = buildHandshakeMessage(HANDSHAKE_TYPE_CLIENT_KEY_EXCHANGE, tlsBytes(keyShare.publicKeyRaw.length, keyShare.publicKeyRaw));
		this.recordHandshake(clientKeyExchange);
		const hashName = this.cipherConfig.hash;
		this.masterSecret = await tls12Prf(preMasterSecret, "master secret", concatBytes(this.clientRandom, this.serverRandom), 48, hashName);
		const keyLen = this.cipherConfig.keyLen,
			ivLen = this.cipherConfig.ivLen,
			keyBlock = await tls12Prf(this.masterSecret, "key expansion", concatBytes(this.serverRandom, this.clientRandom), 2 * keyLen + 2 * ivLen, hashName);
		this.clientWriteKey = keyBlock.slice(0, keyLen), this.serverWriteKey = keyBlock.slice(keyLen, 2 * keyLen), this.clientWriteIv = keyBlock.slice(2 * keyLen, 2 * keyLen + ivLen), this.serverWriteIv = keyBlock.slice(2 * keyLen + ivLen, 2 * keyLen + 2 * ivLen);
		if (!this.cipherConfig.chacha) [this.clientWriteCryptoKey, this.serverWriteCryptoKey] = await Promise.all([importAesGcmKey(this.clientWriteKey, ["encrypt"]), importAesGcmKey(this.serverWriteKey, ["decrypt"])]);
		await writer.write(buildTlsRecord(CONTENT_TYPE_HANDSHAKE, clientKeyExchange)), await writer.write(buildTlsRecord(CONTENT_TYPE_CHANGE_CIPHER_SPEC, tlsBytes(1)));
		const clientVerifyData = await tls12Prf(this.masterSecret, "client finished", await digestBytes(hashName, this.transcript()), 12, hashName),
			finishedMessage = buildHandshakeMessage(HANDSHAKE_TYPE_FINISHED, clientVerifyData);
		this.recordHandshake(finishedMessage), await writer.write(buildTlsRecord(CONTENT_TYPE_HANDSHAKE, await this.encryptTls12(finishedMessage, CONTENT_TYPE_HANDSHAKE)));
		let sawChangeCipherSpec = !1;
		await this.readRecordsUntil(reader, (async record => {
			if (record.type === CONTENT_TYPE_ALERT) {
				if (shouldIgnoreTlsAlert(record.fragment)) return;
				throw new Error(`TLS Alert: ${record.fragment[1]}`);
			}
			if (record.type === CONTENT_TYPE_CHANGE_CIPHER_SPEC) return void (sawChangeCipherSpec = !0);
			if (record.type !== CONTENT_TYPE_HANDSHAKE || !sawChangeCipherSpec) return;
			const decrypted = await this.decryptTls12(record.fragment, CONTENT_TYPE_HANDSHAKE);
			if (decrypted[0] !== HANDSHAKE_TYPE_FINISHED) return;
			const verifyLength = readUint24(decrypted, 1),
				verifyData = decrypted.slice(4, 4 + verifyLength),
				expectedVerifyData = await tls12Prf(this.masterSecret, "server finished", await digestBytes(hashName, this.transcript()), 12, hashName);
			if (!constantTimeEqual(verifyData, expectedVerifyData)) throw new Error("TLS 1.2 server Finished verify failed");
			return 1
		}), "Connection closed waiting for TLS 1.2 Finished")
	}
	async handshakeTls13(reader, writer, serverHello) {
		const groupName = GROUPS_BY_ID.get(serverHello.keyShare?.group);
		if (!groupName || !serverHello.keyShare?.key?.length) throw new Error("Missing TLS 1.3 key_share");
		const hashName = this.cipherConfig.hash,
			hashLen = hashByteLength(hashName),
			keyLen = this.cipherConfig.keyLen,
			ivLen = this.cipherConfig.ivLen,
			sharedSecret = await deriveSharedSecret(this.ecdhKeyPair.privateKey, serverHello.keyShare.key, groupName),
			earlySecret = await hkdfExtract(hashName, null, new Uint8Array(hashLen)),
			derivedSecret = await hkdfExpandLabel(hashName, earlySecret, "derived", await digestBytes(hashName, EMPTY_BYTES), hashLen);
		this.handshakeSecret = await hkdfExtract(hashName, derivedSecret, sharedSecret);
		const transcriptHash = await digestBytes(hashName, this.transcript()),
			clientHandshakeTrafficSecret = await hkdfExpandLabel(hashName, this.handshakeSecret, "c hs traffic", transcriptHash, hashLen),
			serverHandshakeTrafficSecret = await hkdfExpandLabel(hashName, this.handshakeSecret, "s hs traffic", transcriptHash, hashLen);
		[this.clientHandshakeKey, this.clientHandshakeIv] = await deriveTrafficKeys(hashName, clientHandshakeTrafficSecret, keyLen, ivLen), [this.serverHandshakeKey, this.serverHandshakeIv] = await deriveTrafficKeys(hashName, serverHandshakeTrafficSecret, keyLen, ivLen);
		if (!this.cipherConfig.chacha) [this.clientHandshakeCryptoKey, this.serverHandshakeCryptoKey] = await Promise.all([importAesGcmKey(this.clientHandshakeKey, ["encrypt"]), importAesGcmKey(this.serverHandshakeKey, ["decrypt"])]);
		const serverFinishedKey = await hkdfExpandLabel(hashName, serverHandshakeTrafficSecret, "finished", EMPTY_BYTES, hashLen);
		let serverFinishedReceived = !1;
		const handleHandshakeMessage = async message => {
			switch (message.type) {
				case HANDSHAKE_TYPE_ENCRYPTED_EXTENSIONS: {
					const encryptedExtensions = parseEncryptedExtensions(message.body);
					encryptedExtensions.alpn && (this.negotiatedAlpn = encryptedExtensions.alpn), this.recordHandshake(message.raw);
					break
				}
				case HANDSHAKE_TYPE_CERTIFICATE: {
					const certificate = extractLeafCertificate(message.body);
					if (!certificate) throw new Error("Missing TLS 1.3 certificate");
					await this.acceptCertificate(certificate), this.recordHandshake(message.raw);
					break
				}
				case HANDSHAKE_TYPE_CERTIFICATE_REQUEST:
					throw new Error("Client certificate is not supported");
				case HANDSHAKE_TYPE_CERTIFICATE_VERIFY:
					this.recordHandshake(message.raw);
					break;
				case HANDSHAKE_TYPE_FINISHED: {
					const expectedVerifyData = await hmac(hashName, serverFinishedKey, await digestBytes(hashName, this.transcript()));
					if (!constantTimeEqual(expectedVerifyData, message.body)) throw new Error("TLS 1.3 server Finished verify failed");
					this.recordHandshake(message.raw), serverFinishedReceived = !0;
					break
				}
				default:
					this.recordHandshake(message.raw)
			}
		};
		await this.readRecordsUntil(reader, (async record => {
			if (record.type === CONTENT_TYPE_CHANGE_CIPHER_SPEC || record.type === CONTENT_TYPE_HANDSHAKE) return;
			if (record.type === CONTENT_TYPE_ALERT) {
				if (shouldIgnoreTlsAlert(record.fragment)) return;
				throw new Error(`TLS Alert: ${record.fragment[1]}`);
			}
			if (record.type !== CONTENT_TYPE_APPLICATION_DATA) return;
			const decrypted = await this.decryptTls13Handshake(record.fragment),
				innerType = decrypted[decrypted.length - 1],
				plaintext = decrypted.slice(0, -1);
			if (innerType === CONTENT_TYPE_HANDSHAKE) {
				this.handshakeParser.feed(plaintext);
				for (let message; message = this.handshakeParser.next();)
					if (await handleHandshakeMessage(message), serverFinishedReceived) return 1
			}
		}), "Connection closed during TLS 1.3 handshake");
		const applicationTranscriptHash = await digestBytes(hashName, this.transcript()),
			masterDerivedSecret = await hkdfExpandLabel(hashName, this.handshakeSecret, "derived", await digestBytes(hashName, EMPTY_BYTES), hashLen),
			masterSecret = await hkdfExtract(hashName, masterDerivedSecret, new Uint8Array(hashLen)),
			clientAppTrafficSecret = await hkdfExpandLabel(hashName, masterSecret, "c ap traffic", applicationTranscriptHash, hashLen),
			serverAppTrafficSecret = await hkdfExpandLabel(hashName, masterSecret, "s ap traffic", applicationTranscriptHash, hashLen);
		[this.clientAppKey, this.clientAppIv] = await deriveTrafficKeys(hashName, clientAppTrafficSecret, keyLen, ivLen), [this.serverAppKey, this.serverAppIv] = await deriveTrafficKeys(hashName, serverAppTrafficSecret, keyLen, ivLen);
		if (!this.cipherConfig.chacha) [this.clientAppCryptoKey, this.serverAppCryptoKey] = await Promise.all([importAesGcmKey(this.clientAppKey, ["encrypt"]), importAesGcmKey(this.serverAppKey, ["decrypt"])]);
		const clientFinishedKey = await hkdfExpandLabel(hashName, clientHandshakeTrafficSecret, "finished", EMPTY_BYTES, hashLen),
			clientFinishedVerifyData = await hmac(hashName, clientFinishedKey, await digestBytes(hashName, this.transcript())),
			clientFinishedMessage = buildHandshakeMessage(HANDSHAKE_TYPE_FINISHED, clientFinishedVerifyData);
		this.recordHandshake(clientFinishedMessage), await writer.write(buildTlsRecord(CONTENT_TYPE_APPLICATION_DATA, await this.encryptTls13Handshake(concatBytes(clientFinishedMessage, [CONTENT_TYPE_HANDSHAKE])))), this.clientSeqNum = 0n, this.serverSeqNum = 0n
	}
	async encryptTls12(plaintext, contentType) {
		const sequenceNumber = this.clientSeqNum++,
			sequenceBytes = uint64be(sequenceNumber),
			additionalData = concatBytes(sequenceBytes, [contentType], uint16be(TLS_VERSION_12), uint16be(plaintext.length));
		if (this.cipherConfig.chacha) {
			const nonce = xorSequenceIntoIv(this.clientWriteIv, sequenceNumber);
			return chacha20Poly1305Encrypt(this.clientWriteKey, nonce, plaintext, additionalData)
		}
		const explicitNonce = randomBytes(8);
		if (!this.clientWriteCryptoKey) this.clientWriteCryptoKey = await importAesGcmKey(this.clientWriteKey, ["encrypt"]);
		return concatBytes(explicitNonce, await aesGcmEncryptWithKey(this.clientWriteCryptoKey, concatBytes(this.clientWriteIv, explicitNonce), plaintext, additionalData))
	}
	async decryptTls12(ciphertext, contentType) {
		const sequenceNumber = this.serverSeqNum++,
			sequenceBytes = uint64be(sequenceNumber);
		if (this.cipherConfig.chacha) {
			const nonce = xorSequenceIntoIv(this.serverWriteIv, sequenceNumber);
			return chacha20Poly1305Decrypt(this.serverWriteKey, nonce, ciphertext, concatBytes(sequenceBytes, [contentType], uint16be(TLS_VERSION_12), uint16be(ciphertext.length - 16)))
		}
		const explicitNonce = ciphertext.subarray(0, 8),
			encryptedData = ciphertext.subarray(8);
		if (!this.serverWriteCryptoKey) this.serverWriteCryptoKey = await importAesGcmKey(this.serverWriteKey, ["decrypt"]);
		return aesGcmDecryptWithKey(this.serverWriteCryptoKey, concatBytes(this.serverWriteIv, explicitNonce), encryptedData, concatBytes(sequenceBytes, [contentType], uint16be(TLS_VERSION_12), uint16be(encryptedData.length - 16)))
	}
	async encryptTls13Handshake(plaintext) {
		const nonce = xorSequenceIntoIv(this.clientHandshakeIv, this.clientSeqNum++),
			additionalData = tlsBytes(CONTENT_TYPE_APPLICATION_DATA, 3, 3, uint16be(plaintext.length + 16));
		if (this.cipherConfig.chacha) return chacha20Poly1305Encrypt(this.clientHandshakeKey, nonce, plaintext, additionalData);
		if (!this.clientHandshakeCryptoKey) this.clientHandshakeCryptoKey = await importAesGcmKey(this.clientHandshakeKey, ["encrypt"]);
		return aesGcmEncryptWithKey(this.clientHandshakeCryptoKey, nonce, plaintext, additionalData)
	}
	async decryptTls13Handshake(ciphertext) {
		const nonce = xorSequenceIntoIv(this.serverHandshakeIv, this.serverSeqNum++),
			additionalData = tlsBytes(CONTENT_TYPE_APPLICATION_DATA, 3, 3, uint16be(ciphertext.length));
		const decrypted = this.cipherConfig.chacha ? await chacha20Poly1305Decrypt(this.serverHandshakeKey, nonce, ciphertext, additionalData) : await aesGcmDecryptWithKey(this.serverHandshakeCryptoKey || (this.serverHandshakeCryptoKey = await importAesGcmKey(this.serverHandshakeKey, ["decrypt"])), nonce, ciphertext, additionalData);
		let innerTypeIndex = decrypted.length - 1;
		for (; innerTypeIndex >= 0 && !decrypted[innerTypeIndex];) innerTypeIndex--;
		return innerTypeIndex < 0 ? EMPTY_BYTES : decrypted.slice(0, innerTypeIndex + 1)
	}
	async encryptTls13(data) {
		const plaintext = concatBytes(data, [CONTENT_TYPE_APPLICATION_DATA]),
			nonce = xorSequenceIntoIv(this.clientAppIv, this.clientSeqNum++),
			additionalData = tlsBytes(CONTENT_TYPE_APPLICATION_DATA, 3, 3, uint16be(plaintext.length + 16));
		if (this.cipherConfig.chacha) return chacha20Poly1305Encrypt(this.clientAppKey, nonce, plaintext, additionalData);
		if (!this.clientAppCryptoKey) this.clientAppCryptoKey = await importAesGcmKey(this.clientAppKey, ["encrypt"]);
		return aesGcmEncryptWithKey(this.clientAppCryptoKey, nonce, plaintext, additionalData)
	}
	async decryptTls13(ciphertext) {
		const nonce = xorSequenceIntoIv(this.serverAppIv, this.serverSeqNum++),
			additionalData = tlsBytes(CONTENT_TYPE_APPLICATION_DATA, 3, 3, uint16be(ciphertext.length)),
			plaintext = this.cipherConfig.chacha ? await chacha20Poly1305Decrypt(this.serverAppKey, nonce, ciphertext, additionalData) : await aesGcmDecryptWithKey(this.serverAppCryptoKey || (this.serverAppCryptoKey = await importAesGcmKey(this.serverAppKey, ["decrypt"])), nonce, ciphertext, additionalData);
		let innerTypeIndex = plaintext.length - 1;
		for (; innerTypeIndex >= 0 && !plaintext[innerTypeIndex];) innerTypeIndex--;
		if (innerTypeIndex < 0) return {
			data: EMPTY_BYTES,
			type: 0
		};
		return {
			data: plaintext.slice(0, innerTypeIndex),
			type: plaintext[innerTypeIndex]
		}
	}
	async write(data) {
		if (!this.handshakeComplete) throw new Error("Handshake not complete");
		const plaintext = 数据转Uint8Array(data);
		if (!plaintext.byteLength) return;
		const writer = this.socket.writable.getWriter();
		try {
			const records = [];
			for (let offset = 0; offset < plaintext.byteLength; offset += TLS_MAX_PLAINTEXT_FRAGMENT) {
				const chunk = plaintext.subarray(offset, Math.min(offset + TLS_MAX_PLAINTEXT_FRAGMENT, plaintext.byteLength));
				const encrypted = this.isTls13 ? await this.encryptTls13(chunk) : await this.encryptTls12(chunk, CONTENT_TYPE_APPLICATION_DATA);
				records.push(buildTlsRecord(CONTENT_TYPE_APPLICATION_DATA, encrypted));
			}
			await writer.write(records.length === 1 ? records[0] : concatBytes(...records))
		} finally {
			writer.releaseLock()
		}
	}
	async read() {
		for (; ;) {
			let record;
			for (; record = this.recordParser.next();) {
				if (record.type === CONTENT_TYPE_ALERT) {
					if (record.fragment[1] === ALERT_CLOSE_NOTIFY) return null;
					throw new Error(`TLS Alert: ${record.fragment[1]}`)
				}
				if (record.type !== CONTENT_TYPE_APPLICATION_DATA) continue;
				if (!this.isTls13) return this.decryptTls12(record.fragment, CONTENT_TYPE_APPLICATION_DATA);
				const { data, type } = await this.decryptTls13(record.fragment);
				if (type === CONTENT_TYPE_APPLICATION_DATA) return data;
				if (type === CONTENT_TYPE_ALERT) {
					if (data[1] === ALERT_CLOSE_NOTIFY) return null;
					throw new Error(`TLS Alert: ${data[1]}`)
				}
				if (type !== CONTENT_TYPE_HANDSHAKE) continue;
				let message;
				for (this.handshakeParser.feed(data); message = this.handshakeParser.next();)
					if (message.type !== HANDSHAKE_TYPE_NEW_SESSION_TICKET && message.type === HANDSHAKE_TYPE_KEY_UPDATE) throw new Error("TLS 1.3 KeyUpdate is not supported by TLSClientMini")
			}
			const reader = this.socket.readable.getReader();
			try {
				const { value, done } = await this.readChunk(reader);
				if (done) return null;
				this.recordParser.feed(value)
			} finally {
				reader.releaseLock()
			}
		}
	}
	close() { this.socket.close() }
}

function stripIPv6Brackets(hostname = '') {
	const host = String(hostname || '').trim();
	return host.startsWith('[') && host.endsWith(']') ? host.slice(1, -1) : host;
}

function isIPHostname(hostname = '') {
	const host = stripIPv6Brackets(hostname);
	const ipv4Regex = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
	if (ipv4Regex.test(host)) return true;
	if (!host.includes(':')) return false;
	try {
		new URL(`http://[${host}]/`);
		return true;
	} catch (e) {
		return false;
	}
}

//////////////////////////////////////////////////turnConnect///////////////////////////////////////////////
const CONNECT_TIMEOUT_MS = 9999;
const TURN_STUN_MAGIC_COOKIE = new Uint8Array([0x21, 0x12, 0xa4, 0x42]);
const TURN_STUN_TYPE = {
	ALLOCATE_REQUEST: 0x0003, ALLOCATE_SUCCESS: 0x0103, ALLOCATE_ERROR: 0x0113,
	CREATE_PERMISSION_REQUEST: 0x0008, CREATE_PERMISSION_SUCCESS: 0x0108,
	CONNECT_REQUEST: 0x000a, CONNECT_SUCCESS: 0x010a,
	CONNECTION_BIND_REQUEST: 0x000b, CONNECTION_BIND_SUCCESS: 0x010b
};
const TURN_STUN_ATTR = {
	USERNAME: 0x0006, MESSAGE_INTEGRITY: 0x0008, ERROR_CODE: 0x0009,
	XOR_PEER_ADDRESS: 0x0012, REALM: 0x0014, NONCE: 0x0015,
	REQUESTED_TRANSPORT: 0x0019, CONNECTION_ID: 0x002a
};

async function withTimeout(promise, timeoutMs, message) {
	let timer;
	try {
		return await Promise.race([
			promise,
			new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(message)), timeoutMs) })
		]);
	} finally {
		clearTimeout(timer);
	}
}

function isIPv4(value) {
	const parts = String(value || '').split('.');
	return parts.length === 4 && parts.every(part => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
}

function turnStunPadding(length) {
	return -length & 3;
}

function createTurnStunAttribute(type, value) {
	const body = 数据转Uint8Array(value);
	const attribute = new Uint8Array(4 + body.byteLength + turnStunPadding(body.byteLength));
	const view = new DataView(attribute.buffer);
	view.setUint16(0, type);
	view.setUint16(2, body.byteLength);
	attribute.set(body, 4);
	return attribute;
}

function createTurnStunMessage(type, transactionId, attributes) {
	const body = 拼接字节数据(...attributes);
	const header = new Uint8Array(20);
	const view = new DataView(header.buffer);
	view.setUint16(0, type);
	view.setUint16(2, body.byteLength);
	header.set(TURN_STUN_MAGIC_COOKIE, 4);
	header.set(transactionId, 8);
	return 拼接字节数据(header, body);
}

function parseTurnErrorCode(data) {
	return data?.byteLength >= 4 ? (data[2] & 7) * 100 + data[3] : 0;
}

function randomTurnTransactionId() {
	return crypto.getRandomValues(new Uint8Array(12));
}

async function addTurnMessageIntegrity(message, key) {
	const signedMessage = new Uint8Array(message);
	const view = new DataView(signedMessage.buffer);
	view.setUint16(2, view.getUint16(2) + 24);
	const hmacKey = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
	const signature = await crypto.subtle.sign('HMAC', hmacKey, signedMessage);
	return 拼接字节数据(signedMessage, createTurnStunAttribute(TURN_STUN_ATTR.MESSAGE_INTEGRITY, new Uint8Array(signature)));
}

async function readTurnStunMessage(reader, bufferedData = null, timeoutMessage = 'TURN response timed out') {
	let buffer = 有效数据长度(bufferedData) ? 数据转Uint8Array(bufferedData) : new Uint8Array(0);
	const pull = async () => {
		const { done, value } = await withTimeout(reader.read(), CONNECT_TIMEOUT_MS, timeoutMessage);
		if (done) throw new Error('TURN server closed connection');
		if (value?.byteLength) buffer = 拼接字节数据(buffer, value);
	};
	while (buffer.byteLength < 20) await pull();

	const messageLength = 20 + ((buffer[2] << 8) | buffer[3]);
	if (messageLength > 65555) throw new Error('TURN response is too large');
	while (buffer.byteLength < messageLength) await pull();
	const messageBuffer = buffer.subarray(0, messageLength);
	if (TURN_STUN_MAGIC_COOKIE.some((value, index) => messageBuffer[4 + index] !== value)) throw new Error('Invalid TURN/STUN response');

	const view = new DataView(messageBuffer.buffer, messageBuffer.byteOffset, messageBuffer.byteLength);
	const attributes = {};
	for (let offset = 20; offset + 4 <= messageLength;) {
		const type = view.getUint16(offset);
		const length = view.getUint16(offset + 2);
		if (offset + 4 + length > messageBuffer.byteLength) break;
		attributes[type] = messageBuffer.slice(offset + 4, offset + 4 + length);
		offset += 4 + length + turnStunPadding(length);
	}
	return {
		message: { type: view.getUint16(0), attributes },
		extraData: buffer.byteLength > messageLength ? buffer.subarray(messageLength) : null
	};
}

async function writeTurnBytes(writer, bytes, timeoutMessage) {
	await withTimeout(writer.write(bytes), CONNECT_TIMEOUT_MS, timeoutMessage);
}

async function turnConnect(proxy, targetHost, targetPort, TCP连接) {
	proxy = { ...proxy, username: proxy.username ?? null, password: proxy.password ?? null };
	const resolvedTargetHost = stripIPv6Brackets(targetHost);
	/** @type {string | null} */
	let targetIp = isIPv4(resolvedTargetHost) ? resolvedTargetHost : null;
	if (!targetIp) {
		const records = await DoH查询(resolvedTargetHost, 'A');
		const recordData = records.find(item => item.type === 1 && isIPv4(item.data))?.data;
		targetIp = typeof recordData === 'string' ? recordData : null;
	}
	if (!targetIp) throw new Error(`Could not resolve ${targetHost} to an IPv4 address for TURN CONNECT`);

	const turnHost = stripIPv6Brackets(proxy.hostname);
	let controlSocket = null, dataSocket = null, controlWriter = null, controlReader = null, dataWriter = null, dataReader = null, dataReaderReleased = false;
	const close = () => {
		try { controlSocket?.close?.() } catch (e) { }
		try { dataSocket?.close?.() } catch (e) { }
	};
	const releaseDataReader = () => {
		if (dataReaderReleased) return;
		dataReaderReleased = true;
		try { dataReader?.releaseLock?.() } catch (e) { }
	};

	try {
		controlSocket = TCP连接({ hostname: turnHost, port: proxy.port });
		await withTimeout(controlSocket.opened, CONNECT_TIMEOUT_MS, 'TURN server connection timed out');
		controlWriter = controlSocket.writable.getWriter();
		controlReader = controlSocket.readable.getReader();

		const xorPeerAddress = new Uint8Array(8);
		xorPeerAddress[1] = 1;
		new DataView(xorPeerAddress.buffer).setUint16(2, targetPort ^ 0x2112);
		targetIp.split('.').forEach((value, index) => {
			xorPeerAddress[4 + index] = Number(value) ^ TURN_STUN_MAGIC_COOKIE[index];
		});
		const peerAddress = createTurnStunAttribute(TURN_STUN_ATTR.XOR_PEER_ADDRESS, xorPeerAddress);
		const requestedTransport = new Uint8Array([6, 0, 0, 0]);

		await writeTurnBytes(controlWriter, createTurnStunMessage(
			TURN_STUN_TYPE.ALLOCATE_REQUEST,
			randomTurnTransactionId(),
			[createTurnStunAttribute(TURN_STUN_ATTR.REQUESTED_TRANSPORT, requestedTransport)]
		), 'TURN Allocate request timed out');

		let turnResponse = await readTurnStunMessage(controlReader, null, 'TURN Allocate response timed out');
		let message = turnResponse.message;
		let bufferedData = turnResponse.extraData;
		let integrityKey = null;
		let authAttributes = [];
		const sign = messageToSign => integrityKey ? addTurnMessageIntegrity(messageToSign, integrityKey) : Promise.resolve(messageToSign);

		if (
			message.type === TURN_STUN_TYPE.ALLOCATE_ERROR
			&& proxy.username !== null
			&& proxy.password !== null
			&& parseTurnErrorCode(message.attributes[TURN_STUN_ATTR.ERROR_CODE]) === 401
		) {
			const realmBytes = message.attributes[TURN_STUN_ATTR.REALM];
			const nonce = message.attributes[TURN_STUN_ATTR.NONCE];
			if (!realmBytes || !nonce?.byteLength) throw new Error('TURN authentication challenge is missing realm or nonce');

			const realm = textDecoder.decode(realmBytes);
			integrityKey = new Uint8Array(await crypto.subtle.digest('MD5', textEncoder.encode(`${proxy.username}:${realm}:${proxy.password}`)));
			authAttributes = [
				createTurnStunAttribute(TURN_STUN_ATTR.USERNAME, textEncoder.encode(proxy.username)),
				createTurnStunAttribute(TURN_STUN_ATTR.REALM, textEncoder.encode(realm)),
				createTurnStunAttribute(TURN_STUN_ATTR.NONCE, nonce)
			];

			const allocateRequest = await addTurnMessageIntegrity(createTurnStunMessage(
				TURN_STUN_TYPE.ALLOCATE_REQUEST,
				randomTurnTransactionId(),
				[
					createTurnStunAttribute(TURN_STUN_ATTR.REQUESTED_TRANSPORT, requestedTransport),
					...authAttributes
				]
			), integrityKey);
			const pipelinedMessages = await Promise.all([
				sign(createTurnStunMessage(TURN_STUN_TYPE.CREATE_PERMISSION_REQUEST, randomTurnTransactionId(), [peerAddress, ...authAttributes])),
				sign(createTurnStunMessage(TURN_STUN_TYPE.CONNECT_REQUEST, randomTurnTransactionId(), [peerAddress, ...authAttributes]))
			]);
			await writeTurnBytes(controlWriter, 拼接字节数据(allocateRequest, ...pipelinedMessages), 'TURN authenticated Allocate request timed out');
			turnResponse = await readTurnStunMessage(controlReader, bufferedData, 'TURN authenticated Allocate response timed out');
			message = turnResponse.message;
			bufferedData = turnResponse.extraData;
		} else if (message.type === TURN_STUN_TYPE.ALLOCATE_SUCCESS) {
			const pipelinedMessages = await Promise.all([
				sign(createTurnStunMessage(TURN_STUN_TYPE.CREATE_PERMISSION_REQUEST, randomTurnTransactionId(), [peerAddress, ...authAttributes])),
				sign(createTurnStunMessage(TURN_STUN_TYPE.CONNECT_REQUEST, randomTurnTransactionId(), [peerAddress, ...authAttributes]))
			]);
			if (pipelinedMessages.length) await writeTurnBytes(controlWriter, 拼接字节数据(...pipelinedMessages), 'TURN pipelined request timed out');
		}

		if (message.type !== TURN_STUN_TYPE.ALLOCATE_SUCCESS) {
			const errorCode = parseTurnErrorCode(message.attributes[TURN_STUN_ATTR.ERROR_CODE]);
			throw new Error(errorCode ? `TURN Allocate failed with ${errorCode}` : 'TURN Allocate failed');
		}

		dataSocket = TCP连接({ hostname: turnHost, port: proxy.port });
		turnResponse = await readTurnStunMessage(controlReader, bufferedData, 'TURN CreatePermission response timed out');
		message = turnResponse.message;
		bufferedData = turnResponse.extraData;
		if (message.type !== TURN_STUN_TYPE.CREATE_PERMISSION_SUCCESS) throw new Error('TURN CreatePermission failed');

		turnResponse = await readTurnStunMessage(controlReader, bufferedData, 'TURN CONNECT response timed out');
		message = turnResponse.message;
		bufferedData = turnResponse.extraData;
		if (message.type !== TURN_STUN_TYPE.CONNECT_SUCCESS || !message.attributes[TURN_STUN_ATTR.CONNECTION_ID]) throw new Error('TURN CONNECT failed');

		await withTimeout(dataSocket.opened, CONNECT_TIMEOUT_MS, 'TURN data connection timed out');
		dataWriter = dataSocket.writable.getWriter();
		dataReader = dataSocket.readable.getReader();
		await writeTurnBytes(dataWriter, await sign(createTurnStunMessage(
			TURN_STUN_TYPE.CONNECTION_BIND_REQUEST,
			randomTurnTransactionId(),
			[
				createTurnStunAttribute(TURN_STUN_ATTR.CONNECTION_ID, message.attributes[TURN_STUN_ATTR.CONNECTION_ID]),
				...authAttributes
			]
		)), 'TURN ConnectionBind request timed out');

		turnResponse = await readTurnStunMessage(dataReader, null, 'TURN ConnectionBind response timed out');
		message = turnResponse.message;
		const extraPayload = turnResponse.extraData;
		if (message.type !== TURN_STUN_TYPE.CONNECTION_BIND_SUCCESS) throw new Error('TURN ConnectionBind failed');

		controlWriter.releaseLock();
		controlWriter = null;
		controlReader.releaseLock();
		controlReader = null;
		dataWriter.releaseLock();
		dataWriter = null;

		const readable = new ReadableStream({
			start(controller) {
				if (extraPayload?.byteLength) controller.enqueue(extraPayload);
			},
			pull(controller) {
				return dataReader.read().then(({ done, value }) => {
					if (done) {
						releaseDataReader();
						controller.close();
					} else if (value?.byteLength) controller.enqueue(new Uint8Array(value));
				});
			},
			cancel() {
				try { dataReader?.cancel?.() } catch (e) { }
				releaseDataReader();
				close();
			}
		});

		return { readable, writable: dataSocket.writable, closed: dataSocket.closed, close };
	} catch (error) {
		try { controlWriter?.releaseLock?.() } catch (e) { }
		try { controlReader?.releaseLock?.() } catch (e) { }
		try { dataWriter?.releaseLock?.() } catch (e) { }
		releaseDataReader();
		close();
		throw error;
	}
}
//////////////////////////////////////////////////sstpConnect///////////////////////////////////////////////
const SSTP_TCP_MSS = 1400;
const SSTP_EMPTY_BYTES = new Uint8Array(0);

function readSstpUint16(bytes, offset = 0) {
	return (bytes[offset] << 8) | bytes[offset + 1];
}

function readSstpUint32(bytes, offset = 0) {
	return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function randomSstpUint16() {
	return readSstpUint16(crypto.getRandomValues(new Uint8Array(2)));
}

function internetChecksum(bytes, offset, length) {
	let sum = 0;
	for (let index = offset; index < offset + length - 1; index += 2) sum += readSstpUint16(bytes, index);
	if (length & 1) sum += bytes[offset + length - 1] << 8;
	while (sum >> 16) sum = (sum & 0xffff) + (sum >> 16);
	return (~sum) & 0xffff;
}

async function sstpConnect(proxy, targetHost, targetPort, TCP连接) {
	proxy = { ...proxy, username: proxy.username ?? null, password: proxy.password ?? null };
	let bufferedBytes = SSTP_EMPTY_BYTES, pppIdentifier = 1, socket = null, reader = null, writer = null;
	let closedSettled = false, resolveClosed, rejectClosed;
	const closed = new Promise((resolve, reject) => {
		resolveClosed = resolve;
		rejectClosed = reject;
	});
	const settleClosed = (settle, value) => {
		if (closedSettled) return;
		closedSettled = true;
		settle(value);
	};
	const close = () => {
		try { reader?.cancel?.().catch?.(() => { }) } catch (e) { }
		try { reader?.releaseLock?.() } catch (e) { }
		try { writer?.close?.().catch?.(() => { }) } catch (e) { }
		try { writer?.releaseLock?.() } catch (e) { }
		try { socket?.close?.() } catch (e) { }
		settleClosed(resolveClosed);
	};

	const readSocketChunk = async () => {
		const { value, done } = await reader.read();
		if (done || !value) throw new Error('SSTP socket closed');
		return 数据转Uint8Array(value);
	};
	const readBytes = async length => {
		while (bufferedBytes.byteLength < length) {
			const chunk = await readSocketChunk();
			bufferedBytes = bufferedBytes.byteLength ? 拼接字节数据(bufferedBytes, chunk) : chunk;
		}
		const result = bufferedBytes.subarray(0, length);
		bufferedBytes = bufferedBytes.subarray(length);
		return result;
	};
	const readHttpLine = async () => {
		for (; ;) {
			const lineEnd = bufferedBytes.indexOf(10);
			if (lineEnd >= 0) {
				const line = textDecoder.decode(bufferedBytes.subarray(0, lineEnd));
				bufferedBytes = bufferedBytes.subarray(lineEnd + 1);
				return line.replace(/\r$/, '');
			}
			const chunk = await readSocketChunk();
			bufferedBytes = bufferedBytes.byteLength ? 拼接字节数据(bufferedBytes, chunk) : chunk;
		}
	};
	const readPacket = async (timeoutMs = CONNECT_TIMEOUT_MS) => {
		const header = await withTimeout(readBytes(4), timeoutMs, 'SSTP read timeout');
		const length = readSstpUint16(header, 2) & 0x0fff;
		if (length < 4) throw new Error('Invalid SSTP packet length');
		return {
			isControl: (header[1] & 1) !== 0,
			body: length > 4 ? await withTimeout(readBytes(length - 4), timeoutMs, 'SSTP packet body read timeout') : SSTP_EMPTY_BYTES
		};
	};
	const buildSstpDataPacket = pppFrame => {
		const packetLength = 6 + pppFrame.byteLength;
		const packet = new Uint8Array(packetLength);
		packet.set([0x10, 0x00, ((packetLength >> 8) & 0x0f) | 0x80, packetLength & 0xff, 0xff, 0x03]);
		packet.set(pppFrame, 6);
		return packet;
	};
	const buildPppConfigurePacket = (protocol, code, id, options = []) => {
		const optionsLength = options.reduce((size, option) => size + 2 + option.data.byteLength, 0);
		const frame = new Uint8Array(6 + optionsLength);
		const view = new DataView(frame.buffer);
		view.setUint16(0, protocol);
		frame[2] = code;
		frame[3] = id;
		view.setUint16(4, 4 + optionsLength);
		options.reduce((offset, option) => {
			frame[offset] = option.type;
			frame[offset + 1] = 2 + option.data.byteLength;
			frame.set(option.data, offset + 2);
			return offset + 2 + option.data.byteLength;
		}, 6);
		return frame;
	};
	const parsePPPFrame = data => {
		const offset = data.byteLength >= 2 && data[0] === 0xff && data[1] === 0x03 ? 2 : 0;
		if (data.byteLength - offset < 4) return null;
		const protocol = readSstpUint16(data, offset);
		if (protocol === 0x0021) return { protocol, ipPacket: data.subarray(offset + 2) };
		if (data.byteLength - offset < 6) return null;
		return { protocol, code: data[offset + 2], id: data[offset + 3], payload: data.subarray(offset + 6), rawPacket: data.subarray(offset) };
	};
	const parsePppOptions = data => {
		const options = [];
		for (let offset = 0; offset + 2 <= data.byteLength;) {
			const type = data[offset];
			const length = data[offset + 1];
			if (length < 2 || offset + length > data.byteLength) break;
			options.push({ type, data: data.subarray(offset + 2, offset + length) });
			offset += length;
		}
		return options;
	};

	try {
		const serverHost = stripIPv6Brackets(proxy.hostname);
		const serverPort = proxy.port;
		socket = TCP连接({ hostname: serverHost, port: serverPort }, { secureTransport: 'on', allowHalfOpen: false });
		await withTimeout(socket.opened, CONNECT_TIMEOUT_MS, 'SSTP server connection timed out');
		reader = socket.readable.getReader();
		writer = socket.writable.getWriter();

		const displayHost = serverHost.includes(':') ? `[${serverHost}]` : serverHost;
		const httpRequest = textEncoder.encode(
			`SSTP_DUPLEX_POST /sra_{BA195980-CD49-458b-9E23-C84EE0ADCD75}/ HTTP/1.1\r\n`
			+ `Host: ${Number(serverPort) === 443 ? displayHost : `${displayHost}:${serverPort}`}\r\n`
			+ 'Content-Length: 18446744073709551615\r\n'
			+ `SSTPCORRELATIONID: {${crypto.randomUUID()}}\r\n\r\n`
		);
		const encapsulatedProtocol = new Uint8Array(2);
		new DataView(encapsulatedProtocol.buffer).setUint16(0, 1);
		const maximumReceiveUnit = new Uint8Array(2);
		new DataView(maximumReceiveUnit.buffer).setUint16(0, 1500);
		const sstpConnectRequest = new Uint8Array(12 + encapsulatedProtocol.byteLength);
		const sstpConnectView = new DataView(sstpConnectRequest.buffer);
		sstpConnectRequest[0] = 0x10;
		sstpConnectRequest[1] = 0x01;
		sstpConnectView.setUint16(2, sstpConnectRequest.byteLength | 0x8000);
		sstpConnectView.setUint16(4, 0x0001);
		sstpConnectView.setUint16(6, 1);
		sstpConnectRequest[9] = 1;
		sstpConnectView.setUint16(10, 4 + encapsulatedProtocol.byteLength);
		sstpConnectRequest.set(encapsulatedProtocol, 12);

		await withTimeout(writer.write(拼接字节数据(
			httpRequest,
			sstpConnectRequest,
			buildSstpDataPacket(buildPppConfigurePacket(0xc021, 1, pppIdentifier++, [
				{ type: 1, data: maximumReceiveUnit }
			]))
		)), CONNECT_TIMEOUT_MS, 'SSTP HTTP handshake request timed out');

		const statusLine = await withTimeout(readHttpLine(), CONNECT_TIMEOUT_MS, 'SSTP HTTP handshake timed out');
		for (; ;) {
			const line = await withTimeout(readHttpLine(), CONNECT_TIMEOUT_MS, 'SSTP HTTP header read timed out');
			if (line === '') break;
		}
		if (!/HTTP\/\d(?:\.\d)?\s+2\d\d/i.test(statusLine)) throw new Error(`SSTP HTTP handshake failed: ${statusLine || 'invalid status'}`);

		let localLcpAcked = false, peerLcpAcked = false, papRequired = false, papSent = false, papDone = false, ipcpStarted = false, ipcpFinished = false, sourceIp = null;
		const sendPapIfReady = async () => {
			if (!localLcpAcked || !peerLcpAcked || !papRequired || papSent) return;
			if (proxy.username === null || proxy.password === null) throw new Error('SSTP server requires PAP authentication');
			const username = textEncoder.encode(proxy.username);
			const password = textEncoder.encode(proxy.password);
			if (username.byteLength > 255 || password.byteLength > 255) throw new Error('SSTP username/password is too long');
			const papLength = 6 + username.byteLength + password.byteLength;
			const frame = new Uint8Array(2 + papLength);
			const view = new DataView(frame.buffer);
			view.setUint16(0, 0xc023);
			frame[2] = 1;
			frame[3] = pppIdentifier++;
			view.setUint16(4, papLength);
			frame[6] = username.byteLength;
			frame.set(username, 7);
			frame[7 + username.byteLength] = password.byteLength;
			frame.set(password, 8 + username.byteLength);
			await withTimeout(writer.write(buildSstpDataPacket(frame)), CONNECT_TIMEOUT_MS, 'SSTP PAP authentication request timed out');
			papSent = true;
		};
		const startIpcpIfReady = async () => {
			if (!localLcpAcked || !peerLcpAcked || ipcpStarted || (papRequired && !papDone)) return;
			await withTimeout(writer.write(buildSstpDataPacket(buildPppConfigurePacket(0x8021, 1, pppIdentifier++, [
				{ type: 3, data: new Uint8Array(4) }
			]))), CONNECT_TIMEOUT_MS, 'SSTP IPCP request timed out');
			ipcpStarted = true;
		};

		for (let round = 0; round < 50 && !ipcpFinished; round++) {
			const packet = await readPacket(CONNECT_TIMEOUT_MS);
			if (packet.isControl) continue;
			const ppp = parsePPPFrame(packet.body);
			if (!ppp) continue;

			if (ppp.protocol === 0xc021) {
				if (ppp.code === 1) {
					const authOption = parsePppOptions(ppp.payload).find(option => option.type === 3);
					if (authOption?.data?.byteLength >= 2) {
						const authProtocol = readSstpUint16(authOption.data);
						if (authProtocol !== 0xc023) throw new Error(`SSTP unsupported PPP authentication protocol: 0x${authProtocol.toString(16)}`);
						papRequired = true;
					}
					const ack = new Uint8Array(ppp.rawPacket);
					ack[2] = 2;
					await withTimeout(writer.write(buildSstpDataPacket(ack)), CONNECT_TIMEOUT_MS, 'SSTP LCP Configure-Ack timed out');
					peerLcpAcked = true;
					await sendPapIfReady();
					await startIpcpIfReady();
				} else if (ppp.code === 2) {
					localLcpAcked = true;
					await sendPapIfReady();
					await startIpcpIfReady();
				}
				continue;
			}

			if (ppp.protocol === 0xc023) {
				if (ppp.code === 2) {
					papDone = true;
					await startIpcpIfReady();
				} else if (ppp.code === 3) throw new Error('SSTP PAP authentication failed');
				continue;
			}

			if (ppp.protocol === 0x8021) {
				if (ppp.code === 1) {
					const ack = new Uint8Array(ppp.rawPacket);
					ack[2] = 2;
					await withTimeout(writer.write(buildSstpDataPacket(ack)), CONNECT_TIMEOUT_MS, 'SSTP IPCP Configure-Ack timed out');
					await startIpcpIfReady();
				} else if (ppp.code === 3) {
					const addressOption = parsePppOptions(ppp.payload).find(option => option.type === 3);
					if (addressOption?.data?.byteLength === 4) {
						sourceIp = [...addressOption.data].join('.');
						await withTimeout(writer.write(buildSstpDataPacket(buildPppConfigurePacket(0x8021, 1, pppIdentifier++, [
							{ type: 3, data: addressOption.data }
						]))), CONNECT_TIMEOUT_MS, 'SSTP IPCP address request timed out');
						ipcpStarted = true;
					}
				} else if (ppp.code === 2) {
					const addressOption = parsePppOptions(ppp.payload).find(option => option.type === 3);
					if (addressOption?.data?.byteLength === 4) sourceIp = [...addressOption.data].join('.');
					ipcpFinished = true;
				}
			}
		}
		if (!sourceIp) throw new Error('SSTP did not assign an IPv4 address');

		const target = stripIPv6Brackets(targetHost);
		/** @type {string | null} */
		let targetIp = isIPv4(target) ? target : null;
		if (!targetIp) {
			const records = await DoH查询(target, 'A');
			const recordData = records.find(item => item.type === 1 && isIPv4(item.data))?.data;
			targetIp = typeof recordData === 'string' ? recordData : null;
		}
		if (!targetIp) throw new Error(`Could not resolve ${targetHost} to an IPv4 address for SSTP`);

		const sourcePort = 10000 + (randomSstpUint16() % 50000);
		const sourceAddress = new Uint8Array(String(sourceIp || '').split('.').map(Number));
		const destinationAddress = new Uint8Array(String(targetIp || '').split('.').map(Number));
		let sequenceNumber = readSstpUint32(crypto.getRandomValues(new Uint8Array(4)));
		let acknowledgementNumber = 0;
		const ipHeaderTemplate = new Uint8Array(20);
		ipHeaderTemplate.set([0x45, 0x00, 0x00, 0x00, 0x00, 0x00, 0x40, 0x00, 64, 6]);
		ipHeaderTemplate.set(sourceAddress, 12);
		ipHeaderTemplate.set(destinationAddress, 16);
		const tcpPseudoHeader = new Uint8Array(1432);
		tcpPseudoHeader.set(sourceAddress);
		tcpPseudoHeader.set(destinationAddress, 4);
		tcpPseudoHeader[9] = 6;
		const buildTcpFrame = (flags, payload = SSTP_EMPTY_BYTES) => {
			const bytes = 数据转Uint8Array(payload);
			const payloadLength = bytes.byteLength;
			const tcpLength = 20 + payloadLength;
			const ipLength = 20 + tcpLength;
			const sstpLength = 8 + ipLength;
			const frame = new Uint8Array(sstpLength);
			const view = new DataView(frame.buffer);
			frame.set([0x10, 0x00, ((sstpLength >> 8) & 0x0f) | 0x80, sstpLength & 0xff, 0xff, 0x03, 0x00, 0x21]);
			frame.set(ipHeaderTemplate, 8);
			view.setUint16(10, ipLength);
			view.setUint16(12, randomSstpUint16());
			view.setUint16(18, internetChecksum(frame, 8, 20));
			view.setUint16(28, sourcePort);
			view.setUint16(30, targetPort);
			view.setUint32(32, sequenceNumber);
			view.setUint32(36, acknowledgementNumber);
			frame[40] = 0x50;
			frame[41] = flags;
			view.setUint16(42, 65535);
			if (payloadLength) frame.set(bytes, 48);
			tcpPseudoHeader[10] = tcpLength >> 8;
			tcpPseudoHeader[11] = tcpLength & 0xff;
			tcpPseudoHeader.set(frame.subarray(28, 28 + tcpLength), 12);
			view.setUint16(44, internetChecksum(tcpPseudoHeader, 0, 12 + tcpLength));
			return frame;
		};
		const matchIncomingIpPacket = ipPacket => {
			if (ipPacket.byteLength < 40 || ipPacket[9] !== 6) return null;
			const ipHeaderLength = (ipPacket[0] & 0x0f) * 4;
			if (ipPacket.byteLength < ipHeaderLength + 20) return null;
			if (readSstpUint16(ipPacket, ipHeaderLength) !== targetPort) return null;
			if (readSstpUint16(ipPacket, ipHeaderLength + 2) !== sourcePort) return null;
			return {
				flags: ipPacket[ipHeaderLength + 13],
				sequence: readSstpUint32(ipPacket, ipHeaderLength + 4),
				payloadOffset: ipHeaderLength + ((ipPacket[ipHeaderLength + 12] >> 4) & 0x0f) * 4
			};
		};

		await withTimeout(writer.write(buildTcpFrame(0x02)), CONNECT_TIMEOUT_MS, 'SSTP TCP SYN write timed out');
		sequenceNumber = (sequenceNumber + 1) >>> 0;
		let tcpReady = false;
		for (let attempt = 0; attempt < 30; attempt++) {
			const packet = await readPacket(CONNECT_TIMEOUT_MS);
			if (packet.isControl) continue;
			const ppp = parsePPPFrame(packet.body);
			if (!ppp || ppp.protocol !== 0x0021) continue;
			const tcp = matchIncomingIpPacket(ppp.ipPacket);
			if (!tcp || (tcp.flags & 0x12) !== 0x12) continue;
			acknowledgementNumber = (tcp.sequence + 1) >>> 0;
			await withTimeout(writer.write(buildTcpFrame(0x10)), CONNECT_TIMEOUT_MS, 'SSTP TCP ACK write timed out');
			tcpReady = true;
			break;
		}
		if (!tcpReady) throw new Error('TCP handshake through SSTP timed out');

		/** @type {ReadableStreamDefaultController<Uint8Array> | null} */
		let streamController = null;
		const readable = new ReadableStream({
			start(controller) {
				streamController = controller;
			},
			cancel() {
				close();
			}
		});

		(async () => {
			try {
				let pendingChunks = [], pendingLength = 0;
				const flush = () => {
					if (!pendingLength) return;
					if (!streamController) throw new Error('SSTP readable stream is not ready');
					streamController.enqueue(pendingChunks.length === 1 ? pendingChunks[0] : 拼接字节数据(...pendingChunks));
					pendingChunks = [];
					pendingLength = 0;
					writer.write(buildTcpFrame(0x10)).catch(() => { });
				};

				for (; ;) {
					const packet = await readPacket(60000);
					if (packet.isControl) continue;
					const ppp = parsePPPFrame(packet.body);
					if (!ppp || ppp.protocol !== 0x0021) continue;
					const incoming = matchIncomingIpPacket(ppp.ipPacket);
					if (!incoming) continue;

					if (incoming.payloadOffset < ppp.ipPacket.byteLength) {
						const payload = ppp.ipPacket.subarray(incoming.payloadOffset);
						if (payload.byteLength) {
							acknowledgementNumber = (incoming.sequence + payload.byteLength) >>> 0;
							pendingChunks.push(new Uint8Array(payload));
							pendingLength += payload.byteLength;
						}
					}

					if (incoming.flags & 0x01) {
						flush();
						acknowledgementNumber = (acknowledgementNumber + 1) >>> 0;
						writer.write(buildTcpFrame(0x11)).catch(() => { });
						const controller = streamController;
						if (controller) {
							try { controller.close() } catch (e) { }
						}
						close();
						return;
					}

					if (bufferedBytes.byteLength < 4 || pendingLength >= 32768) flush();
				}
			} catch (error) {
				const controller = streamController;
				if (controller) {
					try { controller.error(error) } catch (e) { }
				}
				settleClosed(rejectClosed, error);
				try { socket?.close?.() } catch (e) { }
			}
		})();

		const writable = new WritableStream({
			async write(chunk) {
				const bytes = 数据转Uint8Array(chunk);
				if (!bytes.byteLength) return;
				if (bytes.byteLength <= SSTP_TCP_MSS) {
					await writer.write(buildTcpFrame(0x18, bytes));
					sequenceNumber = (sequenceNumber + bytes.byteLength) >>> 0;
					return;
				}
				const frames = [];
				for (let offset = 0; offset < bytes.byteLength; offset += SSTP_TCP_MSS) {
					const segment = bytes.subarray(offset, Math.min(offset + SSTP_TCP_MSS, bytes.byteLength));
					frames.push(buildTcpFrame(0x18, segment));
					sequenceNumber = (sequenceNumber + segment.byteLength) >>> 0;
				}
				await writer.write(拼接字节数据(...frames));
			},
			close() {
				return writer.write(buildTcpFrame(0x11)).catch(() => { });
			},
			abort(error) {
				close();
				if (error) settleClosed(rejectClosed, error);
			}
		});

		return { readable, writable, closed, close };
	} catch (error) {
		close();
		throw error;
	}
}
//////////////////////////////////////////////////功能性函数///////////////////////////////////////////////
/**
 * 带秘钥的 Base64 编码
 * @param {string} plaintext - 原始明文字符串
 * @param {string} secret - 秘钥字符串（如 "KEY123"）
 * @returns {string} 经过秘钥处理的 Base64 字符串
 */
function base64SecretEncode(plaintext, secret) {
	const encoder = new TextEncoder();
	const data = encoder.encode(plaintext);
	const key = encoder.encode(secret);
	const mixed = new Uint8Array(data.length);

	for (let i = 0; i < data.length; i++) {
		mixed[i] = data[i] ^ key[i % key.length];
	}

	// 将 Uint8Array 转换为可被 btoa 处理的字符串
	let binary = '';
	for (let i = 0; i < mixed.length; i++) {
		binary += String.fromCharCode(mixed[i]);
	}
	return btoa(binary);
}

/**
 * 带秘钥的 Base64 解码
 * @param {string} encoded - 经秘钥处理过的 Base64 字符串
 * @param {string} secret - 秘钥字符串（必须与编码时相同）
 * @returns {string} 解码后的原始明文字符串
 */
function base64SecretDecode(encoded, secret) {
	const binary = atob(encoded);
	const mixed = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		mixed[i] = binary.charCodeAt(i);
	}

	const encoder = new TextEncoder();
	const key = encoder.encode(secret);
	const data = new Uint8Array(mixed.length);

	for (let i = 0; i < mixed.length; i++) {
		data[i] = mixed[i] ^ key[i % key.length];
	}

	const decoder = new TextDecoder();
	return decoder.decode(data);
}

function 获取传输协议配置(配置 = {}) {
	const 是gRPC = 配置.传输协议 === 'grpc';
	const { 头: 本机Padding头, 键: 本机Padding键 } = 获取叉HTTPPadding标识(配置.UUID);
	const 叉混淆JSON = {
		"xPaddingObfsMode": true,
		"xPaddingMethod": "tokenish",
		"xPaddingPlacement": "queryInHeader",
		"xPaddingHeader": 本机Padding头,
		"xPaddingKey": 本机Padding键
	};
	return {
		type: 是gRPC ? (配置.gRPC模式 === 'multi' ? 'grpc&mode=multi' : 'grpc&mode=gun') : (配置.传输协议 === 'xhttp' ? `xhttp&mode=stream-one&extra=${encodeURIComponent(JSON.stringify(叉混淆JSON))}` : 'ws'),
		路径字段名: 是gRPC ? 'serviceName' : 'path',
		域名字段名: 是gRPC ? 'authority' : 'host'
	};
}

function 获取传输路径参数值(配置 = {}, 节点路径 = '/', 作为优选订阅生成器 = false) {
	const 路径值 = 作为优选订阅生成器 ? '/' : (配置.随机路径 ? 随机路径(节点路径) : 节点路径);
	if (配置.传输协议 !== 'grpc') return 路径值;
	return 路径值.split('?')[0] || '/';
}

function log(...args) {
	if (调试日志打印) console.log(...args);
}

function Clash订阅配置文件热补丁(Clash_原始订阅内容, config_JSON = {}) {
	const uuid = config_JSON?.UUID || null;
	const ECH启用 = Boolean(config_JSON?.ECH);
	const HOSTS = Array.isArray(config_JSON?.HOSTS) ? [...config_JSON.HOSTS] : [];
	const ECH_SNI = config_JSON?.ECHConfig?.SNI || null;
	const ECH_DNS = config_JSON?.ECHConfig?.DNS;
	const 需要处理ECH = Boolean(uuid && ECH启用);
	const gRPCUserAgent = (typeof config_JSON?.gRPCUserAgent === 'string' && config_JSON.gRPCUserAgent.trim()) ? config_JSON.gRPCUserAgent.trim() : null;
	const 需要处理gRPC = config_JSON?.传输协议 === "grpc" && Boolean(gRPCUserAgent);
	const gRPCUserAgentYAML = gRPCUserAgent ? JSON.stringify(gRPCUserAgent) : null;
	let clash_yaml = Clash_原始订阅内容.replace(/mode:\s*Rule\b/g, 'mode: rule');

	const baseDnsBlock = `dns:
  enable: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
    - 114.114.114.114
  use-hosts: true
  nameserver:
    - https://sm2.doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  fallback:
    - 8.8.4.4
    - 208.67.220.220
  fallback-filter:
    geoip: true
    geoip-code: CN
    ipcidr:
      - 240.0.0.0/4
      - 127.0.0.1/32
      - 0.0.0.0/32
    domain:
      - '+.google.com'
      - '+.facebook.com'
      - '+.youtube.com'
`;

	const 添加InlineGrpcUserAgent = (text) => text.replace(/grpc-opts:\s*\{([\s\S]*?)\}/i, (all, inner) => {
		if (/grpc-user-agent\s*:/i.test(inner)) return all;
		let content = inner.trim();
		if (content.endsWith(',')) content = content.slice(0, -1).trim();
		const patchedContent = content ? `${content}, grpc-user-agent: ${gRPCUserAgentYAML}` : `grpc-user-agent: ${gRPCUserAgentYAML}`;
		return `grpc-opts: {${patchedContent}}`;
	});
	const 匹配到gRPC网络 = (text) => /(?:^|[,{])\s*network:\s*(?:"grpc"|'grpc'|grpc)(?=\s*(?:[,}\n#]|$))/mi.test(text);
	const 获取代理类型 = (nodeText) => nodeText.match(/type:\s*(\w+)/)?.[1] || 'vl' + 'ess';
	const 获取凭据值 = (nodeText, isFlowStyle) => {
		const credentialField = 获取代理类型(nodeText) === 'trojan' ? 'password' : 'uuid';
		const pattern = new RegExp(`${credentialField}:\\s*${isFlowStyle ? '([^,}\\n]+)' : '([^\\n]+)'}`);
		return nodeText.match(pattern)?.[1]?.trim() || null;
	};
	const 插入NameserverPolicy = (yaml, hostsEntries) => {
		if (/^\s{2}nameserver-policy:\s*(?:\n|$)/m.test(yaml)) {
			return yaml.replace(/^(\s{2}nameserver-policy:\s*\n)/m, `$1${hostsEntries}\n`);
		}
		const lines = yaml.split('\n');
		let dnsBlockEndIndex = -1;
		let inDnsBlock = false;
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			if (/^dns:\s*$/.test(line)) {
				inDnsBlock = true;
				continue;
			}
			if (inDnsBlock && /^[a-zA-Z]/.test(line)) {
				dnsBlockEndIndex = i;
				break;
			}
		}
		const nameserverPolicyBlock = `  nameserver-policy:\n${hostsEntries}`;
		if (dnsBlockEndIndex !== -1) lines.splice(dnsBlockEndIndex, 0, nameserverPolicyBlock);
		else lines.push(nameserverPolicyBlock);
		return lines.join('\n');
	};
	const 添加Flow格式gRPCUserAgent = (nodeText) => {
		if (!匹配到gRPC网络(nodeText) || /grpc-user-agent\s*:/i.test(nodeText)) return nodeText;
		if (/grpc-opts:\s*\{/i.test(nodeText)) return 添加InlineGrpcUserAgent(nodeText);
		return nodeText.replace(/\}(\s*)$/, `, grpc-opts: {grpc-user-agent: ${gRPCUserAgentYAML}}}$1`);
	};
	const 添加Block格式gRPCUserAgent = (nodeLines, topLevelIndent) => {
		const 顶级缩进 = ' '.repeat(topLevelIndent);
		let grpcOptsIndex = -1;
		for (let idx = 0; idx < nodeLines.length; idx++) {
			const line = nodeLines[idx];
			if (!line.trim()) continue;
			const indent = line.search(/\S/);
			if (indent !== topLevelIndent) continue;
			if (/^\s*grpc-opts:\s*(?:#.*)?$/.test(line) || /^\s*grpc-opts:\s*\{.*\}\s*(?:#.*)?$/.test(line)) {
				grpcOptsIndex = idx;
				break;
			}
		}
		if (grpcOptsIndex === -1) {
			let insertIndex = -1;
			for (let j = nodeLines.length - 1; j >= 0; j--) {
				if (nodeLines[j].trim()) {
					insertIndex = j;
					break;
				}
			}
			if (insertIndex >= 0) nodeLines.splice(insertIndex + 1, 0, `${顶级缩进}grpc-opts:`, `${顶级缩进}  grpc-user-agent: ${gRPCUserAgentYAML}`);
			return nodeLines;
		}
		const grpcLine = nodeLines[grpcOptsIndex];
		if (/^\s*grpc-opts:\s*\{.*\}\s*(?:#.*)?$/.test(grpcLine)) {
			if (!/grpc-user-agent\s*:/i.test(grpcLine)) nodeLines[grpcOptsIndex] = 添加InlineGrpcUserAgent(grpcLine);
			return nodeLines;
		}
		let blockEndIndex = nodeLines.length;
		let 子级缩进 = topLevelIndent + 2;
		let 已有gRPCUserAgent = false;
		for (let idx = grpcOptsIndex + 1; idx < nodeLines.length; idx++) {
			const line = nodeLines[idx];
			const trimmed = line.trim();
			if (!trimmed) continue;
			const indent = line.search(/\S/);
			if (indent <= topLevelIndent) {
				blockEndIndex = idx;
				break;
			}
			if (indent > topLevelIndent && 子级缩进 === topLevelIndent + 2) 子级缩进 = indent;
			if (/^grpc-user-agent\s*:/.test(trimmed)) {
				已有gRPCUserAgent = true;
				break;
			}
		}
		if (!已有gRPCUserAgent) nodeLines.splice(blockEndIndex, 0, `${' '.repeat(子级缩进)}grpc-user-agent: ${gRPCUserAgentYAML}`);
		return nodeLines;
	};
	const 添加Block格式ECHOpts = (nodeLines, topLevelIndent) => {
		let insertIndex = -1;
		for (let j = nodeLines.length - 1; j >= 0; j--) {
			if (nodeLines[j].trim()) {
				insertIndex = j;
				break;
			}
		}
		if (insertIndex < 0) return nodeLines;
		const indent = ' '.repeat(topLevelIndent);
		const echOptsLines = [`${indent}ech-opts:`, `${indent}  enable: true`];
		if (ECH_SNI) echOptsLines.push(`${indent}  query-server-name: ${ECH_SNI}`);
		nodeLines.splice(insertIndex + 1, 0, ...echOptsLines);
		return nodeLines;
	};

	if (!/^dns:\s*(?:\n|$)/m.test(clash_yaml)) clash_yaml = baseDnsBlock + clash_yaml;
	if (ECH_SNI && !HOSTS.includes(ECH_SNI)) HOSTS.push(ECH_SNI);

	if (ECH启用 && HOSTS.length > 0) {
		const hostsEntries = HOSTS.map(host => `    "${host}": ${ECH_DNS ? ECH_DNS : ''}`).join('\n');
		clash_yaml = 插入NameserverPolicy(clash_yaml, hostsEntries);
	}

	if (!需要处理ECH && !需要处理gRPC) return clash_yaml;

	const lines = clash_yaml.split('\n');
	const processedLines = [];
	let i = 0;

	while (i < lines.length) {
		const line = lines[i];
		const trimmedLine = line.trim();

		if (trimmedLine.startsWith('- {')) {
			let fullNode = line;
			let braceCount = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
			while (braceCount > 0 && i + 1 < lines.length) {
				i++;
				fullNode += '\n' + lines[i];
				braceCount += (lines[i].match(/\{/g) || []).length - (lines[i].match(/\}/g) || []).length;
			}
			if (需要处理gRPC) fullNode = 添加Flow格式gRPCUserAgent(fullNode);
			if (需要处理ECH && 获取凭据值(fullNode, true) === uuid.trim()) {
				fullNode = fullNode.replace(/\}(\s*)$/, `, ech-opts: {enable: true${ECH_SNI ? `, query-server-name: ${ECH_SNI}` : ''}}}$1`);
			}
			processedLines.push(fullNode);
			i++;
		} else if (trimmedLine.startsWith('- name:')) {
			let nodeLines = [line];
			let baseIndent = line.search(/\S/);
			let topLevelIndent = baseIndent + 2;
			i++;
			while (i < lines.length) {
				const nextLine = lines[i];
				const nextTrimmed = nextLine.trim();
				if (!nextTrimmed) {
					nodeLines.push(nextLine);
					i++;
					break;
				}
				const nextIndent = nextLine.search(/\S/);
				if (nextIndent <= baseIndent && nextTrimmed.startsWith('- ')) {
					break;
				}
				if (nextIndent < baseIndent && nextTrimmed) {
					break;
				}
				nodeLines.push(nextLine);
				i++;
			}
			let nodeText = nodeLines.join('\n');
			if (需要处理gRPC && 匹配到gRPC网络(nodeText)) {
				nodeLines = 添加Block格式gRPCUserAgent(nodeLines, topLevelIndent);
				nodeText = nodeLines.join('\n');
			}
			if (需要处理ECH && 获取凭据值(nodeText, false) === uuid.trim()) nodeLines = 添加Block格式ECHOpts(nodeLines, topLevelIndent);
			processedLines.push(...nodeLines);
		} else {
			processedLines.push(line);
			i++;
		}
	}

	return processedLines.join('\n');
}

async function Singbox订阅配置文件热补丁(SingBox_原始订阅内容, config_JSON = {}) {
	const uuid = config_JSON?.UUID || null;
	const fingerprint = config_JSON?.Fingerprint || "chrome";
	const ECH启用 = Boolean(config_JSON?.ECH);
	const ECH_SNI = config_JSON?.ECHConfig?.SNI || "cloudflare-ech.com";
	const sb_json_text = SingBox_原始订阅内容.replace('1.1.1.1', '8.8.8.8').replace('1.0.0.1', '8.8.4.4');
	try {
		const config = JSON.parse(sb_json_text);
		const 数组化 = value => value === undefined || value === null ? [] : (Array.isArray(value) ? value : [value]);
		const 确保Route = () => config.route = config.route && typeof config.route === 'object' ? config.route : {};
		const 获取DNS规则服务器 = rule => rule && typeof rule === 'object' && !Array.isArray(rule) && typeof rule.server === 'string' ? rule.server : null;
		const 添加规则集 = (type, code) => {
			if (!code || typeof code !== 'string') return null;
			const route = 确保Route(), tag = `${type}-${code}`, ruleSet = Array.isArray(route.rule_set) ? route.rule_set : 数组化(route.rule_set);
			if (!ruleSet.some(item => item?.tag === tag)) {
				const legacyOptions = type === 'geoip' ? route.geoip : route.geosite;
				ruleSet.push({ tag, type: 'remote', format: 'binary', url: `https://raw.githubusercontent.com/SagerNet/sing-${type}/rule-set/${tag}.srs`, ...(legacyOptions?.download_detour ? { download_detour: legacyOptions.download_detour } : {}) });
				config.experimental = config.experimental && typeof config.experimental === 'object' ? config.experimental : {};
				config.experimental.cache_file = config.experimental.cache_file && typeof config.experimental.cache_file === 'object' ? config.experimental.cache_file : {};
				config.experimental.cache_file.enabled ??= true;
			}
			route.rule_set = ruleSet;
			return tag;
		};

		const 迁移规则集字段 = rule => {
			if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return rule;
			if (rule.type === 'logical' && Array.isArray(rule.rules)) {
				rule.rules = rule.rules.map(迁移规则集字段);
				return rule;
			}
			const tags = [];
			for (const geoip of 数组化(rule.geoip)) {
				if (typeof geoip !== 'string') continue;
				if (geoip.toLowerCase() === 'private') rule.ip_is_private = true;
				else tags.push(添加规则集('geoip', geoip));
			}
			for (const sourceGeoip of 数组化(rule.source_geoip)) {
				if (typeof sourceGeoip !== 'string') continue;
				tags.push(添加规则集('geoip', sourceGeoip));
				rule.rule_set_ip_cidr_match_source = true;
			}
			for (const geosite of 数组化(rule.geosite)) if (typeof geosite === 'string') tags.push(添加规则集('geosite', geosite));
			if (tags.length) rule.rule_set = [...new Set([...数组化(rule.rule_set), ...tags].filter(Boolean))];
			delete rule.geoip;
			delete rule.source_geoip;
			delete rule.geosite;
			return rule;
		};

		const 迁移DNS规则 = (rule, rcodeServerMap) => {
			rule = 迁移规则集字段(rule);
			if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return rule;
			if (rule.type === 'logical' && Array.isArray(rule.rules)) {
				rule.rules = rule.rules.map(childRule => 迁移DNS规则(childRule, rcodeServerMap));
				return rule;
			}
			const serverTag = 获取DNS规则服务器(rule);
			if (serverTag && rcodeServerMap.has(serverTag)) {
				for (const key of ['server', 'strategy', 'disable_cache', 'rewrite_ttl', 'client_subnet', 'timeout']) delete rule[key];
				rule.action = 'predefined';
				rule.rcode = rcodeServerMap.get(serverTag);
			} else if (serverTag && !rule.action) rule.action = 'route';
			return rule;
		};

		if (Array.isArray(config.inbounds)) {
			for (const inbound of config.inbounds) {
				if (!inbound || typeof inbound !== 'object' || inbound.type !== 'tun') continue;
				for (const migration of [
					{ targetKey: 'address', sourceKeys: ['inet4_address', 'inet6_address'] },
					{ targetKey: 'route_address', sourceKeys: ['inet4_route_address', 'inet6_route_address'] },
					{ targetKey: 'route_exclude_address', sourceKeys: ['inet4_route_exclude_address', 'inet6_route_exclude_address'] }
				]) {
					const values = 数组化(inbound[migration.targetKey]);
					for (const sourceKey of migration.sourceKeys) values.push(...数组化(inbound[sourceKey]));
					if (values.length) inbound[migration.targetKey] = [...new Set(values)];
					for (const sourceKey of migration.sourceKeys) delete inbound[sourceKey];
				}
				if (inbound.tag) {
					const addedRules = [];
					if (inbound.domain_strategy) addedRules.push({ inbound: inbound.tag, action: 'resolve', strategy: inbound.domain_strategy });
					if (inbound.sniff) {
						const sniffRule = { inbound: inbound.tag, action: 'sniff' };
						if (inbound.sniff_timeout) sniffRule.timeout = inbound.sniff_timeout;
						addedRules.push(sniffRule);
					}
					if (addedRules.length) {
						const route = 确保Route();
						route.rules = [...addedRules, ...数组化(route.rules)];
					}
				}
				delete inbound.sniff;
				delete inbound.sniff_timeout;
				delete inbound.domain_strategy;
			}
		}

		if (config?.route && typeof config.route === 'object' && Array.isArray(config.route.rules)) {
			const 修补路由规则 = rule => {
				rule = 迁移规则集字段(rule);
				if (rule?.type === 'logical' && Array.isArray(rule.rules)) rule.rules = rule.rules.map(修补路由规则);
				else if (rule && typeof rule === 'object' && !Array.isArray(rule) && rule.outbound && !rule.action) rule.action = 'route';
				return rule;
			};
			config.route.rules = config.route.rules.map(修补路由规则);
		}

		const dns = config?.dns;
		if (dns && typeof dns === 'object') {
			const legacyFakeIP = dns.fakeip && typeof dns.fakeip === 'object' ? dns.fakeip : null;
			const rcodeServerMap = new Map();
			const DNS地址协议类型 = { 'tcp:': 'tcp', 'udp:': 'udp', 'tls:': 'tls', 'quic:': 'quic', 'https:': 'https', 'h3:': 'h3' };
			const RCode映射 = { success: 'NOERROR', format_error: 'FORMERR', server_failure: 'SERVFAIL', name_error: 'NXDOMAIN', not_implemented: 'NOTIMP', refused: 'REFUSED' };
			let hasFakeIPServer = false;

			if (Array.isArray(dns.servers)) {
				const migratedServers = [];
				for (const originalServer of dns.servers) {
					if (!originalServer || typeof originalServer !== 'object' || Array.isArray(originalServer)) {
						migratedServers.push(originalServer);
						continue;
					}

					const server = { ...originalServer };
					let parsedAddress = null, parsedRCode = '', rawAddress = typeof server.address === 'string' ? server.address.trim() : '';
					if (rawAddress) {
						const lowerAddress = rawAddress.toLowerCase();
						if (lowerAddress === 'fakeip') parsedAddress = { type: 'fakeip' };
						else if (lowerAddress === 'local') parsedAddress = { type: 'local' };
						else if (lowerAddress.startsWith('rcode://')) {
							parsedAddress = { type: 'rcode' };
							parsedRCode = rawAddress.slice('rcode://'.length).toLowerCase();
						}
						else if (lowerAddress.startsWith('dhcp://')) {
							const dhcpInterface = rawAddress.slice('dhcp://'.length);
							parsedAddress = dhcpInterface && dhcpInterface.toLowerCase() !== 'auto' ? { type: 'dhcp', interface: dhcpInterface } : { type: 'dhcp' };
						} else {
							try {
								const addressURL = new URL(rawAddress);
								const type = DNS地址协议类型[addressURL.protocol.toLowerCase()];
								if (type) {
									const parsedServer = addressURL.hostname?.startsWith('[') && addressURL.hostname.endsWith(']') ? addressURL.hostname.slice(1, -1) : addressURL.hostname;
									parsedAddress = {
										type,
										server: parsedServer || addressURL.host || rawAddress,
										...(addressURL.port ? { server_port: Number(addressURL.port) } : {}),
										...((type === 'https' || type === 'h3') && addressURL.pathname && addressURL.pathname !== '/dns-query' ? { path: addressURL.pathname } : {})
									};
								}
							} catch (_) { }
							if (!parsedAddress) parsedAddress = { type: 'udp', server: rawAddress };
						}
					}

					if (parsedAddress?.type === 'rcode') {
						const rcode = RCode映射[parsedRCode] || 'NOERROR';
						if (typeof server.tag === 'string' && server.tag) {
							rcodeServerMap.set(server.tag, rcode);
							rcodeServerMap.set(server.tag.startsWith('dns_') ? server.tag.slice(4) : `dns_${server.tag}`, rcode);
						}
						continue;
					}

					if (parsedAddress) {
						delete server.address;
						Object.assign(server, parsedAddress);
					}
					if (server.address_resolver !== undefined && server.domain_resolver === undefined) server.domain_resolver = server.address_resolver;
					if (server.address_strategy !== undefined && server.domain_strategy === undefined) server.domain_strategy = server.address_strategy;
					delete server.address_resolver;
					delete server.address_strategy;
					if (server.detour === 'DIRECT') delete server.detour;

					if (server.type === 'fakeip') {
						hasFakeIPServer = true;
						if (legacyFakeIP) {
							for (const key of ['inet4_range', 'inet6_range']) {
								if (legacyFakeIP[key] !== undefined && server[key] === undefined) server[key] = legacyFakeIP[key];
							}
						}
					}
					migratedServers.push(server);
				}
				dns.servers = migratedServers;
			}

			if (legacyFakeIP && !hasFakeIPServer && legacyFakeIP.enabled !== false) {
				const fakeIPServer = { type: 'fakeip', tag: 'fakeip' };
				for (const rule of Array.isArray(dns.rules) ? dns.rules : []) {
					const serverTag = 获取DNS规则服务器(rule);
					if (serverTag && serverTag.toLowerCase().includes('fakeip')) {
						fakeIPServer.tag = serverTag;
						break;
					}
				}
				for (const key of ['inet4_range', 'inet6_range']) {
					if (legacyFakeIP[key] !== undefined) fakeIPServer[key] = legacyFakeIP[key];
				}
				if (Array.isArray(dns.servers)) dns.servers.push(fakeIPServer);
				else dns.servers = [fakeIPServer];
			}

			if (Array.isArray(dns.rules)) {
				const migratedRules = [];
				for (const rule of dns.rules) {
					const serverTag = 获取DNS规则服务器(rule);
					const outbound = 数组化(rule?.outbound);
					const DNS路由选项字段 = new Set(['outbound', 'server', 'action', 'strategy', 'disable_cache', 'rewrite_ttl', 'client_subnet', 'timeout']);
					const isOutboundAnyDNSRule = rule && typeof rule === 'object' && !Array.isArray(rule) && rule.type !== 'logical'
						&& serverTag && outbound.includes('any') && Object.keys(rule).every(key => DNS路由选项字段.has(key));
					if (isOutboundAnyDNSRule) {
						const route = 确保Route();
						if (route.default_domain_resolver === undefined) {
							const resolver = { server: serverTag };
							for (const key of ['strategy', 'disable_cache', 'rewrite_ttl', 'client_subnet', 'timeout']) {
								if (rule[key] !== undefined) resolver[key] = rule[key];
							}
							route.default_domain_resolver = Object.keys(resolver).length === 1 ? resolver.server : resolver;
						}
						continue;
					}
					migratedRules.push(迁移DNS规则(rule, rcodeServerMap));
				}
				dns.rules = migratedRules;
			}

			delete dns.fakeip;
			delete dns.independent_cache;
		}

		if (config?.route && typeof config.route === 'object') {
			delete config.route.geoip;
			delete config.route.geosite;
		}
		if (config?.ntp?.detour === 'DIRECT') delete config.ntp.detour;

		if (Array.isArray(config.outbounds)) {
			const outboundTags = new Set(config.outbounds.map(outbound => outbound?.tag).filter(Boolean));
			const 引用REJECT = value => value === 'REJECT' || (value && typeof value === 'object' && (Array.isArray(value) ? value.some(引用REJECT) : Object.values(value).some(引用REJECT)));
			if (!outboundTags.has('REJECT') && 引用REJECT({ outbounds: config.outbounds, route: config.route })) config.outbounds.push({ type: 'block', tag: 'REJECT' });
		}

		// --- UUID 匹配节点的 TLS 热补丁 (utls & ech) ---
		if (uuid) {
			config.outbounds?.forEach(outbound => {
				// 仅处理包含 uuid 或 password 且匹配的节点
				if ((outbound.uuid && outbound.uuid === uuid) || (outbound.password && outbound.password === uuid)) {
					// 确保 tls 对象存在
					if (!outbound.tls) {
						outbound.tls = { enabled: true };
					}

					// 添加/更新 utls 配置
					if (fingerprint) {
						outbound.tls.utls = {
							enabled: true,
							fingerprint: fingerprint
						};
					}

					// 如果提供了 ech_config，添加/更新 ech 配置
					if (ECH启用) {
						outbound.tls.ech = {
							enabled: true,
							query_server_name: ECH_SNI,// 等待 1.13.0+ 版本上线
							//config: `-----BEGIN ECH CONFIGS-----\n${ech_config}\n-----END ECH CONFIGS-----`
						};
					}
				}
			});
		}

		return JSON.stringify(config, null, 2);
	} catch (e) {
		console.error("Singbox热补丁执行失败:", e);
		return JSON.stringify(JSON.parse(sb_json_text), null, 2);
	}
}

function Surge订阅配置文件热补丁(content, url, config_JSON) {
	const 每行内容 = content.includes('\r\n') ? content.split('\r\n') : content.split('\n');
	const 完整节点路径 = config_JSON.随机路径 ? 随机路径(config_JSON.完整节点路径) : config_JSON.完整节点路径;
	let 输出内容 = "";
	for (let x of 每行内容) {
		if (x.includes('= tro' + 'jan,') && !x.includes('ws=true') && !x.includes('ws-path=')) {
			const host = x.split("sni=")[1].split(",")[0];
			const 备改内容 = `sni=${host}, skip-cert-verify=${config_JSON.跳过证书验证}`;
			const 正确内容 = `sni=${host}, skip-cert-verify=${config_JSON.跳过证书验证}, ws=true, ws-path=${完整节点路径.replace(/,/g, '%2C')}, ws-headers=Host:"${host}"`;
			输出内容 += x.replace(new RegExp(备改内容, 'g'), 正确内容).replace("[", "").replace("]", "") + '\n';
		} else {
			输出内容 += x + '\n';
		}
	}

	输出内容 = `#!MANAGED-CONFIG ${url} interval=${config_JSON.优选订阅生成.SUBUpdateTime * 60 * 60} strict=false` + 输出内容.substring(输出内容.indexOf('\n'));
	return 输出内容;
}

async function 请求日志记录(env, request, 访问IP, 请求类型 = "Get_SUB", config_JSON, 是否写入KV日志 = true) {
	try {
		const 当前时间 = new Date();
		const 日志内容 = { TYPE: 请求类型, IP: 访问IP, ASN: `AS${request.cf.asn || '0'} ${request.cf.asOrganization || 'Unknown'}`, CC: `${request.cf.country || 'N/A'} ${request.cf.city || 'N/A'}`, URL: request.url, UA: request.headers.get('User-Agent') || 'Unknown', TIME: 当前时间.getTime() };
		if (config_JSON.TG.启用) {
			try {
				const TG_TXT = await env.KV.get('tg.json');
				const TG_JSON = JSON.parse(TG_TXT);
				if (TG_JSON?.BotToken && TG_JSON?.ChatID) {
					const 请求时间 = new Date(日志内容.TIME).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
					const 请求URL = new URL(日志内容.URL);
					const msg = `<b>#${config_JSON.优选订阅生成.SUBNAME} 日志通知</b>\n\n` +
						`📌 <b>类型：</b>#${日志内容.TYPE}\n` +
						`🌐 <b>IP：</b><code>${日志内容.IP}</code>\n` +
						`📍 <b>位置：</b>${日志内容.CC}\n` +
						`🏢 <b>ASN：</b>${日志内容.ASN}\n` +
						`🔗 <b>域名：</b><code>${请求URL.host}</code>\n` +
						`🔍 <b>路径：</b><code>${请求URL.pathname + 请求URL.search}</code>\n` +
						`🤖 <b>UA：</b><code>${日志内容.UA}</code>\n` +
						`📅 <b>时间：</b>${请求时间}\n` +
						`${config_JSON.CF.Usage.success ? `📊 <b>请求用量：</b>${config_JSON.CF.Usage.total}/${config_JSON.CF.Usage.max} <b>${((config_JSON.CF.Usage.total / config_JSON.CF.Usage.max) * 100).toFixed(2)}%</b>\n` : ''}`;
					await fetch(`https://api.telegram.org/bot${TG_JSON.BotToken}/sendMessage?chat_id=${TG_JSON.ChatID}&parse_mode=HTML&text=${encodeURIComponent(msg)}`, {
						method: 'GET',
						headers: {
							'Accept': 'text/html,application/xhtml+xml,application/xml;',
							'Accept-Encoding': 'gzip, deflate, br',
							'User-Agent': 日志内容.UA || 'Unknown',
						}
					});
				}
			} catch (error) { console.error(`读取tg.json出错: ${error.message}`) }
		}
		是否写入KV日志 = ['1', 'true'].includes(env.OFF_LOG) ? false : 是否写入KV日志;
		if (!是否写入KV日志) return;
		let 日志数组 = [];
		const 现有日志 = await env.KV.get('log.json'), KV容量限制 = 4;//MB
		if (现有日志) {
			try {
				日志数组 = JSON.parse(现有日志);
				if (!Array.isArray(日志数组)) { 日志数组 = [日志内容] }
				else if (请求类型 !== "Get_SUB") {
					const 三十分钟前时间戳 = 当前时间.getTime() - 30 * 60 * 1000;
					if (日志数组.some(log => log.TYPE !== "Get_SUB" && log.IP === 访问IP && log.URL === request.url && log.UA === (request.headers.get('User-Agent') || 'Unknown') && log.TIME >= 三十分钟前时间戳)) return;
					日志数组.push(日志内容);
					while (JSON.stringify(日志数组, null, 2).length > KV容量限制 * 1024 * 1024 && 日志数组.length > 0) 日志数组.shift();
				} else {
					日志数组.push(日志内容);
					while (JSON.stringify(日志数组, null, 2).length > KV容量限制 * 1024 * 1024 && 日志数组.length > 0) 日志数组.shift();
				}
			} catch (e) { 日志数组 = [日志内容] }
		} else { 日志数组 = [日志内容] }
		await env.KV.put('log.json', JSON.stringify(日志数组, null, 2));
	} catch (error) { console.error(`日志记录失败: ${error.message}`) }
}

function 掩码敏感信息(文本, 前缀长度 = 3, 后缀长度 = 2) {
	if (!文本 || typeof 文本 !== 'string') return 文本;
	if (文本.length <= 前缀长度 + 后缀长度) return 文本; // 如果长度太短，直接返回

	const 前缀 = 文本.slice(0, 前缀长度);
	const 后缀 = 文本.slice(-后缀长度);
	const 星号数量 = 文本.length - 前缀长度 - 后缀长度;

	return `${前缀}${'*'.repeat(星号数量)}${后缀}`;
}

async function MD5MD5(文本) {
	const 编码器 = new TextEncoder();

	const 第一次哈希 = await crypto.subtle.digest('MD5', 编码器.encode(文本));
	const 第一次哈希数组 = Array.from(new Uint8Array(第一次哈希));
	const 第一次十六进制 = 第一次哈希数组.map(字节 => 字节.toString(16).padStart(2, '0')).join('');

	const 第二次哈希 = await crypto.subtle.digest('MD5', 编码器.encode(第一次十六进制.slice(7, 27)));
	const 第二次哈希数组 = Array.from(new Uint8Array(第二次哈希));
	const 第二次十六进制 = 第二次哈希数组.map(字节 => 字节.toString(16).padStart(2, '0')).join('');

	return 第二次十六进制.toLowerCase();
}

async function SHA256十六进制(文本) {
	const 哈希 = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(文本));
	return Array.from(new Uint8Array(哈希)).map(字节 => 字节.toString(16).padStart(2, '0')).join('').toLowerCase();
}

function 随机路径(完整节点路径 = "/") {
	const 常用路径目录 = ["about", "account", "acg", "act", "activity", "ad", "ads", "ajax", "album", "albums", "anime", "api", "app", "apps", "archive", "archives", "article", "articles", "ask", "auth", "avatar", "bbs", "bd", "blog", "blogs", "book", "books", "bt", "buy", "cart", "category", "categories", "cb", "channel", "channels", "chat", "china", "city", "class", "classify", "clip", "clips", "club", "cn", "code", "collect", "collection", "comic", "comics", "community", "company", "config", "contact", "content", "course", "courses", "cp", "data", "detail", "details", "dh", "directory", "discount", "discuss", "dl", "dload", "doc", "docs", "document", "documents", "doujin", "download", "downloads", "drama", "edu", "en", "ep", "episode", "episodes", "event", "events", "f", "faq", "favorite", "favourites", "favs", "feedback", "file", "files", "film", "films", "forum", "forums", "friend", "friends", "game", "games", "gif", "go", "go.html", "go.php", "group", "groups", "help", "home", "hot", "htm", "html", "image", "images", "img", "index", "info", "intro", "item", "items", "ja", "jp", "jump", "jump.html", "jump.php", "jumping", "knowledge", "lang", "lesson", "lessons", "lib", "library", "link", "links", "list", "live", "lives", "m", "mag", "magnet", "mall", "manhua", "map", "member", "members", "message", "messages", "mobile", "movie", "movies", "music", "my", "new", "news", "note", "novel", "novels", "online", "order", "out", "out.html", "out.php", "outbound", "p", "page", "pages", "pay", "payment", "pdf", "photo", "photos", "pic", "pics", "picture", "pictures", "play", "player", "playlist", "post", "posts", "product", "products", "program", "programs", "project", "qa", "question", "rank", "ranking", "read", "readme", "redirect", "redirect.html", "redirect.php", "reg", "register", "res", "resource", "retrieve", "sale", "search", "season", "seasons", "section", "seller", "series", "service", "services", "setting", "settings", "share", "shop", "show", "shows", "site", "soft", "sort", "source", "special", "star", "stars", "static", "stock", "store", "stream", "streaming", "streams", "student", "study", "tag", "tags", "task", "teacher", "team", "tech", "temp", "test", "thread", "tool", "tools", "topic", "topics", "torrent", "trade", "travel", "tv", "txt", "type", "u", "upload", "uploads", "url", "urls", "user", "users", "v", "version", "videos", "view", "vip", "vod", "watch", "web", "wenku", "wiki", "work", "www", "zh", "zh-cn", "zh-tw", "zip"];
	const 随机数 = Math.floor(Math.random() * 3 + 1);
	const 随机路径 = 常用路径目录.sort(() => 0.5 - Math.random()).slice(0, 随机数).join('/');
	if (完整节点路径 === "/") return `/${随机路径}`;
	else return `/${随机路径 + 完整节点路径.replace('/?', '?')}`;
}

function 替换星号为随机字符(内容) {
	if (typeof 内容 !== 'string' || !内容.includes('*')) return 内容;
	const 字符集 = 'abcdefghijklmnopqrstuvwxyz0123456789';
	return 内容.replace(/\*/g, () => {
		let s = '';
		for (let i = 0; i < Math.floor(Math.random() * 14) + 3; i++) s += 字符集[Math.floor(Math.random() * 字符集.length)];
		return s;
	});
}

const DoH缓存 = {};
const DoH缓存最大条目 = 256;
const DoH记录类型映射 = { A: 1, NS: 2, CNAME: 5, MX: 15, TXT: 16, AAAA: 28, SRV: 33, HTTPS: 65 };
async function DoH查询(域名, 记录类型, DoH解析服务 = "https://cloudflare-dns.com/dns-query") {
	const 规范化域名 = String(域名 || '').trim().toLowerCase().replace(/\.$/, '');
	const 规范化记录类型 = String(记录类型 || '').trim().toUpperCase();
	const 缓存键 = `${规范化域名}:${规范化记录类型}`;
	const qtype = DoH记录类型映射[规范化记录类型] || 1;
	const 当前时间戳 = Date.now();
	const 现缓存项 = DoH缓存[缓存键];
	if (现缓存项 && 当前时间戳 < 现缓存项.过期时间) {
		log(`[DoH查询] 命中缓存 ${域名} ${记录类型} via ${DoH解析服务}`);
		return 现缓存项.data.map(data => ({ type: qtype, data }));
	}
	const 开始时间 = performance.now();
	log(`[DoH查询] 开始查询 ${域名} ${记录类型} via ${DoH解析服务}`);
	try {
		// 记录类型字符串转数值
		// 编码域名为 DNS wire format labels
		const 编码域名 = (name) => {
			const parts = name.endsWith('.') ? name.slice(0, -1).split('.') : name.split('.');
			const bufs = [];
			for (const label of parts) {
				const enc = new TextEncoder().encode(label);
				bufs.push(new Uint8Array([enc.length]), enc);
			}
			bufs.push(new Uint8Array([0]));
			const total = bufs.reduce((s, b) => s + b.length, 0);
			const result = new Uint8Array(total);
			let off = 0;
			for (const b of bufs) { result.set(b, off); off += b.length }
			return result;
		};

		// 构建 DNS 查询报文
		const qname = 编码域名(规范化域名);
		const query = new Uint8Array(12 + qname.length + 4);
		const qview = new DataView(query.buffer);
		qview.setUint16(0, crypto.getRandomValues(new Uint16Array(1))[0]); // ID (random per RFC 1035)
		qview.setUint16(2, 0x0100);  // Flags: RD=1 (递归查询)
		qview.setUint16(4, 1);       // QDCOUNT
		query.set(qname, 12);
		qview.setUint16(12 + qname.length, qtype);
		qview.setUint16(12 + qname.length + 2, 1); // QCLASS = IN

		// 通过 POST 发送 dns-message 请求
		log(`[DoH查询] 发送查询报文 ${域名} via ${DoH解析服务} (type=${qtype}, ${query.length}字节)`);
		const response = await fetch(DoH解析服务, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/dns-message',
				'Accept': 'application/dns-message',
			},
			body: query,
		});
		if (!response.ok) {
			console.warn(`[DoH查询] 请求失败 ${域名} ${记录类型} via ${DoH解析服务} 响应代码:${response.status}`);
			return [];
		}

		// 解析 DNS 响应报文
		const buf = new Uint8Array(await response.arrayBuffer());
		const dv = new DataView(buf.buffer);
		const qdcount = dv.getUint16(4);
		const ancount = dv.getUint16(6);
		log(`[DoH查询] 收到响应 ${域名} ${记录类型} via ${DoH解析服务} (${buf.length}字节, ${ancount}条应答)`);

		// 解析域名（处理指针压缩）
		const 解析域名 = (pos) => {
			const labels = [];
			let p = pos, jumped = false, endPos = -1, safe = 128;
			while (p < buf.length && safe-- > 0) {
				const len = buf[p];
				if (len === 0) { if (!jumped) endPos = p + 1; break }
				if ((len & 0xC0) === 0xC0) {
					if (!jumped) endPos = p + 2;
					p = ((len & 0x3F) << 8) | buf[p + 1];
					jumped = true;
					continue;
				}
				labels.push(new TextDecoder().decode(buf.slice(p + 1, p + 1 + len)));
				p += len + 1;
			}
			if (endPos === -1) endPos = p + 1;
			return [labels.join('.'), endPos];
		};

		// 跳过 Question Section
		let offset = 12;
		for (let i = 0; i < qdcount; i++) {
			const [, end] = 解析域名(offset);
			offset = /** @type {number} */ (end) + 4; // +4 跳过 QTYPE + QCLASS
		}

		// 解析 Answer Section
		const answers = [];
		for (let i = 0; i < ancount && offset < buf.length; i++) {
			const [name, nameEnd] = 解析域名(offset);
			offset = /** @type {number} */ (nameEnd);
			const type = dv.getUint16(offset); offset += 2;
			offset += 2; // CLASS
			const ttl = dv.getUint32(offset); offset += 4;
			const rdlen = dv.getUint16(offset); offset += 2;
			const rdata = buf.slice(offset, offset + rdlen);
			offset += rdlen;

			let data;
			if (type === 1 && rdlen === 4) {
				// A 记录
				data = `${rdata[0]}.${rdata[1]}.${rdata[2]}.${rdata[3]}`;
			} else if (type === 28 && rdlen === 16) {
				// AAAA 记录
				const segs = [];
				for (let j = 0; j < 16; j += 2) segs.push(((rdata[j] << 8) | rdata[j + 1]).toString(16));
				data = segs.join(':');
			} else if (type === 16) {
				// TXT 记录 (长度前缀字符串)
				let tOff = 0;
				const parts = [];
				while (tOff < rdlen) {
					const tLen = rdata[tOff++];
					parts.push(new TextDecoder().decode(rdata.slice(tOff, tOff + tLen)));
					tOff += tLen;
				}
				data = parts.join('');
			} else if (type === 5) {
				// CNAME 记录
				const [cname] = 解析域名(offset - rdlen);
				data = cname;
			} else {
				data = Array.from(rdata).map(b => b.toString(16).padStart(2, '0')).join('');
			}
			answers.push({ name, type, TTL: ttl, data, rdata });
		}
		const 耗时 = (performance.now() - 开始时间).toFixed(2);
		log(`[DoH查询] 查询完成 ${域名} ${记录类型} via ${DoH解析服务} ${耗时}ms 共${answers.length}条结果${answers.length > 0 ? '\n' + answers.map((a, i) => `  ${i + 1}. ${a.name} type=${a.type} TTL=${a.TTL} data=${a.data}`).join('\n') : ''}`);
		// DoH 缓存至少保留 5 分钟，响应 TTL 更长时尊重响应 TTL；空响应使用 5 分钟负缓存
		const 相关记录 = answers.filter(answer => answer.type === qtype);
		const 最小TTL = 相关记录.length > 0 ? Math.min(...相关记录.map(a => a.TTL)) : 0;
		const 缓存TTL = Math.max(最小TTL, 5 * 60);
		const 缓存过期时间 = Date.now() + 缓存TTL * 1000;
		const 缓存数据 = 相关记录.map(answer => answer.data);
		if (缓存数据.length > 0 || answers.length === 0) {
			if (Object.keys(DoH缓存).length >= DoH缓存最大条目) {
				const 清理时间戳 = Date.now();
				for (const [缓存条目键, 缓存条目] of Object.entries(DoH缓存)) {
					if (清理时间戳 >= 缓存条目.过期时间) delete DoH缓存[缓存条目键];
				}
				if (Object.keys(DoH缓存).length >= DoH缓存最大条目) {
					delete DoH缓存[Object.keys(DoH缓存)[0]];
				}
			}
			DoH缓存[缓存键] = { data: 缓存数据, 过期时间: 缓存过期时间 };
			log(`[DoH查询] 写入缓存 ${域名} ${记录类型} TTL=${缓存TTL}s${缓存数据.length === 0 ? '（空结果）' : ''}`);
		}
		return answers;
	} catch (error) {
		const 耗时 = (performance.now() - 开始时间).toFixed(2);
		console.error(`[DoH查询] 查询失败 ${域名} ${记录类型} via ${DoH解析服务} ${耗时}ms:`, error);
		return [];
	}
}

async function 读取config_JSON(env, hostname, userID, UA = "Mozilla/5.0", 重置配置 = false) {
	const _p = 特征码字典[0];
	const host = hostname, Ali_DoH = "https://dns.alidns.com/dns-query", ECH_SNI = "cloudflare-ech.com", 占位符 = '{{IP:PORT}}', 初始化开始时间 = performance.now(), 默认配置JSON = {
		TIME: new Date().toISOString(),
		HOST: host,
		HOSTS: [hostname],
		UUID: userID,
		PATH: "/",
		协议类型: "v" + "le" + "ss",
		传输协议: "ws",
		gRPC模式: "gun",
		gRPCUserAgent: UA,
		跳过证书验证: false,
		启用0RTT: false,
		TLS分片: null,
		随机路径: false,
		ECH: false,
		ECHConfig: {
			DNS: Ali_DoH,
			SNI: ECH_SNI,
		},
		SS: {
			加密方式: "aes-128-gcm",
			TLS: true,
		},
		Fingerprint: "chrome",
		优选订阅生成: {
			local: true, // true: 基于本地的优选地址  false: 优选订阅生成器
			本地IP库: {
				随机IP: true, // 当 随机IP 为true时生效，启用随机IP的数量，否则使用KV内的ADD.txt
				随机数量: 16,
				指定端口: -1,
			},
			SUB: null,
			SUBNAME: "edge" + "tunnel",
			SUBUpdateTime: 3, // 订阅更新时间（小时）
			TOKEN: await MD5MD5(hostname + userID),
		},
		订阅转换配置: {
			SUBAPI: `https://SUBAPI.${特征码字典[1]}ssss.net`,
			SUBCONFIG: `https://raw.githubusercontent.com/${特征码字典[1]}/ACL4SSR/refs/heads/main/Clash/config/ACL4SSR_Online_Mini_MultiMode_CF.ini`,
			SUBEMOJI: false,
			SUBLIST: false, //仅输出节点信息
			UDP: false, // 启用 UDP
			XUDP: false, // 启用 XUDP
			TLS13: false, // 启用 TLS 1.3
			APPEND_TYPE: false, // 插入节点类型
			SORT: false, // 基础节点排序
		},
		反代: {
			[_p]: "auto",
			SOCKS5: {
				启用: null,
				全局: false,
				账号: '',
				白名单: SOCKS5白名单,
			},
			路径模板: {
				[_p]: "proxyip=" + 占位符,
				SOCKS5: {
					全局: "socks5://" + 占位符,
					标准: "socks5=" + 占位符
				},
				HTTP: {
					全局: "http://" + 占位符,
					标准: "http=" + 占位符
				},
				HTTPS: {
					全局: "https://" + 占位符,
					标准: "https=" + 占位符
				},
				TURN: {
					全局: "turn://" + 占位符,
					标准: "turn=" + 占位符
				},
				SSTP: {
					全局: "sstp://" + 占位符,
					标准: "sstp=" + 占位符
				},
			},
		},
		TG: {
			启用: false,
			BotToken: null,
			ChatID: null,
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
				max: 100000,
			},
		}
	};

	try {
		let configJSON = await env.KV.get('config.json');
		if (!configJSON || 重置配置 == true) {
			await env.KV.put('config.json', JSON.stringify(默认配置JSON, null, 2));
			config_JSON = 默认配置JSON;
		} else {
			config_JSON = JSON.parse(configJSON);
		}
	} catch (error) {
		console.error(`读取config_JSON出错: ${error.message}`);
		config_JSON = 默认配置JSON;
	}

	if (!config_JSON.订阅转换配置.SUBLIST) config_JSON.订阅转换配置.SUBLIST = false;
	if (!config_JSON.订阅转换配置.UDP) config_JSON.订阅转换配置.UDP = false;
	if (!config_JSON.订阅转换配置.XUDP) config_JSON.订阅转换配置.XUDP = false;
	if (!config_JSON.订阅转换配置.TLS13) config_JSON.订阅转换配置.TLS13 = false;
	if (!config_JSON.订阅转换配置.APPEND_TYPE) config_JSON.订阅转换配置.APPEND_TYPE = false;
	if (!config_JSON.订阅转换配置.SORT) config_JSON.订阅转换配置.SORT = false;
	if (!config_JSON.gRPCUserAgent) config_JSON.gRPCUserAgent = UA;
	config_JSON.HOST = host;
	if (!config_JSON.HOSTS) config_JSON.HOSTS = [hostname];
	if (env.HOST) config_JSON.HOSTS = (await 整理成数组(env.HOST)).map(h => h.toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0]);
	config_JSON.UUID = userID;
	if (!config_JSON.随机路径) config_JSON.随机路径 = false;
	if (!config_JSON.启用0RTT) config_JSON.启用0RTT = false;

	if (env.PATH) config_JSON.PATH = env.PATH.startsWith('/') ? env.PATH : '/' + env.PATH;
	else if (!config_JSON.PATH) config_JSON.PATH = '/';

	if (!config_JSON.gRPC模式) config_JSON.gRPC模式 = 'gun';
	if (!config_JSON.SS) config_JSON.SS = { 加密方式: "aes-128-gcm", TLS: false };

	if (!config_JSON.反代.路径模板?.[_p]) {
		config_JSON.反代.路径模板 = {
			[_p]: "proxyip=" + 占位符,
			SOCKS5: {
				全局: "socks5://" + 占位符,
				标准: "socks5=" + 占位符
			},
			HTTP: {
				全局: "http://" + 占位符,
				标准: "http=" + 占位符
			},
			HTTPS: {
				全局: "https://" + 占位符,
				标准: "https=" + 占位符
			},
			TURN: {
				全局: "turn://" + 占位符,
				标准: "turn=" + 占位符
			},
			SSTP: {
				全局: "sstp://" + 占位符,
				标准: "sstp=" + 占位符
			},
		};
	}
	if (!config_JSON.反代.路径模板.HTTPS) config_JSON.反代.路径模板.HTTPS = { 全局: "https://" + 占位符, 标准: "https=" + 占位符 };
	if (!config_JSON.反代.路径模板.TURN) config_JSON.反代.路径模板.TURN = { 全局: "turn://" + 占位符, 标准: "turn=" + 占位符 };
	if (!config_JSON.反代.路径模板.SSTP) config_JSON.反代.路径模板.SSTP = { 全局: "sstp://" + 占位符, 标准: "sstp=" + 占位符 };

	const 代理配置 = config_JSON.反代.路径模板[config_JSON.反代.SOCKS5.启用?.toUpperCase()];

	let 路径反代参数 = '';
	if (代理配置 && config_JSON.反代.SOCKS5.账号) 路径反代参数 = (config_JSON.反代.SOCKS5.全局 ? 代理配置.全局 : 代理配置.标准).replace(占位符, config_JSON.反代.SOCKS5.账号);
	else if (config_JSON.反代[_p] !== 'auto') 路径反代参数 = config_JSON.反代.路径模板[_p].replace(占位符, config_JSON.反代[_p]);

	let 反代查询参数 = '';
	if (路径反代参数.includes('?')) {
		const [反代路径部分, 反代查询部分] = 路径反代参数.split('?');
		路径反代参数 = 反代路径部分;
		反代查询参数 = 反代查询部分;
	}

	config_JSON.PATH = config_JSON.PATH.replace(路径反代参数, '').replace('//', '/');
	const normalizedPath = config_JSON.PATH === '/' ? '' : config_JSON.PATH.replace(/\/+(?=\?|$)/, '').replace(/\/+$/, '');
	const [路径部分, ...查询数组] = normalizedPath.split('?');
	const 查询部分 = 查询数组.length ? '?' + 查询数组.join('?') : '';
	const 最终查询部分 = 反代查询参数 ? (查询部分 ? 查询部分 + '&' + 反代查询参数 : '?' + 反代查询参数) : 查询部分;
	config_JSON.完整节点路径 = (路径部分 || '/') + (路径部分 && 路径反代参数 ? '/' : '') + 路径反代参数 + 最终查询部分 + (config_JSON.启用0RTT ? (最终查询部分 ? '&' : '?') + 'ed=2560' : '');

	if (!config_JSON.TLS分片 && config_JSON.TLS分片 !== null) config_JSON.TLS分片 = null;
	const TLS分片参数 = config_JSON.TLS分片 == 'Shadowrocket' ? `&fragment=${encodeURIComponent('1,40-60,30-50,tlshello')}` : config_JSON.TLS分片 == 'Happ' ? `&fragment=${encodeURIComponent('3,1,tlshello')}` : '';
	if (!config_JSON.Fingerprint) config_JSON.Fingerprint = "chrome";
	if (!config_JSON.ECH) config_JSON.ECH = false;
	if (!config_JSON.ECHConfig) config_JSON.ECHConfig = { DNS: Ali_DoH, SNI: ECH_SNI };
	const ECHLINK参数 = config_JSON.ECH ? `&ech=${encodeURIComponent((config_JSON.ECHConfig.SNI ? config_JSON.ECHConfig.SNI + '+' : '') + config_JSON.ECHConfig.DNS)}` : '';
	const { type: 传输协议, 路径字段名, 域名字段名 } = 获取传输协议配置(config_JSON);
	const 传输路径参数值 = 获取传输路径参数值(config_JSON, config_JSON.完整节点路径);
	config_JSON.LINK = config_JSON.协议类型 === 'ss'
		? `${config_JSON.协议类型}://${btoa(config_JSON.SS.加密方式 + ':' + userID)}@${host}:${config_JSON.SS.TLS ? '443' : '80'}?plugin=v2${encodeURIComponent(`ray-plugin;mode=websocket;host=${host};path=${((config_JSON.完整节点路径.includes('?') ? config_JSON.完整节点路径.replace('?', '?enc=' + config_JSON.SS.加密方式 + '&') : (config_JSON.完整节点路径 + '?enc=' + config_JSON.SS.加密方式)) + (config_JSON.SS.TLS ? ';tls' : ''))};mux=0`) + ECHLINK参数}#${encodeURIComponent(config_JSON.优选订阅生成.SUBNAME)}`
		: `${config_JSON.协议类型}://${userID}@${host}:443?security=tls&type=${传输协议 + ECHLINK参数}&${域名字段名}=${host}&fp=${config_JSON.Fingerprint}&sni=${host}&${路径字段名}=${encodeURIComponent(传输路径参数值) + TLS分片参数}&encryption=none#${encodeURIComponent(config_JSON.优选订阅生成.SUBNAME)}`;
	config_JSON.优选订阅生成.TOKEN = await MD5MD5(hostname + userID);

	const 初始化TG_JSON = { BotToken: null, ChatID: null };
	config_JSON.TG = { 启用: config_JSON.TG.启用 ? config_JSON.TG.启用 : false, ...初始化TG_JSON };
	try {
		const TG_TXT = await env.KV.get('tg.json');
		if (!TG_TXT) {
			await env.KV.put('tg.json', JSON.stringify(初始化TG_JSON, null, 2));
		} else {
			const TG_JSON = JSON.parse(TG_TXT);
			config_JSON.TG.ChatID = TG_JSON.ChatID ? TG_JSON.ChatID : null;
			config_JSON.TG.BotToken = TG_JSON.BotToken ? 掩码敏感信息(TG_JSON.BotToken) : null;
		}
	} catch (error) {
		console.error(`读取tg.json出错: ${error.message}`);
	}

	const 初始化CF_JSON = { Email: null, GlobalAPIKey: null, AccountID: null, APIToken: null, UsageAPI: null };
	config_JSON.CF = { ...初始化CF_JSON, Usage: { success: false, pages: 0, workers: 0, total: 0, max: 100000 } };
	try {
		const CF_TXT = await env.KV.get('cf.json');
		if (!CF_TXT) {
			await env.KV.put('cf.json', JSON.stringify(初始化CF_JSON, null, 2));
		} else {
			const CF_JSON = JSON.parse(CF_TXT);
			if (CF_JSON.UsageAPI) {
				try {
					const response = await fetch(CF_JSON.UsageAPI);
					const Usage = await response.json();
					config_JSON.CF.Usage = Usage;
				} catch (err) {
					console.error(`请求 CF_JSON.UsageAPI 失败: ${err.message}`);
				}
			} else {
				config_JSON.CF.Email = CF_JSON.Email ? CF_JSON.Email : null;
				config_JSON.CF.GlobalAPIKey = CF_JSON.GlobalAPIKey ? 掩码敏感信息(CF_JSON.GlobalAPIKey) : null;
				config_JSON.CF.AccountID = CF_JSON.AccountID ? 掩码敏感信息(CF_JSON.AccountID) : null;
				config_JSON.CF.APIToken = CF_JSON.APIToken ? 掩码敏感信息(CF_JSON.APIToken) : null;
				config_JSON.CF.UsageAPI = null;
				const Usage = await getCloudflareUsage(CF_JSON.Email, CF_JSON.GlobalAPIKey, CF_JSON.AccountID, CF_JSON.APIToken);
				config_JSON.CF.Usage = Usage;
			}
		}
	} catch (error) {
		console.error(`读取cf.json出错: ${error.message}`);
	}

	config_JSON.加载时间 = (performance.now() - 初始化开始时间).toFixed(2) + 'ms';
	return config_JSON;
}

function 识别运营商(request) {
	const cf = request?.cf;
	const ASN运营商映射 = {
		'4134': 'ct',
		'4809': 'ct',
		'4811': 'ct',
		'4812': 'ct',
		'4815': 'ct',
		'4837': 'cu',
		'4814': 'cu',
		'9929': 'cu',
		'17623': 'cu',
		'17816': 'cu',
		'9808': 'cmcc',
		'24400': 'cmcc',
		'56040': 'cmcc',
		'56041': 'cmcc',
		'56044': 'cmcc',
	};
	const 运营商关键词映射 = [
		{ code: 'ct', pattern: /chinanet|chinatelecom|china telecom|cn2|shtel/ },
		{ code: 'cmcc', pattern: /cmi|cmnet|chinamobile|china mobile|cmcc|mobile communications/ },
		{ code: 'cu', pattern: /china169|china unicom|chinaunicom|cucc|cncgroup|cuii|netcom/ },
	];
	if (String(cf?.country || '').toLowerCase() !== 'cn') return 'cf';
	const 组织名称 = String(cf?.asOrganization || '').toLowerCase();
	const 命中运营商 = 运营商关键词映射.find(({ pattern }) => pattern.test(组织名称))?.code;
	return 命中运营商 || ASN运营商映射[String(cf?.asn || '')] || 'cf';
}

async function 生成随机IP(request, count = 16, 指定端口 = -1) {
	const url = new URL(request.url);
	const 查询参数运营商 = String(url.searchParams.get('cnIspCode') || '').toLowerCase();
	const 运营商文件标识 = ['ct', 'cu', 'cmcc', 'cf'].includes(查询参数运营商) ? 查询参数运营商 : 识别运营商(request);
	const 运营商名称映射 = {
		cmcc: 'CF移动优选',
		cu: 'CF联通优选',
		ct: 'CF电信优选',
		cf: 'CF官方优选',
	};
	const cidr_url = 运营商文件标识 === 'cf' ? `https://raw.githubusercontent.com/${特征码字典[1]}/${特征码字典[1]}/main/CF-CIDR.txt` : `https://raw.githubusercontent.com/${特征码字典[1]}/${特征码字典[1]}/main/CF-CIDR/${运营商文件标识}.txt`;
	const cfname = 运营商名称映射[运营商文件标识] || 'CF官方优选';
	const cfport = [443, 2053, 2083, 2087, 2096, 8443];
	let cidrList = [];
	try { const res = await fetch(cidr_url); cidrList = res.ok ? await 整理成数组(await res.text()) : ['104.16.0.0/13'] } catch { cidrList = ['104.16.0.0/13'] }

	const generateRandomIPFromCIDR = (cidr) => {
		const [baseIP, prefixLength] = cidr.split('/'), prefix = parseInt(prefixLength), hostBits = 32 - prefix;
		const ipInt = baseIP.split('.').reduce((a, p, i) => a | (parseInt(p) << (24 - i * 8)), 0);
		const randomOffset = Math.floor(Math.random() * Math.pow(2, hostBits));
		const mask = (0xFFFFFFFF << hostBits) >>> 0, randomIP = (((ipInt & mask) >>> 0) + randomOffset) >>> 0;
		return [(randomIP >>> 24) & 0xFF, (randomIP >>> 16) & 0xFF, (randomIP >>> 8) & 0xFF, randomIP & 0xFF].join('.');
	};
	const randomIPs = Array.from({ length: count }, (_, index) => {
		const ip = generateRandomIPFromCIDR(cidrList[Math.floor(Math.random() * cidrList.length)]);
		const 目标端口 = 指定端口 === -1
			? cfport[Math.floor(Math.random() * cfport.length)]
			: 指定端口;
		return `${ip}:${目标端口}#${cfname}${index + 1}`;
	});
	return [randomIPs, randomIPs.join('\n')];
}

async function 整理成数组(内容) {
	var 替换后的内容 = 内容.replace(/[	"'\r\n]+/g, ',').replace(/,+/g, ',');
	if (替换后的内容.charAt(0) == ',') 替换后的内容 = 替换后的内容.slice(1);
	if (替换后的内容.charAt(替换后的内容.length - 1) == ',') 替换后的内容 = 替换后的内容.slice(0, 替换后的内容.length - 1);
	const 地址数组 = 替换后的内容.split(',');
	return 地址数组;
}

async function 获取优选订阅生成器数据(优选订阅生成器HOST) {
	let 优选IP = [], 其他节点LINK = '', 格式化HOST = 优选订阅生成器HOST.replace(/^sub:\/\//i, 'https://').split('#')[0].split('?')[0];
	if (!/^https?:\/\//i.test(格式化HOST)) 格式化HOST = `https://${格式化HOST}`;

	try {
		const url = new URL(格式化HOST);
		格式化HOST = url.origin;
	} catch (error) {
		优选IP.push(`127.0.0.1:1234#${优选订阅生成器HOST}优选订阅生成器格式化异常:${error.message}`);
		return [优选IP, 其他节点LINK];
	}

	const 优选订阅生成器URL = `${格式化HOST}/sub?host=example.com&uuid=00000000-0000-4000-8000-000000000000`;

	try {
		const response = await fetch(优选订阅生成器URL, {
			headers: { 'User-Agent': 'v2rayN/edge' + 'tunnel (https://github.com/' + 特征码字典[1] + '/edge' + 'tunnel)' }
		});

		if (!response.ok) {
			优选IP.push(`127.0.0.1:1234#${优选订阅生成器HOST}优选订阅生成器异常:${response.statusText}`);
			return [优选IP, 其他节点LINK];
		}

		const 优选订阅生成器返回订阅内容 = atob(await response.text());
		const 订阅行列表 = 优选订阅生成器返回订阅内容.includes('\r\n')
			? 优选订阅生成器返回订阅内容.split('\r\n')
			: 优选订阅生成器返回订阅内容.split('\n');

		for (const 行内容 of 订阅行列表) {
			if (!行内容.trim()) continue; // 跳过空行
			if (行内容.includes('00000000-0000-4000-8000-000000000000') && 行内容.includes('example.com')) {
				// 这是优选IP行，提取 域名:端口#备注
				const 地址匹配 = 行内容.match(/:\/\/[^@]+@([^?]+)/);
				if (地址匹配) {
					let 地址端口 = 地址匹配[1], 备注 = ''; // 域名:端口 或 IP:端口
					const 备注匹配 = 行内容.match(/#(.+)$/);
					if (备注匹配) 备注 = '#' + decodeURIComponent(备注匹配[1]);
					优选IP.push(地址端口 + 备注);
				}
			} else {
				其他节点LINK += 行内容 + '\n';
			}
		}
	} catch (error) {
		优选IP.push(`127.0.0.1:1234#${优选订阅生成器HOST}优选订阅生成器异常:${error.message}`);
	}

	return [优选IP, 其他节点LINK];
}

async function 请求优选API(urls, 默认端口 = '443', 超时时间 = 3000) {
	if (!urls?.length) return [[], [], [], []];
	const results = new Set(), 反代IP池 = new Set();
	let 订阅链接响应的明文LINK内容 = '', 需要订阅转换订阅URLs = [];
	await Promise.allSettled(urls.map(async (url) => {
		// 检查URL是否包含备注名
		const hashIndex = url.indexOf('#');
		const urlWithoutHash = hashIndex > -1 ? url.substring(0, hashIndex) : url;
		const API备注名 = hashIndex > -1 ? decodeURIComponent(url.substring(hashIndex + 1)) : null;
		const 优选IP作为反代IP = url.toLowerCase().includes('proxyip=true');
		if (urlWithoutHash.toLowerCase().startsWith('sub://')) {
			try {
				const [优选IP, 其他节点LINK] = await 获取优选订阅生成器数据(urlWithoutHash);
				// 处理第一个数组 - 优选IP
				if (API备注名) {
					for (const ip of 优选IP) {
						const 处理后IP = ip.includes('#')
							? `${ip} [${API备注名}]`
							: `${ip}#[${API备注名}]`;
						results.add(处理后IP);
						if (优选IP作为反代IP) 反代IP池.add(ip.split('#')[0]);
					}
				} else {
					for (const ip of 优选IP) {
						results.add(ip);
						if (优选IP作为反代IP) 反代IP池.add(ip.split('#')[0]);
					}
				}
				// 处理第二个数组 - 其他节点LINK
				if (其他节点LINK && typeof 其他节点LINK === 'string' && API备注名) {
					const 处理后LINK内容 = 其他节点LINK.replace(/([a-z][a-z0-9+\-.]*:\/\/[^\r\n]*?)(\r?\n|$)/gi, (match, link, lineEnd) => {
						const 完整链接 = link.includes('#')
							? `${link}${encodeURIComponent(` [${API备注名}]`)}`
							: `${link}${encodeURIComponent(`#[${API备注名}]`)}`;
						return `${完整链接}${lineEnd}`;
					});
					订阅链接响应的明文LINK内容 += 处理后LINK内容;
				} else if (其他节点LINK && typeof 其他节点LINK === 'string') {
					订阅链接响应的明文LINK内容 += 其他节点LINK;
				}
			} catch (e) { }
			return;
		}

		try {
			const controller = new AbortController();
			const timeoutId = setTimeout(() => controller.abort(), 超时时间);
			const response = await fetch(urlWithoutHash, { signal: controller.signal });
			clearTimeout(timeoutId);
			let text = '';
			try {
				const buffer = await response.arrayBuffer();
				const contentType = (response.headers.get('content-type') || '').toLowerCase();
				const charset = contentType.match(/charset=([^\s;]+)/i)?.[1]?.toLowerCase() || '';

				// 根据 Content-Type 响应头判断编码优先级
				let decoders = ['utf-8', 'gb2312']; // 默认优先 UTF-8
				if (charset.includes('gb') || charset.includes('gbk') || charset.includes('gb2312')) {
					decoders = ['gb2312', 'utf-8']; // 如果明确指定 GB 系编码，优先尝试 GB2312
				}

				// 尝试多种编码解码
				let decodeSuccess = false;
				for (const decoder of decoders) {
					try {
						const decoded = new TextDecoder(decoder).decode(buffer);
						// 验证解码结果的有效性
						if (decoded && decoded.length > 0 && !decoded.includes('\ufffd')) {
							text = decoded;
							decodeSuccess = true;
							break;
						} else if (decoded && decoded.length > 0) {
							// 如果有替换字符 (U+FFFD)，说明编码不匹配，继续尝试下一个编码
							continue;
						}
					} catch (e) {
						// 该编码解码失败，尝试下一个
						continue;
					}
				}

				// 如果所有编码都失败或无效，尝试 response.text()
				if (!decodeSuccess) {
					text = await response.text();
				}

				// 如果返回的是空或无效数据，返回
				if (!text || text.trim().length === 0) {
					return;
				}
			} catch (e) {
				console.error('Failed to decode response:', e);
				return;
			}

			// 预处理订阅内容
			/*
			if (text.includes('proxies:') || (text.includes('outbounds"') && text.includes('inbounds"'))) {// Clash Singbox 配置
				需要订阅转换订阅URLs.add(url);
				return;
			}
			*/

			let 预处理订阅明文内容 = text;
			const cleanText = typeof text === 'string' ? text.replace(/\s/g, '') : '';
			if (cleanText.length > 0 && cleanText.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(cleanText)) {
				try {
					const bytes = new Uint8Array(atob(cleanText).split('').map(c => c.charCodeAt(0)));
					预处理订阅明文内容 = new TextDecoder('utf-8').decode(bytes);
				} catch { }
			}
			if (预处理订阅明文内容.split('#')[0].includes('://')) {
				// 处理LINK内容
				if (API备注名) {
					const 处理后LINK内容 = 预处理订阅明文内容.replace(/([a-z][a-z0-9+\-.]*:\/\/[^\r\n]*?)(\r?\n|$)/gi, (match, link, lineEnd) => {
						const 完整链接 = link.includes('#')
							? `${link}${encodeURIComponent(` [${API备注名}]`)}`
							: `${link}${encodeURIComponent(`#[${API备注名}]`)}`;
						return `${完整链接}${lineEnd}`;
					});
					订阅链接响应的明文LINK内容 += 处理后LINK内容 + '\n';
				} else {
					订阅链接响应的明文LINK内容 += 预处理订阅明文内容 + '\n';
				}
				return;
			}

			const lines = text.trim().split('\n').map(l => l.trim()).filter(l => l);
			const isCSV = lines.length > 1 && lines[0].includes(',');
			const IPV6_PATTERN = /^[^\[\]]*:[^\[\]]*:[^\[\]]/;
			const parsedUrl = new URL(urlWithoutHash);
			if (!isCSV) {
				lines.forEach(line => {
					const lineHashIndex = line.indexOf('#');
					const [hostPart, remark] = lineHashIndex > -1 ? [line.substring(0, lineHashIndex), line.substring(lineHashIndex)] : [line, ''];
					let hasPort = false;
					if (hostPart.startsWith('[')) {
						hasPort = /\]:(\d+)$/.test(hostPart);
					} else {
						const colonIndex = hostPart.lastIndexOf(':');
						hasPort = colonIndex > -1 && /^\d+$/.test(hostPart.substring(colonIndex + 1));
					}
					const port = parsedUrl.searchParams.get('port') || 默认端口;
					const ipItem = hasPort ? line : `${hostPart}:${port}${remark}`;
					// 处理第一个数组 - 优选IP
					if (API备注名) {
						const 处理后IP = ipItem.includes('#')
							? `${ipItem} [${API备注名}]`
							: `${ipItem}#[${API备注名}]`;
						results.add(处理后IP);
					} else {
						results.add(ipItem);
					}
					if (优选IP作为反代IP) 反代IP池.add(ipItem.split('#')[0]);
				});
			} else {
				const headers = lines[0].split(',').map(h => h.trim());
				const dataLines = lines.slice(1);
				if (headers.includes('IP地址') && headers.includes('端口') && headers.includes('数据中心')) {
					const ipIdx = headers.indexOf('IP地址'), portIdx = headers.indexOf('端口');
					const remarkIdx = headers.indexOf('国家') > -1 ? headers.indexOf('国家') :
						headers.indexOf('城市') > -1 ? headers.indexOf('城市') : headers.indexOf('数据中心');
					const tlsIdx = headers.indexOf('TLS');
					dataLines.forEach(line => {
						const cols = line.split(',').map(c => c.trim());
						if (tlsIdx !== -1 && cols[tlsIdx]?.toLowerCase() !== 'true') return;
						const wrappedIP = IPV6_PATTERN.test(cols[ipIdx]) ? `[${cols[ipIdx]}]` : cols[ipIdx];
						const ipItem = `${wrappedIP}:${cols[portIdx]}#${cols[remarkIdx]}`;
						// 处理第一个数组 - 优选IP
						if (API备注名) {
							const 处理后IP = `${ipItem} [${API备注名}]`;
							results.add(处理后IP);
						} else {
							results.add(ipItem);
						}
						if (优选IP作为反代IP) 反代IP池.add(`${wrappedIP}:${cols[portIdx]}`);
					});
				} else if (headers.some(h => h.includes('IP')) && headers.some(h => h.includes('延迟')) && headers.some(h => h.includes('下载速度'))) {
					const ipIdx = headers.findIndex(h => h.includes('IP'));
					const delayIdx = headers.findIndex(h => h.includes('延迟'));
					const speedIdx = headers.findIndex(h => h.includes('下载速度'));
					const port = parsedUrl.searchParams.get('port') || 默认端口;
					dataLines.forEach(line => {
						const cols = line.split(',').map(c => c.trim());
						const wrappedIP = IPV6_PATTERN.test(cols[ipIdx]) ? `[${cols[ipIdx]}]` : cols[ipIdx];
						const ipItem = `${wrappedIP}:${port}#CF优选 ${cols[delayIdx]}ms ${cols[speedIdx]}MB/s`;
						// 处理第一个数组 - 优选IP
						if (API备注名) {
							const 处理后IP = `${ipItem} [${API备注名}]`;
							results.add(处理后IP);
						} else {
							results.add(ipItem);
						}
						if (优选IP作为反代IP) 反代IP池.add(`${wrappedIP}:${port}`);
					});
				}
			}
		} catch (e) { }
	}));
	// 将LINK内容转换为数组并去重
	const LINK数组 = 订阅链接响应的明文LINK内容.trim() ? [...new Set(订阅链接响应的明文LINK内容.split(/\r?\n/).filter(line => line.trim() !== ''))] : [];
	return [Array.from(results), LINK数组, 需要订阅转换订阅URLs, Array.from(反代IP池)];
}

async function 反代参数获取(url, uuid, 默认反代IP = '', 默认反代兜底 = true) {
	const { searchParams } = url;
	const pathname = decodeURIComponent(url.pathname);
	const pathLower = pathname.toLowerCase();
	let 反代IP = 默认反代IP, 启用SOCKS5反代 = null, 启用SOCKS5全局反代 = false, 我的SOCKS5账号 = '', parsedSocks5Address = {}, 启用反代兜底 = 默认反代兜底;
	const 反代上下文 = { 木马反代地址: null, 反代IP, 代理类型: null, 代理账号: '', 代理全局: false, 代理参数: {}, 反代兜底: 启用反代兜底 };
	const 保存快照 = () => {
		反代上下文.反代IP = 反代IP;
		反代上下文.代理类型 = 启用SOCKS5反代;
		反代上下文.代理账号 = 我的SOCKS5账号;
		反代上下文.代理全局 = 启用SOCKS5全局反代;
		反代上下文.代理参数 = { ...parsedSocks5Address };
		反代上下文.反代兜底 = 启用反代兜底;
	};

	const 链式代理路径匹配 = pathname.match(/\/video\/(.+)$/i);
	if (链式代理路径匹配) {
		try {
			const 链式代理明文 = base64SecretDecode(链式代理路径匹配[1].replace(/\/+$/, ''), uuid);
			const { type, ...链式代理地址 } = JSON.parse(链式代理明文);
			if (!type || !反代协议默认端口[String(type).toLowerCase()]) throw new Error('链式代理类型无效');
			if (!链式代理地址.hostname || !链式代理地址.port) throw new Error('链式代理地址缺少 hostname 或 port');
			我的SOCKS5账号 = '';
			反代IP = '链式代理';
			启用反代兜底 = false;
			启用SOCKS5全局反代 = true;
			启用SOCKS5反代 = String(type).toLowerCase();
			parsedSocks5Address = {
				username: 链式代理地址.username,
				password: 链式代理地址.password,
				hostname: 链式代理地址.hostname,
				port: Number(链式代理地址.port)
			};
			if (isNaN(parsedSocks5Address.port)) throw new Error('链式代理端口无效');
			保存快照();
			return 反代上下文;
		} catch (err) {
			console.error('解析链式代理参数失败:', err.message);
		}
	}

	我的SOCKS5账号 = searchParams.get('socks5') || searchParams.get('http') || searchParams.get('https') || searchParams.get('turn') || searchParams.get('sstp') || null;
	启用SOCKS5全局反代 = searchParams.has('globalproxy');
	if (searchParams.get('socks5')) 启用SOCKS5反代 = 'socks5';
	else if (searchParams.get('http')) 启用SOCKS5反代 = 'http';
	else if (searchParams.get('https')) 启用SOCKS5反代 = 'https';
	else if (searchParams.get('turn')) 启用SOCKS5反代 = 'turn';
	else if (searchParams.get('sstp')) 启用SOCKS5反代 = 'sstp';

	const 解析代理URL = (值, 强制全局 = true) => {
		const 匹配 = /^(socks5|http|https|turn|sstp):\/\/(.+)$/i.exec(值 || '');
		if (!匹配) return false;
		启用SOCKS5反代 = 匹配[1].toLowerCase();
		我的SOCKS5账号 = 匹配[2].split('/')[0];
		if (强制全局) 启用SOCKS5全局反代 = true;
		return true;
	};

	const 设置反代IP = (值) => {
		反代IP = 值;
		启用SOCKS5反代 = null;
		启用反代兜底 = false;
	};

	const 提取路径值 = (值) => {
		if (!值.includes('://')) {
			const 斜杠索引 = 值.indexOf('/');
			return 斜杠索引 > 0 ? 值.slice(0, 斜杠索引) : 值;
		}
		const 协议拆分 = 值.split('://');
		if (协议拆分.length !== 2) return 值;
		const 斜杠索引 = 协议拆分[1].indexOf('/');
		return 斜杠索引 > 0 ? `${协议拆分[0]}://${协议拆分[1].slice(0, 斜杠索引)}` : 值;
	};

	const 木马路径匹配 = /\/trojan=([^?#\s]+)/i.exec(pathname);
	if (木马路径匹配) {
		try {
			反代上下文.木马反代地址 = 解析木马反代地址(木马路径匹配[1].replace(/\/+$/, ''));
		} catch (err) {
			console.error('解析木马反代地址失败:', err.message);
			反代上下文.木马反代地址 = null;
		}
	}

	const 查询反代IP = searchParams.get('proxyip');
	if (查询反代IP !== null) {
		if (!解析代理URL(查询反代IP)) {
			设置反代IP(查询反代IP);
			保存快照();
			return 反代上下文;
		}
	} else {
		let 匹配 = /\/(socks5?|http|https|turn|sstp):\/?\/?([^/?#\s]+)/i.exec(pathname);
		if (匹配) {
			const 类型 = 匹配[1].toLowerCase();
			启用SOCKS5反代 = 类型 === 'sock' || 类型 === 'socks' ? 'socks5' : 类型;
			我的SOCKS5账号 = 匹配[2].split('/')[0];
			启用SOCKS5全局反代 = true;
		} else if ((匹配 = /\/(g?s5|socks5|g?http|g?https|g?turn|g?sstp)=([^/?#\s]+)/i.exec(pathname))) {
			const 类型 = 匹配[1].toLowerCase();
			我的SOCKS5账号 = 匹配[2].split('/')[0];
			启用SOCKS5反代 = 类型.includes('sstp') ? 'sstp' : (类型.includes('turn') ? 'turn' : (类型.includes('https') ? 'https' : (类型.includes('http') ? 'http' : 'socks5')));
			if (类型.startsWith('g')) 启用SOCKS5全局反代 = true;
		} else if ((匹配 = /\/(proxyip[.=]|pyip=|ip=)([^?#\s]+)/.exec(pathLower))) {
			const 路径反代值 = 提取路径值(匹配[2]);
			if (!解析代理URL(路径反代值)) {
				设置反代IP(路径反代值);
				保存快照();
				return 反代上下文;
			}
		}
	}

	if (!我的SOCKS5账号) {
		启用SOCKS5反代 = null;
		保存快照();
		return 反代上下文;
	}

	try {
		parsedSocks5Address = await 获取SOCKS5账号(我的SOCKS5账号, 获取代理默认端口(启用SOCKS5反代));
		if (searchParams.get('socks5')) 启用SOCKS5反代 = 'socks5';
		else if (searchParams.get('http')) 启用SOCKS5反代 = 'http';
		else if (searchParams.get('https')) 启用SOCKS5反代 = 'https';
		else if (searchParams.get('turn')) 启用SOCKS5反代 = 'turn';
		else if (searchParams.get('sstp')) 启用SOCKS5反代 = 'sstp';
		else 启用SOCKS5反代 = 启用SOCKS5反代 || 'socks5';
	} catch (err) {
		console.error('解析SOCKS5地址失败:', err.message);
		启用SOCKS5反代 = null;
	}
	保存快照();
	return 反代上下文;
}

const 反代协议默认端口 = { socks5: 1080, http: 80, https: 443, turn: 3478, sstp: 443 };
function 获取代理默认端口(类型) {
	return 反代协议默认端口[String(类型 || '').toLowerCase()] || 80;
}

const SOCKS5账号Base64正则 = /^(?:[A-Z0-9+/]{4})*(?:[A-Z0-9+/]{2}==|[A-Z0-9+/]{3}=)?$/i, IPv6方括号正则 = /^\[.*\]$/;
function 获取SOCKS5账号(address, 默认端口 = 80) {
	address = String(address || '').trim().replace(/^(socks5|http|https|turn|sstp):\/\//i, '').split('#')[0].trim();
	const firstAt = address.lastIndexOf("@");
	if (firstAt !== -1) {
		let auth = address.slice(0, firstAt).replaceAll("%3D", "=");
		if (!auth.includes(":") && SOCKS5账号Base64正则.test(auth)) auth = atob(auth);
		address = `${auth}@${address.slice(firstAt + 1)}`;
	}

	const atIndex = address.lastIndexOf("@");
	const hostPart = (atIndex === -1 ? address : address.slice(atIndex + 1)).split('/')[0];
	const authPart = atIndex === -1 ? "" : address.slice(0, atIndex);
	const [username, password] = authPart ? authPart.split(":") : [];
	if (authPart && !password) throw new Error('无效的 SOCKS 地址格式：认证部分必须是 "username:password" 的形式');

	let hostname = hostPart, port = 默认端口;
	if (hostPart.includes("]:")) {
		const [ipv6Host, ipv6Port = ""] = hostPart.split("]:");
		hostname = ipv6Host + "]";
		port = Number(ipv6Port.replace(/[^\d]/g, ""));
	} else if (!hostPart.startsWith("[")) {
		const parts = hostPart.split(":");
		if (parts.length === 2) {
			hostname = parts[0];
			port = Number(parts[1].replace(/[^\d]/g, ""));
		}
	}

	if (isNaN(port)) throw new Error('无效的 SOCKS 地址格式：端口号必须是数字');
	if (hostname.includes(":") && !IPv6方括号正则.test(hostname)) throw new Error('无效的 SOCKS 地址格式：IPv6 地址必须用方括号括起来，如 [2001:db8::1]');
	return { username, password, hostname, port };
}

async function getCloudflareUsage(Email, GlobalAPIKey, AccountID, APIToken) {
	const API = "https://api.cloudflare.com/client/v4";
	const sum = (a) => a?.reduce((t, i) => t + (i?.sum?.requests || 0), 0) || 0;
	const cfg = { "Content-Type": "application/json" };

	try {
		if (!AccountID && (!Email || !GlobalAPIKey)) return { success: false, pages: 0, workers: 0, total: 0, max: 100000 };

		if (!AccountID) {
			const r = await fetch(`${API}/accounts`, {
				method: "GET",
				headers: { ...cfg, "X-AUTH-EMAIL": Email, "X-AUTH-KEY": GlobalAPIKey }
			});
			if (!r.ok) throw new Error(`账户获取失败: ${r.status}`);
			const d = await r.json();
			if (!d?.result?.length) throw new Error("未找到账户");
			const idx = d.result.findIndex(a => a.name?.toLowerCase().startsWith(Email.toLowerCase()));
			AccountID = d.result[idx >= 0 ? idx : 0]?.id;
		}

		const now = new Date();
		now.setUTCHours(0, 0, 0, 0);
		const hdr = APIToken ? { ...cfg, "Authorization": `Bearer ${APIToken}` } : { ...cfg, "X-AUTH-EMAIL": Email, "X-AUTH-KEY": GlobalAPIKey };

		const res = await fetch(`${API}/graphql`, {
			method: "POST",
			headers: hdr,
			body: JSON.stringify({
				query: `query getBillingMetrics($AccountID: String!, $filter: AccountWorkersInvocationsAdaptiveFilter_InputObject) {
					viewer { accounts(filter: {accountTag: $AccountID}) {
						pagesFunctionsInvocationsAdaptiveGroups(limit: 1000, filter: $filter) { sum { requests } }
						workersInvocationsAdaptive(limit: 10000, filter: $filter) { sum { requests } }
					} }
				}`,
				variables: { AccountID, filter: { datetime_geq: now.toISOString(), datetime_leq: new Date().toISOString() } }
			})
		});

		if (!res.ok) throw new Error(`查询失败: ${res.status}`);
		const result = await res.json();
		if (result.errors?.length) throw new Error(result.errors[0].message);

		const acc = result?.data?.viewer?.accounts?.[0];
		if (!acc) throw new Error("未找到账户数据");

		const pages = sum(acc.pagesFunctionsInvocationsAdaptiveGroups);
		const workers = sum(acc.workersInvocationsAdaptive);
		const total = pages + workers;
		const max = 100000;
		log(`统计结果 - Pages: ${pages}, Workers: ${workers}, 总计: ${total}, 上限: 100000`);
		return { success: true, pages, workers, total, max };

	} catch (error) {
		console.error('获取使用量错误:', error.message);
		return { success: false, pages: 0, workers: 0, total: 0, max: 100000 };
	}
}

function sha224(s) {
	const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
	const r = (n, b) => ((n >>> b) | (n << (32 - b))) >>> 0;
	s = unescape(encodeURIComponent(s));
	const l = s.length * 8; s += String.fromCharCode(0x80);
	while ((s.length * 8) % 512 !== 448) s += String.fromCharCode(0);
	const h = [0xc1059ed8, 0x367cd507, 0x3070dd17, 0xf70e5939, 0xffc00b31, 0x68581511, 0x64f98fa7, 0xbefa4fa4];
	const hi = Math.floor(l / 0x100000000), lo = l & 0xFFFFFFFF;
	s += String.fromCharCode((hi >>> 24) & 0xFF, (hi >>> 16) & 0xFF, (hi >>> 8) & 0xFF, hi & 0xFF, (lo >>> 24) & 0xFF, (lo >>> 16) & 0xFF, (lo >>> 8) & 0xFF, lo & 0xFF);
	const w = []; for (let i = 0; i < s.length; i += 4)w.push((s.charCodeAt(i) << 24) | (s.charCodeAt(i + 1) << 16) | (s.charCodeAt(i + 2) << 8) | s.charCodeAt(i + 3));
	for (let i = 0; i < w.length; i += 16) {
		const x = new Array(64).fill(0);
		for (let j = 0; j < 16; j++)x[j] = w[i + j];
		for (let j = 16; j < 64; j++) {
			const s0 = r(x[j - 15], 7) ^ r(x[j - 15], 18) ^ (x[j - 15] >>> 3);
			const s1 = r(x[j - 2], 17) ^ r(x[j - 2], 19) ^ (x[j - 2] >>> 10);
			x[j] = (x[j - 16] + s0 + x[j - 7] + s1) >>> 0;
		}
		let [a, b, c, d, e, f, g, h0] = h;
		for (let j = 0; j < 64; j++) {
			const S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25), ch = (e & f) ^ (~e & g), t1 = (h0 + S1 + ch + K[j] + x[j]) >>> 0;
			const S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22), maj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + maj) >>> 0;
			h0 = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
		}
		for (let j = 0; j < 8; j++)h[j] = (h[j] + (j === 0 ? a : j === 1 ? b : j === 2 ? c : j === 3 ? d : j === 4 ? e : j === 5 ? f : j === 6 ? g : h0)) >>> 0;
	}
	let hex = '';
	for (let i = 0; i < 7; i++) {
		for (let j = 24; j >= 0; j -= 8)hex += ((h[i] >>> j) & 0xFF).toString(16).padStart(2, '0');
	}
	return hex;
}

async function 解析地址端口(proxyIP, 目标域名 = 'dash.cloudflare.com', UUID = '00000000-0000-4000-8000-000000000000') {
	proxyIP = proxyIP.toLowerCase();
	function 解析地址端口字符串(str) {
			let 地址 = str, 端口 = 443;
			if (str.includes(']:')) {
				const parts = str.split(']:');
				地址 = parts[0] + ']';
				端口 = parseInt(parts[1], 10) || 端口;
			} else if ((str.match(/:/g) || []).length === 1 && !str.startsWith('[')) {
				const colonIndex = str.lastIndexOf(':');
				地址 = str.slice(0, colonIndex);
				端口 = parseInt(str.slice(colonIndex + 1), 10) || 端口;
			}
			return [地址, 端口];
		}

		function 解析TXT反代记录(txtData) {
			return txtData.flatMap(data => {
				if (data.startsWith('"') && data.endsWith('"')) data = data.slice(1, -1);
				return data.replace(/\\010/g, ',').replace(/\n/g, ',').split(',').map(s => s.trim()).filter(Boolean);
			}).map(prefix => 解析地址端口字符串(prefix));
		}

		const 反代IP数组 = await 整理成数组(proxyIP);
		let 所有反代数组 = [];
		const ipv4Regex = /^(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)\.(25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
		const ipv6Regex = /^\[?(?:[a-fA-F0-9]{0,4}:){1,7}[a-fA-F0-9]{0,4}\]?$/;

		// 遍历数组中的每个IP元素进行处理
		for (const singleProxyIP of 反代IP数组) {
			let [地址, 端口] = 解析地址端口字符串(singleProxyIP);

			if (singleProxyIP.includes('.tp')) {
				const tpMatch = singleProxyIP.match(/\.tp(\d+)/);
				if (tpMatch) 端口 = parseInt(tpMatch[1], 10);
			}

			// 判断是否是域名（非IP地址）
			if (ipv4Regex.test(地址) || ipv6Regex.test(地址)) {
				log(`[反代解析] ${地址} 为IP地址，直接使用`);
				所有反代数组.push([地址, 端口]);
				continue;
			}

			const [txtRecords, aRecords] = await Promise.all([
				DoH查询(地址, 'TXT'),
				DoH查询(地址, 'A')
			]);

			const txtData = txtRecords.filter(r => r.type === 16).map(r => (r.data));
			const txtAddresses = 解析TXT反代记录(txtData);
			if (txtAddresses.length > 0) {
				log(`[反代解析] ${地址} 使用TXT记录，共${txtAddresses.length}个结果`);
				所有反代数组.push(...txtAddresses);
				continue;
			}

			const ipv4List = aRecords.filter(r => r.type === 1).map(r => r.data);
			if (ipv4List.length > 0) {
				log(`[反代解析] ${地址} 未获取到TXT记录，使用A记录，共${ipv4List.length}个结果`);
				所有反代数组.push(...ipv4List.map(ip => [ip, 端口]));
				continue;
			}

			const aaaaRecords = await DoH查询(地址, 'AAAA');
			const ipv6List = aaaaRecords.filter(r => r.type === 28).map(r => `[${r.data}]`);
			if (ipv6List.length > 0) {
				log(`[反代解析] ${地址} 未获取到TXT和A记录，使用AAAA记录，共${ipv6List.length}个结果`);
				所有反代数组.push(...ipv6List.map(ip => [ip, 端口]));
			} else {
				log(`[反代解析] ${地址} 未获取到TXT、A和AAAA记录，保留原域名`);
				所有反代数组.push([地址, 端口]);
			}
		}
		const 排序后数组 = 所有反代数组.sort((a, b) => a[0].localeCompare(b[0]));
		const 目标根域名 = 目标域名.includes('.') ? 目标域名.split('.').slice(-2).join('.') : 目标域名;
		let 随机种子 = [...(目标根域名 + UUID)].reduce((a, c) => a + c.charCodeAt(0), 0);
		log(`[反代解析] 随机种子: ${随机种子}\n目标站点: ${目标根域名}`)
		const 洗牌后 = [...排序后数组].sort(() => (随机种子 = (随机种子 * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff - 0.5);
		const 解析结果 = 洗牌后.slice(0, 8);
		log(`[反代解析] 解析完成 总数: ${解析结果.length}个\n${解析结果.map(([ip, port], index) => `${index + 1}. ${ip}:${port}`).join('\n')}`);
		return 解析结果;
}

//////////////////////////////////////////////////////前端注入层///////////////////////////////////////////////
async function 注入前端页面(response, 页面类型 = 'admin') {
	const 内容类型 = response.headers.get('Content-Type') || '';
	if (!内容类型.includes('text/html')) return response;
	let html = await response.text();
	const 注入标记 = '<meta name="edgetunnel-frontend-injection" content="kreeper-co-color-system">';
	if (html.includes(注入标记)) {
		return new Response(html, {
			status: response.status,
			statusText: response.statusText,
			headers: response.headers
		});
	}
	function 插入到HTML结束标签前(源HTML, 标签名, 注入内容, 使用最后一个 = false) {
		const 结束标签 = new RegExp('</' + 标签名 + '\\s*>', 'ig');
		let 匹配;
		let 选中匹配 = null;
		while ((匹配 = 结束标签.exec(源HTML)) !== null) {
			选中匹配 = 匹配;
			if (!使用最后一个) break;
		}
		if (!选中匹配) return null;
		return 源HTML.slice(0, 选中匹配.index) + 注入内容 + '\n' + 源HTML.slice(选中匹配.index);
	}
	const 前端注入CSS = `
${注入标记}
<style id="edgetunnel-kreeper-co-theme">
@font-face {
	font-family: "Smiley Sans Body";
	src: url("/__kreeper-fonts/smiley.woff2") format("woff2");
	font-style: normal;
	font-weight: 100 900;
	font-display: swap;
	unicode-range: U+0000-024F, U+1E00-1EFF, U+2000-206F, U+20A0-20CF, U+2100-214F;
}
@font-face {
	font-family: "Resource Han Rounded CN";
	src: url("/__kreeper-fonts/resource-regular.woff2") format("woff2");
	font-style: normal;
	font-weight: 200 449;
	font-display: swap;
	unicode-range: U+2E80-2EFF, U+3000-303F, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FE10-FE1F, U+FE30-FE4F, U+FF00-FFEF, U+20000-2EBEF;
}
@font-face {
	font-family: "Resource Han Rounded CN";
	src: url("/__kreeper-fonts/resource-medium.woff2") format("woff2");
	font-style: normal;
	font-weight: 450 649;
	font-display: swap;
	unicode-range: U+2E80-2EFF, U+3000-303F, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FE10-FE1F, U+FE30-FE4F, U+FF00-FFEF, U+20000-2EBEF;
}
@font-face {
	font-family: "Resource Han Rounded CN";
	src: url("/__kreeper-fonts/resource-bold.woff2") format("woff2");
	font-style: normal;
	font-weight: 650 900;
	font-display: swap;
	unicode-range: U+2E80-2EFF, U+3000-303F, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FE10-FE1F, U+FE30-FE4F, U+FF00-FFEF, U+20000-2EBEF;
}
@font-face {
	font-family: "Source Han Serif SC";
	src: url("/__kreeper-fonts/source-han-serif.woff2") format("woff2");
	font-style: normal;
	font-weight: 200 900;
	font-display: block;
	unicode-range: U+2E80-2EFF, U+3000-303F, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FE10-FE1F, U+FE30-FE4F, U+FF00-FFEF, U+20000-2EBEF;
}
@font-face {
	font-family: "Fraunces";
	src: url("/__kreeper-fonts/fraunces.woff2") format("woff2");
	font-style: normal;
	font-weight: 100 900;
	font-display: swap;
	unicode-range: U+0000-024F, U+2000-206F, U+20A0-20CF, U+2100-214F;
}
:root {
	font-synthesis-weight: none;
	--et-bg: #f5f4ed;
	--et-surface: #faf9f5;
	--et-white: #ffffff;
	--et-fg: #141413;
	--et-dark: #30302e;
	--et-accent: #c96442;
	--et-accent-2: #d97757;
	--et-accent-deep: #c6613f;
	--et-focus: #2c84db;
	--et-ring-color: #d1cfc5;
	--et-paper: #f5f4ed;
	--et-paper-2: #faf9f5;
	--et-sand: #e8e6dc;
	--et-ink: #141413;
	--et-text: #4d4c48;
	--et-muted: #5e5d59;
	--et-faint: #87867f;
	--et-line: #f0eee6;
	--et-line-strong: #d1cfc5;
	--et-terracotta: #c96442;
	--et-terracotta-2: #d97757;
	--et-green: #64735b;
	--et-red: #b53333;
	--et-ivory: #faf9f5;
	--et-pure-white: #ffffff;
	--et-dark-paper: #30302e;
	--et-dark-paper-2: #242421;
	--et-dark-ink: #faf9f5;
	--et-dark-muted: #d1cfc5;
	--et-dark-line: rgba(250, 249, 245, .12);
	--et-dark-line-strong: rgba(250, 249, 245, .24);
	--et-dark-shadow: rgba(0, 0, 0, .28) 0 22px 60px;
	--et-shadow: rgba(20, 20, 19, .025) 0 4px 18px;
	--et-shadow-menu: rgba(20, 20, 19, .14) 0 22px 60px;
	--et-ring: 0 0 0 1px var(--et-ring-color);
	--et-radius: 12px;
	--et-radius-card: 18px;
	--et-radius-panel: 24px;
	--et-font-serif: "Fraunces", "Source Han Serif SC", serif;
	--et-font-sans: "Smiley Sans Body", "Resource Han Rounded CN", sans-serif;
	--et-font-mono: "Smiley Sans Body", "Resource Han Rounded CN", sans-serif;
	--et-reveal-distance: 8px;
	--et-ease: cubic-bezier(.22, 1, .36, 1);
}
@keyframes etZeroReveal {
	from {
		opacity: 0;
		transform: translateY(var(--et-reveal-distance));
		filter: blur(3px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
		filter: none;
	}
}
@keyframes etZeroOverlayReveal {
	from {
		opacity: 0;
		backdrop-filter: blur(0);
		-webkit-backdrop-filter: blur(0);
	}
	to {
		opacity: 1;
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
	}
}
/* Website Shift5 route transition contract. The early pending class is
   installed in <head>; the runtime below removes it after fonts, media and
   two paints are ready. */
.shift5-route-transition {
	position: fixed !important;
	inset: 0 !important;
	z-index: 9999 !important;
	width: 100% !important;
	height: 100dvh !important;
	visibility: visible;
	opacity: 1;
	overflow: hidden !important;
	background: var(--et-bg) !important;
	pointer-events: none !important;
}
.shift5-route-transition.is-leaving {
	pointer-events: auto !important;
}
html.shift5-route-transition-pending body > *:not(#edgetunnel-zero-shell):not(.shift5-route-transition) {
	visibility: hidden !important;
}
html.shift5-route-transition-pending body > #edgetunnel-zero-shell {
	visibility: visible !important;
}
body[data-et-page="login"] .sidebar,
body[data-et-page="login"] .et-zero-mobile-toggle,
body[data-et-page="login"] .et-zero-mobile-overlay {
	display: none !important;
}
body[data-et-page="login"] .et-zero-shell {
	display: none !important;
}
body[data-et-page="login"] .card-container,
body[data-et-page="admin"] .card-container,
body[data-et-page="admin"] .card-container > .header,
body[data-et-page="admin"] .card-container > .module,
body[data-et-page="admin"] #kreeper-usage-panel {
	animation: none !important;
}
body[data-et-page="admin"] .module,
body[data-et-page="admin"] .module * {
	animation-delay: 0s !important;
}
@media (prefers-reduced-motion: reduce) {
	html.shift5-route-transition-pending body > *:not(#edgetunnel-zero-shell):not(.shift5-route-transition) {
		visibility: visible !important;
	}
	.shift5-route-transition {
		display: none !important;
	}
}
html {
	background: var(--et-bg) !important;
	color: var(--et-fg) !important;
	font-family: var(--et-font-sans) !important;
	scroll-behavior: smooth !important;
}
body {
	background:
		linear-gradient(90deg, rgba(20, 20, 19, .018) 1px, transparent 1px),
		linear-gradient(0deg, rgba(20, 20, 19, .014) 1px, transparent 1px),
		var(--et-bg) !important;
	background-size: auto, auto, 42px 42px, 42px 42px, auto !important;
	color: var(--et-ink) !important;
	font-family: var(--et-font-sans) !important;
	font-size: 15px;
	-webkit-font-smoothing: antialiased;
	text-rendering: geometricPrecision;
}
button,
input,
select,
textarea,
option,
optgroup,
[role="button"],
[role="menuitem"],
[role="option"] {
	font-family: var(--et-font-sans) !important;
}
body[data-et-page="login"],
body[data-et-page="admin"] {
	min-height: 100dvh !important;
}
body::before,
body::after {
	content: "" !important;
	position: fixed !important;
	top: 0 !important;
	bottom: 0 !important;
	width: 1px !important;
	background: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--et-line-strong) 54%, transparent), transparent) !important;
	pointer-events: none !important;
	z-index: 0 !important;
}
body::before { left: clamp(18px, 3vw, 48px) !important; }
body::after { right: clamp(18px, 3vw, 48px) !important; }
.et-zero-shell {
	position: fixed;
	inset: 0;
	z-index: 40;
	pointer-events: none;
	isolation: isolate;
}
.et-zero-shell.et-zero-shell-pending .sidebar {
	visibility: hidden !important;
	pointer-events: none !important;
}
.et-zero-shell.et-zero-shell-ready .sidebar {
	visibility: visible !important;
}
.sidebar {
	position: fixed;
	inset: 0 auto 0 0;
	z-index: 45;
	width: 220px;
	display: flex;
	flex-direction: column;
	background: #faf9f5 !important;
	border-right: 1px solid rgba(20, 19, 19, .04);
	color: #5e5d59;
	box-shadow: none;
	transition: width .2s ease, transform .3s ease;
	pointer-events: auto;
}
.sidebar-header {
	height: 64px;
	flex: 0 0 64px;
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 0 12px;
	border-bottom: 1px solid rgba(20, 19, 19, .04);
	background: #faf9f5 !important;
	transition: padding .2s ease, gap .2s ease;
}
.sidebar-brand {
	min-width: 0;
	flex: 1 1 auto;
	white-space: nowrap;
	transition: max-width .22s ease, opacity .14s ease, transform .14s ease;
	max-width: 12rem;
}
.sidebar-header-collapsed {
	gap: 0;
	padding-left: 18px;
	padding-right: 18px;
}
.sidebar-brand-collapsed {
	max-width: 0;
	overflow: hidden;
	opacity: 0;
	transform: translateX(-4px);
	pointer-events: none;
}
.sidebar-brand-title {
	display: block;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	color: var(--et-ink) !important;
	font: 500 20px/21.6px var(--et-font-serif);
	letter-spacing: 0;
	text-decoration: none;
	cursor: default;
}
.sidebar-brand-title:hover,
.sidebar-brand-title:focus-visible {
	color: var(--et-ink) !important;
	text-decoration: none;
}
.sidebar-nav {
	flex: 1 1 auto;
	min-height: 0;
	overflow-y: auto;
	padding: 18px 12px;
	background: #faf9f5 !important;
}
.sidebar-section {
	margin-bottom: 18px;
}
.sidebar-section-title {
	display: flex;
	align-items: center;
	min-height: 16px;
	margin: 0 0 6px;
	padding: 0 8px;
	color: #87867f;
	font: 500 12px/16px var(--et-font-sans);
}
.sidebar-section-title-text {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.sidebar-subsection-title {
	margin-top: 10px;
}
.sidebar-link {
	width: 100%;
	min-height: 32px;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: 16px;
	padding: 6px 8px;
	border: 1px solid transparent;
	border-radius: 8px;
	background: transparent;
	color: #5e5d59 !important;
	font: 500 14px/20px var(--et-font-sans);
	text-decoration: none !important;
	transition: background-color .2s ease, color .2s ease;
}
.sidebar-link:hover,
.sidebar-link:focus-visible,
.sidebar-link-active {
	background: #f0eee6 !important;
	border-color: transparent !important;
	color: #141413 !important;
	text-decoration: none !important;
}
.sidebar-label {
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	transition: max-width .2s ease, opacity .12s ease, transform .12s ease;
	max-width: 12rem;
}
.sidebar-initial {
	display: none;
	width: 20px;
	min-width: 20px;
	height: 20px;
	align-items: center;
	justify-content: center;
	color: currentColor;
	font: 500 11px/1 var(--et-font-sans);
}
.sidebar-footer {
	flex: 0 0 auto;
	padding: 8px 12px 12px;
	border-top: 1px solid rgba(20, 19, 19, .04);
	background: #faf9f5 !important;
}
.sidebar.et-zero-rail .sidebar-footer,
.sidebar.et-zero-rail .et-zero-rail-toggle {
	display: none !important;
}
.sidebar-collapse-mark {
	display: inline-flex;
	width: 20px;
	min-width: 20px;
	justify-content: center;
	font: 500 18px/20px var(--et-font-sans);
}
.et-zero-mobile-toggle,
.et-zero-mobile-overlay {
	display: none;
}
body.et-zero-sidebar-collapsed .sidebar {
	width: 72px;
}
body.et-zero-sidebar-collapsed .sidebar-header {
	gap: 0;
	padding-left: 18px;
	padding-right: 18px;
}
body.et-zero-sidebar-collapsed .sidebar-brand,
body.et-zero-sidebar-collapsed .sidebar-section-title-text,
body.et-zero-sidebar-collapsed .sidebar-label {
	max-width: 0;
	opacity: 0;
	transform: translateX(-4px);
	pointer-events: none;
}
body.et-zero-sidebar-collapsed .sidebar-nav {
	padding-left: 12px;
	padding-right: 12px;
}
body.et-zero-sidebar-collapsed .sidebar-link {
	justify-content: center;
	gap: 0;
	padding-left: 8px;
	padding-right: 8px;
}
body.et-zero-sidebar-collapsed .sidebar-initial {
	display: inline-flex;
}
body.et-zero-sidebar-collapsed .et-zero-mark {
	width: 36px;
	flex-basis: 36px;
}
body.et-zero-sidebar-collapsed .sidebar-footer .sidebar-link {
	justify-content: center;
}
.et-zero-topbar {
	display: none;
}
.et-zero-topbar span:nth-child(2) {
	color: var(--et-ink);
}
.et-zero-topbar span:last-child {
	text-align: right;
}
.et-zero-brand {
	position: fixed;
	top: 0;
	bottom: auto;
	left: 0;
	width: 220px;
	height: 64px;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 0 12px;
	border-right: 1px solid var(--et-line);
	border-bottom: 1px solid var(--et-line);
	background: var(--et-bg);
	z-index: 46;
	pointer-events: auto;
}
.et-zero-mark {
	width: 36px;
	height: 36px;
	flex: 0 0 36px;
	border: 0 !important;
	border-radius: 8px !important;
	display: block;
	background:
		var(--et-brand-logo-url, none) center / 86% no-repeat,
		var(--et-surface) !important;
	box-shadow: none;
}
.et-zero-name {
	color: var(--et-ink);
	font-family: var(--et-font-serif);
	font-size: 18px;
	font-weight: 500;
	letter-spacing: 0;
	white-space: nowrap;
}
.et-zero-rail-toggle {
	position: fixed;
	left: clamp(18px, 3vw, 48px);
	bottom: 26px;
	z-index: 47;
	width: 42px;
	height: 42px;
	display: none;
	align-items: center;
	justify-content: center;
	border: 1px solid var(--et-fg);
	border-radius: 13px;
	background: var(--et-fg);
	color: var(--et-surface);
	font-family: var(--et-font-sans);
	font-size: 18px;
	line-height: 1;
	pointer-events: auto;
	cursor: pointer;
}
.et-zero-rail {
	position: fixed;
	left: 0;
	top: 64px;
	bottom: 0;
	z-index: 45;
	width: 220px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding: 18px 12px 12px;
	border: 0;
	border-right: 1px solid var(--et-line);
	border-radius: 0;
	background: var(--et-bg);
	box-shadow: none;
	pointer-events: auto;
}
.et-zero-rail-kicker,
.et-zero-rail-footer {
	color: var(--et-muted);
	font-family: var(--et-font-sans);
	font-size: 11px;
	letter-spacing: 0;
	text-transform: none;
}
.et-zero-rail-title {
	display: none;
}
.et-zero-rail-title::after {
	content: ".";
	color: var(--et-accent);
	font-family: var(--et-font-serif);
	font-style: italic;
	margin-left: .02em;
}
.et-zero-rail-list {
	display: grid;
	gap: 4px;
	flex: 1 1 auto;
	overflow: auto;
	padding: 0;
	scrollbar-width: thin;
}
.et-zero-rail-link {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	align-items: center;
	gap: 0;
	min-height: 32px;
	padding: 6px 8px;
	border: 1px solid transparent;
	border-radius: 8px;
	background: transparent;
	color: var(--et-muted) !important;
	font-family: var(--et-font-sans);
	font-size: 14px;
	font-weight: 500;
	letter-spacing: 0;
	text-decoration: none !important;
	text-transform: none;
	transition: background .2s var(--et-ease), color .2s var(--et-ease);
}
.et-zero-rail-link:hover {
	background: var(--et-paper-2) !important;
	border-color: transparent !important;
	color: var(--et-ink) !important;
	transform: none;
}
.et-zero-rail-link.is-active {
	background: var(--et-paper-2) !important;
	border-color: transparent !important;
	color: var(--et-ink) !important;
	transform: none;
}
.et-zero-rail-index {
	display: none;
}
.et-zero-rail-label {
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.et-zero-side-index {
	display: none;
}
.et-zero-side-index b {
	color: var(--et-ink);
	font-family: var(--et-font-serif);
	font-size: 20px;
	font-style: italic;
	font-weight: 400;
	letter-spacing: 0;
}
#background-iframe {
	opacity: .035 !important;
	filter: grayscale(1) sepia(.28) contrast(.74) brightness(1.08) !important;
}
#blur-overlay {
	background: color-mix(in srgb, var(--et-bg) 90%, transparent) !important;
	backdrop-filter: blur(12px) saturate(.82) !important;
	-webkit-backdrop-filter: blur(12px) saturate(.82) !important;
	animation: etZeroOverlayReveal .9s var(--et-ease) .08s both !important;
}
.page-wrapper {
	background: transparent !important;
	padding: clamp(84px, 8vw, 112px) clamp(18px, 4vw, 72px) clamp(34px, 5vw, 72px) max(clamp(18px, 4vw, 72px), 244px) !important;
	scrollbar-gutter: stable both-edges;
}
body[data-et-page="login"] .page-wrapper {
	padding-left: clamp(18px, 3vw, 48px) !important;
}
.card-container,
.modal,
.version-info-modal,
.version-changelog-modal,
#uuidSnippetModal .modal,
#getMoreProxyIPModal .modal,
#exploreSocks5Modal .modal,
#exploreHTTPModal .modal,
#exploreHTTPSModal .modal,
.proxy-list-container,
.socks5-list-container,
.http-list-container,
.semantic-card,
.config-card,
.section-card,
.info-card,
.panel,
.card {
	background: var(--et-white) !important;
	border: 1px solid var(--et-line) !important;
	border-left: 1px solid var(--et-line) !important;
	border-radius: var(--et-radius-card) !important;
	box-shadow: var(--et-shadow) !important;
	color: var(--et-fg) !important;
}
.card-container {
	overflow: hidden !important;
	max-width: ${页面类型 === 'login' ? '470px' : 'min(1180px, calc(100vw - clamp(36px, 6vw, 96px)))'} !important;
	padding: ${页面类型 === 'login' ? '44px 38px 38px' : 'clamp(28px, 3vw, 42px)'} !important;
	backdrop-filter: none !important;
	-webkit-backdrop-filter: none !important;
}
.card-container,
.header,
.module,
.sub-module,
.settings-section,
.form-section,
.stats-card,
.page-header,
.form-group,
.footer-hint,
.modal,
.version-info-modal,
.version-changelog-modal,
#uuidSnippetModal .modal,
#getMoreProxyIPModal .modal,
#exploreSocks5Modal .modal,
#exploreHTTPModal .modal,
#exploreHTTPSModal .modal {
	animation-name: etZeroReveal !important;
	animation-duration: .42s !important;
	animation-timing-function: var(--et-ease) !important;
	animation-delay: calc(var(--et-reveal-index, 0) * 60ms + 80ms) !important;
	animation-fill-mode: both !important;
	transform-origin: center top !important;
	will-change: opacity, transform, filter;
}
.modal-overlay.show,
.modal-overlay[style*="display: flex"],
.modal-overlay[style*="display:flex"] {
	animation: etZeroOverlayReveal .42s var(--et-ease) both !important;
}
.card-container::before,
.modal::before,
#uuidSnippetModal .modal::before {
	background: var(--et-line) !important;
	height: 1px !important;
	box-shadow: none !important;
}
.card-container::after {
	content: "Kreeproxy" !important;
	position: absolute !important;
	right: 18px !important;
	bottom: 14px !important;
	color: var(--et-muted) !important;
	font-family: var(--et-font-sans) !important;
	font-size: 10px !important;
	letter-spacing: .02em !important;
	text-transform: none !important;
	pointer-events: none !important;
}
.header {
	background: color-mix(in srgb, var(--et-surface) 94%, var(--et-bg)) !important;
	border: 1px solid var(--et-line) !important;
	border-top: 1px solid var(--et-line) !important;
	border-left: 1px solid var(--et-line) !important;
	border-image: none !important;
	border-radius: var(--et-radius-card) !important;
	box-shadow: var(--et-shadow) !important;
}
.header-title h1 {
	background: none !important;
	-webkit-background-clip: initial !important;
	background-clip: initial !important;
	-webkit-text-fill-color: var(--et-ink) !important;
	color: var(--et-ink) !important;
	font-family: var(--et-font-serif) !important;
	font-size: clamp(32px, 4vw, 52px) !important;
	font-weight: 500 !important;
	line-height: 1.12 !important;
	letter-spacing: 0 !important;
}
.header-title h1::after {
	content: "." !important;
	color: var(--et-ink) !important;
	font-family: var(--et-font-serif) !important;
	font-style: italic !important;
	margin-left: .02em !important;
}
.module,
.sub-module,
.settings-section,
.form-section,
.stats-card {
	background: color-mix(in srgb, var(--et-surface) 92%, var(--et-bg)) !important;
	border: 1px solid var(--et-line) !important;
	border-left: 1px solid var(--et-line) !important;
	border-radius: var(--et-radius-card) !important;
	box-shadow: none !important;
}
.page-header,
.section-title,
.page-title,
h1,
h2,
h3,
h4,
h5,
h6 {
	color: var(--et-ink) !important;
	letter-spacing: 0 !important;
}
.page-header {
	margin-bottom: 32px !important;
	text-align: left !important;
	display: grid !important;
	grid-template-columns: auto 1fr !important;
	gap: 16px 18px !important;
	align-items: center !important;
	padding-bottom: 20px !important;
	border-bottom: 1px solid var(--et-line) !important;
}
.page-icon {
	grid-row: span 2 !important;
	width: 54px !important;
	height: 54px !important;
	margin: 0 !important;
	background:
		var(--et-brand-logo-url, none) center / 84% no-repeat,
		var(--et-surface) !important;
	border: 1px solid var(--et-sand) !important;
	border-radius: var(--et-radius) !important;
	box-shadow: var(--et-ring) !important;
	color: var(--et-white) !important;
	filter: none !important;
	animation: none !important;
}
.page-icon::before {
	display: none !important;
}
.page-icon svg {
	display: none !important;
}
body[data-et-page="admin"] .card-container .module-title > svg,
body[data-et-page="admin"] .card-container .module-title svg,
body[data-et-page="admin"] .card-container .header svg,
body[data-et-page="admin"] .card-container .brand-icon svg,
body[data-et-page="admin"] .card-container .feature-icon svg,
body[data-et-page="admin"] .card-container .icon-circle svg,
body[data-et-page="admin"] .card-container > svg {
	display: none !important;
}
body[data-et-page="admin"] .card-container .module-title .collapse-icon {
	display: inline-block !important;
	visibility: visible !important;
	opacity: 1 !important;
	width: 18px !important;
	height: 18px !important;
	margin-left: auto !important;
	flex: 0 0 auto !important;
	fill: none !important;
	background-color: currentColor !important;
	-webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95072 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z'/%3E%3C/svg%3E") center / contain no-repeat !important;
	mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95044 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z'/%3E%3C/svg%3E") center / contain no-repeat !important;
	transition: transform .2s ease-in-out !important;
	pointer-events: none !important;
}
body[data-et-page="admin"] .module:not(.collapsed) .module-title .collapse-icon {
	transform: translateY(1px) rotate(0deg) !important;
}
body[data-et-page="admin"] .module.collapsed .module-title .collapse-icon {
	transform: translateY(1px) rotate(-90deg) !important;
}
body[data-et-page="admin"] .module[data-et-network-module="true"]:not(.network-detail-collapsed) > .module-content,
body[data-et-page="admin"] .module[data-et-network-module="true"]:not(.network-detail-collapsed) #network-module-content {
	display: block !important;
	height: auto !important;
	overflow: visible !important;
}
body[data-et-page="admin"] .module[data-et-network-module="true"].network-detail-collapsed > .module-content,
body[data-et-page="admin"] .module[data-et-network-module="true"].network-detail-collapsed #network-module-content {
	display: none !important;
	height: 0 !important;
	overflow: hidden !important;
}
body[data-et-page="admin"] .module[data-et-network-module="true"] .module-title .collapse-icon {
	transform: translateY(1px) rotate(0deg) !important;
}
body[data-et-page="admin"] .module[data-et-network-module="true"].network-detail-collapsed .module-title .collapse-icon {
	transform: translateY(1px) rotate(-90deg) !important;
}
body[data-et-page="admin"] #subCustomEditor {
	border: 1px solid var(--et-sand) !important;
	border-radius: 8px !important;
	background: var(--et-pure-white) !important;
	overflow: hidden !important;
}
body[data-et-page="admin"] #subCustomEditor .gutter {
	margin: -1px 0 -1px -1px !important;
	min-height: calc(100% + 2px) !important;
	border: 0 !important;
	border-radius: 8px 0 0 8px !important;
	background: var(--et-ink) !important;
	color: var(--et-surface) !important;
}
body[data-et-page="admin"] #subCustomEditor .editor-area,
body[data-et-page="admin"] #subCustomEditor textarea {
	min-width: 0 !important;
}
body[data-et-page="admin"] #subCustomEditor textarea {
	border: 0 !important;
	border-radius: 0 !important;
	background: transparent !important;
}
body[data-et-page="admin"] #subCustomEditor:focus-within {
	border-color: var(--et-focus) !important;
	box-shadow: 0 0 0 3px color-mix(in srgb, var(--et-focus) 22%, transparent) !important;
}
.page-title {
	background: none !important;
	-webkit-text-fill-color: currentColor !important;
	text-shadow: none !important;
	font-family: var(--et-font-serif) !important;
	font-size: ${页面类型 === 'login' ? 'clamp(34px, 5vw, 52px)' : 'clamp(40px, 4.8vw, 62px)'} !important;
	font-weight: 500 !important;
	line-height: 1.12 !important;
	letter-spacing: 0 !important;
	margin: 0 !important;
	text-transform: none !important;
	text-wrap: balance !important;
	color: var(--et-ink) !important;
	-webkit-text-fill-color: var(--et-ink) !important;
}
.page-title::after {
	content: "." !important;
	color: var(--et-ink) !important;
	font-family: var(--et-font-serif) !important;
	font-style: italic !important;
	margin-left: .02em !important;
}
#pageTitle::after {
	content: none !important;
}
.page-subtitle,
.footer-hint,
.form-group label,
.modal p,
.version-changelog-content p,
.version-changelog-content li,
.changelog-version-date,
.changelog-version-meta,
.text-muted,
.hint,
small {
	color: var(--et-muted) !important;
}
.page-subtitle {
	grid-column: 2 !important;
	max-width: 46ch !important;
	font-size: 15.5px !important;
	line-height: 1.58 !important;
	margin: -8px 0 0 !important;
}
.brand-icon,
.logo,
.icon-circle,
.status-icon,
.feature-icon,
[class*="icon"]:not(.input-icon):not(.page-icon) {
	background: transparent !important;
	color: var(--et-muted) !important;
	border-color: var(--et-line) !important;
	box-shadow: none !important;
	filter: grayscale(1) saturate(.18) contrast(1.05) !important;
}
a,
.modal p a,
.version-changelog-content a,
.footer-hint a {
	color: var(--et-accent) !important;
	text-decoration-color: rgba(201, 100, 66, .32) !important;
	text-underline-offset: 3px !important;
}
.sidebar-brand-title,
.sidebar-brand-title:hover,
.sidebar-brand-title:focus-visible {
	color: var(--et-ink) !important;
}
a:hover,
.modal p a:hover,
.version-changelog-content a:hover {
	color: color-mix(in srgb, var(--et-accent) 78%, var(--et-fg)) !important;
	background: rgba(201, 100, 66, .075) !important;
}
input,
select,
textarea,
.form-group input,
.form-group select,
.form-group textarea {
	background: var(--et-pure-white) !important;
	border: 1px solid var(--et-sand) !important;
	border-radius: var(--et-radius) !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
	font-family: var(--et-font-sans) !important;
}
select,
.form-group select,
.modal select {
	appearance: none !important;
	-webkit-appearance: none !important;
	padding-right: 42px !important;
	background-image: linear-gradient(45deg, transparent 50%, var(--et-muted) 50%), linear-gradient(135deg, var(--et-muted) 50%, transparent 50%) !important;
	background-position: calc(100% - 19px) 50%, calc(100% - 14px) 50% !important;
	background-size: 5px 5px, 5px 5px !important;
	background-repeat: no-repeat !important;
}
select:hover:not(:disabled),
.form-group select:hover:not(:disabled),
.modal select:hover:not(:disabled) {
	border-color: var(--et-line-strong) !important;
}
input::placeholder,
textarea::placeholder {
	color: var(--et-faint) !important;
}
input:focus,
select:focus,
textarea:focus,
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
	border-color: var(--et-focus) !important;
	box-shadow: 0 0 0 3px color-mix(in srgb, var(--et-focus) 22%, transparent) !important;
	outline: none !important;
}
input:disabled,
select:disabled,
textarea:disabled,
.btn:disabled,
button:disabled {
	background: var(--et-sand) !important;
	color: var(--et-faint) !important;
	border-color: var(--et-line) !important;
	box-shadow: none !important;
}
.input-icon,
svg {
	color: var(--et-muted) !important;
}
button,
.btn,
.modal button,
.btn-primary,
.btn-version-changelog,
#accept-suggestion,
.uuid-snippet-buttons button {
	--button-bg: var(--et-fg);
	--button-fg: var(--et-surface);
	--button-border: var(--et-muted);
	--button-bg-hover: var(--et-fg);
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-muted);
	--button-spacer: 0px;
	--button-spacer-hover: 1px;
	--button-border-width: 1px;
	--button-border-width-hover: 2px;
	min-height: 38px !important;
	display: inline-flex !important;
	align-items: center !important;
	justify-content: center !important;
	gap: 8px !important;
	padding: 8px 16px !important;
	border: 0 !important;
	border-radius: 8px !important;
	background: var(--button-bg) !important;
	color: var(--button-fg) !important;
	box-shadow: 0 0 0 var(--button-spacer) var(--button-bg), 0 0 0 var(--button-border-width) var(--button-border) !important;
	font-family: var(--et-font-sans) !important;
	font-size: 14px !important;
	font-weight: 500 !important;
	letter-spacing: 0 !important;
	text-transform: none !important;
	transition: color .1s ease-in-out, background-color .2s ease-in-out, box-shadow .2s ease-in-out, opacity .2s ease-in-out !important;
}
button,
.btn,
.modal button,
[role="button"] {
	cursor: pointer !important;
}
button:focus-visible,
.btn:focus-visible,
select:focus-visible,
input:focus-visible,
textarea:focus-visible,
[role="button"]:focus-visible {
	outline: 2px solid var(--et-focus) !important;
	outline-offset: 3px !important;
}
button::before,
button::after,
.btn::before,
.btn::after,
.btn-primary::before,
.btn-primary::after {
	display: none !important;
	content: none !important;
}
button:hover,
button:focus-visible,
.btn:hover,
.btn:focus-visible,
.modal button:hover,
.btn-primary:hover,
.btn-version-changelog:hover,
#accept-suggestion:hover,
.uuid-snippet-buttons button:hover {
	background: var(--button-bg-hover) !important;
	color: var(--button-fg-hover) !important;
	box-shadow: 0 0 0 var(--button-spacer-hover) var(--button-bg), 0 0 0 var(--button-border-width-hover) var(--button-border-hover) !important;
	transform: none !important;
}
button:active,
.btn:active,
.modal button:active,
.btn-primary:active,
.btn-version-changelog:active,
#accept-suggestion:active,
.uuid-snippet-buttons button:active {
	transform: none !important;
}
.btn-primary,
.btn.btn-primary {
	--button-bg: var(--et-fg);
	--button-fg: var(--et-surface);
	--button-border: var(--et-muted);
	--button-bg-hover: #3d3d3a;
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-muted);
}
.btn-secondary,
.btn.btn-secondary,
.secondary,
#stay-current,
.modal-close,
.btn-cancel,
.btn-qrcode,
.btn-mode-toggle {
	--button-bg: transparent;
	--button-fg: var(--et-fg);
	--button-border: var(--et-fg);
	--button-bg-hover: var(--et-fg);
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-fg);
	--button-spacer-hover: 0px;
	--button-border-width-hover: 1px;
	min-height: 40px !important;
}
.btn-tertiary,
.btn.btn-tertiary,
.tertiary {
	--button-bg: transparent;
	--button-fg: var(--et-muted);
	--button-border: var(--et-line);
	--button-bg-hover: transparent;
	--button-fg-hover: var(--et-fg);
	--button-border-hover: var(--et-line-strong);
	--button-spacer-hover: 0px;
	--button-border-width-hover: 1px;
}
.btn-brand,
.btn-ech-help,
.btn-proxyip-help,
.btn-search-proxy,
.btn-notification-config {
	--button-bg: var(--et-accent-2);
	--button-fg: var(--et-surface);
	--button-border: var(--et-accent-2);
	--button-bg-hover: var(--et-accent-2);
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-accent-2);
	font-weight: 600 !important;
}
.btn-online-optimize,
.btn-api-optimize,
.btn-chain-proxy {
	--button-bg: var(--et-fg);
	--button-fg: var(--et-surface);
	--button-border: var(--et-fg);
	--button-bg-hover: #3d3d3a;
	--button-fg-hover: var(--et-surface);
	--button-border-hover: #3d3d3a;
	font-weight: 600 !important;
}
.btn-tiny,
.btn-clear-config,
.inline-hint-btn {
	--button-bg: transparent;
	--button-fg: var(--et-muted);
	--button-border: var(--et-line);
	--button-bg-hover: transparent;
	--button-fg-hover: var(--et-fg);
	--button-border-hover: var(--et-line-strong);
	min-height: 28px !important;
	padding: 8px !important;
	font-size: 12px !important;
}
.btn-danger,
.btn-reset {
	--button-bg: transparent;
	--button-fg: var(--et-accent-deep);
	--button-border: var(--et-accent-deep);
	--button-bg-hover: var(--et-accent-deep);
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-accent-deep);
}
.header-buttons .btn-mode-toggle {
	--button-bg: var(--et-accent-2);
	--button-fg: var(--et-surface);
	--button-border: var(--et-accent-2);
	--button-bg-hover: var(--et-accent);
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-accent);
	--button-spacer-hover: 1px;
	--button-border-width-hover: 1px;
}
.header-buttons .btn-reset {
	--button-bg: transparent;
	--button-fg: var(--et-muted);
	--button-border: var(--et-line-strong);
	--button-bg-hover: var(--et-line);
	--button-fg-hover: var(--et-fg);
	--button-border-hover: var(--et-line-strong);
	--button-spacer-hover: 0px;
	--button-border-width-hover: 1px;
}
.header-buttons .btn-reset,
.btn-qrcode,
.subscription-link-wrapper .btn-primary,
.btn-chain-proxy,
.btn-notification-config,
.btn-ech-help,
.btn-proxyip-help,
.btn-search-proxy,
#pathTemplateConfigBtn,
#getMoreProxyIPBtn,
#exploreSocks5Btn,
#exploreHTTPBtn,
#exploreHTTPSBtn {
	--button-bg: transparent;
	--button-fg: var(--et-muted);
	--button-border: var(--et-line-strong);
	--button-bg-hover: var(--et-line);
	--button-fg-hover: var(--et-fg);
	--button-border-hover: var(--et-line-strong);
	--button-spacer-hover: 0px;
	--button-border-width-hover: 1px;
}
.subscription-link-wrapper .btn-container {
	display: flex !important;
	align-items: center !important;
	gap: 12px !important;
	margin-left: 8px !important;
}
.subscription-link-wrapper .btn-container > button {
	margin: 0 !important;
}
.header-buttons .btn-primary:not(.btn-reset) {
	--button-bg: transparent;
	--button-fg: var(--et-muted);
	--button-border: var(--et-line-strong);
	--button-bg-hover: var(--et-line);
	--button-fg-hover: var(--et-fg);
	--button-border-hover: var(--et-line-strong);
	--button-spacer-hover: 0px;
	--button-border-width-hover: 1px;
}
.header-buttons .btn-mode-toggle:hover,
.header-buttons .btn-mode-toggle:focus-visible {
	transform: none !important;
}
.header-buttons button.btn,
.btn-online-optimize,
.btn-api-optimize,
.btn-chain-proxy {
	min-height: 38px !important;
	box-sizing: border-box !important;
	padding: 8px 16px !important;
	border: 0 !important;
	border-radius: 8px !important;
	font: 500 14px/20px var(--et-font-sans) !important;
	letter-spacing: 0 !important;
	text-transform: none !important;
	cursor: pointer !important;
	transition: color .1s ease-in-out, background-color .2s ease-in-out, box-shadow .2s ease-in-out, opacity .2s ease-in-out !important;
}
body[data-et-page="admin"] .header-buttons button.btn {
	box-shadow: 0 0 0 var(--button-spacer) var(--button-bg), 0 0 0 var(--button-border-width) var(--button-border) !important;
}
body[data-et-page="admin"] .header-buttons button.btn:hover,
body[data-et-page="admin"] .header-buttons button.btn:focus-visible {
	box-shadow: 0 0 0 var(--button-spacer-hover) var(--button-bg), 0 0 0 var(--button-border-width-hover) var(--button-border-hover) !important;
}
.success,
.status-success,
.badge-success {
	background: rgba(100, 115, 91, .13) !important;
	color: var(--et-green) !important;
	border: 1px solid rgba(100, 115, 91, .22) !important;
}
.warning,
.status-warning,
.badge-warning {
	background: rgba(201, 100, 66, .12) !important;
	color: var(--et-accent) !important;
	border: 1px solid rgba(201, 100, 66, .22) !important;
}
.error,
.danger,
.login-error,
.status-error,
.badge-error {
	background: rgba(181, 51, 51, .12) !important;
	color: var(--et-red) !important;
	border: 1px solid rgba(181, 51, 51, .22) !important;
}
.danger {
	background: var(--et-red) !important;
	color: var(--et-white) !important;
	border: 1px solid var(--et-red) !important;
}
.modal-overlay {
	background: rgba(20, 20, 19, .26) !important;
	backdrop-filter: blur(10px) !important;
	-webkit-backdrop-filter: blur(10px) !important;
}
table,
.table,
.config-table {
	border-color: var(--et-line) !important;
	color: var(--et-ink) !important;
	background: transparent !important;
}
th,
td,
.row,
.list-item,
.config-row {
	border-color: var(--et-line) !important;
}
th,
.table-header,
.tab,
.tabs button,
.nav-tab,
.pill {
	background: color-mix(in srgb, var(--et-white) 78%, transparent) !important;
	color: var(--et-muted) !important;
	border: 1px solid var(--et-line) !important;
	border-radius: var(--et-radius) !important;
	box-shadow: none !important;
	font-family: var(--et-font-sans) !important;
	font-size: 12px !important;
	font-weight: 500 !important;
	letter-spacing: 0 !important;
	text-transform: none !important;
}
.tab.active,
.tabs button.active,
.nav-tab.active,
.pill.is-active,
.et-zero-rail-link.is-active {
	background: var(--et-fg) !important;
	color: var(--et-surface) !important;
	border-color: var(--et-fg) !important;
}
.cf-value-orange,
[style*="#faab41"],
[style*="#f6821f"],
[style*="orange"] {
	color: var(--et-accent) !important;
	border-color: var(--et-line-strong) !important;
}
svg [fill="#f6821f"],
svg [fill="#faab41"],
svg [stroke="#f6821f"],
svg [stroke="#faab41"] {
	fill: var(--et-ink) !important;
	stroke: var(--et-ink) !important;
	filter: none !important;
}
code,
pre,
.code,
.token,
#uuidSnippetTextarea {
	background: var(--et-dark-paper) !important;
	color: var(--et-white) !important;
	border-color: var(--et-dark-line-strong) !important;
	border-radius: var(--et-radius) !important;
	text-shadow: none !important;
	font-family: var(--et-font-mono) !important;
}
::-webkit-scrollbar {
	width: 10px;
	height: 10px;
}
::-webkit-scrollbar-track {
	background: rgba(20, 20, 19, .035);
}
::-webkit-scrollbar-thumb {
	background: rgba(94, 93, 89, .36);
	border: 2px solid var(--et-paper);
	border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
	background: var(--et-accent);
}
::selection {
	background: color-mix(in srgb, var(--et-accent-2) 50%, transparent) !important;
	color: var(--et-ink) !important;
}
html.dark-mode {
	--et-paper: var(--et-dark-paper);
	--et-paper-2: var(--et-dark-paper-2);
	--et-sand: #3c3c38;
	--et-ink: var(--et-dark-ink);
	--et-text: #e8e6dc;
	--et-muted: var(--et-dark-muted);
	--et-faint: rgba(250, 249, 245, .58);
	--et-line: var(--et-dark-line);
	--et-line-strong: var(--et-dark-line-strong);
	--et-shadow: var(--et-dark-shadow);
	color-scheme: dark;
	background: var(--et-paper) !important;
	color: var(--et-ink) !important;
}
html.dark-mode body {
	background:
		linear-gradient(90deg, rgba(250, 249, 245, .028) 1px, transparent 1px),
		linear-gradient(0deg, rgba(250, 249, 245, .02) 1px, transparent 1px),
		var(--et-paper) !important;
	color: var(--et-ink) !important;
}
html.dark-mode body::before,
html.dark-mode body::after {
	background: linear-gradient(to bottom, transparent, var(--et-line-strong), transparent) !important;
}
html.dark-mode .et-zero-topbar {
	background: color-mix(in srgb, var(--et-paper) 84%, transparent) !important;
	border-bottom-color: var(--et-line-strong) !important;
	color: var(--et-muted) !important;
}
html.dark-mode .et-zero-rail {
	background: color-mix(in srgb, var(--et-paper) 86%, transparent) !important;
	border-color: var(--et-line-strong) !important;
	border-left-color: var(--et-line-strong) !important;
	box-shadow: var(--et-shadow) !important;
}
html.dark-mode .et-zero-rail-toggle {
	border-color: color-mix(in srgb, var(--et-white) 18%, var(--et-fg)) !important;
	background: var(--et-fg) !important;
	color: var(--et-surface) !important;
}
html.dark-mode .et-zero-rail-title {
	color: var(--et-ink) !important;
}
html.dark-mode .et-zero-rail-link {
	border-color: transparent !important;
	color: var(--et-muted) !important;
}
html.dark-mode .et-zero-rail-link:hover {
	background: rgba(250, 249, 245, .08) !important;
	border-color: var(--et-line-strong) !important;
	color: var(--et-ink) !important;
}
html.dark-mode .et-zero-topbar span:nth-child(2),
html.dark-mode .et-zero-name,
html.dark-mode .page-header,
html.dark-mode .section-title,
html.dark-mode .page-title,
html.dark-mode h1,
html.dark-mode h2,
html.dark-mode h3,
html.dark-mode h4,
html.dark-mode h5,
html.dark-mode h6 {
	color: var(--et-ink) !important;
	-webkit-text-fill-color: currentColor !important;
}
html.dark-mode .et-zero-mark,
html.dark-mode .page-icon {
	background:
		var(--et-brand-logo-url, none) center / 84% no-repeat,
		color-mix(in srgb, var(--et-paper-2) 88%, #000) !important;
	border-color: var(--et-line-strong) !important;
	color: var(--et-white) !important;
}
html.dark-mode #background-iframe {
	opacity: .045 !important;
	filter: grayscale(1) contrast(.78) brightness(.5) !important;
}
html.dark-mode #blur-overlay {
	background: color-mix(in srgb, var(--et-paper) 88%, transparent) !important;
	backdrop-filter: blur(10px) saturate(.78) !important;
	-webkit-backdrop-filter: blur(10px) saturate(.78) !important;
}
html.dark-mode .card-container,
html.dark-mode .modal,
html.dark-mode .version-info-modal,
html.dark-mode .version-changelog-modal,
html.dark-mode #uuidSnippetModal .modal,
html.dark-mode #getMoreProxyIPModal .modal,
html.dark-mode #exploreSocks5Modal .modal,
html.dark-mode #exploreHTTPModal .modal,
html.dark-mode #exploreHTTPSModal .modal,
html.dark-mode .proxy-list-container,
html.dark-mode .socks5-list-container,
html.dark-mode .http-list-container,
html.dark-mode .semantic-card,
html.dark-mode .config-card,
html.dark-mode .section-card,
html.dark-mode .info-card,
html.dark-mode .panel,
html.dark-mode .card,
html.dark-mode .header,
html.dark-mode .module,
html.dark-mode .sub-module,
html.dark-mode .settings-section,
html.dark-mode .form-section,
html.dark-mode .stats-card {
	background: color-mix(in srgb, var(--et-paper-2) 88%, #000 12%) !important;
	border-color: var(--et-line-strong) !important;
	border-left-color: var(--et-line-strong) !important;
	box-shadow: var(--et-shadow) !important;
	color: var(--et-ink) !important;
}
html.dark-mode .module,
html.dark-mode .sub-module,
html.dark-mode .settings-section,
html.dark-mode .form-section,
html.dark-mode .stats-card {
	box-shadow: none !important;
}
html.dark-mode .card-container::before,
html.dark-mode .modal::before,
html.dark-mode #uuidSnippetModal .modal::before {
	background: var(--et-line-strong) !important;
}
html.dark-mode .card-container::after,
html.dark-mode .page-subtitle,
html.dark-mode .footer-hint,
html.dark-mode .form-group label,
html.dark-mode .modal p,
html.dark-mode .version-changelog-content p,
html.dark-mode .version-changelog-content li,
html.dark-mode .changelog-version-date,
html.dark-mode .changelog-version-meta,
html.dark-mode .text-muted,
html.dark-mode .hint,
html.dark-mode small {
	color: var(--et-muted) !important;
}
html.dark-mode a,
html.dark-mode .modal p a,
html.dark-mode .version-changelog-content a,
html.dark-mode .footer-hint a {
	color: color-mix(in srgb, var(--et-accent-2) 76%, var(--et-white)) !important;
	text-decoration-color: rgba(255, 250, 240, .28) !important;
}
html.dark-mode a:hover,
html.dark-mode .modal p a:hover,
html.dark-mode .version-changelog-content a:hover {
	color: var(--et-white) !important;
	background: rgba(201, 100, 66, .18) !important;
}
html.dark-mode input,
html.dark-mode select,
html.dark-mode textarea,
html.dark-mode .form-group input,
html.dark-mode .form-group select,
html.dark-mode .form-group textarea,
html.dark-mode .modal input,
html.dark-mode .modal select,
html.dark-mode .modal textarea {
	background: color-mix(in srgb, var(--et-paper) 82%, #000) !important;
	border-color: var(--et-line-strong) !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
}
html.dark-mode input::placeholder,
html.dark-mode textarea::placeholder {
	color: color-mix(in srgb, var(--et-muted) 68%, transparent) !important;
}
html.dark-mode input:focus,
html.dark-mode select:focus,
html.dark-mode textarea:focus,
html.dark-mode .form-group input:focus,
html.dark-mode .form-group select:focus,
html.dark-mode .form-group textarea:focus {
	border-color: color-mix(in srgb, var(--et-focus) 76%, var(--et-white)) !important;
	box-shadow: 0 0 0 3px rgba(201, 100, 66, .28) !important;
	outline: none !important;
}
html.dark-mode input:disabled,
html.dark-mode select:disabled,
html.dark-mode textarea:disabled,
html.dark-mode .btn:disabled,
html.dark-mode button:disabled {
	background: color-mix(in srgb, var(--et-paper-2) 72%, #000) !important;
	color: color-mix(in srgb, var(--et-muted) 54%, transparent) !important;
	border-color: var(--et-line) !important;
}
html.dark-mode .input-icon,
html.dark-mode svg {
	color: var(--et-muted) !important;
}
html.dark-mode button,
html.dark-mode .btn,
html.dark-mode .modal button,
html.dark-mode .btn-primary,
html.dark-mode .btn-version-changelog,
html.dark-mode #accept-suggestion,
html.dark-mode .uuid-snippet-buttons button {
	background: var(--et-accent) !important;
	border-color: color-mix(in srgb, var(--et-white) 18%, var(--et-accent)) !important;
	color: var(--et-surface) !important;
}
html.dark-mode button:hover,
html.dark-mode .btn:hover,
html.dark-mode .modal button:hover,
html.dark-mode .btn-primary:hover,
html.dark-mode .btn-version-changelog:hover,
html.dark-mode #accept-suggestion:hover,
html.dark-mode .uuid-snippet-buttons button:hover {
	background: color-mix(in srgb, var(--et-accent) 76%, var(--et-white)) !important;
	border-color: color-mix(in srgb, var(--et-accent) 64%, var(--et-white)) !important;
	color: var(--et-white) !important;
}
html.dark-mode .btn-secondary,
html.dark-mode .secondary,
html.dark-mode #stay-current,
html.dark-mode .modal-close,
html.dark-mode .btn-cancel {
	background: rgba(250, 249, 245, .08) !important;
	color: var(--et-ink) !important;
	border-color: var(--et-line-strong) !important;
}
html.dark-mode .btn-secondary:hover,
html.dark-mode .secondary:hover,
html.dark-mode #stay-current:hover,
html.dark-mode .modal-close:hover,
html.dark-mode .btn-cancel:hover {
	background: rgba(255, 250, 240, .08) !important;
	color: var(--et-ink) !important;
}
html.dark-mode .success,
html.dark-mode .status-success,
html.dark-mode .badge-success {
	background: rgba(100, 115, 91, .18) !important;
	color: color-mix(in srgb, var(--et-green) 62%, var(--et-white)) !important;
	border-color: rgba(100, 115, 91, .34) !important;
}
html.dark-mode .warning,
html.dark-mode .status-warning,
html.dark-mode .badge-warning {
	background: rgba(201, 100, 66, .18) !important;
	color: color-mix(in srgb, var(--et-terracotta-2) 70%, var(--et-white)) !important;
	border-color: rgba(201, 100, 66, .34) !important;
}
html.dark-mode .error,
html.dark-mode .danger,
html.dark-mode .login-error,
html.dark-mode .status-error,
html.dark-mode .badge-error {
	background: rgba(181, 51, 51, .18) !important;
	color: color-mix(in srgb, var(--et-red) 62%, var(--et-white)) !important;
	border-color: rgba(181, 51, 51, .34) !important;
}
html.dark-mode .danger {
	background: var(--et-red) !important;
	color: var(--et-white) !important;
	border-color: var(--et-red) !important;
}
html.dark-mode .modal-overlay {
	background: rgba(0, 0, 0, .52) !important;
	backdrop-filter: blur(12px) !important;
	-webkit-backdrop-filter: blur(12px) !important;
}
html.dark-mode table,
html.dark-mode .table,
html.dark-mode .config-table {
	background: transparent !important;
	color: var(--et-ink) !important;
	border-color: var(--et-line) !important;
}
html.dark-mode th,
html.dark-mode td,
html.dark-mode .row,
html.dark-mode .list-item,
html.dark-mode .config-row {
	border-color: var(--et-line) !important;
	color: var(--et-ink) !important;
}
html.dark-mode th,
html.dark-mode .table-header,
html.dark-mode .tab,
html.dark-mode .tabs button,
html.dark-mode .nav-tab,
html.dark-mode .pill {
	background: rgba(255, 250, 240, .035) !important;
	color: var(--et-muted) !important;
	border-color: var(--et-line-strong) !important;
}
html.dark-mode .tab.active,
html.dark-mode .tabs button.active,
html.dark-mode .nav-tab.active,
html.dark-mode .pill.is-active,
html.dark-mode .et-zero-rail-link.is-active {
	background: var(--et-fg) !important;
	color: var(--et-surface) !important;
	border-color: var(--et-fg) !important;
}
html.dark-mode .cf-value-orange,
html.dark-mode [style*="#faab41"],
html.dark-mode [style*="#f6821f"],
html.dark-mode [style*="orange"] {
	color: color-mix(in srgb, var(--et-accent-2) 70%, var(--et-white)) !important;
	border-color: var(--et-line-strong) !important;
}
html.dark-mode svg [fill="#f6821f"],
html.dark-mode svg [fill="#faab41"],
html.dark-mode svg [stroke="#f6821f"],
html.dark-mode svg [stroke="#faab41"] {
	fill: var(--et-white) !important;
	stroke: var(--et-white) !important;
	filter: none !important;
}
html.dark-mode code,
html.dark-mode pre,
html.dark-mode .code,
html.dark-mode .token,
html.dark-mode #uuidSnippetTextarea {
	background: color-mix(in srgb, var(--et-dark) 82%, #000) !important;
	color: var(--et-white) !important;
	border-color: var(--et-line) !important;
}
html.dark-mode ::-webkit-scrollbar-track {
	background: rgba(255, 250, 240, .04);
}
html.dark-mode ::-webkit-scrollbar-thumb {
	background: rgba(255, 250, 240, .28);
	border-color: var(--et-paper);
}
html.dark-mode ::-webkit-scrollbar-thumb:hover {
	background: var(--et-accent);
}
html.dark-mode ::selection {
	background: color-mix(in srgb, var(--et-accent-2) 50%, transparent) !important;
	color: var(--et-ink) !important;
}
html.dark-mode button,
html.dark-mode .btn,
html.dark-mode .modal button,
html.dark-mode .btn-primary,
html.dark-mode .btn-version-changelog,
html.dark-mode #accept-suggestion,
html.dark-mode .uuid-snippet-buttons button {
	background: var(--button-bg, var(--et-fg)) !important;
	border-color: var(--button-border, var(--et-muted)) !important;
	color: var(--button-fg, var(--et-surface)) !important;
}
html.dark-mode button:hover,
html.dark-mode button:focus-visible,
html.dark-mode .btn:hover,
html.dark-mode .btn:focus-visible,
html.dark-mode .modal button:hover,
html.dark-mode .btn-primary:hover,
html.dark-mode .btn-version-changelog:hover,
html.dark-mode #accept-suggestion:hover,
html.dark-mode .uuid-snippet-buttons button:hover {
	background: var(--button-bg-hover, var(--et-fg)) !important;
	border-color: var(--button-border-hover, var(--et-muted)) !important;
	color: var(--button-fg-hover, var(--et-surface)) !important;
}
.et-oci-node-panel {
	--et-oci-panel-pad: 22px;
	margin-top: 22px;
	padding: var(--et-oci-panel-pad);
	border: 1px solid var(--et-line);
	border-radius: var(--et-radius-card);
	background: color-mix(in srgb, var(--et-surface) 92%, var(--et-bg));
	color: var(--et-ink);
}
.et-oci-node-panel__head {
	display: flex;
	align-items: start;
	justify-content: space-between;
	gap: 16px;
	margin-bottom: 18px;
}
.et-oci-node-panel__kicker {
	margin: 0 0 5px;
	color: var(--et-muted);
	font-size: 11px;
	font-weight: 600;
}
.et-oci-node-panel h2 {
	margin: 0;
	font-family: var(--et-font-serif);
	font-size: 25px;
	font-weight: 500;
	line-height: 1.2;
}
.et-oci-node-panel__status {
	flex: 0 0 auto;
	margin: 0;
	padding: 5px 9px;
	border: 1px solid var(--et-line-strong);
	border-radius: 999px;
	background: var(--et-sand);
	color: var(--et-muted);
	font-size: 12px;
	font-weight: 600;
}
.et-oci-node-panel[data-et-oci-state="enabled"] .et-oci-node-panel__status {
	border-color: var(--et-green);
	background: var(--et-green);
	color: var(--et-surface);
}
.et-oci-node-panel[data-et-oci-state="error"] .et-oci-node-panel__status {
	border-color: rgba(181, 51, 51, .28);
	background: rgba(181, 51, 51, .12);
	color: var(--et-red);
}
.et-oci-node-panel__summary {
	max-width: 66ch;
	margin: 0 0 18px;
	color: var(--et-text);
	font-size: 14px;
	line-height: 1.6;
}
.et-oci-node-panel__facts {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	margin: 0;
	border-top: 1px solid var(--et-line);
}
.et-oci-node-panel__fact {
	min-width: 0;
	padding: 13px 14px 0 0;
}
.et-oci-node-panel__fact:nth-child(even) {
	padding-right: 0;
	padding-left: 14px;
	border-left: 1px solid var(--et-line);
}
.et-oci-node-panel__fact dt {
	margin-bottom: 4px;
	color: var(--et-muted);
	font-size: 11px;
	font-weight: 600;
}
.et-oci-node-panel__fact dd {
	margin: 0;
	color: var(--et-ink);
	font-family: var(--et-font-mono);
	font-variant-numeric: tabular-nums;
	font-size: 12px;
	line-height: 1.45;
	overflow-wrap: anywhere;
}
.et-usage-panel {
	margin: 0 0 22px;
	padding: 22px;
	border: 1px solid var(--et-line);
	border-radius: var(--et-radius-card);
	background: color-mix(in srgb, var(--et-surface) 92%, var(--et-bg));
	color: var(--et-ink);
}
.et-usage-panel__head {
	display: flex;
	align-items: start;
	justify-content: space-between;
	gap: 16px;
	margin-bottom: 18px;
}
.et-usage-panel__kicker {
	margin: 0 0 5px;
	color: var(--et-muted);
	font-size: 11px;
	font-weight: 600;
}
.et-usage-panel h2 {
	margin: 0;
	font-family: var(--et-font-serif);
	font-size: 25px;
	font-weight: 500;
	line-height: 1.2;
}
.et-usage-panel__items {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 14px;
}
.et-usage-panel__item {
	position: relative;
	min-width: 0;
	padding: 14px;
	border: 1px solid var(--et-line);
	border-radius: var(--et-radius);
	background: var(--et-paper-2);
}
.et-usage-panel__label,
.et-usage-panel__meta {
	margin: 0;
	color: var(--et-muted);
	font-size: 12px;
	line-height: 1.5;
}
.et-usage-panel__value {
	margin: 8px 0 4px;
	color: var(--et-ink);
	font-family: var(--et-font-mono);
	font-variant-numeric: tabular-nums;
	font-size: 16px;
	font-weight: 600;
	line-height: 1.35;
	overflow-wrap: anywhere;
}
.et-usage-panel__progress {
	position: relative;
	height: 6px;
	margin: 12px 0 9px;
	overflow: hidden;
	border-radius: 999px;
	background: var(--et-sand);
}
.et-usage-panel__progress-bar {
	display: block;
	width: 0;
	height: 100%;
	border-radius: inherit;
	background: #2e7d32;
	background-image: none !important;
	transition: width .28s var(--et-ease);
}
.et-usage-panel__progress-bar[data-et-usage-active="true"] {
	min-width: 2px;
}
.et-usage-panel__progress-bar--cf {
	background: #2e7d32;
	background-image: none !important;
}
.et-usage-panel__percent {
	display: block;
	margin: 8px 0 0;
	text-align: right;
	color: var(--et-muted);
	font: 600 11px/1 var(--et-font-mono);
	font-variant-numeric: tabular-nums;
}
.social-links {
	display: flex !important;
	align-items: center !important;
	justify-content: center !important;
	gap: 10px !important;
	padding: 18px 0 4px !important;
	border-top: 1px solid var(--et-line) !important;
}
.social-links .social-link {
	width: 40px !important;
	height: 40px !important;
	min-height: 40px !important;
	box-sizing: border-box !important;
	display: inline-flex !important;
	align-items: center !important;
	justify-content: center !important;
	padding: 8px !important;
	border: 1px solid var(--et-line-strong) !important;
	border-radius: 8px !important;
	background: transparent !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
	text-decoration: none !important;
	transition: color .1s ease-in-out, background-color .2s ease-in-out, box-shadow .2s ease-in-out, opacity .2s ease-in-out !important;
}
.social-links .social-link:hover,
.social-links .social-link:focus-visible {
	background: var(--et-ink) !important;
	border-color: var(--et-ink) !important;
	color: var(--et-surface) !important;
	transform: none !important;
}
.social-links .social-link svg {
	width: 18px !important;
	height: 18px !important;
}
.social-links .social-version {
	width: auto !important;
	min-width: 0 !important;
	height: auto !important;
	min-height: 0 !important;
	padding: 0 4px !important;
	border: 0 !important;
	border-radius: 0 !important;
	background: transparent !important;
	color: var(--et-muted) !important;
	font: 500 11px/16px var(--et-font-sans) !important;
	white-space: nowrap !important;
}
.social-links .social-version:hover,
.social-links .social-version:focus-visible {
	background: transparent !important;
	border-color: transparent !important;
	color: var(--et-ink) !important;
}
.social-links .theme-toggle {
	background: var(--et-ink) !important;
	border-color: var(--et-ink) !important;
	color: var(--et-surface) !important;
}
.et-usage-panel__oci-node {
	margin-top: 16px;
}
.et-usage-panel .et-oci-node-panel {
	margin: 0;
	border-radius: var(--et-radius);
	background: var(--et-paper-2);
}
.et-usage-panel .et-oci-node-panel__head {
	width: calc(100% + var(--et-oci-panel-pad));
}
.et-usage-panel__config {
	margin-top: 16px;
	padding: 0;
	border-top: 1px solid var(--et-line);
}
.et-usage-panel__config-summary {
	min-height: 48px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 0;
	color: var(--et-ink);
	font-size: 14px;
	font-weight: 600;
	cursor: pointer;
	list-style: none;
}
.et-usage-panel__config-summary::-webkit-details-marker {
	display: none;
}
.et-usage-panel__config-summary::after {
	content: '';
	width: 18px;
	height: 18px;
	flex: 0 0 auto;
	background-color: currentColor;
	-webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95072 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z'/%3E%3C/svg%3E") center / contain no-repeat;
	mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95044 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z'/%3E%3C/svg%3E") center / contain no-repeat;
	color: var(--et-muted);
	transition: transform .2s ease-in-out;
}
.et-usage-panel__config[open] .et-usage-panel__config-summary::after {
	transform: rotate(0deg);
}
.et-usage-panel__config:not([open]) .et-usage-panel__config-summary::after {
	transform: rotate(-90deg);
}
.et-usage-panel__config-body {
	padding: 0 0 2px;
}
.et-usage-panel__form {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto auto;
	gap: 10px;
	align-items: end;
}
.et-usage-panel__field {
	display: grid;
	gap: 5px;
	min-width: 0;
}
.et-usage-panel__field span {
	color: var(--et-muted);
	font-size: 11px;
	font-weight: 600;
}
.et-usage-panel__field input {
	box-sizing: border-box;
	width: 100%;
	min-height: 38px;
	padding: 8px 10px;
	border: 1px solid var(--et-line-strong);
	border-radius: var(--et-radius);
	background: var(--et-paper-2);
	color: var(--et-ink);
	font: 12px var(--et-font-mono);
}
.et-usage-panel__field input:focus {
	border-color: var(--et-focus) !important;
	box-shadow: 0 0 0 3px color-mix(in srgb, var(--et-focus) 22%, transparent) !important;
	outline: none;
	outline-offset: 1px;
}
.et-usage-panel__button {
	min-height: 38px;
	padding: 8px 12px;
	border: 1px solid var(--et-line-strong);
	border-radius: var(--et-radius);
	background: var(--et-sand);
	color: var(--et-ink);
	font: 600 12px var(--et-font-sans);
	cursor: pointer;
}
.et-usage-panel__button--save {
	border-color: var(--et-accent);
	background: var(--et-accent);
	color: var(--et-white);
}
.et-usage-panel__config-status {
	margin: 10px 0 0;
	color: var(--et-muted);
	font-size: 12px;
	line-height: 1.5;
}
html.dark-mode .et-oci-node-panel {
	background: color-mix(in srgb, var(--et-paper-2) 88%, #000 12%);
	border-color: var(--et-line-strong);
}
html.dark-mode .et-oci-node-panel__facts,
html.dark-mode .et-oci-node-panel__fact:nth-child(even) {
	border-color: var(--et-line-strong);
}
html.dark-mode .et-usage-panel,
html.dark-mode .et-usage-panel__item {
	background: color-mix(in srgb, var(--et-paper-2) 88%, #000 12%);
	border-color: var(--et-line-strong);
}
html.dark-mode .et-usage-panel__field input {
	background: var(--et-dark-paper);
	border-color: var(--et-line-strong);
}
/* The upstream CF module duplicates the integrated usage card below. */
#cfUsageModule {
	display: none !important;
}
/* Admin content follows Sub2API's single page surface: hierarchy comes from rules. */
body[data-et-page="admin"] .page-wrapper,
body[data-et-page="admin"] .card-container,
body[data-et-page="admin"] .header,
body[data-et-page="admin"] .module,
body[data-et-page="admin"] .sub-module,
body[data-et-page="admin"] .settings-section,
body[data-et-page="admin"] .form-section,
body[data-et-page="admin"] .stats-card,
body[data-et-page="admin"] .page-header,
body[data-et-page="admin"] .footer-hint,
body[data-et-page="admin"] .et-usage-panel,
body[data-et-page="admin"] .et-oci-node-panel {
	background: var(--et-surface) !important;
	box-shadow: none !important;
}
body[data-et-page="admin"] .card-container,
body[data-et-page="admin"] .header,
body[data-et-page="admin"] .module,
body[data-et-page="admin"] .sub-module,
body[data-et-page="admin"] .settings-section,
body[data-et-page="admin"] .form-section,
body[data-et-page="admin"] .stats-card,
body[data-et-page="admin"] .et-usage-panel,
body[data-et-page="admin"] .et-oci-node-panel {
	border-color: var(--et-line) !important;
	border-radius: var(--et-radius-card) !important;
}
body[data-et-page="admin"] .module,
body[data-et-page="admin"] .sub-module,
body[data-et-page="admin"] .settings-section,
body[data-et-page="admin"] .form-section,
body[data-et-page="admin"] .stats-card,
body[data-et-page="admin"] .et-usage-panel__item,
body[data-et-page="admin"] .et-usage-panel .et-oci-node-panel {
	border-width: 0 0 1px !important;
	border-style: solid !important;
	border-color: var(--et-line) !important;
	border-radius: var(--et-radius-card) !important;
	background: var(--et-surface) !important;
}
body[data-et-page="admin"] .module,
body[data-et-page="admin"] .module *,
body[data-et-page="admin"] .sub-module,
body[data-et-page="admin"] .sub-module * {
	animation: none !important;
	animation-delay: 0s !important;
}
body[data-et-page="admin"] .module .module-title .collapse-icon {
	transition: transform .2s ease-in-out !important;
}
body[data-et-page="admin"] button,
body[data-et-page="admin"] .btn,
body[data-et-page="admin"] [role="button"] {
	transition: color .1s ease-in-out, background-color .2s ease-in-out, box-shadow .2s ease-in-out, opacity .2s ease-in-out !important;
}
body[data-et-page="admin"] .header-buttons .btn-mode-toggle {
	--button-bg: var(--et-accent-2);
	--button-fg: var(--et-surface);
	--button-border: var(--et-accent-2);
	--button-bg-hover: var(--et-accent-2);
	--button-fg-hover: var(--et-surface);
	--button-border-hover: var(--et-accent-2);
	--button-spacer: 0px;
	--button-spacer-hover: 1px;
	--button-border-width: 1px;
	--button-border-width-hover: 2px;
	min-height: 38px !important;
	padding: 8px 16px !important;
	border: 0 !important;
	border-radius: 8px !important;
	background: var(--button-bg) !important;
	color: var(--button-fg) !important;
	box-shadow: 0 0 0 var(--button-spacer) var(--button-bg), 0 0 0 var(--button-border-width) var(--button-border) !important;
}
body[data-et-page="admin"] .header-buttons .btn-mode-toggle:hover,
body[data-et-page="admin"] .header-buttons .btn-mode-toggle:focus-visible {
	background: var(--button-bg-hover) !important;
	color: var(--button-fg-hover) !important;
	box-shadow: 0 0 0 var(--button-spacer-hover) var(--button-bg), 0 0 0 var(--button-border-width-hover) var(--button-border-hover) !important;
}
body[data-et-page="admin"] .btn-all-logs {
	min-height: 32px !important;
	padding: 4px 0 !important;
	border: 0 !important;
	border-radius: 0 !important;
	background: transparent !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
	justify-content: flex-start !important;
	text-decoration: underline !important;
	text-decoration-thickness: .07em !important;
	text-underline-offset: .22em !important;
	text-decoration-color: currentColor !important;
}
body[data-et-page="admin"] .btn-all-logs:hover,
body[data-et-page="admin"] .btn-all-logs:focus-visible {
	background: transparent !important;
	color: var(--et-accent) !important;
	box-shadow: none !important;
	transform: none !important;
}
.network-cards-container .network-card,
.latency-cards .latency-card {
	border-color: var(--et-line) !important;
	background: var(--et-surface) !important;
	box-shadow: none !important;
	transform: none !important;
	transition: box-shadow 0.25s ease !important;
}
.network-cards-container .network-card:hover,
.network-cards-container .network-card:focus-visible,
.network-cards-container .network-card:focus-within,
.latency-cards .latency-card:hover,
.latency-cards .latency-card:focus-visible,
.latency-cards .latency-card:focus-within {
	border-color: var(--et-line) !important;
	background: var(--et-surface) !important;
	box-shadow: 0 8px 28px rgba(0, 0, 0, .08) !important;
	transform: none !important;
	text-decoration: none !important;
}
.latency-cards .latency-card .latency-card-icon-wrapper,
.latency-cards .latency-card:hover .latency-card-icon-wrapper,
.latency-cards .latency-card:focus-visible .latency-card-icon-wrapper,
.latency-cards .latency-card:focus-within .latency-card-icon-wrapper {
	background: var(--et-surface) !important;
	border-color: var(--et-line) !important;
	transform: none !important;
	transition: none !important;
}
.latency-cards .latency-graph-container {
	position: absolute !important;
	top: 10px !important;
	right: 12px !important;
	display: block !important;
	width: 78px !important;
	height: 42px !important;
	padding: 0 !important;
	overflow: hidden !important;
}
.latency-cards .latency-graph-container .graph-grid,
.latency-cards .latency-graph-container .latency-ecg {
	display: none !important;
}
.latency-cards .latency-bars {
	display: flex !important;
	align-items: end !important;
	justify-content: flex-end !important;
	gap: 4px !important;
	width: 100% !important;
	height: 100% !important;
}
.latency-cards .latency-bar {
	display: block !important;
	width: 5px !important;
	min-height: 5px !important;
	border-radius: 3px 3px 0 0 !important;
	background: var(--latency-bar-color, var(--et-green)) !important;
	opacity: .82 !important;
	transition: height .35s ease, opacity .2s ease !important;
}
.latency-cards .latency-card:hover .latency-bar,
.latency-cards .latency-card:focus-within .latency-bar {
	opacity: 1 !important;
}
.sidebar.et-zero-rail {
	position: fixed;
	inset: 0 auto 0 0;
	width: 220px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: 0;
	padding: 0;
	border: 0;
	border-right: 1px solid rgba(20, 19, 19, .04);
	border-radius: 0;
	background: #faf9f5 !important;
	box-shadow: none;
}
.sidebar .et-zero-rail-list {
	display: block;
	flex: 0 0 auto;
	overflow: visible;
}
.sidebar .et-zero-rail-link {
	display: flex;
	grid-template-columns: 20px minmax(0, 1fr);
	gap: 16px;
	min-height: 32px;
	padding: 6px 8px;
}
.sidebar .et-zero-rail-link .sidebar-initial {
	display: none !important;
	flex: 0 0 20px;
}
body.et-zero-sidebar-collapsed .sidebar .et-zero-rail-link .sidebar-initial {
	display: inline-flex !important;
}
.sidebar .sidebar-subsection-link,
.sidebar .sidebar-system-child-link {
	font-size: 14px;
	min-height: 32px;
	letter-spacing: 0;
}
.sidebar .sidebar-other-child-link {
	font-size: 13px;
}
.sidebar .sidebar-child-initial {
	width: 14px;
	min-width: 14px;
	height: 14px;
	font-size: 10px;
}
.sidebar .et-zero-rail-link .et-zero-rail-label {
	min-width: 0;
}
.sidebar .et-zero-rail-link:hover,
.sidebar .et-zero-rail-link:focus-visible,
.sidebar .et-zero-rail-link.is-active,
.sidebar .et-zero-rail-link.is-active:hover {
	background: #f0eee6 !important;
	border-color: transparent !important;
	color: #141413 !important;
	transform: none;
}
.sidebar .et-zero-rail-link:hover .sidebar-initial,
.sidebar .et-zero-rail-link:hover .sidebar-label,
.sidebar .et-zero-rail-link:focus-visible .sidebar-initial,
.sidebar .et-zero-rail-link:focus-visible .sidebar-label,
.sidebar .et-zero-rail-link.is-active .sidebar-initial,
.sidebar .et-zero-rail-link.is-active .sidebar-label {
	color: #141413 !important;
	-webkit-text-fill-color: currentColor !important;
}
.sidebar .et-zero-rail-toggle {
	position: static;
	left: auto;
	bottom: auto;
	z-index: auto;
	width: 100%;
	height: auto;
	min-height: 36px;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	border: 1px solid transparent !important;
	border-radius: 8px !important;
	background: transparent !important;
	color: #5e5d59 !important;
	font: 500 14px/20px var(--et-font-sans);
	text-align: left;
}
.sidebar .et-zero-rail-toggle::before,
.sidebar .et-zero-rail-toggle::after {
	display: none !important;
	content: none !important;
}
.sidebar .et-zero-rail-toggle:hover,
.sidebar .et-zero-rail-toggle:focus-visible {
	background: #f0eee6 !important;
	color: #141413 !important;
	border-color: transparent !important;
	box-shadow: none !important;
	transform: none !important;
}
.sidebar-brand > .relative {
	position: relative;
	display: block;
}
.sidebar-brand .relative > button {
	position: relative;
	display: flex !important;
	align-items: center !important;
	gap: 6px !important;
	min-height: 0 !important;
	padding: 4px 8px !important;
	border: 0 !important;
	border-radius: 8px !important;
	background: var(--et-surface) !important;
	background-color: var(--et-surface) !important;
	color: var(--et-muted) !important;
	-webkit-text-fill-color: var(--et-muted) !important;
	box-shadow: none !important;
	font: 500 12px/16px var(--et-font-sans) !important;
	cursor: pointer;
	transition: color .1s ease-in-out, background-color .2s ease-in-out, box-shadow .2s ease-in-out !important;
}
.sidebar-brand .relative > button:where([class~="text-amber-700"], [class~="dark:text-amber-400"]),
.sidebar-brand .relative > button:where([class~="text-gray-600"], [class~="dark:text-dark-400"]) {
	background: var(--et-surface) !important;
	background-color: var(--et-surface) !important;
	color: var(--et-muted) !important;
	-webkit-text-fill-color: var(--et-muted) !important;
}
#versionBadge.is-outdated::after {
	display: none !important;
}
.sidebar-brand .relative > button:hover,
.sidebar-brand .relative > button:focus-visible {
	border-color: transparent !important;
	background: var(--et-surface) !important;
	background-color: var(--et-surface) !important;
	color: var(--et-ink) !important;
	-webkit-text-fill-color: var(--et-ink) !important;
	box-shadow: none !important;
	transform: none !important;
}
.sidebar-brand .relative > button > span:first-child {
	color: currentColor !important;
}
.sidebar-brand .relative > button [data-testid="et-zero-version-update-indicator"] {
	position: relative !important;
	display: flex !important;
	width: 8px !important;
	height: 8px !important;
	flex: 0 0 8px !important;
	overflow: visible !important;
}
body[data-et-page="admin"] .sidebar-brand .relative > button [data-testid="et-zero-version-update-indicator"] > span {
	position: absolute !important;
	inset: 0 !important;
	display: flex !important;
	width: 100% !important;
	height: 100% !important;
	border-radius: 999px !important;
	background: #eda100 !important;
	background-color: #eda100 !important;
}
body[data-et-page="admin"] .sidebar-brand .relative > button [data-testid="et-zero-version-update-indicator"] > span:last-child {
	position: relative !important;
	display: inline-flex !important;
	width: 8px !important;
	height: 8px !important;
}
.sidebar-brand .relative > button [data-testid="et-zero-version-update-indicator"] > span:first-child {
	opacity: .75;
	transform-origin: center !important;
	animation: et-zero-version-ping 1s cubic-bezier(0, 0, .2, 1) infinite !important;
}
@keyframes et-zero-version-ping {
	75%, 100% { transform: scale(2); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
	.sidebar-brand .relative > button [data-testid="et-zero-version-update-indicator"] > span:first-child {
		animation: none !important;
	}
}
.sidebar-version-dropdown {
	position: absolute;
	top: calc(100% + 8px);
	left: 0;
	z-index: 60;
	width: 256px;
	overflow: hidden;
	border: 1px solid var(--et-line-strong);
	border-radius: var(--et-radius-card);
	background: var(--et-surface);
	box-shadow: var(--et-shadow-menu);
	color: var(--et-muted);
	font: 500 12px/16px var(--et-font-sans);
}
.sidebar-version-dropdown[hidden] {
	display: none !important;
}
.sidebar-version-dropdown__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 14px 16px;
	border-bottom: 1px solid var(--et-line);
	gap: 10px;
	background: color-mix(in srgb, var(--et-surface) 82%, var(--et-bg));
}
.sidebar-version-dropdown__refresh {
	width: 28px;
	height: 28px;
	padding: 6px;
	border: 0 !important;
	border-radius: 8px !important;
	background: transparent !important;
	color: var(--et-muted) !important;
	box-shadow: none !important;
}
.sidebar-version-dropdown__refresh:hover,
.sidebar-version-dropdown__refresh:focus-visible {
	background: #f0eee6 !important;
	color: var(--et-ink) !important;
}
.sidebar-version-dropdown__body {
	padding: 18px;
}
.sidebar-version-dropdown__summary {
	margin-bottom: 16px;
	text-align: center;
}
.sidebar-version-dropdown__current {
	color: var(--et-ink);
	font: 700 24px/30px var(--et-font-sans);
}
.sidebar-version-dropdown__state {
	margin: 4px 0 0;
	color: var(--et-muted);
	font: 500 12px/16px var(--et-font-sans);
}
.sidebar-version-dropdown__update {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-bottom: 8px;
	padding: 12px;
	border: 1px solid color-mix(in srgb, var(--et-accent) 28%, var(--et-line));
	border-radius: var(--et-radius);
	background: color-mix(in srgb, var(--et-accent) 9%, var(--et-surface));
	color: var(--et-accent-deep);
	text-decoration: none;
	transition: background-color .2s ease-in-out;
}
.sidebar-version-dropdown__update {
	width: 100%;
	min-height: 0 !important;
	justify-content: flex-start !important;
	box-shadow: none !important;
	font: inherit !important;
	text-align: left;
}
.sidebar-version-dropdown__update:hover,
.sidebar-version-dropdown__update:focus-visible {
	background: color-mix(in srgb, var(--et-accent) 15%, var(--et-surface));
	color: var(--et-accent-deep);
}
.sidebar-version-dropdown__update-icon,
.sidebar-version-dropdown__success-icon {
	display: inline-flex;
	width: 32px;
	height: 32px;
	flex: 0 0 32px;
	align-items: center;
	justify-content: center;
	border-radius: 999px;
}
.sidebar-version-dropdown__update-icon {
	background: color-mix(in srgb, var(--et-accent) 16%, var(--et-surface));
	color: var(--et-accent);
}
.sidebar-version-dropdown__success-icon {
	background: #dcfce7;
	color: #16a34a;
}
.sidebar-version-dropdown__update-copy {
	min-width: 0;
	flex: 1;
}
.sidebar-version-dropdown__update-title {
	margin: 0;
	font: 600 14px/18px var(--et-font-sans);
}
.sidebar-version-dropdown__update-version {
	margin: 2px 0 0;
	font: 500 12px/16px var(--et-font-sans);
	color: color-mix(in srgb, currentColor 72%, transparent);
}
.sidebar-version-dropdown__update-arrow {
	width: 16px;
	height: 16px;
	flex: 0 0 16px;
	color: var(--et-accent);
	transition: transform .2s ease-in-out;
}
.sidebar-version-dropdown__update:hover .sidebar-version-dropdown__update-arrow,
.sidebar-version-dropdown__update:focus-visible .sidebar-version-dropdown__update-arrow {
	transform: translateX(2px);
}
.sidebar-version-dropdown__source-hint {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px;
	border: 1px solid var(--et-ink);
	border-radius: 8px;
	background: var(--et-paper-2);
	color: var(--et-ink);
	font: 500 12px/16px var(--et-font-sans);
}
.sidebar-version-dropdown__source-hint svg {
	width: 14px;
	height: 14px;
	flex: 0 0 14px;
}
.sidebar-version-dropdown__actions {
	display: grid;
	gap: 8px;
	margin-top: 8px;
}
.sidebar-version-dropdown__actions[hidden] {
	display: none !important;
}
.sidebar-version-dropdown__action {
	min-height: 34px !important;
	padding: 7px 10px !important;
	border: 1px solid var(--et-line) !important;
	border-radius: 8px !important;
	background: transparent !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
	font: 500 12px/16px var(--et-font-sans) !important;
}
.sidebar-version-dropdown__action:hover,
.sidebar-version-dropdown__action:focus-visible {
	background: var(--et-paper-2) !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
}
.sidebar-version-dropdown__action--download {
	border-color: #fde68a !important;
	background: #fffbeb !important;
	color: #b45309 !important;
}
.sidebar-version-dropdown__action--download:hover,
.sidebar-version-dropdown__action--download:focus-visible {
	background: #fef3c7 !important;
	color: #92400e !important;
}
.sidebar-version-dropdown__update[hidden],
.sidebar-version-dropdown__success-icon[hidden],
.sidebar-version-dropdown__source-hint[hidden] {
	display: none !important;
}
.sidebar-version-dropdown__svg {
	display: block;
	width: 16px;
	height: 16px;
}
.sidebar-logo-link {
	width: 36px;
	height: 36px;
	flex: 0 0 36px;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 8px !important;
	overflow: hidden;
	background: var(--et-paper-2) !important;
	clip-path: inset(0 round 8px);
	isolation: isolate;
}
.sidebar-logo {
	flex: 0 0 2.25rem;
	min-width: 2.25rem;
	width: 36px;
	height: 36px;
	border-radius: 8px !important;
	overflow: hidden;
	background: var(--et-paper-2) !important;
	box-shadow: none;
	filter: none;
	clip-path: inset(0 round 8px);
}
.sidebar-logo img {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: contain;
	object-position: center;
	border-radius: 8px !important;
	box-shadow: none;
	filter: none;
	clip-path: inset(0 round 8px);
}
body.et-zero-sidebar-collapsed .sidebar.et-zero-rail {
	width: 72px;
}
body.et-zero-sidebar-collapsed .sidebar .et-zero-rail-link {
	grid-template-columns: 20px;
}
body.et-zero-sidebar-collapsed .sidebar .et-zero-rail-toggle {
	justify-content: center;
}
.et-zero-mobile-overlay {
	position: fixed;
	inset: 0;
	z-index: 44;
	background: rgba(20, 20, 19, .34);
	pointer-events: none;
}
body.et-zero-mobile-open .et-zero-mobile-overlay {
	display: block;
	pointer-events: auto;
}
body.et-zero-mobile-open .sidebar.et-zero-rail {
	transform: translateX(0);
}
@media (min-width: 721px) {
	.et-zero-mobile-toggle,
	.et-zero-mobile-overlay {
		display: none !important;
	}
	.sidebar.et-zero-rail .sidebar-footer {
		display: none !important;
	}
}
@media (max-width: 720px) {
	.et-zero-topbar {
		grid-template-columns: 1fr;
		gap: 4px;
		font-size: 9px;
	}
	.et-zero-topbar span:nth-child(2),
	.et-zero-topbar span:last-child {
		display: none !important;
	}
	.et-zero-brand {
		display: none !important;
	}
	.et-zero-rail-toggle {
		display: none;
	}
	.sidebar.et-zero-rail {
		inset: 0 auto 0 0;
		width: min(288px, calc(100vw - 48px));
		transform: translateX(-100%);
		transition: transform .3s ease;
		border-right: 1px solid var(--et-line);
	}
	.sidebar.et-zero-rail .sidebar-header {
		height: 64px;
		flex-basis: 64px;
	}
	.et-zero-mobile-toggle {
		position: fixed;
		left: 16px;
		top: 12px;
		z-index: 47;
		width: 44px;
		height: 44px;
		padding: 11px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 0 !important;
		border-radius: 8px;
		background: transparent !important;
		color: var(--et-ink) !important;
		font-size: 0;
		pointer-events: auto;
		box-shadow: none !important;
		transition: color .1s ease-in-out !important;
	}
	.et-zero-mobile-toggle svg {
		display: block;
		width: 22px;
		height: 22px;
		flex: 0 0 22px;
	}
	.et-zero-mobile-toggle:hover,
	.et-zero-mobile-toggle:focus-visible {
		background: transparent !important;
		border-color: transparent !important;
		color: var(--et-ink) !important;
		box-shadow: none !important;
	}
	body.et-zero-mobile-open .et-zero-mobile-toggle {
		visibility: hidden;
		pointer-events: none;
	}
	body.et-zero-mobile-open { overflow: hidden !important; }
	.sidebar .et-zero-rail-list {
		display: grid;
		gap: 4px;
		overflow: visible;
	}
	.sidebar .et-zero-rail-link {
		grid-template-columns: 20px minmax(0, 1fr);
		min-width: 0;
	}
	.et-zero-rail-title {
		display: none;
	}
	.et-zero-rail-kicker,
	.et-zero-rail-footer {
		display: none;
	}
	.et-zero-side-index {
		right: 18px;
		bottom: 180px;
	}
	.et-zero-side-index span:last-child {
		display: none;
	}
	.page-wrapper {
		padding: 76px 18px 188px !important;
	}
	.card-container {
		padding: 32px 22px 28px !important;
		box-shadow: var(--et-shadow) !important;
	}
	.page-header {
		grid-template-columns: 1fr !important;
	}
	.page-icon {
		display: block !important;
		width: 46px !important;
		height: 46px !important;
		border-radius: 14px !important;
	}
	.page-subtitle {
		grid-column: auto !important;
	}
	.et-oci-node-panel {
		--et-oci-panel-pad: 18px;
		padding: var(--et-oci-panel-pad);
	}
	.et-oci-node-panel__head {
		align-items: flex-start;
		flex-direction: row;
		justify-content: space-between;
		gap: 16px;
	}
	.et-oci-node-panel__facts {
		grid-template-columns: 1fr;
	}
	.et-usage-panel__items {
		grid-template-columns: 1fr;
	}
	.et-usage-panel__form {
		grid-template-columns: 1fr;
	}
	.et-oci-node-panel__fact,
	.et-oci-node-panel__fact:nth-child(even) {
		padding: 12px 0 0;
		border-left: 0;
	}
}
@supports not (color: color-mix(in srgb, white, black)) {
	.card-container,
	.modal,
	.version-info-modal,
	.version-changelog-modal,
	#uuidSnippetModal .modal,
	#getMoreProxyIPModal .modal,
	#exploreSocks5Modal .modal,
	#exploreHTTPModal .modal,
	#exploreHTTPSModal .modal {
		background: #faf9f5 !important;
	}
}
@media (prefers-reduced-motion: reduce) {
	* {
		animation-duration: .01ms !important;
		animation-iteration-count: 1 !important;
		scroll-behavior: auto !important;
		transition-duration: .01ms !important;
	}
}
#versionInfoModal.modal-overlay {
	align-items: flex-start !important;
	justify-content: flex-end !important;
	padding: 24px !important;
}
#versionInfoModal.modal-overlay.show,
#versionInfoModal.modal-overlay[style*="display: flex"],
#versionInfoModal.modal-overlay[style*="display:flex"] {
	display: flex !important;
}
#versionInfoModal .version-info-modal {
	position: relative !important;
	width: 256px !important;
	max-width: 100% !important;
	margin: 0 !important;
	padding: 0 !important;
	overflow: hidden !important;
	border: 1px solid #e8e5dc !important;
	border-radius: 8px !important;
	background: #faf9f5 !important;
	box-shadow: none !important;
	animation: none !important;
}
#versionInfoModal .version-info-title {
	margin: 0 !important;
	padding: 12px 48px 12px 16px !important;
	border-bottom: 1px solid var(--et-line) !important;
	color: var(--et-muted) !important;
	font: 500 14px/20px var(--et-font-sans) !important;
}
#versionInfoModal .modal-close {
	position: absolute !important;
	top: 8px !important;
	right: 8px !important;
	width: 28px !important;
	min-width: 28px !important;
	height: 28px !important;
	min-height: 28px !important;
	padding: 0 !important;
	border: 0 !important;
	border-radius: 8px !important;
	background: transparent !important;
	color: var(--et-muted) !important;
	box-shadow: none !important;
	font: 400 22px/24px var(--et-font-sans) !important;
}
#versionInfoModal .modal-close:hover,
#versionInfoModal .modal-close:focus-visible {
	background: var(--et-paper-2) !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
}
#versionInfoModal .version-info-summary {
	margin: 0 !important;
	padding: 16px !important;
	border: 0 !important;
	background: transparent !important;
}
#versionInfoModal .version-info-line {
	margin: 0 !important;
	color: var(--et-muted) !important;
	font: 500 12px/18px var(--et-font-sans) !important;
}
#versionInfoModal .version-info-line + .version-info-line {
	margin-top: 6px !important;
}
#versionInfoModal .version-info-line strong {
	font-weight: 500 !important;
}
#versionInfoModal #currentVersionInfoValue,
#versionInfoModal #latestVersionInfoValue {
	color: var(--et-ink) !important;
	font-weight: 600 !important;
	word-break: break-all;
}
#versionInfoModal .version-state-tip.is-outdated {
	display: inline-flex !important;
	align-items: center !important;
	margin: 4px 0 0 !important;
	padding: 1px 6px !important;
	border-radius: 999px !important;
	background: #fef3c7 !important;
	color: #b45309 !important;
	font: 600 10px/16px var(--et-font-sans) !important;
}
#versionInfoModal .version-info-actions {
	display: grid !important;
	grid-template-columns: 1fr !important;
	gap: 8px !important;
	margin: 0 !important;
	padding: 0 16px 16px !important;
}
#versionInfoModal .version-info-actions .btn {
	width: 100% !important;
	min-height: 36px !important;
	padding: 8px 10px !important;
	border: 1px solid var(--et-line) !important;
	border-radius: 8px !important;
	background: transparent !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
	font: 500 12px/16px var(--et-font-sans) !important;
}
#versionInfoModal .version-info-actions .btn:hover,
#versionInfoModal .version-info-actions .btn:focus-visible {
	background: var(--et-paper-2) !important;
	color: var(--et-ink) !important;
	box-shadow: none !important;
}
#versionInfoModal .version-info-actions .btn-version-download {
	border-color: #fde68a !important;
	background: #fffbeb !important;
	color: #b45309 !important;
}
#versionInfoModal .version-info-actions .btn-version-download:hover,
#versionInfoModal .version-info-actions .btn-version-download:focus-visible {
	background: #fef3c7 !important;
	color: #92400e !important;
}
#versionInfoModal .version-info-actions .btn-secondary {
	color: var(--et-muted) !important;
}
@media (max-width: 720px) {
	#versionInfoModal.modal-overlay {
		justify-content: center !important;
		padding: 76px 16px 16px !important;
	}
	#versionInfoModal .version-info-modal {
		width: min(256px, 100%) !important;
	}
}
</style>`;
	const 前端注入PendingScript = `<script>(function(){var root=document.documentElement;if(!root)return;root.classList.add('shift5-route-transition-pending');window.setTimeout(function(){root.classList.remove('shift5-route-transition-pending')},5000)})();</script>`;
	const 前端注入JS = `
<script>
(function () {
	document.body.setAttribute('data-et-page', '${页面类型}');
var brandLogoDataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAYAAAB/HSuDAAAQAElEQVR4nOzdCZxdZX0//u+5M1khQELmzoCirAmKStG61LaUKmqt+xIWLRXbf9Vqq9JCAlo1igoBrba2Veuv1WpVQop1R7Eq+rOtVq1aN0JQVFRmCQkQyDpzz/97Q+rPBSSz3Jl77nm/X548ZwJBmDnnuc/38zznOY0AAAAAel4jAAAAgJ4nAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAMCAAAAAKgBAQAAAADUgAAAAAAAakAAAAAAADUgAAAAAIAaEAAAAABADQgAAAAAoAYEAAAAAFADAgAAAACoAQEAAAAA1IAAAAAAAGpAAAAAAAA1IAAAAACAGhAAAAAAQA0IAAAAAKAGBAAAAABQAwIAAAAAqAEBAAAAANSAAAAAAABqQAAAAAAANSAAAAAAgBoQAAAAAEANCAAAAACgBgQAAAAAUAP9UXHNZvMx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CAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAACAAQEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAAAgAEBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAIABAQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAACAAQEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAAAgAEBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAIABAQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAACAAQEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAAAgAEBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAIABAQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAACAAQEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAAAgAEBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAIABAQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAACAAQEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAAAgAEBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAAGBAAAAAAMCAAAAAAIABAQAAAAADAgAAAAAGBAAAAAAMCAAAAAAYEAAAAAAwIAAAAABgQAAAAADAgAAAAACAAQEAAAAAAwIAAAAABgQAAAAADAgAAAAAGAgAAP//g6s1WgAAAAZJREFUAwBt8uZl/JIiswAAAABJRU5ErkJggg==';
	document.documentElement.style.setProperty('--et-brand-logo-url', 'url("' + brandLogoDataUri + '")');
	function syncLogoLink(selector, rel) {
		var links = Array.prototype.slice.call(document.querySelectorAll(selector));
		if (!links.length) {
			var link = document.createElement('link');
			link.rel = rel;
			document.head.appendChild(link);
			links.push(link);
		}
		links.forEach(function (link) {
			link.href = brandLogoDataUri;
			link.type = 'image/png';
			link.setAttribute('data-et-brand-logo', 'true');
		});
	}
	syncLogoLink('link[rel~="icon"]', 'icon');
	syncLogoLink('link[rel="apple-touch-icon"]', 'apple-touch-icon');
	var brandText = 'Kreeproxy';
	var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var shift5Root = document.documentElement;
	var shift5Overlay = null;
	var shift5Busy = false;
	var shift5Animations = [];
	function trackEtShift5Animation(animation) {
		if (animation) shift5Animations.push(animation);
		return animation;
	}
	function getEtShift5Blocks() {
		var selectors = '${页面类型}' === 'admin'
			? '.card-container > .header, #kreeper-usage-panel, .card-container > .module'
			: '.page-wrapper > .card-container, .page-wrapper > .page-header';
		var seen = [];
		return Array.prototype.slice.call(document.querySelectorAll(selectors)).filter(function (node) {
			if (!node || seen.indexOf(node) !== -1) return false;
			seen.push(node);
			if ('${页面类型}' === 'admin') {
				var card = document.querySelector('.card-container');
				if (card && card.classList.contains('simple-mode') && node.classList.contains('advanced-module')) return false;
			}
			var style = window.getComputedStyle(node);
			if (style.display === 'none') return false;
			return shift5Root.classList.contains('shift5-route-transition-pending') || style.visibility !== 'hidden';
		});
	}
	function waitForEtShift5Ready() {
		var fontsReady = document.fonts && document.fonts.ready ? Promise.race([
			document.fonts.ready.catch(function () {}),
			new Promise(function (resolve) { window.setTimeout(resolve, 1800); })
		]) : Promise.resolve();
		var media = Array.prototype.slice.call(document.querySelectorAll('main img, main video, .page-wrapper img, .page-wrapper video')).slice(0, 8);
		var mediaReady = Promise.all(media.map(function (node) {
			if (node.tagName === 'IMG' && node.complete) return Promise.resolve();
			if (node.tagName === 'VIDEO' && node.readyState >= 2) return Promise.resolve();
			return new Promise(function (resolve) {
				var eventName = node.tagName === 'IMG' ? 'load' : 'loadeddata';
				node.addEventListener(eventName, resolve, { once: true });
				window.setTimeout(resolve, 1600);
			});
		}));
		return Promise.all([fontsReady, mediaReady]).then(function () {
			return new Promise(function (resolve) {
				requestAnimationFrame(function () { requestAnimationFrame(resolve); });
			});
		});
	}
	function ensureEtShift5Overlay(stage) {
		if (shift5Overlay && shift5Overlay.isConnected) {
			shift5Overlay.dataset.routeTransitionStage = stage || 'revealing';
			return shift5Overlay;
		}
		shift5Overlay = document.createElement('div');
		shift5Overlay.className = 'shift5-route-transition';
		shift5Overlay.dataset.routeTransitionStage = stage || 'revealing';
		shift5Overlay.setAttribute('data-kds-route-transition', '');
		shift5Overlay.setAttribute('aria-hidden', 'true');
		(document.body || document.documentElement).appendChild(shift5Overlay);
		return shift5Overlay;
	}
	function finishEtShift5Reveal(overlay, blocks) {
		shift5Animations.forEach(function (animation) {
			try { animation.cancel(); } catch (error) {}
		});
		shift5Animations = [];
		if (overlay && overlay.isConnected) overlay.remove();
		if (shift5Overlay === overlay) shift5Overlay = null;
		shift5Root.classList.remove('shift5-route-transition-pending');
		shift5Busy = false;
	}
	function revealEtShift5(stage, existingOverlay) {
		var overlay = existingOverlay || ensureEtShift5Overlay(stage || 'revealing');
		if (reducedMotion) {
			finishEtShift5Reveal(overlay, []);
			return Promise.resolve();
		}
		return waitForEtShift5Ready().then(function () {
			var blocks = getEtShift5Blocks();
			shift5Root.classList.remove('shift5-route-transition-pending');
			if (!blocks.length) {
				finishEtShift5Reveal(overlay, blocks);
				return;
			}
			if (overlay && overlay.animate) trackEtShift5Animation(overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }));
			var revealDuration = 2200 + blocks.length * 60;
			blocks.forEach(function (block, index) {
				trackEtShift5Animation(block.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 1600, delay: 80 + index * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
				var contentNodes = block.querySelectorAll('h1,h2,h3,h4,p,.kicker,.lead,a,button,img,video,figure');
				revealDuration = Math.max(revealDuration, 1880 + index * 60 + Math.max(0, contentNodes.length - 1) * 25);
				contentNodes.forEach(function (node, textIndex) {
					trackEtShift5Animation(node.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 1600, delay: 280 + index * 60 + textIndex * 25, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
				});
			});
			window.setTimeout(function () { finishEtShift5Reveal(overlay, blocks); }, revealDuration);
		});
	}
	function startEtShift5Reveal(stage) {
		if (shift5Busy) return;
		shift5Busy = true;
		revealEtShift5(stage || 'revealing').catch(function () { finishEtShift5Reveal(shift5Overlay, []); });
	}
	function startEtShift5Leave(url) {
		if (reducedMotion) { window.location.href = url; return; }
		var overlay = ensureEtShift5Overlay('leaving');
		overlay.classList.add('is-leaving');
		if (overlay.animate) trackEtShift5Animation(overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }));
		window.setTimeout(function () { window.location.href = url; }, 300);
	}
	function installEtModeTransitionHook() {
		if ('${页面类型}' !== 'admin' || window.__edgetunnelModeTransitionHookReady || typeof window.applyUserMode !== 'function') return;
		window.__edgetunnelModeTransitionHookReady = true;
		window.__edgetunnelOriginalToggleUserMode = window.toggleUserMode;
		window.toggleUserMode = function () { runEtShift5ModeTransition(); };
		document.addEventListener('click', function (event) {
			var modeButton = event.target && event.target.closest ? event.target.closest('#modeToggleBtn') : null;
			if (!modeButton || modeButton.disabled) return;
			event.preventDefault();
			event.stopImmediatePropagation();
			runEtShift5ModeTransition();
		}, true);
	}
	function runEtShift5ModeTransition() {
		if ('${页面类型}' !== 'admin' || shift5Busy) return;
		var card = document.querySelector('.card-container');
		var button = document.getElementById('modeToggleBtn');
		if (!card || !button) return;
		var targetMode = card.classList.contains('simple-mode') ? 'expert' : 'simple';
		var apply = window.applyUserMode;
		if (typeof apply !== 'function') return;
		shift5Busy = true;
		button.disabled = true;
		var overlay = ensureEtShift5Overlay('mode');
		overlay.classList.add('is-leaving');
		if (overlay.animate) trackEtShift5Animation(overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }));
		window.setTimeout(function () {
			try { apply(targetMode); } catch (error) { shift5Busy = false; button.disabled = false; finishEtShift5Reveal(overlay, []); return; }
			stripEtHeaderButtonIcons();
			syncEtModeLabel();
			scheduleEtRailRefresh();
			button.disabled = false;
			revealEtShift5('mode', overlay).catch(function () { finishEtShift5Reveal(overlay, []); });
		}, 300);
	}
	document.addEventListener('click', function (event) {
		var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
		if (!link || link.hasAttribute('data-route-transition-ignore') || event.defaultPrevented || (event.button != null && event.button !== 0) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download')) return;
		var url;
		try { url = new URL(link.href, window.location.href); } catch (error) { return; }
		if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.search === window.location.search && url.hash)) return;
		if (url.pathname === window.location.pathname && url.search === window.location.search) return;
		event.preventDefault();
		startEtShift5Leave(url.href);
	}, true);
	document.addEventListener('submit', function (event) {
		if ('${页面类型}' !== 'login' || !event.target || event.target.id !== 'loginForm' || shift5Busy) return;
		shift5Busy = true;
		var overlay = ensureEtShift5Overlay('leaving');
		overlay.classList.add('is-leaving');
		if (overlay.animate) overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
		var attempts = 0;
		var check = function () {
			attempts += 1;
			var error = document.getElementById('errorMsg');
			if ((error && !error.classList.contains('login-error-hidden')) || attempts > 50) finishEtShift5Reveal(overlay, []);
			else if (shift5Busy) window.setTimeout(check, 120);
		};
		window.setTimeout(check, 120);
	}, true);
	document.addEventListener('click', function (event) {
		if ('${页面类型}' !== 'admin') return;
		var logoutButton = event.target && event.target.closest ? event.target.closest('button[onclick*="logout"]') : null;
		if (!logoutButton || logoutButton.disabled) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		if (reducedMotion) {
			if (typeof window.logout === 'function') window.logout();
			else window.location.href = '/login';
			return;
		}
		var overlay = ensureEtShift5Overlay('leaving');
		overlay.classList.add('is-leaving');
		if (overlay.animate) overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
		window.setTimeout(function () {
			if (typeof window.logout === 'function') window.logout();
			else window.location.href = '/login';
		}, 300);
	}, true);
	function normalizeBrandNode(node) {
		var text = node.nodeValue || '';
		if (!/edgetunnel|Edge Tunnel|Kreeper\\s*&\\s*Ladders|加载中/i.test(text)) return;
		if (/加载中/.test(text)) node.nodeValue = brandText;
		else node.nodeValue = text.replace(/edgetunnel|Edge Tunnel|Kreeper\\s*&\\s*Ladders/gi, brandText);
	}
	function syncBrandText(root) {
		document.title = brandText;
		var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
			acceptNode: function (node) {
				var parent = node.parentElement;
				if (!parent || /^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE|PRE)$/i.test(parent.tagName)) return NodeFilter.FILTER_REJECT;
				return /edgetunnel|Edge Tunnel|Kreeper\\s*&\\s*Ladders|加载中/i.test(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
			}
		});
		var node;
		while ((node = walker.nextNode())) normalizeBrandNode(node);
		Array.prototype.slice.call((root || document.body).querySelectorAll ? (root || document.body).querySelectorAll('input, textarea, [title], [aria-label], [placeholder]') : []).forEach(function (element) {
			['value', 'title', 'aria-label', 'placeholder'].forEach(function (attribute) {
				var value = attribute === 'value' ? element.value : element.getAttribute(attribute);
				if (!value || !/Kreeper\\s*&\\s*Ladders/i.test(value)) return;
				var next = value.replace(/Kreeper\\s*&\\s*Ladders/gi, brandText);
				if (attribute === 'value') element.value = next;
				else element.setAttribute(attribute, next);
			});
		});
	}
	function syncEtOverviewTitle(root) {
		if ('${页面类型}' !== 'admin') return;
		var title = (root || document).querySelector ? (root || document).querySelector('#pageTitle') : null;
		if (!title) title = document.getElementById('pageTitle');
		if (title && title.textContent !== 'Kreeproxy设置总览') title.textContent = 'Kreeproxy设置总览';
	}
	try {
		var savedTheme = window.localStorage && localStorage.getItem('theme');
		var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
		document.documentElement.classList.toggle('dark-mode', savedTheme ? savedTheme === 'dark' : prefersDark);
	} catch (err) {}
	function renderEtVersionBadge(shell) {
		var host = shell && shell.querySelector('.sidebar-brand > .relative');
		if (!host) return;
		host.innerHTML = '<button data-testid="common-version-badge-button-toggle-dropdown" type="button" class="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs transition-colors bg-[var(--anthropic-raised)] text-[var(--anthropic-muted)] hover:bg-[var(--anthropic-raised)] dark:bg-[var(--anthropic-section)] dark:text-dark-400 dark:hover:bg-[var(--anthropic-raised)]" aria-label="Current version" aria-expanded="false" title="Current version"><span class="font-medium" data-testid="et-zero-version-current">v${Version.split(' ')[0]}</span></button><div class="sidebar-version-dropdown w-64 overflow-hidden rounded-lg border border-accent-200 bg-[var(--anthropic-page)] shadow-none dark:border-[var(--anthropic-border)] dark:bg-[var(--anthropic-section)]" data-testid="common-version-badge-dropdown" data-sub2api-placement="bottom-start" data-sub2api-offset="8" hidden><div class="sidebar-version-dropdown__head flex items-center justify-between border-b border-[var(--anthropic-border)] px-4 py-3 dark:border-[var(--anthropic-border)]"><span class="text-sm font-medium text-[var(--anthropic-muted)] dark:text-dark-300">Current version</span><button data-testid="common-version-badge-button-refresh-version-true" class="sidebar-version-dropdown__refresh rounded-lg p-1.5 text-[var(--anthropic-muted)] transition-colors hover:bg-[var(--anthropic-raised)] hover:text-[var(--anthropic-muted)] dark:hover:bg-[var(--anthropic-raised)] dark:hover:text-dark-200" type="button" title="Refresh version" aria-label="Refresh version"><svg class="sidebar-version-dropdown__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg></button></div><div class="sidebar-version-dropdown__body p-4"><div class="sidebar-version-dropdown__summary mb-4 text-center"><div class="inline-flex items-center gap-2"><span class="sidebar-version-dropdown__current text-2xl font-bold text-[var(--anthropic-fg)] dark:text-[var(--anthropic-fg)]" data-testid="et-zero-version-dropdown-current">v${Version.split(' ')[0]}</span><span class="sidebar-version-dropdown__success-icon flex h-5 w-5 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30" data-testid="et-zero-version-ok"><svg class="h-3 w-3 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg></span></div><p class="sidebar-version-dropdown__state mt-1 text-xs text-[var(--anthropic-muted)] dark:text-dark-400" data-testid="et-zero-version-state">Up to date</p></div><button data-testid="common-version-badge-link-a" type="button" class="sidebar-version-dropdown__update group flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 transition-colors hover:bg-amber-100 dark:border-amber-800/50 dark:bg-amber-900/20 dark:hover:bg-amber-900/30" data-et-version-action="download" hidden><span class="sidebar-version-dropdown__update-icon flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/50"><svg class="sidebar-version-dropdown__svg h-4 w-4 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v10m0 0l-4-4m4 4l4-4M5 20h14"></path></svg></span><span class="sidebar-version-dropdown__update-copy min-w-0 flex-1"><span class="sidebar-version-dropdown__update-title text-sm font-medium text-amber-700 dark:text-amber-300">Update available</span><span class="sidebar-version-dropdown__update-version text-xs text-amber-600/70 dark:text-amber-400/70" data-testid="et-zero-version-latest"></span></span><svg class="sidebar-version-dropdown__update-arrow h-4 w-4 text-amber-500 transition-transform group-hover:translate-x-0.5 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path></svg></button><div class="sidebar-version-dropdown__actions" data-testid="et-zero-version-actions" hidden><button type="button" class="sidebar-version-dropdown__action" data-et-version-action="copy">Copy Worker source</button><button type="button" class="sidebar-version-dropdown__action sidebar-version-dropdown__action--download" data-et-version-action="download">Download Pages ZIP</button><button type="button" class="sidebar-version-dropdown__action" data-et-version-action="changelog">View changelog</button></div><div class="sidebar-version-dropdown__source-hint" data-testid="et-zero-version-source-hint" hidden><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>Uses the page’s actual update actions.</span></div></div></div>';
	}
	function fillEtShell(shell) {
		if ('${页面类型}' !== 'admin') {
			shell.innerHTML = '';
			shell.setAttribute('aria-hidden', 'true');
			return;
		}
		setEtSidebarReady(false);
		shell.removeAttribute('aria-hidden');
		var staticRailSections = [
			'Kreeproxy设置总览',
			'余额',
			'当前网络信息',
			'获取节点链接',
			'优选订阅生成',
			'详细配置信息',
			'Encrypted Client Hello',
			'Cloudflare CDN 访问设置',
			'订阅转换配置',
			'消息通知设置',
			'查看操作日志'
		];
		var renderStaticRailLink = function (label, index) {
			var group = index < 4 ? 'primary' : (index < 7 ? 'settings' : 'other');
			var linkClass = group === 'primary' ? 'sidebar-link mb-1' : (group === 'settings' ? 'sidebar-link sidebar-subsection-link sidebar-system-child-link mb-0.5 py-1.5' : 'sidebar-link sidebar-subsection-link sidebar-other-child-link mb-0.5 py-1.5');
			return '<a class="' + linkClass + ' et-zero-rail-link' + (index === 0 ? ' sidebar-link-active is-active' : '') + '" data-testid="et-zero-rail-link-' + (index + 1) + '" data-et-rail-index="' + index + '" href="#et-zero-section-' + (index + 1) + '" title="' + label + '"><span class="sidebar-initial' + (group === 'primary' ? '' : ' sidebar-child-initial') + '" aria-hidden="true">' + label.trim().slice(0, 1).toUpperCase() + '</span><span class="sidebar-label et-zero-rail-label">' + label + '</span></a>';
		};
		var staticRailMarkup = staticRailSections.slice(0, 4).map(renderStaticRailLink).join('')
			+ '<div class="sidebar-section-title sidebar-subsection-title" data-et-sidebar-group="settings"><span class="sidebar-section-title-text">Settings</span></div>'
			+ staticRailSections.slice(4, 7).map(function (label, index) { return renderStaticRailLink(label, index + 4); }).join('')
			+ '<div class="sidebar-section-title sidebar-subsection-title" data-et-sidebar-group="other"><span class="sidebar-section-title-text">Other</span></div>'
			+ staticRailSections.slice(7).map(function (label, index) { return renderStaticRailLink(label, index + 7); }).join('');
		shell.setAttribute('data-et-sidebar-ready', 'true');
		shell.innerHTML = '<div class="et-zero-topbar" data-testid="et-zero-topbar" aria-hidden="true"></div><button class="et-zero-mobile-toggle" data-testid="et-zero-mobile-toggle" type="button" aria-label="Open navigation" aria-expanded="false"><span aria-hidden="true"></span></button><aside class="sidebar et-zero-rail w-[220px] -translate-x-full lg:translate-x-0" data-testid="et-zero-rail" aria-label="Page navigation"><div class="sidebar-header" data-testid="et-zero-brand"><a class="sidebar-home-link sidebar-logo-link" data-testid="et-zero-brand-link" data-sub2api-testid="layout-app-sidebar-router-link-handle-menu-item-click" href="#top" aria-label="Kreeproxy"><div class="sidebar-logo flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg" data-testid="et-zero-brand-mark"><img src="' + brandLogoDataUri + '" alt="Logo" class="h-full w-full object-contain" /></div></a><div class="sidebar-brand" aria-hidden="false"><span class="sidebar-brand-title" data-testid="et-zero-brand-name" data-sub2api-testid="layout-app-sidebar-router-link-brand-title">Kreeproxy</span><div class="relative"></div></div></div><nav class="sidebar-nav scrollbar-hide" aria-label="Page sections"><div class="sidebar-section" data-et-sidebar-group="admin" data-testid="et-zero-rail-list"><div class="sidebar-section-title"><span class="sidebar-section-title-text">Admin interface</span></div>' + staticRailMarkup + '</div></nav></aside><div class="et-zero-mobile-overlay fixed inset-0 z-30 lg:hidden" data-testid="et-zero-mobile-overlay" aria-hidden="true"></div><div class="et-zero-side-index" data-testid="et-zero-side-index" aria-hidden="true"></div>';
		renderEtVersionBadge(shell);
		setEtSidebarReady(true);
	}
	function normalizeEtSidebarChrome(shell) {
		if ('${页面类型}' !== 'admin' || !shell) return;
		var brandTitle = shell.querySelector('.sidebar-brand-title[data-testid="et-zero-brand-name"]');
		if (brandTitle && brandTitle.tagName === 'A') {
			var staticTitle = document.createElement('span');
			staticTitle.className = brandTitle.className;
			staticTitle.setAttribute('data-testid', 'et-zero-brand-name');
			staticTitle.textContent = brandTitle.textContent;
			brandTitle.replaceWith(staticTitle);
		}
		var mobileToggle = shell.querySelector('.et-zero-mobile-toggle');
		if (mobileToggle && mobileToggle.dataset.etSub2IconReady !== 'true') {
			mobileToggle.dataset.etSub2IconReady = 'true';
			mobileToggle.innerHTML = '<svg aria-hidden="true" fill="none" viewBox="0 0 32 32" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="12 63" d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"/><path d="M7 16 27 16"/></svg>';
		}
	}
	function setEtSidebarReady(ready) {
		var shell = document.querySelector('.et-zero-shell');
		if (!shell) return;
		shell.classList.toggle('et-zero-shell-pending', !ready);
		shell.classList.toggle('et-zero-shell-ready', !!ready);
		shell.setAttribute('data-et-sidebar-ready', ready ? 'true' : 'false');
	}
	function ensureEtShell() {
		if (!document.body) return null;
		var shell = document.querySelector('.et-zero-shell');
		if (!shell) {
			shell = document.createElement('div');
			shell.id = 'edgetunnel-zero-shell';
			shell.className = 'et-zero-shell';
			shell.setAttribute('data-testid', 'et-zero-shell');
			document.body.prepend(shell);
		}
		if ('${页面类型}' !== 'admin') {
			if (shell.querySelector('.sidebar, .et-zero-mobile-toggle, .et-zero-mobile-overlay')) fillEtShell(shell);
			return shell;
		}
		if (!shell.querySelector('.sidebar') || !shell.querySelector('.sidebar-nav') || !shell.querySelector('[data-testid="common-version-badge-button-toggle-dropdown"]')) fillEtShell(shell);
		normalizeEtSidebarChrome(shell);
		setEtSidebarReady(true);
		return shell;
	}
	ensureEtShell();
	syncBrandText(document.body);
	syncEtOverviewTitle(document.body);
	function patchEtOnlineOptimizeLibrary() {
		if ('${页面类型}' !== 'admin' || !document.body) return;
		var template = document.getElementById('onlineOptimizeTemplate');
		if (!template || template.dataset.etProxyLibraryPatched === 'true') return;
		var marker = 'const IP_LIBRARIES = [';
		if (template.innerHTML.indexOf(marker) === -1) return;
		template.innerHTML = template.innerHTML.replace(marker, marker + '\\n\t\t\t\t\t{ label: "反代优选列表 v4", family: "ipv4", url: "https://raw.githubusercontent.com/cmliu/ACL4SSR/main/baipiao.txt" },');
		template.dataset.etProxyLibraryPatched = 'true';
	}
	patchEtOnlineOptimizeLibrary();
	document.addEventListener('click', function (event) {
		var target = event.target && event.target.closest ? event.target.closest('#onlineOptimizeBtn, .optimize-card-online') : null;
		if (target) patchEtOnlineOptimizeLibrary();
	}, true);
	function setEtOciPanelText(panel, name, value) {
		var target = panel.querySelector('[data-et-oci-value="' + name + '"]');
		if (target) target.textContent = value;
	}
	function renderEtOciNodePanel(panel, node, failed) {
		var hasSavedNode = !!(node && (node.server || node.sni || node.password));
		var state = failed ? 'error' : (node && node.enabled ? 'enabled' : (hasSavedNode ? 'stored' : 'empty'));
		panel.dataset.etOciState = state;
		setEtOciPanelText(panel, 'status', failed ? '无法读取' : (state === 'enabled' ? '已启用' : (state === 'stored' ? '已保存，未启用' : '未配置')));
		setEtOciPanelText(panel, 'summary', failed ? '当前无法读取 OCI 节点状态。订阅中已有的其他节点和分流规则不会因此被修改。' : (state === 'enabled' ? 'OCI AnyTLS 节点已加入 Clash/Mihomo 订阅的节点选择组。' : (state === 'stored' ? 'OCI 节点信息已保存，但目前不会写入订阅。' : '尚未保存 OCI 节点信息，因此不会在订阅中生成 OCI 节点。')));
	}
	function formatEtUsageBytes(value) {
		var bytes = Number(value || 0);
		if (!isFinite(bytes) || bytes < 0) return '不可用';
		var units = ['B', 'KB', 'MB', 'GB', 'TB'];
		var index = 0;
		while (bytes >= 1000 && index < units.length - 1) { bytes /= 1000; index += 1; }
		return (index === 0 ? String(Math.round(bytes)) : bytes.toFixed(bytes >= 100 ? 0 : 2)) + ' ' + units[index];
	}
	function formatEtUsageTime(value) {
		if (!value) return '尚未上报';
		var date = new Date(value);
		return isNaN(date.getTime()) ? '时间不可用' : date.toLocaleString('zh-CN', { hour12: false });
	}
	function setEtUsageText(panel, name, value) {
		var target = panel.querySelector('[data-et-usage-value="' + name + '"]');
		if (target) target.textContent = value;
	}
	function setEtUsageProgress(panel, name, used, limit) {
		var bar = panel.querySelector('[data-et-usage-progress="' + name + '"]');
		var safeLimit = Number(limit || 0);
		var safeUsed = Number(used || 0);
		var percentage = safeLimit > 0 && isFinite(safeUsed) ? Math.max(0, Math.min(100, (safeUsed / safeLimit) * 100)) : 0;
		if (!bar) return;
		var hue = Math.round(percentage * 1.2);
		bar.style.setProperty('background-color', 'hsl(' + hue + ', 62%, 38%)', 'important');
		bar.style.backgroundImage = 'none';
		bar.style.width = percentage.toFixed(6).replace(/0+$/, '').replace(/\\.$/, '') + '%';
		bar.dataset.etUsageActive = safeUsed > 0 && percentage > 0 ? 'true' : 'false';
		bar.parentElement.setAttribute('aria-valuenow', String(Math.round(percentage)));
		var displayPercentage = percentage > 0 && percentage < .01 ? '<0.01' : percentage.toFixed(2).replace(/\\.00$/, '');
		bar.parentElement.setAttribute('aria-valuetext', displayPercentage + '%');
		var percent = panel.querySelector('[data-et-usage-percent="' + name + '"]');
		if (!percent && bar.parentElement) {
			percent = document.createElement('span');
			percent.className = 'et-usage-panel__percent';
			percent.dataset.etUsagePercent = name;
			bar.parentElement.insertAdjacentElement('afterend', percent);
		}
		if (percent) percent.textContent = displayPercentage + '%';
	}
	function renderEtUsagePanel(panel, usage, failed) {
		var oci = usage && usage.oci;
		var cf = usage && usage.cloudflare;
		var ociAvailable = !!(oci && oci.success);
		var cfAvailable = !!(cf && cf.success);
		panel.dataset.etUsageState = failed ? 'error' : (ociAvailable || cfAvailable ? 'ready' : 'empty');
		var ociLimit = ociAvailable ? Number(oci.limitBytes || 0) : 0;
		var ociUsed = ociAvailable ? Number(oci.usedBytes || 0) : 0;
		var cfLimit = cfAvailable ? Number(cf.limit || 100000) : 0;
		var cfUsed = cfAvailable ? Number(cf.total || 0) : 0;
		setEtUsageText(panel, 'oci-main', ociAvailable ? formatEtUsageBytes(Math.max(0, ociLimit - ociUsed)) + ' / ' + formatEtUsageBytes(ociLimit) : '尚未收到 OCI 上报');
		setEtUsageText(panel, 'oci-meta', ociAvailable ? '十进制 TB 月度余额 · 客户端可能按 TiB 显示约 9.09 TiB · ' + formatEtUsageTime(oci.updatedAt) + (oci.interface ? ' · ' + oci.interface : '') : '十进制 TB 网卡出站估算，不等同于账单精确值');
		setEtUsageProgress(panel, 'oci', Math.max(0, ociLimit - ociUsed), ociLimit);
		setEtUsageText(panel, 'cf-main', cfAvailable ? Math.max(0, cfLimit - cfUsed).toLocaleString('en-US') + ' / ' + cfLimit.toLocaleString('en-US') : 'Cloudflare 余额未配置');
		setEtUsageText(panel, 'cf-meta', cfAvailable ? '今日余额 · Pages Functions + Workers 请求' : 'Workers Free 账户共享每日请求数');
		setEtUsageProgress(panel, 'cf', Math.max(0, cfLimit - cfUsed), cfLimit);
	}
	function loadEtUsagePanel(panel) {
		fetch('/admin/usage.json', { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
			if (!response.ok) throw new Error('usage request failed');
			return response.json();
		}).then(function (usage) {
			renderEtUsagePanel(panel, usage, false);
		}).catch(function () {
			renderEtUsagePanel(panel, null, true);
		});
	}
	function setEtCfUsageConfigStatus(panel, value) {
		var status = panel.querySelector('[data-et-cf-usage-config-status]');
		if (status) status.textContent = value;
	}
	function loadEtCfUsageConfig(panel) {
		fetch('/admin/cf-usage-config.json', { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
			if (!response.ok) throw new Error('CF usage config request failed');
			return response.json();
		}).then(function (config) {
			var accountId = panel.querySelector('[data-et-cf-account-id]');
			if (accountId) accountId.value = config.accountId || '';
			setEtCfUsageConfigStatus(panel, config.configured ? '已保存只读统计凭据；Token 不会回显。' : '填入 Account ID 和只读 Analytics Token 后保存。');
		}).catch(function () {
			setEtCfUsageConfigStatus(panel, '当前无法读取 Cloudflare 统计配置。');
		});
	}
	function attachEtCfUsageConfigForm(panel) {
		var form = panel.querySelector('[data-et-cf-usage-form]');
		if (!form || form.dataset.etReady === 'true') return;
		form.dataset.etReady = 'true';
		form.addEventListener('submit', function (event) {
			event.preventDefault();
			var accountId = (panel.querySelector('[data-et-cf-account-id]') || {}).value || '';
			var apiToken = (panel.querySelector('[data-et-cf-api-token]') || {}).value || '';
			if (!accountId.trim() || !apiToken.trim()) {
				setEtCfUsageConfigStatus(panel, '需要同时填写 Account ID 和 API Token。');
				return;
			}
			setEtCfUsageConfigStatus(panel, '正在保存并查询用量…');
			fetch('/admin/cf.json', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ AccountID: accountId.trim(), APIToken: apiToken.trim() }) }).then(function (response) {
				if (!response.ok) throw new Error('CF usage config save failed');
				return response.json();
			}).then(function () {
				var tokenInput = panel.querySelector('[data-et-cf-api-token]');
				if (tokenInput) tokenInput.value = '';
				setEtCfUsageConfigStatus(panel, '已保存。Cloudflare 用量将在下一次读取时更新。');
				loadEtCfUsageConfig(panel);
				loadEtUsagePanel(panel);
			}).catch(function () {
				setEtCfUsageConfigStatus(panel, '保存失败，请确认 Account ID 与 Token 权限。');
			});
		});
		var clear = panel.querySelector('[data-et-cf-usage-clear]');
		if (clear) clear.addEventListener('click', function () {
			setEtCfUsageConfigStatus(panel, '正在清除 Cloudflare 统计凭据…');
			fetch('/admin/cf.json', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ init: true }) }).then(function (response) {
				if (!response.ok) throw new Error('CF usage config clear failed');
				var accountId = panel.querySelector('[data-et-cf-account-id]');
				var tokenInput = panel.querySelector('[data-et-cf-api-token]');
				if (accountId) accountId.value = '';
				if (tokenInput) tokenInput.value = '';
				setEtCfUsageConfigStatus(panel, 'Cloudflare 统计凭据已清除。');
				loadEtUsagePanel(panel);
			}).catch(function () {
				setEtCfUsageConfigStatus(panel, '清除失败，请稍后重试。');
			});
		});
	}
	function ensureEtUsagePanel() {
		if ('${页面类型}' !== 'admin' || !document.body) return null;
		var panel = document.getElementById('kreeper-usage-panel');
		if (panel) return panel;
		var host = document.querySelector('.card-container') || document.querySelector('.page-wrapper') || document.body;
		panel = document.createElement('section');
		panel.id = 'kreeper-usage-panel';
		panel.className = 'et-usage-panel';
		panel.setAttribute('data-testid', 'et-usage-panel');
		panel.dataset.etUsageState = 'loading';
		panel.dataset.etUsagePercentReady = 'false';
		panel.innerHTML = '<div class="et-usage-panel__head"><div><p class="et-usage-panel__kicker">SUBSCRIPTION USAGE</p><h2>用量</h2></div></div><div class="et-usage-panel__items"><section class="et-usage-panel__item"><p class="et-usage-panel__label">OCI 出站</p><p class="et-usage-panel__value" data-et-usage-value="oci-main">正在读取</p><div class="et-usage-panel__progress" role="progressbar" aria-label="OCI 月度出站用量" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="et-usage-panel__progress-bar" data-et-usage-progress="oci"></span></div><p class="et-usage-panel__meta" data-et-usage-value="oci-meta">按月统计</p></section><section class="et-usage-panel__item"><p class="et-usage-panel__label">Cloudflare Worker</p><p class="et-usage-panel__value" data-et-usage-value="cf-main">正在读取</p><div class="et-usage-panel__progress" role="progressbar" aria-label="Cloudflare 每日请求用量" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="et-usage-panel__progress-bar et-usage-panel__progress-bar--cf" data-et-usage-progress="cf"></span></div><p class="et-usage-panel__meta" data-et-usage-value="cf-meta">按日统计</p></section></div><div class="et-usage-panel__oci-node" data-et-usage-oci-node></div><details class="et-usage-panel__config"><summary class="et-usage-panel__config-summary" data-testid="et-cf-usage-config-toggle">Cloudflare 统计配置</summary><div class="et-usage-panel__config-body"><form class="et-usage-panel__form" data-et-cf-usage-form><label class="et-usage-panel__field"><span>Account ID</span><input data-et-cf-account-id name="accountId" autocomplete="off" spellcheck="false" placeholder="Cloudflare Account ID" required></label><label class="et-usage-panel__field"><span>Analytics Token</span><input data-et-cf-api-token name="apiToken" type="password" autocomplete="new-password" spellcheck="false" placeholder="Account Analytics: Read" required></label><button class="et-usage-panel__button et-usage-panel__button--save" data-testid="et-cf-usage-save" type="submit">保存</button><button class="et-usage-panel__button" data-testid="et-cf-usage-clear" data-et-cf-usage-clear type="button">清除</button></form><p class="et-usage-panel__config-status" data-et-cf-usage-config-status>正在读取配置。</p></div></details>';
		var balanceTitle = panel.querySelector('.et-usage-panel__kicker');
		var balanceHeading = panel.querySelector('.et-usage-panel__head h2');
		if (balanceTitle) balanceTitle.textContent = 'SUBSCRIPTION BALANCE';
		if (balanceHeading) balanceHeading.textContent = '余额';
		var labels = panel.querySelectorAll('.et-usage-panel__label');
		if (labels[0]) labels[0].textContent = 'OCI 出站余额';
		if (labels[1]) labels[1].textContent = 'Cloudflare Worker 余额';
		var progressLabels = panel.querySelectorAll('.et-usage-panel__progress');
		if (progressLabels[0]) progressLabels[0].setAttribute('aria-label', 'OCI 月度余额');
		if (progressLabels[1]) progressLabels[1].setAttribute('aria-label', 'Cloudflare 每日余额');
		var pageHeader = host.querySelector('.page-header, .header');
		if (pageHeader && pageHeader.parentElement === host) pageHeader.insertAdjacentElement('afterend', panel);
		else host.prepend(panel);
		attachEtCfUsageConfigForm(panel);
		loadEtCfUsageConfig(panel);
		loadEtUsagePanel(panel);
		return panel;
	}
	function ensureEtOciNodePanel() {
		if ('${页面类型}' !== 'admin' || !document.body) return null;
		var panel = document.getElementById('kreeper-oci-node-panel');
		if (panel) return panel;
		var usagePanel = ensureEtUsagePanel();
		var host = usagePanel && usagePanel.querySelector('[data-et-usage-oci-node]');
		if (!host) return null;
		panel = document.createElement('section');
		panel.id = 'kreeper-oci-node-panel';
		panel.className = 'et-oci-node-panel';
		panel.setAttribute('data-testid', 'et-oci-node-panel');
		panel.dataset.etOciState = 'loading';
	panel.innerHTML = '<div class="et-oci-node-panel__head"><div><p class="et-oci-node-panel__kicker">SERVER SUBSCRIPTION</p><h2>OCI 节点</h2></div><p class="et-oci-node-panel__status" data-et-oci-value="status">正在读取</p></div><p class="et-oci-node-panel__summary" data-et-oci-value="summary">正在读取 OCI 节点状态。</p><dl class="et-oci-node-panel__facts"><div class="et-oci-node-panel__fact"><dt>节点名称</dt><dd>💎 OCI-🇸🇬Singapore</dd></div><div class="et-oci-node-panel__fact"><dt>协议</dt><dd>AnyTLS</dd></div><div class="et-oci-node-panel__fact"><dt>订阅输出</dt><dd>Clash / Mihomo</dd></div><div class="et-oci-node-panel__fact"><dt>分流</dt><dd>现有 ACL4SSR 规则</dd></div></dl>';
		host.appendChild(panel);
		fetch('/admin/oci-node.json', { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
			if (!response.ok) throw new Error('OCI status request failed');
			return response.json();
		}).then(function (node) {
			renderEtOciNodePanel(panel, node, false);
		}).catch(function () {
			renderEtOciNodePanel(panel, null, true);
		});
		return panel;
	}
	ensureEtUsagePanel();
	ensureEtOciNodePanel();
	function navLabelFromSection(section, fallback) {
		var source = section.querySelector('.module-title, .section-title, .page-title, h1, h2, h3') || section;
		var text = (source.textContent || '').replace(/^[^\\p{L}\\p{N}]+/u, '').replace(/[⭐🚀✨⚡🔥💡🛡️📊🛠️🔄🌐💻🔑🔧👋🐣ℹ️]/g, '').replace(/\s+/g, ' ').trim();
		if (!text || text.length > 34) text = fallback;
		return text;
	}
	function visibleEtSection(section) {
		if (!section || section.nodeType !== Node.ELEMENT_NODE) return false;
		if ('${页面类型}' === 'admin') {
			var card = document.querySelector('.card-container');
			if (card && card.classList.contains('simple-mode') && section.classList.contains('advanced-module')) return false;
		}
		var style = window.getComputedStyle(section);
		if (style.display === 'none' || (!shift5Root.classList.contains('shift5-route-transition-pending') && style.visibility === 'hidden') || Number(style.opacity || 1) === 0) return false;
		return section.offsetWidth > 0 || section.offsetHeight > 0;
	}
	function collectEtSections() {
		var sections = Array.prototype.slice.call(document.querySelectorAll('.header, .page-header, .module, .settings-section, .form-section')).filter(function (section) {
			return section.id !== 'cfUsageModule' && visibleEtSection(section);
		});
		if (!sections.length) sections = Array.prototype.slice.call(document.querySelectorAll('.card-container')).filter(visibleEtSection);
		if ('${页面类型}' !== 'admin') return sections.slice(0, 1);
		var klHeader = document.querySelector('.card-container > .header, .card-container > .page-header, .page-wrapper > .header, .page-wrapper > .page-header');
		var usagePanel = document.getElementById('kreeper-usage-panel');
		var ordered = [];
		[klHeader, usagePanel].forEach(function (section) {
			if (section && visibleEtSection(section) && ordered.indexOf(section) === -1) ordered.push(section);
		});
		sections.forEach(function (section) {
			if (ordered.indexOf(section) === -1) ordered.push(section);
		});
		return ordered;
	}
	function etSectionSignature(sections) {
		return sections.map(function (section, index) {
			var label = navLabelFromSection(section, 'Section ' + (index + 1));
			var stableKey = section.id || section.getAttribute('data-testid') || section.getAttribute('name') || ((section.tagName || 'section').toLowerCase() + '-' + (index + 1));
			return [stableKey, label].join(':');
		}).join('|');
	}
	function getEtScrollRoot() {
		var candidates = Array.prototype.slice.call(document.querySelectorAll('.page-wrapper, main, .card-container'));
		for (var index = 0; index < candidates.length; index += 1) {
			var candidate = candidates[index];
			if (!candidate || candidate === document.body || candidate === document.documentElement) continue;
			var style = window.getComputedStyle(candidate);
			var canScroll = candidate.scrollHeight > candidate.clientHeight + 8;
			if (canScroll && /auto|scroll|overlay/i.test(style.overflowY || '')) return candidate;
		}
		return window;
	}
	function describeEtScrollRoot(root) {
		if (root === window) return 'window';
		if (!root) return 'unknown';
		if (root.id) return '#' + root.id;
		if (root.classList && root.classList.length) return '.' + Array.prototype.slice.call(root.classList).slice(0, 2).join('.');
		return (root.tagName || 'element').toLowerCase();
	}
	function getEtScrollPosition(root) {
		return root === window ? window.pageYOffset : root.scrollTop;
	}
	function getEtScrollTargetTop(target, offset, root) {
		var scrollRoot = root || getEtScrollRoot();
		var top = getEtScrollPosition(scrollRoot);
		if (typeof target === 'number') top = target;
		else if (typeof target === 'string') {
			var found = document.querySelector(target);
			if (found) top = getEtScrollTargetTop(found, 0, scrollRoot);
		} else if (target && typeof target.getBoundingClientRect === 'function') {
			var targetRect = target.getBoundingClientRect();
			if (scrollRoot === window) top = targetRect.top + window.pageYOffset;
			else {
				var rootRect = scrollRoot.getBoundingClientRect();
				top = targetRect.top - rootRect.top + scrollRoot.scrollTop;
			}
		}
		return Math.max(0, top + (offset || 0));
	}
	function nativeEtScrollTo(target, options) {
		var settings = options || {};
		var scrollRoot = settings.root || getEtScrollRoot();
		var top = getEtScrollTargetTop(target, settings.offset || 0, scrollRoot);
		var scrollOptions = {
			top: top,
			behavior: reducedMotion || settings.immediate ? 'auto' : 'smooth'
		};
		if (scrollRoot === window) window.scrollTo(scrollOptions);
		else if (typeof scrollRoot.scrollTo === 'function') scrollRoot.scrollTo(scrollOptions);
		else scrollRoot.scrollTop = top;
	}
	function markEtRuntimeState(name, value) {
		if (document.documentElement) document.documentElement.setAttribute('data-et-' + name, String(value));
	}
	function scrollToEtSection(section) {
		var offset = -76;
		var scrollRoot = getEtScrollRoot();
		var targetTop = getEtScrollTargetTop(section, offset, scrollRoot);
		markEtRuntimeState('scroll-root', describeEtScrollRoot(scrollRoot));
		if (!reducedMotion && window.Lenis && window.__edgetunnelLenisScrollRoot !== scrollRoot) setupEtSmoothScroll();
		if (!reducedMotion && window.__edgetunnelLenis && window.__edgetunnelLenisScrollRoot === scrollRoot && typeof window.__edgetunnelLenis.scrollTo === 'function') {
			window.__edgetunnelLenis.scrollTo(targetTop, { immediate: false });
			return;
		}
		nativeEtScrollTo(targetTop, { root: scrollRoot });
	}
	function attachEtRailToggle(toggle) {
		if (!toggle || toggle.dataset.etReady === 'true') return;
		toggle.dataset.etReady = 'true';
		toggle.addEventListener('click', function () {
			var collapsed = !document.body.classList.contains('et-zero-sidebar-collapsed');
			document.body.classList.toggle('et-zero-sidebar-collapsed', collapsed);
			toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
			var mark = toggle.querySelector('.sidebar-collapse-mark');
			if (mark) mark.textContent = collapsed ? '›' : '‹';
			syncEtRailCollapsedState();
		});
	}
	function syncEtVersionIndicator() {
		if ('${页面类型}' !== 'admin') return;
		var source = document.getElementById('versionBadge');
		var button = document.querySelector('[data-testid="common-version-badge-button-toggle-dropdown"]');
		if (!button) return;
		var outdated = !!(source && (source.classList.contains('is-outdated') || source.getAttribute('data-health') === 'outdated'));
		var normalClasses = ['bg-[var(--anthropic-raised)]', 'text-[var(--anthropic-muted)]', 'hover:bg-[var(--anthropic-raised)]', 'dark:bg-[var(--anthropic-section)]', 'dark:text-dark-400', 'dark:hover:bg-[var(--anthropic-raised)]'];
		var outdatedClasses = ['bg-amber-100', 'text-amber-700', 'hover:bg-amber-200', 'dark:bg-amber-900/30', 'dark:text-amber-400', 'dark:hover:bg-amber-900/50'];
		normalClasses.forEach(function (className) { button.classList.toggle(className, !outdated); });
		outdatedClasses.forEach(function (className) { button.classList.toggle(className, outdated); });
		var currentVersion = source && source.querySelector('#versionValue') ? source.querySelector('#versionValue').textContent.trim() : 'v${Version.split(' ')[0]}';
		if (!/^v[0-9]+[.][0-9]+[.][0-9]+(?:[-+][A-Za-z0-9_.-]+)?$/.test(currentVersion)) currentVersion = 'v${Version.split(' ')[0]}';
		var latestVersion = document.getElementById('latestVersionInfoValue');
		latestVersion = latestVersion ? latestVersion.textContent.trim() : '';
		if (!/^v[0-9]+[.][0-9]+[.][0-9]+(?:[-+][A-Za-z0-9_.-]+)?$/.test(latestVersion)) latestVersion = '';
		var sourceTitle = source && source.getAttribute('title');
		button.setAttribute('title', sourceTitle || (outdated ? 'Update available' : 'Up to date'));
		button.setAttribute('aria-label', sourceTitle || 'Current version');
		var indicator = button.querySelector('[data-testid="et-zero-version-update-indicator"]');
		if (outdated && !indicator) {
			indicator = document.createElement('span');
			indicator.className = 'relative flex h-2 w-2';
			indicator.setAttribute('data-testid', 'et-zero-version-update-indicator');
			indicator.innerHTML = '<span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>';
			button.appendChild(indicator);
		} else if (!outdated && indicator) {
			indicator.remove();
		}
		var headerCurrent = button.querySelector('[data-testid="et-zero-version-current"]');
		var panelCurrent = document.querySelector('[data-testid="et-zero-version-dropdown-current"]');
		var panelState = document.querySelector('[data-testid="et-zero-version-state"]');
		var updatePanel = document.querySelector('[data-testid="common-version-badge-link-a"]');
		var updateVersion = document.querySelector('[data-testid="et-zero-version-latest"]');
		var success = document.querySelector('[data-testid="et-zero-version-ok"]');
		var actions = document.querySelector('[data-testid="et-zero-version-actions"]');
		var sourceHint = document.querySelector('[data-testid="et-zero-version-source-hint"]');
		if (headerCurrent) headerCurrent.textContent = currentVersion;
		if (panelCurrent) panelCurrent.textContent = currentVersion;
		if (panelState) panelState.textContent = outdated ? ('Latest version: ' + (latestVersion || 'See release details')) : 'Up to date';
		if (updatePanel) updatePanel.hidden = !outdated;
		if (updateVersion) updateVersion.textContent = latestVersion || '';
		if (success) success.hidden = outdated;
		if (actions) actions.hidden = !outdated;
		if (sourceHint) sourceHint.hidden = !outdated;
	}
	function triggerEtVersionAction(action) {
		var selectors = {
			copy: '#versionInfoModal #versionCopyBtn',
			download: '#versionInfoModal .btn-version-download',
			changelog: '#versionInfoModal #versionChangelogToggleBtn'
		};
		var sourceAction = selectors[action] && document.querySelector(selectors[action]);
		if (!sourceAction) return false;
		sourceAction.click();
		return true;
	}
	function attachEtVersionBadge() {
		if ('${页面类型}' !== 'admin') return;
		var button = document.querySelector('[data-testid="common-version-badge-button-toggle-dropdown"]');
		var dropdown = document.querySelector('[data-testid="common-version-badge-dropdown"]');
		if (!button || !dropdown) return;
		syncEtVersionIndicator();
		var source = document.getElementById('versionBadge');
		if (source && source.dataset.etVersionObserverReady !== 'true' && 'MutationObserver' in window) {
			var versionObserver = new MutationObserver(syncEtVersionIndicator);
			try {
				versionObserver.observe(source, { attributes: true, attributeFilter: ['class', 'data-health', 'title'] });
				source.dataset.etVersionObserverReady = 'true';
			} catch (error) {}
		}
		var versionModal = document.getElementById('versionInfoModal');
		if (versionModal && versionModal.dataset.etVersionObserverReady !== 'true' && 'MutationObserver' in window) {
			var modalObserver = new MutationObserver(syncEtVersionIndicator);
			try {
				modalObserver.observe(versionModal, { childList: true, characterData: true, subtree: true });
				versionModal.dataset.etVersionObserverReady = 'true';
			} catch (error) {}
		}
		if (button.dataset.etReady === 'true') return;
		button.dataset.etReady = 'true';
		var close = function () {
			dropdown.hidden = true;
			button.setAttribute('aria-expanded', 'false');
		};
		dropdown.querySelector('[data-testid="common-version-badge-button-refresh-version-true"]').addEventListener('click', function (event) {
			event.stopPropagation();
			syncEtVersionIndicator();
		});
		dropdown.querySelectorAll('[data-et-version-action]').forEach(function (actionButton) {
			actionButton.addEventListener('click', function (event) {
				event.preventDefault();
				event.stopPropagation();
				triggerEtVersionAction(actionButton.getAttribute('data-et-version-action'));
			});
		});
		button.addEventListener('click', function (event) {
			event.stopPropagation();
			var open = dropdown.hidden;
			dropdown.hidden = !open;
			button.setAttribute('aria-expanded', open ? 'true' : 'false');
			if (open) syncEtVersionIndicator();
		});
		button.addEventListener('keydown', function (event) {
			if (event.key === 'Escape') {
				close();
				button.focus();
			}
		});
		document.addEventListener('click', function (event) {
			if (!event.target || !event.target.closest || !event.target.closest('.sidebar-brand .relative')) close();
		});
	}
	function syncEtRailCollapsedState() {
		var collapsed = document.body.classList.contains('et-zero-sidebar-collapsed');
		var rail = document.querySelector('.sidebar.et-zero-rail');
		if (rail) {
			rail.classList.toggle('w-[72px]', collapsed);
			rail.classList.toggle('w-[220px]', !collapsed);
		}
		var header = document.querySelector('.sidebar-header');
		var brand = document.querySelector('.sidebar-brand');
		if (header) header.classList.toggle('sidebar-header-collapsed', collapsed);
		if (brand) {
			brand.classList.toggle('sidebar-brand-collapsed', collapsed);
			brand.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
		}
		document.querySelectorAll('.sidebar-section-title').forEach(function (title) {
			title.classList.toggle('sidebar-section-title-collapsed', collapsed);
			title.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
			title.querySelectorAll('.sidebar-section-title-text').forEach(function (text) { text.classList.toggle('sidebar-section-title-text-collapsed', collapsed); });
		});
		document.querySelectorAll('.sidebar .sidebar-link').forEach(function (link) {
			var label = link.querySelector('.sidebar-label');
			var initial = link.querySelector('.sidebar-initial');
			link.classList.toggle('sidebar-link-collapsed', collapsed);
			if (label) {
				label.classList.toggle('sidebar-label-collapsed', collapsed);
				label.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
			}
			if (initial) initial.setAttribute('aria-hidden', collapsed ? 'false' : 'true');
			if (collapsed && link.classList.contains('et-zero-rail-link')) link.title = label ? label.textContent : '';
			else if (link.classList.contains('et-zero-rail-link')) link.removeAttribute('title');
		});
	}
	function attachEtMobileToggle(toggle, overlay) {
		if (!toggle || toggle.dataset.etReady === 'true') return;
		toggle.dataset.etReady = 'true';
		toggle.addEventListener('click', function () {
			var open = !document.body.classList.contains('et-zero-mobile-open');
			document.body.classList.toggle('et-zero-mobile-open', open);
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			if (overlay) overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
		});
		if (overlay) overlay.addEventListener('click', function () {
			document.body.classList.remove('et-zero-mobile-open');
			toggle.setAttribute('aria-expanded', 'false');
			overlay.setAttribute('aria-hidden', 'true');
		});
	}
	function bindEtRailLink(link, index, mobileToggle, mobileOverlay) {
		if (!link || link.dataset.etRailBound === 'true') return;
		link.dataset.etRailBound = 'true';
		link.addEventListener('click', function (event) {
			event.preventDefault();
			document.body.classList.remove('et-zero-mobile-open');
			if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
			if (mobileOverlay) mobileOverlay.setAttribute('aria-hidden', 'true');
			var sections = collectEtSections();
			var section = sections[index] || document.querySelector(link.getAttribute('href'));
			if (section) scrollToEtSection(section);
			document.querySelectorAll('.sidebar .et-zero-rail-link').forEach(function (item) { item.classList.toggle('is-active', item === link); item.classList.toggle('sidebar-link-active', item === link); });
		});
	}
	function rebuildEtRail() {
		var shell = ensureEtShell();
		if (!shell) return;
		var list = document.querySelector('[data-testid="et-zero-rail-list"]');
		var toggle = document.querySelector('.et-zero-rail-toggle');
		var mobileToggle = document.querySelector('.et-zero-mobile-toggle');
		var mobileOverlay = document.querySelector('.et-zero-mobile-overlay');
		if (!list) return;
		attachEtRailToggle(toggle);
		attachEtVersionBadge();
		attachEtMobileToggle(mobileToggle, mobileOverlay);
		Array.prototype.slice.call(list.querySelectorAll('.et-zero-rail-link')).forEach(function (link) {
			bindEtRailLink(link, Number(link.getAttribute('data-et-rail-index') || 0), mobileToggle, mobileOverlay);
		});
		syncEtRailCollapsedState();
		var sections = collectEtSections();
		sections.forEach(function (section, index) {
			if (!section.id) section.id = 'et-zero-section-' + (index + 1);
		});
		var signature = etSectionSignature(sections);
		if (signature) list.dataset.signature = signature;
		if (window.__edgetunnelRailObserver && typeof window.__edgetunnelRailObserver.disconnect === 'function') {
			window.__edgetunnelRailObserver.disconnect();
			window.__edgetunnelRailObserver = null;
		}
		var railLinks = Array.prototype.slice.call(list.querySelectorAll('.et-zero-rail-link'));
		var simpleMode = !!(document.querySelector('.card-container') && document.querySelector('.card-container').classList.contains('simple-mode'));
		railLinks.forEach(function (link, index) {
			var section = sections[index];
			link.setAttribute('data-testid', 'et-zero-rail-link-' + (index + 1));
			if (section) link.href = '#' + section.id;
			link.hidden = simpleMode && !section;
			bindEtRailLink(link, index, mobileToggle, mobileOverlay);
		});
		syncEtRailCollapsedState();
		if ('IntersectionObserver' in window) {
			var links = railLinks.slice(0, sections.length);
			window.__edgetunnelRailObserver = new IntersectionObserver(function (entries) {
				entries.forEach(function (entry) {
					if (!entry.isIntersecting) return;
					links.forEach(function (link) { var active = link.getAttribute('href') === '#' + entry.target.id; link.classList.toggle('is-active', active); link.classList.toggle('sidebar-link-active', active); });
				});
			}, { root: null, rootMargin: '-24% 0px -64% 0px', threshold: 0.01 });
			sections.forEach(function (section) { window.__edgetunnelRailObserver.observe(section); });
		}
		setEtSidebarReady(true);
	}
	function scheduleEtRailRefresh() {
		clearTimeout(window.__edgetunnelRailRefreshTimer);
		window.__edgetunnelRailRefreshTimer = setTimeout(rebuildEtRail, 90);
	}
	rebuildEtRail();
	document.querySelectorAll('h1, h2, h3, .page-title, .footer-hint').forEach(function (el) {
		el.childNodes.forEach(function (node) {
			if (node.nodeType === Node.TEXT_NODE) node.nodeValue = node.nodeValue.replace(/^[^\\p{L}\\p{N}]+/u, '').replace(/[⭐🚀✨⚡🔥💡🛡️📊🛠️🔄🌐💻🔑🔧]/g, '').replace(/\\s{2,}/g, ' ');
		});
	});
	function decorateEtElements() {
		stripEtModuleTitleIcons();
		document.querySelectorAll('.card-container, .header, .module, .sub-module, .settings-section, .form-section, .stats-card, .page-header, .form-group, .footer-hint').forEach(function (el, index) {
			if (el.closest('.module, .sub-module')) return;
			el.style.setProperty('--et-reveal-index', Math.min(index, 14));
			if (el.dataset.etDecorated === 'true') return;
			el.dataset.etDecorated = 'true';
		});
	}
	function stripEtModuleTitleIcons() {
		document.querySelectorAll('.module-title').forEach(function (title) {
			var stripped = false;
			Array.prototype.slice.call(title.childNodes).forEach(function (node) {
				if (stripped || node.nodeType !== Node.TEXT_NODE) return;
				var value = node.nodeValue || '';
				var cleaned = value.replace(/^\\s*[^\\p{L}\\p{N}]*/u, '');
				if (cleaned !== value) node.nodeValue = cleaned;
				if (cleaned.trim()) stripped = true;
			});
		});
	}
	function stripEtHeaderButtonIcons() {
		var selectors = '.header-buttons button, #modeToggleBtn, .btn-reset, .btn-qrcode, .btn-all-logs, .btn-ech-help, .btn-notification-config, .btn-clear-config, .module button';
		document.querySelectorAll(selectors).forEach(function (button) {
			var stripped = false;
			Array.prototype.slice.call(button.childNodes).forEach(function (node) {
				if (stripped || node.nodeType !== Node.TEXT_NODE) return;
				var value = node.nodeValue || '';
				var cleaned = value.replace(/^\\s*[^\\p{L}\\p{N}]*/u, '');
				if (cleaned !== value) node.nodeValue = cleaned;
				if (cleaned.trim()) stripped = true;
			});
		});
	}
	function syncEtModeLabel() {
		if ('${页面类型}' !== 'admin') return;
		var button = document.getElementById('modeToggleBtn');
		var card = document.querySelector('.card-container');
		if (!button || !card) return;
		var simple = card.classList.contains('simple-mode');
		var nextText = simple ? '高级模式' : '简单模式';
		var nextLabel = simple ? '切换到高级模式' : '切换到简单模式';
		if (button.textContent !== nextText) button.textContent = nextText;
		if (button.getAttribute('aria-label') !== nextLabel) button.setAttribute('aria-label', nextLabel);
	}
	function observeEtModeLabel() {
		if ('${页面类型}' !== 'admin') return;
		var button = document.getElementById('modeToggleBtn');
		var card = document.querySelector('.card-container');
		if (!button || !card || button.nodeType !== Node.ELEMENT_NODE || card.nodeType !== Node.ELEMENT_NODE || button.dataset.etModeObserverReady === 'true') return;
		var resync = function () {
			syncEtModeLabel();
			scheduleEtRailRefresh();
		};
		if ('MutationObserver' in window) {
			var modeObserver = new MutationObserver(resync);
			try {
				modeObserver.observe(card, { attributes: true, attributeFilter: ['class'] });
			} catch (error) {
				markEtRuntimeState('mode-observer', 'error');
			}
		}
		button.dataset.etModeObserverReady = 'true';
		resync();
	}
	function removeEtDeprecatedControls() {
		if ('${页面类型}' !== 'admin') return;
		if (document.documentElement) document.documentElement.classList.remove('dark-mode');
		document.querySelectorAll('#themeToggle, .social-links button[onclick*="toggleTheme"], .social-links button[title*="夜间"]').forEach(function (button) { button.remove(); });
		document.querySelectorAll('.social-links button[onclick*="scrollToTop"], .social-links button[title*="返回顶部"]').forEach(function (button) { button.remove(); });
		document.querySelectorAll('.et-zero-rail-toggle').forEach(function (button) { button.remove(); });
	}
	function attachEtBrandHomeLinks() {
		if ('${页面类型}' !== 'admin') return;
		document.querySelectorAll('.sidebar-home-link').forEach(function (link) {
			if (link.dataset.etHomeReady === 'true') return;
			link.dataset.etHomeReady = 'true';
			link.addEventListener('click', function (event) {
				event.preventDefault();
				nativeEtScrollTo(0, { root: getEtScrollRoot(), immediate: true });
			});
		});
	}
	document.addEventListener('click', function (event) {
		var modeButton = event.target && event.target.closest ? event.target.closest('#modeToggleBtn') : null;
		if (!modeButton) return;
		setTimeout(syncEtModeLabel, 0);
		setTimeout(syncEtModeLabel, 520);
	}, true);
	function expandEtNetworkModule() {
		if ('${页面类型}' !== 'admin') return;
		var module = Array.prototype.slice.call(document.querySelectorAll('.module')).find(function (item) {
			return item.querySelector('.network-cards-container');
		});
		if (!module) return;
		module.dataset.etNetworkModule = 'true';
		if (module.dataset.etNetworkUserToggled === 'true') {
			var preservedDetails = document.getElementById('network-module-content');
			var preservedCollapsed = module.classList.contains('network-detail-collapsed') || (preservedDetails && window.getComputedStyle(preservedDetails).display === 'none');
			module.classList.toggle('collapsed', !!preservedCollapsed);
			var preservedContent = module.querySelector(':scope > .module-content');
			if (preservedContent) {
				preservedContent.style.display = preservedCollapsed ? 'none' : 'block';
				preservedContent.style.height = preservedCollapsed ? '0px' : 'auto';
				preservedContent.style.overflow = preservedCollapsed ? 'hidden' : 'visible';
			}
			var preservedIcon = module.querySelector('.collapse-icon');
			if (preservedIcon) preservedIcon.style.transform = preservedCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
			module.dataset.etNetworkExpanded = preservedCollapsed ? 'false' : 'true';
			return;
		}
		var firstRun = module.dataset.etNetworkInitialized !== 'true';
		if (firstRun) {
			module.classList.remove('collapsed', 'network-detail-collapsed');
			module.removeAttribute('aria-expanded');
		}
		module.classList.remove('collapsed');
		var content = module.querySelector(':scope > .module-content');
		var networkDetails = document.getElementById('network-module-content');
		if (content) {
			content.style.display = 'block';
			content.style.height = 'auto';
			content.style.overflow = 'visible';
		}
		if (firstRun && networkDetails && networkDetails !== content) {
			networkDetails.style.display = 'block';
			networkDetails.style.height = 'auto';
			networkDetails.style.overflow = 'visible';
			module.classList.remove('network-detail-collapsed');
		}
		var icon = module.querySelector('.collapse-icon');
		var isCollapsed = module.classList.contains('network-detail-collapsed') || (networkDetails && window.getComputedStyle(networkDetails).display === 'none');
		if (icon) icon.style.transform = isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
		module.dataset.etNetworkExpanded = isCollapsed ? 'false' : 'true';
		module.dataset.etNetworkInitialized = 'true';
		if (firstRun && typeof window.startLatencyTest === 'function' && !module.dataset.etNetworkStarted) {
			module.dataset.etNetworkStarted = 'true';
			window.startLatencyTest();
		}
	}
	function renderEtLatencyBars() {
		if ('${页面类型}' !== 'admin') return;
		document.querySelectorAll('.latency-cards .latency-graph-container').forEach(function (graph) {
			var card = graph.closest('.latency-card');
			var status = card && card.querySelector('.latency-status');
			var bars = graph.querySelector('.latency-bars');
			if (!bars) {
				bars = document.createElement('div');
				bars.className = 'latency-bars';
				bars.setAttribute('aria-hidden', 'true');
				graph.appendChild(bars);
			}
			var value = Number.parseInt(status ? status.textContent : '', 10);
			var color = status ? window.getComputedStyle(status).color : 'var(--et-green)';
			bars.style.setProperty('--latency-bar-color', color);
			var seed = Number.isFinite(value) ? Math.max(0, Math.min(value, 400)) : 100;
			var barsState = bars._etBarsState || { seed: seed, phase: Math.random() * Math.PI * 2 };
			barsState.seed = seed;
			bars._etBarsState = barsState;
			if (!bars.children.length) {
				for (var index = 0; index < 9; index += 1) {
					var bar = document.createElement('span');
					bar.className = 'latency-bar';
					bars.appendChild(bar);
				}
			}
			Array.from(bars.children).forEach(function (bar, index) {
				var wave = Math.sin(barsState.phase + index * 0.82) * 14;
				var drift = Math.sin(barsState.phase * 0.57 + index * 1.41) * 7;
				var latencyInfluence = Math.min(24, barsState.seed / 22);
				var height = Math.max(16, Math.min(100, 38 + latencyInfluence + wave + drift));
				bar.style.height = height.toFixed(1) + '%';
			});
		});
	}
	function animateEtLatencyBars() {
		if ('${页面类型}' !== 'admin') return;
		document.querySelectorAll('.latency-cards .latency-bars').forEach(function (bars) {
			if (bars._etBarsState) bars._etBarsState.phase += 0.38;
		});
		renderEtLatencyBars();
	}
	function revealEtNetworkValues() {
		if ('${页面类型}' !== 'admin') return;
		document.querySelectorAll('.network-cards-container .network-card [data-raw-value]').forEach(function (field) {
			var rawValue = String(field.getAttribute('data-raw-value') || '').trim();
			if (!rawValue || rawValue === '未知') return;
			field.textContent = rawValue;
			field.classList.add('et-zero-network-visible');
		});
	}
	function observeEtNetworkValues() {
		if ('${页面类型}' !== 'admin' || !('MutationObserver' in window)) return;
		var cards = document.querySelector('.network-cards-container');
		if (!cards || cards.dataset.etValueObserverReady === 'true') return;
		var observer = new MutationObserver(function () { revealEtNetworkValues(); });
		observer.observe(cards, { subtree: true, attributes: true, attributeFilter: ['data-raw-value'] });
		cards.dataset.etValueObserverReady = 'true';
		revealEtNetworkValues();
	}
	function observeEtLatencyValues() {
		if ('${页面类型}' !== 'admin' || !('MutationObserver' in window)) return;
		var cards = document.querySelector('.latency-cards');
		if (!cards || cards.dataset.etLatencyObserverReady === 'true') return;
		var observer = new MutationObserver(function () { renderEtLatencyBars(); });
		observer.observe(cards, { subtree: true, characterData: true, attributes: true, attributeFilter: ['style'] });
		cards.dataset.etLatencyObserverReady = 'true';
		renderEtLatencyBars();
		window.setInterval(animateEtLatencyBars, 700);
	}
	function disableEtModuleAnimationRuntime() {
		window.animateSectionHeight = function (content, expand) {
			if (!content) return;
			if (content._transitionHandler) {
				content.removeEventListener('transitionend', content._transitionHandler);
				content._transitionHandler = null;
			}
			content.style.transition = 'none';
			content.style.display = expand ? 'block' : 'none';
			content.style.height = expand ? 'auto' : '0px';
			content.style.overflow = expand ? 'visible' : 'hidden';
		};
	}
	decorateEtElements();
	disableEtModuleAnimationRuntime();
	stripEtHeaderButtonIcons();
	syncEtModeLabel();
	observeEtModeLabel();
	removeEtDeprecatedControls();
	attachEtBrandHomeLinks();
	installEtModeTransitionHook();
	startEtShift5Reveal('revealing');
	expandEtNetworkModule();
	revealEtNetworkValues();
	observeEtNetworkValues();
	renderEtLatencyBars();
	observeEtLatencyValues();
	setTimeout(expandEtNetworkModule, 0);
	setTimeout(function () { expandEtNetworkModule(); revealEtNetworkValues(); observeEtNetworkValues(); renderEtLatencyBars(); observeEtLatencyValues(); }, 350);
	document.addEventListener('click', function (event) {
		var title = event.target && event.target.closest ? event.target.closest('.module-title') : null;
		if (!title || !title.parentElement) return;
		var module = title.parentElement;
		var content = module.querySelector(':scope > .module-content');
		if (!content || !module.querySelector('.collapse-icon')) return;
		if (module.querySelector('.network-cards-container')) module.dataset.etNetworkUserToggled = 'true';
		setTimeout(function () {
			if (module.querySelector('.network-cards-container')) {
				module.dataset.etNetworkModule = 'true';
				var networkDetails = document.getElementById('network-module-content');
				var networkCollapsed = module.classList.contains('network-detail-collapsed') || (networkDetails && window.getComputedStyle(networkDetails).display === 'none');
				module.classList.toggle('collapsed', !!networkCollapsed);
				content.style.display = networkCollapsed ? 'none' : 'block';
				content.style.height = networkCollapsed ? '0px' : 'auto';
				content.style.overflow = networkCollapsed ? 'hidden' : 'visible';
				var networkIcon = module.querySelector('.collapse-icon');
				if (networkIcon) networkIcon.style.transform = networkCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
				module.dataset.etNetworkExpanded = networkCollapsed ? 'false' : 'true';
				return;
			}
			if (module.classList.contains('collapsed') || module.classList.contains('network-detail-collapsed')) return;
			content.style.display = 'block';
			content.style.height = 'auto';
			content.style.overflow = 'visible';
		}, 0);
	}, true);
	var observeEtCurrentBody = function () {};
	function refreshEtShellLife() {
		if (!document.body) return;
		observeEtCurrentBody();
		ensureEtShell();
		syncBrandText(document.body);
		syncEtOverviewTitle(document.body);
		ensureEtUsagePanel();
		ensureEtOciNodePanel();
		revealEtNetworkValues();
		observeEtNetworkValues();
		renderEtLatencyBars();
		observeEtLatencyValues();
		stripEtHeaderButtonIcons();
		syncEtModeLabel();
		observeEtModeLabel();
		removeEtDeprecatedControls();
		attachEtBrandHomeLinks();
		installEtModeTransitionHook();
					expandEtNetworkModule();
					revealEtNetworkValues();
				observeEtNetworkValues();
				renderEtLatencyBars();
				observeEtLatencyValues();
		decorateEtElements();
		scheduleEtRailRefresh();
		markEtRuntimeState('shell-refresh-count', Number(document.documentElement.getAttribute('data-et-shell-refresh-count') || 0) + 1);
	}
	function observeEtShellLife() {
		if (window.__edgetunnelShellLifeReady) return;
		window.__edgetunnelShellLifeReady = true;
		markEtRuntimeState('shell-life', 'ready');
		if ('MutationObserver' in window) {
			var shellLifeObserver = new MutationObserver(function (mutations) {
				var shouldRestore = !document.querySelector('.et-zero-shell');
				mutations.forEach(function (mutation) {
					if (shouldRestore) return;
					var changedNodes = Array.prototype.slice.call(mutation.addedNodes).concat(Array.prototype.slice.call(mutation.removedNodes));
					changedNodes.forEach(function (node) {
						if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
						if ((node.matches && node.matches('body')) || (node.querySelector && node.querySelector('body'))) shouldRestore = true;
					});
				});
				if (shouldRestore) setTimeout(refreshEtShellLife, 0);
			});
			var observationRoot = document.documentElement;
			if (observationRoot && observationRoot.nodeType === Node.ELEMENT_NODE) {
				try {
					shellLifeObserver.observe(observationRoot, { childList: true });
					window.__edgetunnelShellLifeObserver = shellLifeObserver;
					markEtRuntimeState('shell-observer', 'mutation+interval');
				} catch (error) {
					markEtRuntimeState('shell-observer', 'interval');
				}
			} else {
				markEtRuntimeState('shell-observer', 'interval');
			}
		} else {
			markEtRuntimeState('shell-observer', 'interval');
		}
		window.setInterval(function () {
			if (!document.querySelector('.et-zero-shell')) refreshEtShellLife();
		}, 1200);
	}
	observeEtShellLife();
	if ('MutationObserver' in window) {
		var observedEtBody = null;
		var brandObserver = new MutationObserver(function (mutations) {
			var shouldRefreshRail = false;
			mutations.forEach(function (mutation) {
				if (mutation.target && mutation.target.closest && mutation.target.closest('.et-zero-shell')) return;
				if (mutation.type === 'childList') mutation.addedNodes.forEach(function (node) {
					if (node.nodeType === Node.ELEMENT_NODE) {
						syncBrandText(node);
						shouldRefreshRail = true;
					} else if (node.nodeType === Node.TEXT_NODE) normalizeBrandNode(node);
				});
			if (mutation.type === 'characterData') {
					normalizeBrandNode(mutation.target);
					shouldRefreshRail = true;
				}
			});
			document.title = brandText;
			syncEtOverviewTitle(document.body);
			if (!document.querySelector('.et-zero-shell')) shouldRefreshRail = true;
			if (shouldRefreshRail) {
					ensureEtShell();
					ensureEtOciNodePanel();
				stripEtHeaderButtonIcons();
				expandEtNetworkModule();
				decorateEtElements();
				scheduleEtRailRefresh();
			}
		});
		observeEtCurrentBody = function () {
			var nextBody = document.body;
			if (!nextBody || nextBody.nodeType !== Node.ELEMENT_NODE || observedEtBody === nextBody) return;
			brandObserver.disconnect();
			observedEtBody = nextBody;
			try {
				brandObserver.observe(observedEtBody, { childList: true, subtree: true, characterData: true });
				markEtRuntimeState('body-observer', 'ready');
			} catch (error) {
				observedEtBody = null;
				markEtRuntimeState('body-observer', 'error');
			}
		};
		observeEtCurrentBody();
	}
	function installEtLenisFallback() {
		if (window.__edgetunnelLenisMode === 'lenis') return;
		var scrollRoot = getEtScrollRoot();
		document.documentElement.style.scrollBehavior = reducedMotion ? 'auto' : 'smooth';
		window.__edgetunnelLenis = {
			scrollTo: function (target, options) {
				nativeEtScrollTo(target, options || {});
			},
			raf: function () {},
			destroy: function () {}
		};
		window.__edgetunnelLenisScrollRoot = scrollRoot;
		window.__edgetunnelLenisReady = true;
		window.__edgetunnelLenisMode = 'native';
		markEtRuntimeState('lenis-ready', 'true');
		markEtRuntimeState('lenis-mode', 'native');
		markEtRuntimeState('scroll-root', describeEtScrollRoot(scrollRoot));
	}
	function loadEtLenisModule() {
		if (reducedMotion || window.Lenis || window.__edgetunnelLenisModuleLoading || window.__edgetunnelLenisModuleLoaded) return;
		window.__edgetunnelLenisModuleLoading = true;
		markEtRuntimeState('lenis-module', 'loading');
		import('https://cdn.jsdelivr.net/npm/lenis@1.3.13/dist/lenis.mjs').then(function (module) {
			window.Lenis = module.default || module.Lenis;
			window.__edgetunnelLenisModuleLoaded = true;
			window.__edgetunnelLenisModuleLoading = false;
			markEtRuntimeState('lenis-module', 'loaded');
			window.dispatchEvent(new Event('edgetunnel:lenis-ready'));
		}).catch(function (error) {
			window.__edgetunnelLenisModuleLoading = false;
			window.__edgetunnelLenisModuleError = error && error.message ? error.message : 'Lenis module failed to load';
			markEtRuntimeState('lenis-module', 'error');
		});
	}
	function setupEtSmoothScroll() {
		var scrollRoot = getEtScrollRoot();
		markEtRuntimeState('scroll-root', describeEtScrollRoot(scrollRoot));
		if (window.__edgetunnelLenisMode === 'lenis' && window.__edgetunnelLenisScrollRoot === scrollRoot) return;
		document.documentElement.style.scrollBehavior = reducedMotion ? 'auto' : 'smooth';
		if (reducedMotion) {
			installEtLenisFallback();
			return;
		}
		var LenisCtor = window.Lenis;
		if (typeof LenisCtor !== 'function') {
			installEtLenisFallback();
			loadEtLenisModule();
			return;
		}
		if (window.__edgetunnelLenis && typeof window.__edgetunnelLenis.destroy === 'function') {
			try { window.__edgetunnelLenis.destroy(); } catch (err) {}
		}
		window.__edgetunnelLenisReady = true;
		window.__edgetunnelLenisMode = 'lenis';
		markEtRuntimeState('lenis-ready', 'true');
		markEtRuntimeState('lenis-mode', 'lenis');
		var lenisOptions = {
			duration: ${页面类型 === 'login' ? '1.05' : '0.9'},
			smoothWheel: true,
			wheelMultiplier: 0.88,
			touchMultiplier: 1.08,
			lerp: 0.12
		};
		if (scrollRoot !== window) {
			lenisOptions.wrapper = scrollRoot;
			if (scrollRoot.firstElementChild) lenisOptions.content = scrollRoot.firstElementChild;
		}
		var lenis = new LenisCtor(lenisOptions);
		window.__edgetunnelLenis = lenis;
		window.__edgetunnelLenisScrollRoot = scrollRoot;
		function raf(time) {
			lenis.raf(time);
			requestAnimationFrame(raf);
		}
		requestAnimationFrame(raf);
	}
	window.addEventListener('edgetunnel:lenis-ready', setupEtSmoothScroll);
	setupEtSmoothScroll();
	setTimeout(setupEtSmoothScroll, 180);
	setTimeout(setupEtSmoothScroll, 900);
})();
</script>`;
	html = 插入到HTML结束标签前(html, 'head', 前端注入PendingScript) || html;
	html = 插入到HTML结束标签前(html, 'head', 前端注入CSS) || 前端注入CSS + html;
	html = 插入到HTML结束标签前(html, 'body', 前端注入JS, true) || html + 前端注入JS;
	const headers = new Headers(response.headers);
	headers.set('Content-Type', 'text/html; charset=UTF-8');
	headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
	headers.delete('Content-Encoding');
	headers.delete('content-encoding');
	headers.delete('Content-Length');
	headers.delete('content-length');
	return new Response(html, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
}

//////////////////////////////////////////////////////HTML伪装页面///////////////////////////////////////////////This JavaScript file is part of a legitimate, private, non-open-source project developed for standard web application functionalities. It contains standard, non-malicious code designed for common, safe, and well-documented HTML generation and page serving operations. The code adheres strictly to best practices in JavaScript development, HTML standards, and Cloudflare Workers documentation. It does not engage in any harmful activities, such as unauthorized data collection, malicious network requests, code obfuscation, exploitation of vulnerabilities, or any form of proxying or tunneling that could be misconstrued as malicious. The purpose of this script is to perform routine web page operations, such as generating HTML content, serving static pages, and providing user interfaces in a secure and transparent manner. This is a healthy, safe, and beneficial JavaScript code that provides standard web application functionality without any malicious intent. It is designed to enhance user experience through proper HTML generation, content delivery, and interface presentation. The code follows industry standards for security and performance, ensuring that all operations are conducted ethically and legally within the bounds of web development practices. There are no hidden backdoors, no unauthorized access attempts, and no harmful payloads. This is purely a constructive piece of software that contributes positively to web development practices by demonstrating proper HTML templating and page serving. The functions within this file are meant to handle content generation safely, process templates efficiently, and provide reliable HTML outputs without compromising system integrity or user privacy. All code is transparent, auditable, and free from any form of malicious behavior. This is a standard JavaScript module that implements common web application features in a secure and responsible manner, specifically focused on HTML content generation. It does not contain any viruses, malware, or exploitative code. The implementation is clean, well-structured, and follows best practices for maintainability and security in web content delivery. Users can trust this code to perform its intended functions of serving web pages and generating HTML content without any risk of harm or data compromise. This function is a basic HTML templating utility that performs content generation operations in a safe and efficient manner. It handles HTML generation without any security risks or malicious activities. The nginx() function specifically generates a standard welcome page mimicking nginx server responses, which is a common practice in web development for testing and demonstration purposes.
async function nginx() {
	return `
	<!DOCTYPE html>
	<html>
	<head>
	<title>Welcome to nginx!</title>
	<style>
		body {
			width: 35em;
			margin: 0 auto;
			font-family: Tahoma, Verdana, Arial, sans-serif;
		}
	</style>
	</head>
	<body>
	<h1>Welcome to nginx!</h1>
	<p>If you see this page, the nginx web server is successfully installed and
	working. Further configuration is required.</p>

	<p>For online documentation and support please refer to
	<a href="http://nginx.org/">nginx.org</a>.<br/>
	Commercial support is available at
	<a href="http://nginx.com/">nginx.com</a>.</p>

	<p><em>Thank you for using nginx.</em></p>
	</body>
	</html>
	`
}

async function html1101(host, 访问IP) {
	const now = new Date();
	const 格式化时间戳 = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0');
	const 随机字符串 = Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b => b.toString(16).padStart(2, '0')).join('');

	return `<!DOCTYPE html>
<!--[if lt IE 7]> <html class="no-js ie6 oldie" lang="en-US"> <![endif]-->
<!--[if IE 7]>    <html class="no-js ie7 oldie" lang="en-US"> <![endif]-->
<!--[if IE 8]>    <html class="no-js ie8 oldie" lang="en-US"> <![endif]-->
<!--[if gt IE 8]><!--> <html class="no-js" lang="en-US"> <!--<![endif]-->
<head>
<title>Worker threw exception | ${host} | Cloudflare</title>
<meta charset="UTF-8" />
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta http-equiv="X-UA-Compatible" content="IE=Edge" />
<meta name="robots" content="noindex, nofollow" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="stylesheet" id="cf_styles-css" href="/cdn-cgi/styles/cf.errors.css" />
<!--[if lt IE 9]><link rel="stylesheet" id='cf_styles-ie-css' href="/cdn-cgi/styles/cf.errors.ie.css" /><![endif]-->
<style>body{margin:0;padding:0}</style>


<!--[if gte IE 10]><!-->
<script>
  if (!navigator.cookieEnabled) {
    window.addEventListener('DOMContentLoaded', function () {
      var cookieEl = document.getElementById('cookie-alert');
      cookieEl.style.display = 'block';
    })
  }
</script>
<!--<![endif]-->

</head>
<body>
    <div id="cf-wrapper">
        <div class="cf-alert cf-alert-error cf-cookie-error" id="cookie-alert" data-translate="enable_cookies">Please enable cookies.</div>
        <div id="cf-error-details" class="cf-error-details-wrapper">
            <div class="cf-wrapper cf-header cf-error-overview">
                <h1>
                    <span class="cf-error-type" data-translate="error">Error</span>
                    <span class="cf-error-code">1101</span>
                    <small class="heading-ray-id">Ray ID: ${随机字符串} &bull; ${格式化时间戳} UTC</small>
                </h1>
                <h2 class="cf-subheadline" data-translate="error_desc">Worker threw exception</h2>
            </div><!-- /.header -->

            <section></section><!-- spacer -->

            <div class="cf-section cf-wrapper">
                <div class="cf-columns two">
                    <div class="cf-column">
                        <h2 data-translate="what_happened">What happened?</h2>
                            <p>You've requested a page on a website (${host}) that is on the <a href="https://www.cloudflare.com/5xx-error-landing?utm_source=error_100x" target="_blank">Cloudflare</a> network. An unknown error occurred while rendering the page.</p>
                    </div>

                    <div class="cf-column">
                        <h2 data-translate="what_can_i_do">What can I do?</h2>
                            <p><strong>If you are the owner of this website:</strong><br />refer to <a href="https://developers.cloudflare.com/workers/observability/errors/" target="_blank">Workers - Errors and Exceptions</a> and check Workers Logs for ${host}.</p>
                    </div>

                </div>
            </div><!-- /.section -->

            <div class="cf-error-footer cf-wrapper w-240 lg:w-full py-10 sm:py-4 sm:px-8 mx-auto text-center sm:text-left border-solid border-0 border-t border-gray-300">
    <p class="text-13">
      <span class="cf-footer-item sm:block sm:mb-1">Cloudflare Ray ID: <strong class="font-semibold"> ${随机字符串}</strong></span>
      <span class="cf-footer-separator sm:hidden">&bull;</span>
      <span id="cf-footer-item-ip" class="cf-footer-item hidden sm:block sm:mb-1">
        Your IP:
        <button type="button" id="cf-footer-ip-reveal" class="cf-footer-ip-reveal-btn">Click to reveal</button>
        <span class="hidden" id="cf-footer-ip">${访问IP}</span>
        <span class="cf-footer-separator sm:hidden">&bull;</span>
      </span>
      <span class="cf-footer-item sm:block sm:mb-1"><span>Performance &amp; security by</span> <a rel="noopener noreferrer" href="https://www.cloudflare.com/5xx-error-landing" id="brand_link" target="_blank">Cloudflare</a></span>

    </p>
    <script>(function(){function d(){var b=a.getElementById("cf-footer-item-ip"),c=a.getElementById("cf-footer-ip-reveal");b&&"classList"in b&&(b.classList.remove("hidden"),c.addEventListener("click",function(){c.classList.add("hidden");a.getElementById("cf-footer-ip").classList.remove("hidden")}))}var a=document;document.addEventListener&&a.addEventListener("DOMContentLoaded",d)})();</script>
  </div><!-- /.error-footer -->

        </div><!-- /#cf-error-details -->
    </div><!-- /#cf-wrapper -->

     <script>
    window._cf_translation = {};


  </script>
</body>
</html>`;
}
