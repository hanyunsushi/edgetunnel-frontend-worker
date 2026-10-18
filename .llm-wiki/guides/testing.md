---
title: EdgeTunnel Testing
updated: 2026-10-18
---

# Testing

| Level | Command | Responsibility |
| --- | --- | --- |
| Syntax | `npm run check` | Worker JavaScript syntax |
| Contracts | `npm test` | Worker business guards, frontend component contracts, generated-JS/readiness tests and index |
| Index | `npm run index:build` | Generated local analysis registry, not a runtime artifact |
| UI integrity | `npm run ui:check` | Hash source/build script and embedded presentation output; no installed dependencies needed |
| Full | `npm run verify` | UI integrity, syntax, contracts and index before commit/release |
| Diff | `git diff --check` | Whitespace/conflict hygiene |

## Test ownership

- `worker-behavior.test.mjs`: proxy/subscription/authentication/retired-OCI preservation, unchanged upstream form markup and fixed font `ASSETS` dispatch without KV access.
- `frontend-contract.test.mjs`: 47 component contracts, classification comments, stable locators, input specificity, iframe warning surfaces, forbidden business hooks and invalid repeated pseudo-elements; neutral arc action policy, sidebar row/filter geometry and full-viewport loader gate/position.
- `frontend-loading.test.mjs`: generated browser-script syntax; real font headers; initial GET/body tracking without altering request options or original Response; write exclusion/fetch restoration; template fragments without head/body, iframe DOM-ready/null-body guard and pagehide observer release; stable section slots before/after async usage insertion; actual neutral classification without changing disabled/handlers, leaf/group/empty filtering and scrollspy reading-origin/page-bottom behavior.
- `frontend-ui.test.mjs`: original SharedLayoutBg hash, source spring/stagger/width values, stable native anchors, label exit mounting and select native event/validity boundaries (same selection emits nothing, changed selection emits one bubbling input/change pair, disabled selection does not change).
- `frontend-index.test.mjs`: route and locator registry plus absence of business hooks in the injection layer.
- `version-ping.browser.mjs`: optional, user-invoked standalone browser helper using an existing `BROWSER_MODULE_ROOT`; no Sub2API/Tailwind dependency. Not part of `npm run verify` and not executed in this audit.

## Visual/runtime evidence

[Frontend Design Audit](frontend-design-audit.md) separates the current 1167/390/360px correction measurements from earlier six-viewport baseline evidence and limitations. CSS strings, build success and HTTP 200 are not visual proof. Read the rendered DOM and inspect actual geometry/typography/focus/overflow after readiness. Report measurements, interaction results and limitations in text; follow the user's no-screenshot/no-video rule in [Project Rules](../../AGENTS.md).

Use CUA browser tools for this agent's interaction tests. Local fixture data never establishes production authentication, real saves, third-party API success or proxy availability. Do not mask upstream probe errors to manufacture a clean console; distinguish them from injection exceptions.

For release, additionally verify Pages source/deployment identity, public `/login`, all three self-hosted fonts, authenticated `/admin`/usage when available and retired 410 routes. The [Project Authority](../../agent.md) owns release/rollback safety.

## See Also

- [Frontend Design Audit](frontend-design-audit.md)
- [Frontend Injection](../modules/frontend-injection.md)
- [Deployment](deployment.md)
