---
title: EdgeTunnel Request and Injection Flow
updated: 2026-08-07
sources:
  - _worker.js
---

# Request and Injection Flow

## Browser Pages

1. `/login` or `/admin` reaches the Worker router.
2. The Worker fetches the corresponding page from `https://edt-pages.github.io`.
3. `注入前端页面(...)` rewrites the HTML response.
4. Injected CSS and JavaScript add the Anthropic theme, brand, side rail, Lenis integration and runtime markers.
5. Business forms and upstream save functions continue to own their original state and payload.

## Configuration and Subscription

1. Admin configuration is stored in KV through the existing API.
2. Mixed/base64 subscriptions are generated directly by the Worker.
3. Clash/Mihomo/Sing-box formats may call the configured external conversion service.
4. For Clash/Mihomo, the Worker applies its final patch and, when the independent KV record `oci-node.json` is enabled, appends `💎 OCI-🇸🇬Singapore` to the generated `🚀 节点选择` group. Existing converted rules and nodes remain unchanged.
5. The conversion callback URL includes a configuration hash so changed proxy, address, or OCI-node data uses a new cache key.
6. OCI usage reporting follows a separate path: the server-side reporter sends a token-authenticated cumulative byte estimate to `POST /oci-usage`, which stores only `oci-usage-current.json`. `/sub` turns this into the standard byte-based subscription header, while `/admin/usage.json` combines it with Cloudflare's request/day metric for display.

## See Also

- [Frontend Injection](../modules/frontend-injection.md)
- [Subscription and Proxy Semantics](../concepts/subscription-proxy.md)
