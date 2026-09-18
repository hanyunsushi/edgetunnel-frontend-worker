const LEGACY_EDGE_HOST = 'edge.kreeper.cc';
const QINGZHOU_HOST = 'qz.kreeper.cc';

function getUpstreamUrl(request) {
	const requestUrl = new URL(request.url);
	const isSubscriptionPath = requestUrl.pathname === '/sub' || requestUrl.pathname.startsWith('/sub/');

	if (!isSubscriptionPath) return null;

	const upstreamUrl = new URL(requestUrl);
	upstreamUrl.protocol = 'https:';
	upstreamUrl.port = '';
	upstreamUrl.hostname = requestUrl.pathname === '/sub' && requestUrl.searchParams.has('token')
		? LEGACY_EDGE_HOST
		: QINGZHOU_HOST;

	return upstreamUrl;
}

export function resolveSubscriptionUpstream(request) {
	const upstreamUrl = getUpstreamUrl(request);
	if (!upstreamUrl) return null;

	return {
		provider: upstreamUrl.hostname === LEGACY_EDGE_HOST ? 'edge' : 'qingzhou',
		url: upstreamUrl.toString(),
	};
}

export default {
	async fetch(request) {
		const upstream = resolveSubscriptionUpstream(request);
		if (!upstream) {
			return new Response('Not Found', {
				status: 404,
				headers: { 'cache-control': 'no-store' },
			});
		}

		const upstreamRequest = new Request(upstream.url, request);
		const response = await fetch(upstreamRequest, { cf: { cacheTtl: 0, cacheEverything: false } });
		const headers = new Headers(response.headers);
		headers.set('cache-control', 'no-store');

		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers,
		});
	},
};
