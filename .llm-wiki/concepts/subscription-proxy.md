---
title: Subscription and Proxy Semantics
updated: 2026-09-15
sources:
  - _worker.js
  - tests/worker-behavior.test.mjs
---

# Subscription and Proxy Semantics

## Proxy Preservation

`POST /admin/config.json` persists the submitted proxy configuration. A non-global SOCKS5/HTTP proxy uses paths such as `/socks5=IP:PORT`; global mode uses `/socks5://IP:PORT`. The injection layer cannot normalize one mode into the other.

## Subscription Paths

- `b64` returns the Worker's direct mixed/base64 subscription. Shadowrocket user agents receive the same mixed VLESS nodes without the non-standard `ech=` URI hint; Clash and Sing-box retain their native ECH configuration patches.
- Clash/Mihomo/Sing-box requests may delegate to `SUBAPI` and then call back to the direct subscription.
- `edgetunnelConfigVersion` changes when relevant config, proxy paths, HOSTS or local `ADD.txt` changes.
- `edgetunnelConfigVersion` also changes when the independent OCI-node record changes, preventing the converter from reusing old Clash/Mihomo output.
- Current upstream compatibility includes `cnIspCode` and `SUBLIST`.

## OCI AnyTLS Node

- `oci-node.json` is independent from `config.json` and is available only through authenticated `GET`/`POST /admin/oci-node.json`.
- `GET` masks the password and uses `Cache-Control: no-store`; `POST` validates fields before saving.
- When enabled, mixed output receives one Shadowrocket-compatible `anytls://` URI using `peer`, optional `insecure`, `udp=1` and the server certificate pin as `hpkp`; Sing-box JSON receives one `anytls` outbound and selector reference, and final Clash/Mihomo YAML receives one `💎 OCI-🇸🇬Singapore` proxy definition plus one reference in the existing `🚀 节点选择` group. Converter source requests are explicitly marked and skip mixed OCI injection, while the final Clash patch removes any converter residue matching the OCI server/port before writing the canonical pair. The generated ACL4SSR rules remain the client-side routing source; no OCI-specific client rule set is created.
- The current OCI record uses a self-signed certificate, so `skipCertVerify` is enabled and serializes as `insecure=1`, `insecure: true` or `skip-cert-verify: true` per client format. The SHA-256 certificate fingerprint remains pinned; this setting is limited to the OCI AnyTLS node.
- Surge, Quantumult X and Loon outputs are left unchanged because their native AnyTLS serialization is not reliable here; emitting incompatible syntax would invalidate the whole subscription.
- Production validation uses the custom-domain subscription ingress; the Pages default host may serve an unrelated Nginx page and must not be used as the subscription URL.
- The production custom-domain subscription ingress is `https://proxy.kreeper.cc`.

## QingZhou Remote Control Plane

QingZhou manages OCI users, quotas, subscriptions and per-user accounting through its remote sing-box controller (`QZ_SINGBOX_LOCAL=false`). Subscription entitlement follows `node → node_group_members → plan_groups → active user plan`; administrator login alone does not grant node access. The OCI node and active administrator plan now share a group and produce nonempty Clash/Sing-box output. EdgeTunnel source aggregation and per-user Cloudflare request quotas remain separate, unfinished work.

Transport readiness requires both the host firewall and OCI cloud ingress rules to permit the configured AnyTLS TCP port. A running listener, successful panel login or nonempty subscription does not prove connectivity. Verify a real authenticated proxy request using the emitted node, then inspect per-user counters without resetting them. QingZhou owns the destructive stats poll and persists its deltas on its configured interval; do not consume those counters in a diagnostic tool. Deployment endpoints, firewall backups and current verification evidence belong to the [project authority](../../agent.md#运行态与事故模式).

### Maintained QingZhou Fork

The customized control-plane source is maintained in [hanyunsushi/qing-zhou](https://github.com/hanyunsushi/qing-zhou), with `/Users/hinaw/qing-zhou-fork` as the canonical local checkout. Its `origin/main` carries the template-owned Clash groups and remote-only sing-box controller changes; the read-only `upstream` remote tracks [mllt992/qing-zhou](https://github.com/mllt992/qing-zhou). The fork is the source maintenance line, not evidence of a production deployment. Production remains on the separately verified image until a custom image is built, transferred, deployed and accepted.

Do not use QingZhou's built-in updater for this customized installation because its default repository still points to upstream. Merge upstream changes into the fork, run the fork test suite, build a revision-specific custom image, preserve runtime data and only then replace the panel service. The exact merge, build, deployment and rollback procedure is owned by the fork's `KREEPER-MAINTENANCE.md`; current runtime identity and safety boundaries remain in the [project authority](../../agent.md#运行态与事故模式).

## QingZhou Clash Routing Template

The administrator setting `sub_clash_template` contains native Clash YAML translated from [ACL4SSR_Online_Mini_MultiMode_CF.ini](https://raw.githubusercontent.com/cmliu/ACL4SSR/refs/heads/main/Clash/config/ACL4SSR_Online_Mini_MultiMode_CF.ini). It preserves the source's 14 ruleset URLs, ordering and policy defaults: PlayStore first, LAN/UnBan direct, advertising/Adobe rejected, GoogleCN/Telegram/media/proxy lists proxied, SteamCN/China lists direct, a separate Cloudflare CIDR selector, GEOIP CN direct and the final catch-all. The commented-out GEOIP LAN line is not enabled. Providers use `behavior: classical`, `format: text` and a daily refresh interval; refresh occurs in clients, not in the EdgeTunnel Worker.

Custom groups use `proxies: [all]` to expand entitled nodes rather than hardcoding OCI. The stored template enables `x-qingzhou-template-groups: true`; QingZhou consumes and removes that private key while rendering, reserves all template group names against node-name collisions and emits only the template groups. The first template group is the primary target for generated routing profiles, and an existing template `MATCH` rule remains the final rule. `🚀 节点选择` is therefore the single manual entry point; the generated `✈️ 节点选择` and `◎ 固定节点` hierarchy is absent. The ACL4SSR source's `♻️ 自动选择` is named `♻️ 自动测速` in this template, while its fallback and load-balance groups remain separate.

Without `x-qingzhou-template-groups: true`, QingZhou retains its default behavior: generated primary/fixed/fallback/AI groups wrap and supplement template groups. The private key is deliberately opt-in so ordinary installations and existing stored templates do not change. Template-only rendering rejects missing or duplicate group names, substitutes `DIRECT` when an expanded group would otherwise be empty, and omits the generated AI route because it depends on generated AI/fixed groups.

Mihomo ignores one upstream `ProxyMedia.list` Amazon `URL-REGEX` rule because that rule type is unsupported; do not claim byte-for-byte routing equivalence for it. All providers otherwise load. `sub_singbox_template` is separate JSON and has not been migrated to ACL4SSR. This client-side routing change does not modify node-security private-egress controls or complete EdgeTunnel aggregation/request accounting. Clients must refresh the QingZhou Clash/Mihomo subscription and use rule mode to receive these settings. The implementation lives in QingZhou `internal/subconv/clash.go`; template-owned group, zero-node, profile, AI and collision behavior is covered by `internal/subconv/clash_template_groups_test.go`. Runtime verification and rollback evidence belong to the [project authority](../../agent.md#运行态与事故模式).

## Independent Usage Accounting

- `Subscription-Userinfo` represents OCI egress bytes only: `download` is the current UTC-month estimate and `total` is the shared tenancy allowance of 10 TB. It never stores Cloudflare request counts.
- `POST /oci-usage` accepts the current UTC month, cumulative byte estimate and interface name only when its `Authorization: Bearer` value matches the `OCI_USAGE_TOKEN` binding. Invalid tokens, non-current months and values above 10 TB are rejected before KV writes.
- `oci-usage-current.json` is independent from both `oci-node.json` and `config.json`. The estimate is supplied by `ops/oci-usage-reporter.sh` from the OCI default interface's transmit counter, and can differ from Oracle billing because it includes all outgoing interface traffic.
- Authenticated `GET /admin/usage.json` returns separate `oci` byte/month and `cloudflare` request/day objects. The injected `/admin` panel reads this endpoint with `no-store` and keeps their units and reporting periods distinct.
- The same panel exposes Account ID and Analytics API Token fields. `GET /admin/cf-usage-config.json` returns only the Account ID, configured flag and mode; it never returns the token. Saving and clearing use the existing authenticated `POST /admin/cf.json` contract.
- When Cloudflare API usage is available, subscriptions also include `X-Kreeper-CF-Usage` with the account-wide Workers Free daily request count. Static delivery has no equivalent byte quota for this display.

## Save Workflow

Online optimization writes candidate values into the custom-address field and marks the subscription section modified. The user must still invoke the subscription save action to persist `/admin/ADD.txt`.

The injected admin page restores the `反代优选列表 v4` online-optimization library from `https://raw.githubusercontent.com/cmliu/ACL4SSR/main/baipiao.txt`; it is added to the upstream iframe template before initialization and uses the existing import, latency, speed, selection, and save flow.

## See Also

- [Request and Injection Flow](../architecture/data-flow.md)
- [Testing](../guides/testing.md)
