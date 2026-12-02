// Only the CFPilot public hostname uses this adapter. WebSockets and all
// unrecognized requests stay on the original data plane without a fetch hop.
const HOST = 'cfpilot.kreeper.cc';
const CONTROL = 'https://kreepedge-cfpilot-panel.pages.dev';

export function cfpilotDomain(data, fetchControl = fetch) {
  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const path = url.pathname;
      const panel = env.CFPILOT_PANEL_PATH;
      const rootPanel = panel && path === '/' && (request.method === 'GET' || request.method === 'HEAD');
      const isControl = rootPanel || (panel && (path === panel || path === panel + '/')) ||
        path === '/sub' || path.startsWith('/sub/') || path.startsWith('/api/v1/');
      if (url.hostname !== HOST || !isControl || request.headers.has('Upgrade')) {
        return data.fetch(request, env, ctx);
      }

      // Set the path as data, not a relative URL: the upstream host is fixed.
      const target = new URL(CONTROL);
      target.pathname = rootPanel ? panel : path;
      target.search = url.search;
      const headers = new Headers(request.headers);
      headers.delete('Host');
      const upstream = new Request(target, request);
      const result = await fetchControl(new Request(upstream, { headers, redirect: 'manual' }));
      const out = new Headers(result.headers);
      out.set('Cache-Control', 'no-store');
      out.set('Referrer-Policy', 'no-referrer');
      return new Response(result.body, { status: result.status, statusText: result.statusText, headers: out });
    },
  };
}
