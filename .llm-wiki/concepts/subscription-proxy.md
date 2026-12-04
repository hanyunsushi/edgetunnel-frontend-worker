---
title: Subscription and Proxy Semantics
updated: 2026-12-04
sources:
  - _worker.js
  - tests/worker-behavior.test.mjs
---

# Subscription and Proxy Semantics

## Proxy Preservation

`POST /admin/config.json` persists the submitted proxy configuration. A non-global SOCKS5/HTTP proxy uses paths such as `/socks5=IP:PORT`; global mode uses `/socks5://IP:PORT`. The injection layer cannot normalize one mode into the other.

## Subscription Paths

For custom-list changes, compare the production KV readback with the intended list, then decode the authenticated mixed subscription and match each dial address, port and decoded label, including duplicate counts. This validates Edge distribution. Destination-visible egress requires a request through the emitted node.

- `b64` returns the Worker's direct mixed/base64 subscription. Shadowrocket user agents receive the same mixed VLESS nodes without the non-standard `ech=` URI hint; Clash and Sing-box retain their native ECH configuration patches.
- Clash/Mihomo/Sing-box requests may delegate to `SUBAPI` and then call back to the direct subscription.
- `edgetunnelConfigVersion` changes when relevant config, proxy paths, HOSTS or local `ADD.txt` changes. It includes ALPN and, for XHTTP, connection-reuse settings.
- Converter requests preserve `cnIspCode` and `SUBLIST`. `订阅转换配置.EXPAND` passes `expand=true/false` when explicitly configured. New configs default to `true`; existing configs without the key keep the converter's default.
- Feed and converter User-Agents identify the compatibility version with a fixed `Uid/0x000000`, not a substring of a real UUID.

## Transport Compatibility

- A nonempty `ALPN` is included in generated non-Shadowsocks share links. An unset or blank value leaves those links unchanged. It does not rewrite already complete custom share links.
- `连接复用.启用: true` adds `xmux` to generated XHTTP links only. `连接复用.xmux` can override the defaults (`maxConnections: 4`, `hMaxReusableSecs: 3600`, other fields zero). Legacy configs default to off; reading an existing config does not migrate stored KV.
- The custom TLS client supports HTTPS proxies that request an optional client certificate by sending an empty certificate during the TLS 1.2 or 1.3 handshake. It does not present a client identity or support mandatory mTLS. This does not change egress selection.

The selected upstream reference and release verification boundary are in the [project authority](../../agent.md#上游同步与上线边界).

## Responsibility Boundary

EdgeTunnel only generates and converts its own tunnel subscription. It does not import OCI nodes, query OCI provider balances, inject OCI nodes into any output format, or expose OCI usage in its admin page. The retired `POST /oci-usage` and `/admin/oci-node.json` paths return `410 Gone` before authentication or proxy fallback.

QingZhou is the separate native control plane for OCI node provisioning, user entitlements, subscription distribution, provider balance queries and per-user accounting. A QingZhou OCI subscription is not an EdgeTunnel subscription and must be configured and consumed through QingZhou.

The production EdgeTunnel subscription ingress is `https://edge.kreeper.cc`. The QingZhou subscription ingress is `https://proxy.kreeper.cc`. Each domain is served by its own native production entrypoint: EdgeTunnel Pages for `edge.kreeper.cc`, and the QingZhou OCI Cloudflare Tunnel for `proxy.kreeper.cc`. No compatibility Worker rewrites or logs subscription requests.

## QingZhou Remote Control Plane

QingZhou manages OCI users, quotas, subscriptions and per-user accounting through its native sing-box controller. Subscription entitlement follows `node → node_group_members → plan_groups → active user plan`; administrator login alone does not grant node access. QingZhou and EdgeTunnel remain separate control planes with separate subscriptions and usage systems.

Transport readiness requires both the host firewall and OCI cloud ingress rules to permit the configured AnyTLS TCP port. A running listener, successful panel login or nonempty subscription does not prove connectivity. Verify a real authenticated proxy request using the emitted node, then inspect per-user counters without resetting them. QingZhou owns the destructive stats poll and persists its deltas on its configured interval; do not consume those counters in a diagnostic tool. Deployment endpoints, firewall backups and current verification evidence belong to the [project authority](../../agent.md#运行态与事故模式).

### Maintained QingZhou Fork

The customized control-plane source is maintained in [hanyunsushi/qing-zhou](https://github.com/hanyunsushi/qing-zhou), with `/Users/hinaw/qing-zhou-fork` as the canonical local checkout. Its `origin/main` carries the template-owned Clash groups and remote-only sing-box controller changes; the read-only `upstream` remote tracks [mllt992/qing-zhou](https://github.com/mllt992/qing-zhou). The fork is the source maintenance line, not evidence of a production deployment. Production remains on the separately verified image until a custom image is built, transferred, deployed and accepted.

Do not use QingZhou's built-in updater for this customized installation because its default repository still points to upstream. Merge upstream changes into the fork, run the fork test suite, build a revision-specific custom image, preserve runtime data and only then replace the panel service. The exact merge, build, deployment and rollback procedure is owned by the fork's `KREEPER-MAINTENANCE.md`; current runtime identity and safety boundaries remain in the [project authority](../../agent.md#运行态与事故模式).

### China return node for overseas users

The production node `971` is named `🏠🇨🇳中国-境外回国` and remains in the existing entitlement, plan and all-nodes relationships. QingZhou's private template key `x-qingzhou-cn-return-node` adds a separate `🇨🇳 中国节点` `select` group to Clash/Mihomo output; it follows the ordinary node selector and defaults to `DIRECT`, with the return node as the second manual choice. China domain/IP rules target this group, so the user can manually select the China return node without changing other strategy groups or the shared subscription. The private key is removed before the client receives the rendered YAML.

The node's Mac origin is a local VLESS+WebSocket sing-box listener on `127.0.0.1:18080`, exposed through the dedicated Cloudflare Tunnel hostname `cn-return.kreeper.cc`. The Tunnel connector is persisted by the macOS LaunchAgent `com.cloudflare.mac-cn-return`. The connector is healthy, but the public hostname is not complete until the authoritative DNS CNAME to the Tunnel target is present; do not claim public VLESS or China-egress verification before that DNS and handshake check passes.

## QingZhou Clash Routing Template

The administrator setting `sub_clash_template` contains native Clash YAML translated from [ACL4SSR_Online_Mini_MultiMode_CF.ini](https://raw.githubusercontent.com/cmliu/ACL4SSR/refs/heads/main/Clash/config/ACL4SSR_Online_Mini_MultiMode_CF.ini). It preserves the source's 14 ruleset URLs, ordering and policy defaults: PlayStore first, LAN/UnBan direct, advertising/Adobe rejected, GoogleCN/Telegram/media/proxy lists proxied, SteamCN/China lists direct, a separate Cloudflare CIDR selector, GEOIP CN direct and the final catch-all. The commented-out GEOIP LAN line is not enabled. Providers use `behavior: classical`, `format: text` and a daily refresh interval; refresh occurs in clients, not in the EdgeTunnel Worker.

Custom groups use `proxies: [all]` to expand entitled nodes rather than hardcoding OCI. The stored template enables `x-qingzhou-template-groups: true`; QingZhou consumes and removes that private key while rendering, reserves all template group names against node-name collisions and emits only the template groups. The first template group is the primary target for generated routing profiles, and an existing template `MATCH` rule remains the final rule. `🚀 节点选择` is therefore the single manual entry point; the generated `✈️ 节点选择` and `◎ 固定节点` hierarchy is absent. The ACL4SSR source's `♻️ 自动选择` is named `♻️ 自动测速` in this template, while its fallback and load-balance groups remain separate.

Without `x-qingzhou-template-groups: true`, QingZhou retains its default behavior: generated primary/fixed/fallback/AI groups wrap and supplement template groups. The private key is deliberately opt-in so ordinary installations and existing stored templates do not change. Template-only rendering rejects missing or duplicate group names, substitutes `DIRECT` when an expanded group would otherwise be empty, and omits the generated AI route because it depends on generated AI/fixed groups.

Mihomo ignores one upstream `ProxyMedia.list` Amazon `URL-REGEX` rule because that rule type is unsupported; do not claim byte-for-byte routing equivalence for it. All providers otherwise load. `sub_singbox_template` is separate JSON and has not been migrated to ACL4SSR. This client-side routing change does not modify node-security private-egress controls or complete EdgeTunnel aggregation/request accounting. Clients must refresh the QingZhou Clash/Mihomo subscription and use rule mode to receive these settings. The implementation lives in QingZhou `internal/subconv/clash.go`; template-owned group, zero-node, profile, AI and collision behavior is covered by `internal/subconv/clash_template_groups_test.go`. Runtime verification and rollback evidence belong to the [project authority](../../agent.md#运行态与事故模式).

## Cloudflare Usage Accounting

- Authenticated `GET /admin/usage.json` returns Cloudflare request/day data only; the injected admin panel displays this single usage source.
- `GET /admin/cf-usage-config.json` returns only the Cloudflare Account ID, configured flag and mode; it never returns the Analytics API token. Saving and clearing use the existing authenticated `POST /admin/cf.json` contract.
- When Cloudflare API usage is available, subscriptions include `X-Kreeper-CF-Usage` with the account-wide Workers Free daily request count.
- Diagnose missing balances by distinguishing the EdgeTunnel KV credential configuration, the official API result, and the rendered admin card. `renderEtUsagePanel` currently labels any unavailable result as unconfigured, including fetch or API failures; that label alone does not prove credentials were deleted. QingZhou has its own encrypted Cloudflare profile and does not automatically inherit EdgeTunnel configuration.

## Save Workflow

Online optimization writes candidate values into the custom-address field and marks the subscription section modified. The user must still invoke the subscription save action to persist `/admin/ADD.txt`.

A plain custom address pins the client dial target, not the Worker egress. When one VLESS-over-WebSocket node requires an explicit egress, the custom list can hold a full share URI for just that entry. Keep the verified address, TLS SNI and WebSocket Host, and put the per-node override in the WebSocket path query, not in the outer share-URI query. Use the existing mixed-subscription UUID placeholder rather than persisting a live credential. Do not change the deployment-wide fallback to fix one entry.

For an imported QingZhou profile, confirm the corrected path in Edge mixed output, then in the QingZhou subscription used by the client. A client refresh cannot pull a new copy of the upstream source before QingZhou refreshes that source. See the [operation and validation boundary](../../agent.md#运行态与事故模式).

The injected admin page restores the `反代优选列表 v4` online-optimization library from `https://raw.githubusercontent.com/cmliu/ACL4SSR/main/baipiao.txt`; it is added to the upstream iframe template before initialization and uses the existing import, latency, speed, selection, and save flow.

## See Also

- [Request and Injection Flow](../architecture/data-flow.md)
- [Testing](../guides/testing.md)
