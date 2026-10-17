---
title: EdgeTunnel Request and Injection Flow
updated: 2026-10-18
sources:
  - _worker.js
---

# Request and Injection Flow

## Browser Pages

1. `/login` or `/admin` reaches the Worker router.
2. The Worker fetches the corresponding page from `https://edt-pages.github.io`.
3. `注入前端页面(...)` rewrites the HTML response.
4. Injected CSS and JavaScript add the Kreeper first design-system theme, brand, complete shell, native page scrollbar, initial readiness and runtime markers.
5. Fixed frontend font/license paths are served through the implicit Pages `ASSETS` binding; existing CJK/Fraunces font routes keep their fixed website allowlist.
6. Business forms and upstream save functions continue to own their original state and payload.

## Configuration and Subscription

1. Admin configuration is stored in KV through the existing API.
2. Mixed/base64 subscriptions are generated directly by the Worker.
3. Clash/Mihomo/Sing-box formats may call the configured external conversion service.
4. For Clash/Mihomo, the Worker applies only its own conversion compatibility patch and returns the resulting EdgeTunnel subscription; no external node is appended.
5. The conversion callback URL includes a configuration hash so changed proxy, address or local subscription data uses a new cache key.
6. Cloudflare usage is read through the authenticated admin usage path and, when available, represented by the `X-Kreeper-CF-Usage` response header. OCI balances, OCI subscriptions and OCI counters never enter this Worker data flow.
7. When QingZhou rewrites a user-specific Edge credential, the Worker validates
   `edge_user` locally, counts one request per WebSocket/gRPC/XHTTP proxy
   request, and sends a 15-minute batch to QingZhou. QingZhou is not in the
   proxy chain and is not queried per request.

## Separate QingZhou Flow

QingZhou provisions and distributes OCI nodes through its own native panel and subscription endpoints. It does not depend on EdgeTunnel KV, Worker routes or EdgeTunnel subscription conversion. The two systems may run on the same host or domain infrastructure, but their node ownership, credentials, quotas and usage accounting remain separate.

## See Also

- [Frontend Injection](../modules/frontend-injection.md)
- [Subscription and Proxy Semantics](../concepts/subscription-proxy.md)
