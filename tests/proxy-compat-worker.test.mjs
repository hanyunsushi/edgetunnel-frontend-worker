import assert from 'node:assert/strict';
import { resolveSubscriptionUpstream } from '../proxy-compat-worker.js';

const edge = resolveSubscriptionUpstream(new Request('https://proxy.kreeper.cc/sub?token=edge-token&format=clash'));
assert.deepEqual(edge, {
	provider: 'edge',
	url: 'https://edge.kreeper.cc/sub?token=edge-token&format=clash',
});

const qingzhou = resolveSubscriptionUpstream(new Request('https://proxy.kreeper.cc/sub/qz-token'));
assert.deepEqual(qingzhou, {
	provider: 'qingzhou',
	url: 'https://qz.kreeper.cc/sub/qz-token',
});

const qingzhouQuery = resolveSubscriptionUpstream(new Request('https://proxy.kreeper.cc/sub?qz-token=1'));
assert.deepEqual(qingzhouQuery, {
	provider: 'qingzhou',
	url: 'https://qz.kreeper.cc/sub?qz-token=1',
});

assert.equal(resolveSubscriptionUpstream(new Request('https://proxy.kreeper.cc/login')), null);

console.log('proxy compatibility tests passed');
