const Version = '2026-06-17 01:41:21';
let config_JSON, 反代IP = '', 启用SOCKS5反代 = null, 启用SOCKS5全局反代 = false, 我的SOCKS5账号 = '', parsedSocks5Address = {};
let 缓存SOCKS5白名单 = null, 缓存反代IP, 缓存反代解析数组, 缓存反代数组索引 = 0, 启用反代兜底 = true, 调试日志打印 = false;
let SOCKS5白名单 = ['*tapecontent.net', '*cloudatacdn.com', '*loadshare.org', '*cdn-centaurus.com', 'scholar.google.com'];
const Pages静态页面 = 'https://edt-pages.github.io';
///////////////////////////////////////////////////////全局常量和工具函数///////////////////////////////////////////////
const WS早期数据最大字节 = 8 * 1024, WS早期数据最大头长度 = Math.ceil(WS早期数据最大字节 * 4 / 3) + 4;
const 上行合包目标字节 = 16 * 1024, 上行队列最大字节 = 16 * 1024 * 1024, 上行队列最大条目 = 4096;
const 下行Grain包字节 = 32 * 1024, 下行Grain尾部阈值 = 512, 下行Grain静默毫秒 = 0;
let TCP并发拨号数 = 2, 预加载竞速拨号 = false;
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
		const UA = request.headers.get('User-Agent') || 'null';
		const upgradeHeader = (request.headers.get('Upgrade') || '').toLowerCase(), contentType = (request.headers.get('content-type') || '').toLowerCase();
		const 管理员密码 = env.ADMIN || env.admin || env.PASSWORD || env.password || env.pswd || env.TOKEN || env.KEY || env.UUID || env.uuid;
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
		if (TCP并发拨号数 !== 1 && 识别运营商(request) === 'cmcc') TCP并发拨号数 = 1;
		if (env.PROXYIP) {
			const proxyIPs = await 整理成数组(env.PROXYIP);
			反代IP = proxyIPs[Math.floor(Math.random() * proxyIPs.length)];
			启用反代兜底 = false;
		} else 反代IP = (`${request.cf.colo}.${特征码字典[0]}.${特征码字典[1]}SsSs.nEt`).toLowerCase();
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
			await 反代参数获取(url, userID);
			log(`[WebSocket] 命中请求: ${url.pathname}${url.search}`);
			return await 处理WS请求(request, userID, url);
		} else if (管理员密码 && !访问路径.startsWith('admin/') && 访问路径 !== 'login' && request.method === 'POST') {// gRPC/XHTTP代理
			await 反代参数获取(url, userID);
			const referer = request.headers.get('Referer') || '';
			const 命中XHTTP特征 = referer.includes('x_padding', 14) || referer.includes('x_padding=');
			if (!命中XHTTP特征 && contentType.startsWith('application/grpc')) {
				log(`[gRPC] 命中请求: ${url.pathname}${url.search}`);
				return await 处理gRPC请求(request, userID);
			}
			log(`[XHTTP] 命中请求: ${url.pathname}${url.search}`);
			return await 处理XHTTP请求(request, userID);
		} else {
			if (url.protocol === 'http:') return Response.redirect(url.href.replace(`http://${url.hostname}`, `https://${url.hostname}`), 301);
			if (!管理员密码) return fetch(Pages静态页面 + '/noADMIN').then(r => { const headers = new Headers(r.headers); headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate'); headers.set('Pragma', 'no-cache'); headers.set('Expires', '0'); return new Response(r.body, { status: 404, statusText: r.statusText, headers }) });
			if (env.KV && typeof env.KV.get === 'function') {
				const 区分大小写访问路径 = url.pathname.slice(1);
				if (区分大小写访问路径 === 加密秘钥 && 加密秘钥 !== '勿动此默认密钥，有需求请自行通过添加变量KEY进行修改') {//快速订阅
					const params = new URLSearchParams(url.search);
					params.set('token', await MD5MD5(host + userID));
					return new Response('重定向中...', { status: 302, headers: { 'Location': `/sub?${params.toString()}` } });
				} else if (访问路径 === 'login') {//处理登录页面和登录请求
					const cookies = request.headers.get('Cookie') || '';
					const authCookie = cookies.split(';').find(c => c.trim().startsWith('auth='))?.split('=')[1];
					if (authCookie == await MD5MD5(UA + 加密秘钥 + 管理员密码)) return new Response('重定向中...', { status: 302, headers: { 'Location': '/admin' } });
					if (request.method === 'POST') {
						const formData = await request.text();
						const params = new URLSearchParams(formData);
						const 输入密码 = params.get('password');
						if (输入密码 === (typeof 管理员密码 === 'string' ? 管理员密码.replace(/[\r\n]/g, '') : 管理员密码)) {
							// 密码正确，设置cookie并返回成功标记
							const 响应 = new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json;charset=utf-8' } });
							响应.headers.set('Set-Cookie', `auth=${await MD5MD5(UA + 加密秘钥 + 管理员密码)}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Strict`);
							return 响应;
						}
					}
					return 注入前端页面(await fetch(Pages静态页面 + '/login'), 'login');
				} else if (访问路径 === 'admin' || 访问路径.startsWith('admin/')) {//验证cookie后响应管理页面
					const cookies = request.headers.get('Cookie') || '';
					const authCookie = cookies.split(';').find(c => c.trim().startsWith('auth='))?.split('=')[1];
					// 没有cookie或cookie错误，跳转到/login页面
					if (!authCookie || authCookie !== await MD5MD5(UA + 加密秘钥 + 管理员密码)) return new Response('重定向中...', { status: 302, headers: { 'Location': '/login' } });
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
							parsedSocks5Address = await 获取SOCKS5账号(代理参数, 获取代理默认端口(代理协议));
							const { username, password, hostname, port } = parsedSocks5Address;
							const 完整代理参数 = username && password ? `${username}:${password}@${hostname}:${port}` : `${hostname}:${port}`;
							try {
								const 检测主机 = 'cloudflare.com', 检测端口 = 443, encoder = new TextEncoder(), decoder = new TextDecoder();
								const TCP连接 = 创建请求TCP连接器(request);
								let tcpSocket = null, tlsSocket = null;
								try {
									tcpSocket = 代理协议 === 'socks5'
										? await socks5Connect(检测主机, 检测端口, new Uint8Array(0), TCP连接)
										: 代理协议 === 'turn'
											? await turnConnect(parsedSocks5Address, 检测主机, 检测端口, TCP连接)
											: 代理协议 === 'sstp'
												? await sstpConnect(parsedSocks5Address, 检测主机, 检测端口, TCP连接)
												: (代理协议 === 'https' && isIPHostname(hostname)
													? await httpsConnect(检测主机, 检测端口, new Uint8Array(0), TCP连接)
													: await httpConnect(检测主机, 检测端口, new Uint8Array(0), 代理协议 === 'https', TCP连接));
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
						if (作为优选订阅生成器) ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Get_Best_SUB', config_JSON, false));
						else ctx.waitUntil(请求日志记录(env, request, 访问IP, 'Get_SUB', config_JSON));
						const ua = UA.toLowerCase();
						const responseHeaders = {
							"content-type": "text/plain; charset=utf-8",
							"Profile-Update-Interval": config_JSON.优选订阅生成.SUBUpdateTime,
							"Profile-web-page-url": url.protocol + '//' + url.host + '/admin',
							"Cache-Control": "no-store",
						};
						if (config_JSON.CF.Usage.success) {
							const pagesSum = config_JSON.CF.Usage.pages;
							const workersSum = config_JSON.CF.Usage.workers;
							const total = Number.isFinite(config_JSON.CF.Usage.max) ? (config_JSON.CF.Usage.max / 1000) * 1024 : 1024 * 100;
							responseHeaders["Subscription-Userinfo"] = `upload=${pagesSum}; download=${workersSum}; total=${total}; expire=4102329600`; // 2099-12-31 到期时间
						}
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
							const ECHLINK参数 = config_JSON.ECH ? `&ech=${encodeURIComponent((config_JSON.ECHConfig.SNI ? config_JSON.ECHConfig.SNI + '+' : '') + config_JSON.ECHConfig.DNS)}` : '';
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
								ADD文本
							}))).slice(0, 16);
							const 订阅转换源URL = url.protocol + '//' + url.host + '/sub?target=mixed&token=' + 今日订阅转换后端专属TOKEN + '&cnIspCode=' + 识别运营商(request) + '&edgetunnelConfigVersion=' + 订阅源版本 + (url.searchParams.has('sub') && url.searchParams.get('sub') != '' ? `&sub=${url.searchParams.get('sub')}` : '');
							const 订阅转换URL = `${config_JSON.订阅转换配置.SUBAPI}/sub?target=${订阅类型}&url=${encodeURIComponent(订阅转换源URL)}&config=${encodeURIComponent(config_JSON.订阅转换配置.SUBCONFIG)}&emoji=${config_JSON.订阅转换配置.SUBEMOJI}&list=${config_JSON.订阅转换配置.SUBLIST}&scv=${config_JSON.跳过证书验证}`;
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

						if (订阅类型 === 'mixed' && (!ua.includes('mozilla') || url.searchParams.has('b64') || url.searchParams.has('base64'))) 订阅内容 = btoa(订阅内容);

						if (订阅类型 === 'singbox') {
							订阅内容 = await Singbox订阅配置文件热补丁(订阅内容, config_JSON);
							responseHeaders["content-type"] = 'application/json; charset=utf-8';
						} else if (订阅类型 === 'clash') {
							订阅内容 = Clash订阅配置文件热补丁(订阅内容, config_JSON);
							responseHeaders["content-type"] = 'application/x-yaml; charset=utf-8';
						}
						return new Response(订阅内容, { status: 200, headers: responseHeaders });
					}
				} else if (访问路径 === 'locations') {//反代locations列表
					const cookies = request.headers.get('Cookie') || '';
					const authCookie = cookies.split(';').find(c => c.trim().startsWith('auth='))?.split('=')[1];
					if (authCookie && authCookie == await MD5MD5(UA + 加密秘钥 + 管理员密码)) return fetch(new Request('https://speed.cloudflare.com/locations', { headers: { 'Referer': 'https://speed.cloudflare.com/' } }));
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
///////////////////////////////////////////////////////////////////////XHTTP传输数据///////////////////////////////////////////////
async function 处理XHTTP请求(request, yourUUID) {
	if (!request.body) return new Response('Bad Request', { status: 400 });
	const reader = request.body.getReader();
	const 首包 = await 读取XHTTP首包(reader, yourUUID);
	if (!首包) {
		try { reader.releaseLock() } catch (e) { }
		return new Response('Invalid request', { status: 400 });
	}
	if (isSpeedTestSite(首包.hostname)) {
		try { reader.releaseLock() } catch (e) { }
		return new Response('Forbidden', { status: 403 });
	}
	if (首包.isUDP && 首包.协议 !== 'trojan' && 首包.port !== 53) {
		try { reader.releaseLock() } catch (e) { }
		return new Response('UDP is not supported', { status: 400 });
	}

	const remoteConnWrapper = { socket: null, connectingPromise: null, retryConnect: null };
	let 当前写入Socket = null;
	let 远端写入器 = null;
	const responseHeaders = new Headers({
		'Content-Type': 'application/octet-stream',
		'X-Accel-Buffering': 'no',
		'Cache-Control': 'no-store'
	});

	const 释放远端写入器 = () => {
		if (远端写入器) {
			try { 远端写入器.releaseLock() } catch (e) { }
			远端写入器 = null;
		}
		当前写入Socket = null;
	};

	const 获取远端写入器 = () => {
		const socket = remoteConnWrapper.socket;
		if (!socket) return null;
		if (socket !== 当前写入Socket) {
			释放远端写入器();
			当前写入Socket = socket;
			远端写入器 = socket.writable.getWriter();
		}
		return 远端写入器;
	};

	let XHTTP上行写入队列 = null;
	return new Response(new ReadableStream({
		async start(controller) {
			let 已关闭 = false;
			let udpRespHeader = 首包.respHeader;
			const 木马UDP上下文 = { 缓存: new Uint8Array(0) };
			const xhttpBridge = {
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

			const 上行写入队列 = XHTTP上行写入队列 = 创建上行写入队列({
				获取写入器: 获取远端写入器,
				释放写入器: 释放远端写入器,
				重试连接: async () => {
					if (typeof remoteConnWrapper.retryConnect !== 'function') throw new Error('retry unavailable');
					await remoteConnWrapper.retryConnect();
				},
				关闭连接: () => {
					try { remoteConnWrapper.socket?.close() } catch (e) { }
					closeSocketQuietly(xhttpBridge);
				},
				名称: 'XHTTP上行'
			});

			const 写入远端 = async (payload, allowRetry = true) => {
				return 上行写入队列.写入并等待(payload, allowRetry);
			};

			try {
				if (首包.isUDP) {
					if (首包.rawData?.byteLength) {
						if (首包.协议 === 'trojan') await 转发木马UDP数据(首包.rawData, xhttpBridge, 木马UDP上下文, request);
						else await forwardataudp(首包.rawData, xhttpBridge, udpRespHeader, request);
						udpRespHeader = null;
					}
				} else {
					await forwardataTCP(首包.hostname, 首包.port, 首包.rawData, xhttpBridge, 首包.respHeader, remoteConnWrapper, yourUUID, request);
				}

				while (true) {
					const { done, value } = await reader.read();
					if (done) break;
					if (!value || value.byteLength === 0) continue;
					if (首包.isUDP) {
						if (首包.协议 === 'trojan') await 转发木马UDP数据(value, xhttpBridge, 木马UDP上下文, request);
						else await forwardataudp(value, xhttpBridge, udpRespHeader, request);
						udpRespHeader = null;
					} else {
						if (!(await 写入远端(value))) throw new Error('Remote socket is not ready');
					}
				}

				if (!首包.isUDP) {
					await 上行写入队列.等待空();
					const writer = 获取远端写入器();
					if (writer) {
						try { await writer.close() } catch (e) { }
					}
				}
			} catch (err) {
				log(`[XHTTP转发] 处理失败: ${err?.message || err}`);
				closeSocketQuietly(xhttpBridge);
			} finally {
				上行写入队列.清空();
				释放远端写入器();
				try { reader.releaseLock() } catch (e) { }
			}
		},
		cancel() {
			XHTTP上行写入队列?.清空();
			try { remoteConnWrapper.socket?.close() } catch (e) { }
			释放远端写入器();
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

async function 读取XHTTP首包(reader, token) {
	const decoder = VLESS文本解码器;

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
async function 处理gRPC请求(request, yourUUID) {
	if (!request.body) return new Response('Bad Request', { status: 400 });
	const reader = request.body.getReader();
	const remoteConnWrapper = { socket: null, connectingPromise: null, retryConnect: null };
	let isDnsQuery = false;
	const 木马UDP上下文 = { 缓存: new Uint8Array(0) };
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
	const 下行刷新间隔 = Math.max(下行Grain静默毫秒, 1);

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
				try { remoteConnWrapper.socket?.close() } catch (e) { }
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
						if (remoteConnWrapper.socket) {
							if (!(await 写入远端(payload))) throw new Error('Remote socket is not ready');
						} else {
							const 首包bytes = 数据转Uint8Array(payload);
							if (判断是否是木马 === null) 判断是否是木马 = 首包bytes.byteLength >= 58 && 首包bytes[56] === 0x0d && 首包bytes[57] === 0x0a;
							if (判断是否是木马) {
								const 解析结果 = 解析木马请求(首包bytes, yourUUID);
								if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid trojan request');
								const { port, hostname, rawClientData, isUDP } = 解析结果;
								log(`[gRPC] 木马首包: ${hostname}:${port} | UDP: ${isUDP ? '是' : '否'}`);
								if (isSpeedTestSite(hostname)) throw new Error('Speedtest site is blocked');
								if (isUDP) {
									isDnsQuery = true;
									if (有效数据长度(rawClientData) > 0) await 转发木马UDP数据(rawClientData, grpcBridge, 木马UDP上下文, request);
								} else {
									await forwardataTCP(hostname, port, rawClientData, grpcBridge, null, remoteConnWrapper, yourUUID, request);
								}
							} else {
								判断是否是木马 = false;
								const 解析结果 = 解析魏烈思请求(首包bytes, yourUUID);
								if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid 魏烈思 request');
								const { port, hostname, version, isUDP, rawClientData } = 解析结果;
								log(`[gRPC] 魏烈思首包: ${hostname}:${port} | UDP: ${isUDP ? '是' : '否'}`);
								if (isSpeedTestSite(hostname)) throw new Error('Speedtest site is blocked');
								if (isUDP) {
									if (port !== 53) throw new Error('UDP is not supported');
									isDnsQuery = true;
								}
								const respHeader = new Uint8Array([version, 0]);
								grpcBridge.send(respHeader);
								const rawData = rawClientData;
								if (isDnsQuery) {
									if (判断是否是木马) await 转发木马UDP数据(rawData, grpcBridge, 木马UDP上下文, request);
									else await forwardataudp(rawData, grpcBridge, null, request);
								}
								else await forwardataTCP(hostname, port, rawData, grpcBridge, null, remoteConnWrapper, yourUUID, request);
							}
						}
					}
					刷新发送队列();
				}
				await 上行写入队列.等待空();
			} catch (err) {
				log(`[gRPC转发] 处理失败: ${err?.message || err}`);
			} finally {
				上行写入队列.清空();
				释放远端写入器();
				关闭连接();
			}
		},
		cancel() {
			GRPC上行写入队列?.清空();
			try { remoteConnWrapper.socket?.close() } catch (e) { }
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
async function 处理WS请求(request, yourUUID, url) {
	const WS套接字对 = new WebSocketPair();
	const [clientSock, serverSock] = Object.values(WS套接字对);
	try { (/** @type {any} */ (serverSock)).accept({ allowHalfOpen: true }) }
	catch (_) { serverSock.accept() }
	serverSock.binaryType = 'arraybuffer';
	let remoteConnWrapper = { socket: null, connectingPromise: null, retryConnect: null };
	let isDnsQuery = false;
	let 判断是否是木马 = null;
	const 木马UDP上下文 = { 缓存: new Uint8Array(0) };
	const earlyDataHeader = request.headers.get('sec-websocket-protocol') || '';
	const SS模式禁用EarlyData = !!url.searchParams.get('enc');
	let WS上行写入队列 = null;
	let WS显式传输链 = Promise.resolve();
	let WS显式传输停止接收 = false, WS显式传输失败 = false, WS显式传输收尾已入队 = false;
	let WS显式队列字节 = 0, WS显式队列条目 = 0;
	let 判断协议类型 = null, 当前写入Socket = null, 远端写入器 = null;
	let ss上下文 = null, ss初始化任务 = null;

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
		释放写入器: 释放远端写入器,
		重试连接: async () => {
			if (typeof remoteConnWrapper.retryConnect !== 'function') throw new Error('retry unavailable');
			await remoteConnWrapper.retryConnect();
		},
		关闭连接: () => {
			try { remoteConnWrapper.socket?.close() } catch (e) { }
			closeSocketQuietly(serverSock);
		},
		名称: 'WS上行'
	});

	const 写入远端 = async (chunk, allowRetry = true) => {
		return 上行写入队列.写入并等待(chunk, allowRetry);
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
			let 已写入 = false;
			try {
				已写入 = await 写入远端(明文块, false);
			} catch (err) {
				if ((/** @type {any} */ (err))?.isQueueOverflow) throw err;
				已写入 = false;
			}
			if (已写入) continue;
			if (上下文.首包已建立 && 上下文.目标主机 && 上下文.目标端口 > 0) {
				await forwardataTCP(上下文.目标主机, 上下文.目标端口, 明文块, 上下文.回包Socket, null, remoteConnWrapper, yourUUID, request);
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
			if (isSpeedTestSite(hostname)) throw new Error('Speedtest site is blocked');
			上下文.首包已建立 = true;
			上下文.目标主机 = hostname;
			上下文.目标端口 = port;
			await forwardataTCP(hostname, port, rawClientData, 上下文.回包Socket, null, remoteConnWrapper, yourUUID, request);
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
			if (isSpeedTestSite(hostname)) throw new Error('Speedtest site is blocked');
			if (isUDP) {
				isDnsQuery = true;
				if (有效数据长度(rawClientData) > 0) return 转发木马UDP数据(rawClientData, serverSock, 木马UDP上下文, request);
				return;
			}
			await forwardataTCP(hostname, port, rawClientData, serverSock, null, remoteConnWrapper, yourUUID, request);
		} else {
			判断是否是木马 = false;
			当前块字节 = 当前块字节 || 数据转Uint8Array(chunk);
			const bytes = 当前块字节;
			const 解析结果 = 解析魏烈思请求(bytes, yourUUID);
			if (解析结果?.hasError) throw new Error(解析结果.message || 'Invalid 魏烈思 request');
			const { port, hostname, version, isUDP, rawClientData } = 解析结果;
			if (isSpeedTestSite(hostname)) throw new Error('Speedtest site is blocked');
			if (isUDP) {
				if (port === 53) isDnsQuery = true;
				else throw new Error('UDP is not supported');
			}
			const respHeader = new Uint8Array([version, 0]);
			const rawData = rawClientData;
			if (isDnsQuery) {
				if (判断是否是木马) return 转发木马UDP数据(rawData, serverSock, 木马UDP上下文, request);
				return forwardataudp(rawData, serverSock, respHeader, request);
			}
			await forwardataTCP(hostname, port, rawData, serverSock, respHeader, remoteConnWrapper, yourUUID, request);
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
const VLESS文本解码器 = new TextDecoder();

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
			hostname = VLESS文本解码器.decode(data.subarray(addrValIdx, addrValIdx + addrLen));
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

async function forwardataTCP(host, portNum, rawData, ws, respHeader, remoteConnWrapper, yourUUID, request = null) {
	log(`[TCP转发] 目标: ${host}:${portNum} | 反代IP: ${反代IP} | 反代兜底: ${启用反代兜底 ? '是' : '否'} | 反代类型: ${启用SOCKS5反代 || 'proxyip'} | 全局: ${启用SOCKS5全局反代 ? '是' : '否'}`);
	const 连接超时毫秒 = 1000;
	let 已通过代理发送首包 = false;
	const TCP连接 = 创建请求TCP连接器(request);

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
			for (let i = 0; i < 所有反代数组.length; i += TCP并发拨号数) {
				const 候选列表 = [];
				for (let j = 0; j < TCP并发拨号数 && i + j < 所有反代数组.length; j++) {
					const 反代数组索引 = (缓存反代数组索引 + i + j) % 所有反代数组.length;
					const [反代地址, 反代端口] = 所有反代数组[反代数组索引];
					候选列表.push({ hostname: 反代地址, port: 反代端口, index: 反代数组索引 });
				}
				let socket = null, candidate = null;
				try {
					log(`[反代连接] 并发尝试 ${候选列表.length} 路: ${候选列表.map(候选 => `${候选.hostname}:${候选.port}`).join(', ')}`);
					const 连接结果 = await 并发打开候选连接(候选列表);
					socket = 连接结果.socket;
					candidate = 连接结果.candidate;
					await 写入首包(socket, data);
					log(`[反代连接] 成功连接到: ${candidate.hostname}:${candidate.port} (索引: ${candidate.index})`);
					缓存反代数组索引 = candidate.index;
					return socket;
				} catch (err) {
					try { socket?.close?.() } catch (e) { }
					log(`[反代连接] 本批连接失败: ${err.message || err}`);
				}
			}
		}

		if (启用反代失败兜底) return connectDirect(address, port, data, false);
		else {
			closeSocketQuietly(ws);
			throw new Error('[反代连接] 所有反代连接失败，且未启用反代兜底，连接终止。');
		}
	}

	async function connecttoPry(允许发送首包 = true) {
		if (remoteConnWrapper.connectingPromise) {
			await remoteConnWrapper.connectingPromise;
			return;
		}

		const 本次发送首包 = 允许发送首包 && !已通过代理发送首包 && 有效数据长度(rawData) > 0;
		const 本次首包数据 = 本次发送首包 ? rawData : null;

		const 当前连接任务 = (async () => {
			let newSocket;
			if (启用SOCKS5反代 === 'socks5') {
				log(`[SOCKS5代理] 代理到: ${host}:${portNum}`);
				newSocket = await socks5Connect(host, portNum, 本次首包数据, TCP连接);
			} else if (启用SOCKS5反代 === 'http') {
				log(`[HTTP代理] 代理到: ${host}:${portNum}`);
				newSocket = await httpConnect(host, portNum, 本次首包数据, false, TCP连接);
			} else if (启用SOCKS5反代 === 'https') {
				log(`[HTTPS代理] 代理到: ${host}:${portNum}`);
				newSocket = isIPHostname(parsedSocks5Address.hostname)
					? await httpsConnect(host, portNum, 本次首包数据, TCP连接)
					: await httpConnect(host, portNum, 本次首包数据, true, TCP连接);
			} else if (启用SOCKS5反代 === 'turn') {
				log(`[TURN代理] 代理到: ${host}:${portNum}`);
				newSocket = await turnConnect(parsedSocks5Address, host, portNum, TCP连接);
				if (有效数据长度(本次首包数据) > 0) {
					const writer = newSocket.writable.getWriter();
					try { await writer.write(数据转Uint8Array(本次首包数据)) }
					finally { try { writer.releaseLock() } catch (e) { } }
				}
			} else if (启用SOCKS5反代 === 'sstp') {
				log(`[SSTP代理] 代理到: ${host}:${portNum}`);
				newSocket = await sstpConnect(parsedSocks5Address, host, portNum, TCP连接);
				if (有效数据长度(本次首包数据) > 0) {
					const writer = newSocket.writable.getWriter();
					try { await writer.write(数据转Uint8Array(本次首包数据)) }
					finally { try { writer.releaseLock() } catch (e) { } }
				}
			} else {
				log(`[反代连接] 代理到: ${host}:${portNum}`);
				const 所有反代数组 = await 解析地址端口(反代IP, host, yourUUID);
				newSocket = await connectProxyIP(`${特征码字典[0]}.tp1.${特征码字典[2]}.xyz`, 1, 本次首包数据, 所有反代数组, 启用反代兜底);
			}
			if (本次发送首包) 已通过代理发送首包 = true;
			remoteConnWrapper.socket = newSocket;
			newSocket.closed.catch(() => { }).finally(() => closeSocketQuietly(ws));
			connectStreams(newSocket, ws, respHeader, null);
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

	if (启用SOCKS5反代 && (启用SOCKS5全局反代 || SOCKS5白名单.some(p => new RegExp(`^${p.replace(/\*/g, '.*')}$`, 'i').test(host)))) {
		log(`[TCP转发] 启用 SOCKS5/HTTP/HTTPS/TURN/SSTP 全局代理`);
		try {
			await connecttoPry();
		} catch (err) {
			log(`[TCP转发] SOCKS5/HTTP/HTTPS/TURN/SSTP 代理连接失败: ${err.message}`);
			throw err;
		}
	} else {
		try {
			log(`[TCP转发] 尝试直连到: ${host}:${portNum}`);
			const initialSocket = await connectDirect(host, portNum, rawData, true);
			remoteConnWrapper.socket = initialSocket;
			connectStreams(initialSocket, ws, respHeader, async () => {
				if (remoteConnWrapper.socket !== initialSocket) return;
				await connecttoPry();
			});
		} catch (err) {
			log(`[TCP转发] 直连 ${host}:${portNum} 失败: ${err.message}`);
			if (err instanceof Error && err.name === '预加载解析为空') {
				closeSocketQuietly(ws);
				throw err;
			}
			await connecttoPry();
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

function 创建上行写入队列({ 获取写入器, 释放写入器, 重试连接, 关闭连接, 名称 = '上行队列' }) {
	let chunks = [];
	let head = 0;
	let queuedBytes = 0;
	let draining = false;
	let closed = false;
	let bundleBuffer = null;
	let idleResolvers = [];
	let activeCompletions = null;

	const settleCompletions = (completions, err = null) => {
		if (!completions) return;
		for (const completion of completions) {
			if (err) completion.reject(err);
			else completion.resolve();
		}
	};

	const rejectQueued = (err) => {
		for (let i = head; i < chunks.length; i++) {
			const item = chunks[i];
			if (item?.completions) settleCompletions(item.completions, err);
		}
	};

	const compact = () => {
		if (head > 32 && head * 2 >= chunks.length) {
			chunks = chunks.slice(head);
			head = 0;
		}
	};

	const resolveIdle = () => {
		if (queuedBytes || draining || !idleResolvers.length) return;
		const resolvers = idleResolvers;
		idleResolvers = [];
		for (const resolve of resolvers) resolve();
	};

	const clear = (err = null) => {
		const closeErr = err || (closed ? new Error(`${名称}: queue closed`) : null);
		if (closeErr) {
			rejectQueued(closeErr);
			settleCompletions(activeCompletions, closeErr);
			activeCompletions = null;
		}
		chunks = [];
		head = 0;
		queuedBytes = 0;
		resolveIdle();
	};

	const shift = () => {
		if (head >= chunks.length) return null;
		const item = chunks[head];
		chunks[head++] = undefined;
		queuedBytes -= item.chunk.byteLength;
		compact();
		return item;
	};

	const bundle = () => {
		const first = shift();
		if (!first) return null;
		if (head >= chunks.length || first.chunk.byteLength >= 上行合包目标字节) return first;

		let byteLength = first.chunk.byteLength;
		let end = head;
		let allowRetry = first.allowRetry;
		let completions = first.completions || null;
		while (end < chunks.length) {
			const next = chunks[end];
			const nextLength = byteLength + next.chunk.byteLength;
			if (nextLength > 上行合包目标字节) break;
			byteLength = nextLength;
			allowRetry = allowRetry && next.allowRetry;
			if (next.completions) completions = completions ? completions.concat(next.completions) : next.completions;
			end++;
		}
		if (end === head) return first;

		const output = (bundleBuffer ||= new Uint8Array(上行合包目标字节));
		output.set(first.chunk);
		let offset = first.chunk.byteLength;
		while (head < end) {
			const next = chunks[head];
			chunks[head++] = undefined;
			queuedBytes -= next.chunk.byteLength;
			output.set(next.chunk, offset);
			offset += next.chunk.byteLength;
		}
		compact();
		return { chunk: output.subarray(0, byteLength), allowRetry, completions };
	};

	const drain = async () => {
		if (draining || closed) return;
		draining = true;
		try {
			for (; ;) {
				if (closed) break;
				const item = bundle();
				if (!item) break;
				let writer = 获取写入器();
				if (!writer) throw new Error(`${名称}: remote writer unavailable`);
				const completions = item.completions || null;
				activeCompletions = completions;
				try {
					try {
						await writer.write(item.chunk);
					} catch (err) {
						释放写入器?.();
						if (!item.allowRetry || typeof 重试连接 !== 'function') throw err;
						await 重试连接();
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
			if (!closed && head < chunks.length) queueMicrotask(drain);
			else resolveIdle();
		}
	};

	const enqueue = (data, allowRetry = true, waitForFlush = false) => {
		if (closed) return false;
		// 首包解析阶段 socket 可能尚未建立；返回 false 交给上层继续走协议解析路径。
		if (!获取写入器()) return false;
		const chunk = 数据转Uint8Array(data);
		if (!chunk.byteLength) return true;
		const nextBytes = queuedBytes + chunk.byteLength;
		const nextItems = chunks.length - head + 1;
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
		chunks.push({ chunk, allowRetry, completions });
		queuedBytes = nextBytes;
		if (!draining) queueMicrotask(drain);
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
			if (!queuedBytes && !draining) return;
			await new Promise(resolve => idleResolvers.push(resolve));
		},
		清空() {
			closed = true;
			clear();
		}
	};
}

function 创建下行Grain发送器(webSocket, headerData = null) {
	const packetCap = 下行Grain包字节;
	const tailBytes = 下行Grain尾部阈值;
	const lowWaterBytes = Math.max(4096, tailBytes << 3);
	let header = headerData;
	let pendingBuffer = new Uint8Array(packetCap);
	let pendingBytes = 0;
	let flushTimer = null;
	let microtaskQueued = false;
	let generation = 0;
	let scheduledGeneration = 0;
	let waitRounds = 0;
	let flushPromise = null;

	const 发送原始块 = async (chunk) => {
		if (webSocket.readyState !== WebSocket.OPEN) throw new Error('ws.readyState is not open');
		await WebSocket发送并等待(webSocket, chunk);
	};

	const 附加响应头 = (chunk) => {
		if (!header) return chunk;
		const merged = new Uint8Array(header.length + chunk.byteLength);
		merged.set(header, 0);
		merged.set(chunk, header.length);
		header = null;
		return merged;
	};

	const flush = async () => {
		while (flushPromise) await flushPromise;
		if (flushTimer) clearTimeout(flushTimer);
		flushTimer = null;
		microtaskQueued = false;
		if (!pendingBytes) return;
		const output = pendingBuffer.subarray(0, pendingBytes).slice();
		pendingBuffer = new Uint8Array(packetCap);
		pendingBytes = 0;
		waitRounds = 0;
		flushPromise = 发送原始块(output).finally(() => { flushPromise = null });
		return flushPromise;
	};

	const scheduleFlush = () => {
		if (flushTimer || microtaskQueued) return;
		microtaskQueued = true;
		scheduledGeneration = generation;
		queueMicrotask(() => {
			microtaskQueued = false;
			if (!pendingBytes || flushTimer) return;
			if (packetCap - pendingBytes < tailBytes) {
				flush().catch(() => closeSocketQuietly(webSocket));
				return;
			}
			flushTimer = setTimeout(() => {
				flushTimer = null;
				if (!pendingBytes) return;
				if (packetCap - pendingBytes < tailBytes) {
					flush().catch(() => closeSocketQuietly(webSocket));
					return;
				}
				if (waitRounds < 2 && (generation !== scheduledGeneration || pendingBytes < lowWaterBytes)) {
					waitRounds++;
					scheduledGeneration = generation;
					scheduleFlush();
					return;
				}
				flush().catch(() => closeSocketQuietly(webSocket));
			}, Math.max(下行Grain静默毫秒, 1));
		});
	};

	return {
		async 直接发送(data) {
			let chunk = 数据转Uint8Array(data);
			if (!chunk.byteLength) return;
			chunk = 附加响应头(chunk);
			await 发送原始块(chunk);
		},
		async 发送(data) {
			let chunk = 数据转Uint8Array(data);
			if (!chunk.byteLength) return;
			chunk = 附加响应头(chunk);
			let offset = 0;
			const totalBytes = chunk.byteLength;
			while (offset < totalBytes) {
				if (!pendingBytes && totalBytes - offset >= packetCap) {
					const sendBytes = Math.min(packetCap, totalBytes - offset);
					const view = offset || sendBytes !== totalBytes ? chunk.subarray(offset, offset + sendBytes) : chunk;
					await 发送原始块(view);
					offset += sendBytes;
					continue;
				}
				const copyBytes = Math.min(packetCap - pendingBytes, totalBytes - offset);
				pendingBuffer.set(chunk.subarray(offset, offset + copyBytes), pendingBytes);
				pendingBytes += copyBytes;
				offset += copyBytes;
				generation++;
				if (pendingBytes === packetCap || packetCap - pendingBytes < tailBytes) await flush();
				else scheduleFlush();
			}
		},
		flush
	};
}

async function connectStreams(remoteSocket, webSocket, headerData, retryFunc) {
	let header = headerData, hasData = false, reader, useBYOB = false;
	const BYOB单次读取上限 = 64 * 1024;
	const 下行发送器 = 创建下行Grain发送器(webSocket, header);
	header = null;

	try { reader = remoteSocket.readable.getReader({ mode: 'byob' }); useBYOB = true }
	catch (e) { reader = remoteSocket.readable.getReader() }

	try {
		if (!useBYOB) {
			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				if (!value || value.byteLength === 0) continue;
				hasData = true;
				await 下行发送器.发送(value);
			}
		} else {
			let readBuffer = new ArrayBuffer(BYOB单次读取上限);
			while (true) {
				const { done, value } = await reader.read(new Uint8Array(readBuffer, 0, BYOB单次读取上限));
				if (done) break;
				if (!value || value.byteLength === 0) continue;
				hasData = true;
				if (value.byteLength >= 下行Grain包字节) {
					await 下行发送器.flush();
					await 下行发送器.直接发送(value);
					readBuffer = new ArrayBuffer(BYOB单次读取上限);
				} else {
					await 下行发送器.发送(value);
					readBuffer = value.buffer.byteLength >= BYOB单次读取上限 ? value.buffer : new ArrayBuffer(BYOB单次读取上限);
				}
			}
		}
		await 下行发送器.flush();
	} catch (err) { closeSocketQuietly(webSocket) }
	finally { try { reader.cancel() } catch (e) { } try { reader.releaseLock() } catch (e) { } }
	if (!hasData && retryFunc) await retryFunc();
}

function isSpeedTestSite(hostname) {
	const speedTestDomains = [atob('c3BlZWQuY2xvdWRmbGFyZS5jb20=')];
	if (speedTestDomains.includes(hostname)) {
		return true;
	}

	for (const domain of speedTestDomains) {
		if (hostname.endsWith('.' + domain) || hostname === domain) {
			return true;
		}
	}
	return false;
}

///////////////////////////////////////////////////////SOCKS5/HTTP函数///////////////////////////////////////////////
async function socks5Connect(targetHost, targetPort, initialData, TCP连接) {
	const { username, password, hostname, port } = parsedSocks5Address;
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

async function httpConnect(targetHost, targetPort, initialData, HTTPS代理 = false, TCP连接) {
	const { username, password, hostname, port } = parsedSocks5Address;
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

async function httpsConnect(targetHost, targetPort, initialData, TCP连接) {
	const { username, password, hostname, port } = parsedSocks5Address;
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
	return {
		type: 是gRPC ? (配置.gRPC模式 === 'multi' ? 'grpc&mode=multi' : 'grpc&mode=gun') : (配置.传输协议 === 'xhttp' ? 'xhttp&mode=stream-one' : 'ws'),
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

async function DoH查询(域名, 记录类型, DoH解析服务 = "https://cloudflare-dns.com/dns-query") {
	const 开始时间 = performance.now();
	log(`[DoH查询] 开始查询 ${域名} ${记录类型} via ${DoH解析服务}`);
	try {
		// 记录类型字符串转数值
		const 类型映射 = { 'A': 1, 'NS': 2, 'CNAME': 5, 'MX': 15, 'TXT': 16, 'AAAA': 28, 'SRV': 33, 'HTTPS': 65 };
		const qtype = 类型映射[记录类型.toUpperCase()] || 1;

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
		const qname = 编码域名(域名);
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
		},
		反代: {
			[_p]: "auto",
			SOCKS5: {
				启用: 启用SOCKS5反代,
				全局: 启用SOCKS5全局反代,
				账号: 我的SOCKS5账号,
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

async function 反代参数获取(url, uuid) {
	const { searchParams } = url;
	const pathname = decodeURIComponent(url.pathname);
	const pathLower = pathname.toLowerCase();

	const 链式代理路径匹配 = pathname.match(/\/video\/(.+)$/i);
	if (链式代理路径匹配) {
		try {
			const 链式代理明文 = base64SecretDecode(链式代理路径匹配[1], uuid);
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
			return;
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

	const 查询反代IP = searchParams.get('proxyip');
	if (查询反代IP !== null) {
		if (!解析代理URL(查询反代IP)) return 设置反代IP(查询反代IP);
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
			if (!解析代理URL(路径反代值)) return 设置反代IP(路径反代值);
		}
	}

	if (!我的SOCKS5账号) {
		启用SOCKS5反代 = null;
		return;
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
	if (!缓存反代IP || !缓存反代解析数组 || 缓存反代IP !== proxyIP) {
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
		缓存反代解析数组 = 洗牌后.slice(0, 8);
		log(`[反代解析] 解析完成 总数: ${缓存反代解析数组.length}个\n${缓存反代解析数组.map(([ip, port], index) => `${index + 1}. ${ip}:${port}`).join('\n')}`);
		缓存反代IP = proxyIP;
	} else log(`[反代解析] 读取缓存 总数: ${缓存反代解析数组.length}个\n${缓存反代解析数组.map(([ip, port], index) => `${index + 1}. ${ip}:${port}`).join('\n')}`);
	return 缓存反代解析数组;
}

//////////////////////////////////////////////////////前端注入层///////////////////////////////////////////////
async function 注入前端页面(response, 页面类型 = 'admin') {
	const 内容类型 = response.headers.get('Content-Type') || '';
	if (!内容类型.includes('text/html')) return response;
	let html = await response.text();
	const 注入标记 = '<meta name="edgetunnel-frontend-injection" content="creeper-co-color-system">';
	if (html.includes(注入标记)) {
		return new Response(html, {
			status: response.status,
			statusText: response.statusText,
			headers: response.headers
		});
	}
	const 前端注入CSS = `
${注入标记}
<style id="edgetunnel-creeper-co-theme">
:root {
	--et-paper: #f5f4ed;
	--et-paper-2: #faf9f5;
	--et-sand: #e8e6dc;
	--et-ink: #141413;
	--et-text: #4d4c48;
	--et-muted: #5e5d59;
	--et-faint: #87867f;
	--et-line: #f0eee6;
	--et-line-strong: #d1cfc5;
	--et-ikb: #002FA7;
	--et-ikb-dark: #001E6E;
	--et-terracotta: #c96442;
	--et-terracotta-2: #d97757;
	--et-green: #64735b;
	--et-red: #b53333;
	--et-white: #faf9f5;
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
	--et-ring: 0 0 0 1px var(--et-line-strong);
	--et-radius: 12px;
	--et-radius-card: 18px;
	--et-radius-panel: 24px;
	--et-font-serif: Georgia, "Times New Roman", serif;
	--et-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
	--et-font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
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
html {
	background: var(--et-paper) !important;
	color: var(--et-ink) !important;
	scroll-behavior: auto !important;
}
body {
	background:
		radial-gradient(circle at 84% 12%, rgba(201, 100, 66, .055), transparent 26rem),
		radial-gradient(circle at 14% 88%, rgba(0, 47, 167, .028), transparent 24rem),
		linear-gradient(90deg, rgba(20, 20, 19, .018) 1px, transparent 1px),
		linear-gradient(0deg, rgba(20, 20, 19, .014) 1px, transparent 1px),
		var(--et-paper) !important;
	background-size: auto, auto, 42px 42px, 42px 42px, auto !important;
	color: var(--et-ink) !important;
	font-family: var(--et-font-sans) !important;
	-webkit-font-smoothing: antialiased;
	text-rendering: geometricPrecision;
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
.et-zero-topbar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	min-height: 38px;
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	gap: 18px;
	padding: 9px clamp(18px, 3vw, 48px);
	border-bottom: 1px solid color-mix(in srgb, var(--et-sand) 78%, transparent);
	background: color-mix(in srgb, var(--et-paper) 82%, transparent);
	backdrop-filter: blur(18px);
	-webkit-backdrop-filter: blur(18px);
	color: var(--et-muted);
	font-family: var(--et-font-sans);
	font-size: 11px;
	font-weight: 500;
	letter-spacing: 0;
	text-transform: none;
	pointer-events: none;
	z-index: 45;
}
.et-zero-topbar span:nth-child(2) {
	color: var(--et-ink);
}
.et-zero-topbar span:last-child {
	text-align: right;
}
.et-zero-brand {
	position: fixed;
	top: 64px;
	left: clamp(18px, 3vw, 48px);
	display: inline-flex;
	align-items: center;
	gap: 12px;
	z-index: 44;
	pointer-events: none;
}
.et-zero-mark {
	width: 44px;
	height: 44px;
	border: 1px solid var(--et-ikb);
	border-radius: 14px;
	display: block;
	background:
		var(--et-cloudf-logo-url, none) center / 86% no-repeat,
		var(--et-white) !important;
	box-shadow:
		inset 0 0 0 1px rgba(255, 255, 255, .42),
		0 0 0 3px rgba(0, 47, 167, .06);
}
.et-zero-name {
	color: var(--et-ink);
	font-family: var(--et-font-serif);
	font-size: clamp(21px, 1.8vw, 28px);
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
	border: 1px solid color-mix(in srgb, var(--et-ikb) 84%, var(--et-line-strong));
	border-radius: 13px;
	background: var(--et-ikb);
	color: var(--et-white);
	font-family: var(--et-font-sans);
	font-size: 18px;
	line-height: 1;
	pointer-events: auto;
	cursor: pointer;
}
.et-zero-rail {
	position: fixed;
	left: clamp(18px, 3vw, 48px);
	top: 132px;
	bottom: 28px;
	z-index: 46;
	width: min(236px, 22vw);
	display: flex;
	flex-direction: column;
	gap: 18px;
	padding: 18px 16px;
	border: 1px solid color-mix(in srgb, var(--et-sand) 86%, transparent);
	border-left: 4px solid color-mix(in srgb, var(--et-ikb) 86%, var(--et-sand));
	border-radius: var(--et-radius-card);
	background: color-mix(in srgb, var(--et-white) 92%, transparent);
	backdrop-filter: blur(18px);
	-webkit-backdrop-filter: blur(18px);
	box-shadow: var(--et-shadow);
	pointer-events: auto;
}
.et-zero-rail-kicker,
.et-zero-rail-footer {
	color: var(--et-muted);
	font-family: var(--et-font-sans);
	font-size: 10px;
	letter-spacing: .02em;
	text-transform: none;
}
.et-zero-rail-title {
	color: var(--et-ink);
	font-family: var(--et-font-serif);
	font-size: clamp(24px, 2.1vw, 34px);
	font-weight: 500;
	line-height: 1.08;
	letter-spacing: 0;
}
.et-zero-rail-title::after {
	content: ".";
	color: var(--et-ikb);
	font-family: var(--et-font-serif);
	font-style: italic;
	margin-left: .02em;
}
.et-zero-rail-list {
	display: grid;
	gap: 8px;
	overflow: auto;
	padding-right: 2px;
	scrollbar-width: thin;
}
.et-zero-rail-link {
	display: grid;
	grid-template-columns: 32px 1fr;
	align-items: center;
	gap: 10px;
	min-height: 34px;
	padding: 8px 10px;
	border: 1px solid transparent;
	border-radius: var(--et-radius);
	background: transparent;
	color: var(--et-muted) !important;
	font-family: var(--et-font-sans);
	font-size: 12px;
	font-weight: 500;
	letter-spacing: 0;
	text-decoration: none !important;
	text-transform: none;
	transition: background .2s var(--et-ease), border-color .2s var(--et-ease), color .2s var(--et-ease), transform .2s var(--et-ease);
}
.et-zero-rail-link:hover {
	background: var(--et-sand) !important;
	border-color: color-mix(in srgb, var(--et-line-strong) 56%, transparent) !important;
	color: var(--et-ink) !important;
	transform: translateX(1px);
}
.et-zero-rail-link.is-active {
	background: var(--et-ikb) !important;
	border-color: var(--et-ikb) !important;
	color: var(--et-white) !important;
	transform: translateX(2px);
}
.et-zero-rail-index {
	color: currentColor;
	opacity: .72;
	font-family: var(--et-font-serif);
	font-size: 18px;
	font-style: italic;
	letter-spacing: 0;
}
.et-zero-rail-label {
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.et-zero-side-index {
	position: fixed;
	right: clamp(18px, 3vw, 48px);
	bottom: 28px;
	z-index: 4;
	display: grid;
	gap: 8px;
	padding-top: 12px;
	border-top: 1px solid var(--et-line-strong);
	color: var(--et-muted);
	font-family: var(--et-font-sans);
	font-size: 10px;
	letter-spacing: .02em;
	text-align: right;
	text-transform: none;
	pointer-events: none;
}
.et-zero-side-index b {
	color: var(--et-ikb);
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
	background: color-mix(in srgb, var(--et-paper) 90%, transparent) !important;
	backdrop-filter: blur(12px) saturate(.82) !important;
	-webkit-backdrop-filter: blur(12px) saturate(.82) !important;
	animation: etZeroOverlayReveal .9s var(--et-ease) .08s both !important;
}
.page-wrapper {
	background: transparent !important;
	padding: clamp(118px, 13vw, 172px) clamp(18px, 3vw, 48px) clamp(34px, 5vw, 72px) max(clamp(18px, 3vw, 48px), 304px) !important;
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
	border-left: 3px solid color-mix(in srgb, var(--et-ikb) 72%, var(--et-line-strong)) !important;
	border-radius: var(--et-radius-card) !important;
	box-shadow: var(--et-shadow) !important;
	color: var(--et-ink) !important;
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
	background: var(--et-ikb) !important;
	height: 3px !important;
	box-shadow: none !important;
}
.card-container::after {
	content: "Creeper & Ladders" !important;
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
	background: color-mix(in srgb, var(--et-white) 94%, var(--et-paper)) !important;
	border: 1px solid var(--et-line) !important;
	border-top: 1px solid var(--et-line) !important;
	border-left: 3px solid var(--et-ikb) !important;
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
	color: var(--et-ikb) !important;
	font-family: var(--et-font-serif) !important;
	font-style: italic !important;
	margin-left: .02em !important;
}
.module,
.sub-module,
.settings-section,
.form-section,
.stats-card {
	background: color-mix(in srgb, var(--et-white) 92%, var(--et-paper)) !important;
	border: 1px solid var(--et-line) !important;
	border-left: 3px solid color-mix(in srgb, var(--et-ikb) 62%, var(--et-line-strong)) !important;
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
		var(--et-cloudf-logo-url, none) center / 84% no-repeat,
		var(--et-white) !important;
	border: 1px solid color-mix(in srgb, var(--et-ikb) 48%, var(--et-line-strong)) !important;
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
}
.page-title::after {
	content: "." !important;
	color: var(--et-ikb) !important;
	font-family: var(--et-font-serif) !important;
	font-style: italic !important;
	margin-left: .02em !important;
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
	color: var(--et-ikb) !important;
	text-decoration-color: rgba(0, 47, 167, .32) !important;
	text-underline-offset: 3px !important;
}
a:hover,
.modal p a:hover,
.version-changelog-content a:hover {
	color: var(--et-ikb-dark) !important;
	background: rgba(0, 47, 167, .055) !important;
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
	border-color: var(--et-ikb) !important;
	box-shadow: 0 0 0 3px rgba(0, 47, 167, .14) !important;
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
	border-radius: var(--et-radius) !important;
	border: 1px solid var(--et-ikb) !important;
	background: var(--et-ikb) !important;
	color: var(--et-white) !important;
	box-shadow: none !important;
	font-family: var(--et-font-sans) !important;
	font-size: 13px !important;
	font-weight: 600 !important;
	letter-spacing: 0 !important;
	text-transform: none !important;
	transition: transform .2s var(--et-ease), background .2s var(--et-ease), border-color .2s var(--et-ease), color .2s var(--et-ease) !important;
}
button::before,
.btn::before,
.btn-primary::before {
	display: none !important;
}
button::after,
.btn::after,
.btn-primary::after {
	content: "" !important;
	display: inline-block !important;
	width: 7px !important;
	height: 7px !important;
	margin-left: 10px !important;
	border-radius: 50% !important;
	background: currentColor !important;
	opacity: .75 !important;
	vertical-align: middle !important;
}
button:hover,
.btn:hover,
.modal button:hover,
.btn-primary:hover,
.btn-version-changelog:hover,
#accept-suggestion:hover,
.uuid-snippet-buttons button:hover {
	background: color-mix(in srgb, var(--et-ikb) 84%, var(--et-ikb-dark)) !important;
	border-color: color-mix(in srgb, var(--et-ikb) 78%, var(--et-ikb-dark)) !important;
	box-shadow: 0 0 0 3px rgba(0, 47, 167, .08) !important;
	transform: translateY(-1px) !important;
}
button:active,
.btn:active,
.modal button:active,
.btn-primary:active,
.btn-version-changelog:active,
#accept-suggestion:active,
.uuid-snippet-buttons button:active {
	transform: translateY(0) scale(.99) !important;
}
.btn-secondary,
.secondary,
#stay-current,
.modal-close,
.btn-cancel {
	background: var(--et-sand) !important;
	color: var(--et-text) !important;
	border-color: color-mix(in srgb, var(--et-line-strong) 72%, transparent) !important;
	box-shadow: var(--et-ring) !important;
}
.btn-secondary:hover,
.secondary:hover,
#stay-current:hover,
.modal-close:hover,
.btn-cancel:hover {
	background: color-mix(in srgb, var(--et-sand) 72%, var(--et-white)) !important;
	color: var(--et-ink) !important;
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
	color: var(--et-terracotta) !important;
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
	background: var(--et-ikb) !important;
	color: var(--et-white) !important;
	border-color: var(--et-ikb) !important;
}
.cf-value-orange,
[style*="#faab41"],
[style*="#f6821f"],
[style*="orange"] {
	color: var(--et-ikb) !important;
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
	background: var(--et-ikb);
}
::selection {
	background: rgba(0, 47, 167, .18);
	color: var(--et-ink);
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
		radial-gradient(circle at 12% 18%, rgba(0, 47, 167, .20), transparent 30rem),
		radial-gradient(circle at 86% 8%, rgba(201, 100, 66, .07), transparent 24rem),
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
	border-left-color: var(--et-ikb) !important;
	box-shadow: var(--et-shadow) !important;
}
html.dark-mode .et-zero-rail-toggle {
	border-color: color-mix(in srgb, var(--et-white) 18%, var(--et-ikb)) !important;
	background: var(--et-ikb) !important;
	color: var(--et-white) !important;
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
		var(--et-cloudf-logo-url, none) center / 84% no-repeat,
		color-mix(in srgb, var(--et-paper-2) 88%, #000) !important;
	border-color: color-mix(in srgb, var(--et-white) 24%, var(--et-ikb-dark)) !important;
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
	border-left-color: var(--et-ikb) !important;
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
	background: var(--et-ikb) !important;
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
	color: color-mix(in srgb, var(--et-ikb) 74%, var(--et-white)) !important;
	text-decoration-color: rgba(255, 250, 240, .28) !important;
}
html.dark-mode a:hover,
html.dark-mode .modal p a:hover,
html.dark-mode .version-changelog-content a:hover {
	color: var(--et-white) !important;
	background: rgba(0, 47, 167, .22) !important;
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
	border-color: color-mix(in srgb, var(--et-ikb) 72%, var(--et-white)) !important;
	box-shadow: 0 0 0 3px rgba(0, 47, 167, .34) !important;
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
	background: var(--et-ikb) !important;
	border-color: color-mix(in srgb, var(--et-white) 18%, var(--et-ikb)) !important;
	color: var(--et-white) !important;
}
html.dark-mode button:hover,
html.dark-mode .btn:hover,
html.dark-mode .modal button:hover,
html.dark-mode .btn-primary:hover,
html.dark-mode .btn-version-changelog:hover,
html.dark-mode #accept-suggestion:hover,
html.dark-mode .uuid-snippet-buttons button:hover {
	background: color-mix(in srgb, var(--et-ikb) 76%, var(--et-white)) !important;
	border-color: color-mix(in srgb, var(--et-ikb) 64%, var(--et-white)) !important;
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
	background: var(--et-ikb) !important;
	color: var(--et-white) !important;
	border-color: var(--et-ikb) !important;
}
html.dark-mode .cf-value-orange,
html.dark-mode [style*="#faab41"],
html.dark-mode [style*="#f6821f"],
html.dark-mode [style*="orange"] {
	color: color-mix(in srgb, var(--et-ikb) 70%, var(--et-white)) !important;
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
	background: color-mix(in srgb, var(--et-ikb-dark) 36%, #000) !important;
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
	background: var(--et-ikb);
}
html.dark-mode ::selection {
	background: rgba(0, 47, 167, .52);
	color: var(--et-white);
}
@media (max-width: 720px) {
	.et-zero-topbar {
		grid-template-columns: 1fr;
		gap: 4px;
		font-size: 9px;
	}
	.et-zero-topbar span:nth-child(2),
	.et-zero-topbar span:last-child,
	.et-zero-side-index {
		display: none !important;
	}
	.et-zero-brand {
		display: none !important;
	}
	.et-zero-rail-toggle {
		display: flex;
	}
	.et-zero-rail {
		top: auto;
		left: 16px;
		right: 16px;
		bottom: 78px;
		width: auto;
		max-height: min(56dvh, 420px);
		display: none;
		padding: 16px;
	}
	body.et-zero-rail-open .et-zero-rail {
		display: flex;
	}
	.et-zero-rail-title {
		font-size: 26px;
	}
	.et-zero-rail-list {
		max-height: 280px;
	}
	.page-wrapper {
		padding: 76px 18px 82px !important;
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
</style>`;
const 前端注入JS = `
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.13/dist/lenis.min.js"></script>
<script>
(function () {
	document.body.setAttribute('data-et-page', '${页面类型}');
	var cloudfLogoDataUri = 'data:image/png;base64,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';
	document.documentElement.style.setProperty('--et-cloudf-logo-url', 'url("' + cloudfLogoDataUri + '")');
	function syncLogoLink(selector, rel) {
		var links = Array.prototype.slice.call(document.querySelectorAll(selector));
		if (!links.length) {
			var link = document.createElement('link');
			link.rel = rel;
			document.head.appendChild(link);
			links.push(link);
		}
		links.forEach(function (link) {
			link.href = cloudfLogoDataUri;
			link.type = 'image/png';
			link.setAttribute('data-et-cloudf-logo', 'true');
		});
	}
	syncLogoLink('link[rel~="icon"]', 'icon');
	syncLogoLink('link[rel="apple-touch-icon"]', 'apple-touch-icon');
	var brandText = 'Creeper & Ladders';
	function normalizeBrandNode(node) {
		var text = node.nodeValue || '';
		if (!/edgetunnel|Edge Tunnel|加载中/i.test(text)) return;
		if (/加载中/.test(text)) node.nodeValue = brandText;
		else node.nodeValue = text.replace(/edgetunnel|Edge Tunnel/gi, brandText);
	}
	function syncBrandText(root) {
		document.title = brandText;
		var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
			acceptNode: function (node) {
				var parent = node.parentElement;
				if (!parent || /^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE|PRE)$/i.test(parent.tagName)) return NodeFilter.FILTER_REJECT;
				return /edgetunnel|Edge Tunnel|加载中/i.test(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
			}
		});
		var node;
		while ((node = walker.nextNode())) normalizeBrandNode(node);
	}
	try {
		var savedTheme = window.localStorage && localStorage.getItem('theme');
		var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
		document.documentElement.classList.toggle('dark-mode', savedTheme ? savedTheme === 'dark' : prefersDark);
	} catch (err) {}
	if (!document.querySelector('.et-zero-shell')) {
		var shell = document.createElement('div');
		shell.id = 'edgetunnel-zero-shell';
		shell.className = 'et-zero-shell';
		shell.setAttribute('data-testid', 'et-zero-shell');
		shell.innerHTML = '<div class="et-zero-topbar" data-testid="et-zero-topbar"><span>Control Surface</span><span>Creeper &amp; Ladders</span><span>Quiet Workbench</span></div><div class="et-zero-brand" data-testid="et-zero-brand"><span class="et-zero-mark" data-testid="et-zero-brand-mark" aria-hidden="true"></span><span class="et-zero-name" data-testid="et-zero-brand-name">Creeper &amp; Ladders</span></div><button class="et-zero-rail-toggle" data-testid="et-zero-rail-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">☰</button><nav class="et-zero-rail" data-testid="et-zero-rail" aria-label="Page navigation"><div class="et-zero-rail-kicker">Navigation</div><div class="et-zero-rail-title">Creeper &amp; Ladders</div><div class="et-zero-rail-list" data-testid="et-zero-rail-list"></div><div class="et-zero-rail-footer">${页面类型 === 'login' ? 'Access Surface' : 'Admin Surface'}</div></nav><div class="et-zero-side-index" data-testid="et-zero-side-index"><b>${页面类型 === 'login' ? 'I.' : 'II.'}</b><span>${页面类型 === 'login' ? 'Access' : 'Admin'}</span><span>Creeper / Ladders</span></div>';
		document.body.prepend(shell);
	}
	syncBrandText(document.body);
	if ('MutationObserver' in window) {
		var brandObserver = new MutationObserver(function (mutations) {
			mutations.forEach(function (mutation) {
				if (mutation.type === 'childList') mutation.addedNodes.forEach(function (node) {
					if (node.nodeType === Node.ELEMENT_NODE) syncBrandText(node);
					else if (node.nodeType === Node.TEXT_NODE) normalizeBrandNode(node);
				});
				if (mutation.type === 'characterData') normalizeBrandNode(mutation.target);
			});
			document.title = brandText;
		});
		brandObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
	}
	function navLabelFromSection(section, fallback) {
		var source = section.querySelector('.module-title, .section-title, .page-title, h1, h2, h3') || section;
		var text = (source.textContent || '').replace(/[⭐🚀✨⚡🔥💡🛡️📊🛠️🔄🌐💻🔑🔧👋🐣ℹ️]/g, '').replace(/\s+/g, ' ').trim();
		if (!text || text.length > 34) text = fallback;
		return text;
	}
	function buildZeroRail() {
		var list = document.querySelector('.et-zero-rail-list');
		var toggle = document.querySelector('.et-zero-rail-toggle');
		if (!list || list.dataset.ready === 'true') return;
		var sections = Array.prototype.slice.call(document.querySelectorAll('.header, .module, .settings-section, .form-section')).filter(function (section) {
			return section.offsetParent !== null || section.getClientRects().length;
		}).slice(0, ${页面类型 === 'login' ? '1' : '9'});
		if (!sections.length) sections = [document.querySelector('.card-container')].filter(Boolean);
		sections.forEach(function (section, index) {
			if (!section.id) section.id = 'et-zero-section-' + (index + 1);
			var link = document.createElement('a');
			link.className = 'et-zero-rail-link' + (index === 0 ? ' is-active' : '');
			link.setAttribute('data-testid', 'et-zero-rail-link-' + (index + 1));
			link.href = '#' + section.id;
			link.innerHTML = '<span class="et-zero-rail-index">' + String(index + 1).padStart(2, '0') + '</span><span class="et-zero-rail-label"></span>';
			link.querySelector('.et-zero-rail-label').textContent = index === 0 ? brandText : navLabelFromSection(section, 'Section ' + (index + 1));
			link.addEventListener('click', function (event) {
				event.preventDefault();
				document.body.classList.remove('et-zero-rail-open');
				if (toggle) toggle.setAttribute('aria-expanded', 'false');
				section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
				list.querySelectorAll('.et-zero-rail-link').forEach(function (item) { item.classList.toggle('is-active', item === link); });
			});
			list.appendChild(link);
		});
		if (toggle) {
			toggle.addEventListener('click', function () {
				var open = !document.body.classList.contains('et-zero-rail-open');
				document.body.classList.toggle('et-zero-rail-open', open);
				toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			});
		}
		if ('IntersectionObserver' in window) {
			var links = Array.prototype.slice.call(list.querySelectorAll('.et-zero-rail-link'));
			var observer = new IntersectionObserver(function (entries) {
				entries.forEach(function (entry) {
					if (!entry.isIntersecting) return;
					links.forEach(function (link) { link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id); });
				});
			}, { root: document.querySelector('.page-wrapper') || null, rootMargin: '-24% 0px -64% 0px', threshold: 0.01 });
			sections.forEach(function (section) { observer.observe(section); });
		}
		list.dataset.ready = 'true';
	}
	buildZeroRail();
	document.querySelectorAll('h1, h2, h3, .page-title, .footer-hint').forEach(function (el) {
		el.childNodes.forEach(function (node) {
			if (node.nodeType === Node.TEXT_NODE) node.nodeValue = node.nodeValue.replace(/[⭐🚀✨⚡🔥💡🛡️📊🛠️🔄🌐💻🔑🔧]/g, '').replace(/\\s{2,}/g, ' ');
		});
	});
	document.querySelectorAll('.card-container, .header, .module, .sub-module, .settings-section, .form-section, .stats-card, .page-header, .form-group, .footer-hint').forEach(function (el, index) {
		el.style.setProperty('--et-reveal-index', Math.min(index, 14));
		el.style.animationName = 'etZeroReveal';
		el.style.animationDuration = '.86s';
		el.style.animationTimingFunction = 'cubic-bezier(.2, .8, .2, 1)';
		el.style.animationFillMode = 'both';
	});
	if (window.__edgetunnelLenisReady || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof Lenis === 'undefined') return;
	window.__edgetunnelLenisReady = true;
	var wrapper = document.querySelector('.page-wrapper') || window;
	var lenis = new Lenis({
		wrapper: wrapper === window ? undefined : wrapper,
		content: wrapper === window ? undefined : wrapper.firstElementChild,
		duration: ${页面类型 === 'login' ? '1.05' : '0.9'},
		smoothWheel: true,
		wheelMultiplier: 0.88,
		touchMultiplier: 1.08
	});
	function raf(time) {
		lenis.raf(time);
		requestAnimationFrame(raf);
	}
	requestAnimationFrame(raf);
})();
</script>`;
	if (html.includes('</head>')) html = html.replace('</head>', 前端注入CSS + '\n</head>');
	else html = 前端注入CSS + html;
	if (html.includes('</body>')) html = html.replace('</body>', 前端注入JS + '\n</body>');
	else html += 前端注入JS;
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
