import assert from 'node:assert/strict';
import { cfpilotDomain } from './router.mjs';

const env = { CFPILOT_PANEL_PATH: '/private-panel' };
const calls = [];
const handler = cfpilotDomain({
  fetch(request) { calls.push('data'); return new Response(null, { status: 204 }); },
}, async (request) => {
  calls.push(['control', request.url, request.method, request.redirect, request.headers.get('Cookie'), await request.text()]);
  return new Response(request.method === 'HEAD' ? null : 'control', { headers: { 'Set-Cookie': 'test=ok; HttpOnly; Path=/' } });
});
const host = 'https://cfpilot.kreeper.cc';
for (const method of ['GET', 'HEAD']) {
  const root = await handler.fetch(new Request(host + '/', { method }), env);
  assert.equal(root.status, 200);
  assert.equal(root.headers.get('location'), null);
  assert.equal(root.headers.get('cache-control'), 'no-store');
  assert.equal(await root.text(), method === 'HEAD' ? '' : 'control');
}
for (const url of [host + '/private-panel', host + '/sub/sample?target=clash']) {
  const result = await handler.fetch(new Request(url), env);
  assert.equal(result.headers.get('cache-control'), 'no-store');
}
const res = await handler.fetch(new Request(host + '/api/v1/login', {
  method: 'POST', body: '{}', headers: { Cookie: 'test=ok' },
}), env);
assert.equal(res.headers.get('set-cookie'), 'test=ok; HttpOnly; Path=/');
assert.deepEqual(calls, [
  ['control', 'https://kreepedge-cfpilot-panel.pages.dev/private-panel', 'GET', 'manual', null, ''],
  ['control', 'https://kreepedge-cfpilot-panel.pages.dev/private-panel', 'HEAD', 'manual', null, ''],
  ['control', 'https://kreepedge-cfpilot-panel.pages.dev/private-panel', 'GET', 'manual', null, ''],
  ['control', 'https://kreepedge-cfpilot-panel.pages.dev/sub/sample?target=clash', 'GET', 'manual', null, ''],
  ['control', 'https://kreepedge-cfpilot-panel.pages.dev/api/v1/login', 'POST', 'manual', 'test=ok', '{}'],
]);
for (const req of [
  new Request(host + '/', { headers: { Upgrade: 'websocket' } }),
  new Request(host + '/', { method: 'POST' }),
  new Request(host + '/some-node', { headers: { Upgrade: 'websocket' } }),
  new Request(host + '/sub/example', { headers: { Upgrade: 'websocket' } }),
  new Request(host + '/private-panel-other'),
  new Request(host + '/api/v10/login'),
  new Request('https://kreepedge-cfpilot-data.pages.dev/api/v1/login'),
  new Request('https://kreepedge-cfpilot-data.pages.dev/'),
]) assert.equal((await handler.fetch(req, env)).status, 204);
assert.equal((await handler.fetch(new Request(host + '/'), {})).status, 204);
assert.deepEqual(calls.slice(5), Array(9).fill('data'));
