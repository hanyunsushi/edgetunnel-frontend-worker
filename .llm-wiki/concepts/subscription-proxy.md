---
title: Subscription and Proxy Semantics
updated: 2026-08-07
sources:
  - _worker.js
  - tests/worker-behavior.test.mjs
---

# Subscription and Proxy Semantics

## Proxy Preservation

`POST /admin/config.json` persists the submitted proxy configuration. A non-global SOCKS5/HTTP proxy uses paths such as `/socks5=IP:PORT`; global mode uses `/socks5://IP:PORT`. The injection layer cannot normalize one mode into the other.

## Subscription Paths

- `b64` returns the Worker's direct mixed/base64 subscription.
- Clash/Mihomo/Sing-box requests may delegate to `SUBAPI` and then call back to the direct subscription.
- `edgetunnelConfigVersion` changes when relevant config, proxy paths, HOSTS or local `ADD.txt` changes.
- `edgetunnelConfigVersion` also changes when the independent OCI-node record changes, preventing the converter from reusing old Clash/Mihomo output.
- Current upstream compatibility includes `cnIspCode` and `SUBLIST`.

## OCI AnyTLS Node

- `oci-node.json` is independent from `config.json` and is available only through authenticated `GET`/`POST /admin/oci-node.json`.
- `GET` masks the password and uses `Cache-Control: no-store`; `POST` validates fields before saving.
- When enabled, the final Clash/Mihomo YAML includes one `OCI-AnyTLS` proxy and places it in the existing `🚀 节点选择` group. The generated ACL4SSR rules remain the client-side routing source; no OCI-specific client rule set is created.
- This injection intentionally applies only to Clash/Mihomo output because AnyTLS format support is not portable across every subscription target.
- Production validation uses the custom-domain subscription ingress; the Pages default host may serve an unrelated Nginx page and must not be used as the subscription URL.

## Save Workflow

Online optimization writes candidate values into the custom-address field and marks the subscription section modified. The user must still invoke the subscription save action to persist `/admin/ADD.txt`.

## See Also

- [Request and Injection Flow](../architecture/data-flow.md)
- [Testing](../guides/testing.md)
