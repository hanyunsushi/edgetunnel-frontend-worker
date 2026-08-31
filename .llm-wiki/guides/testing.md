---
title: EdgeTunnel Testing
updated: 2026-08-07
---

# Testing

```bash
npm run check
npm test
npm run index:build
npm run verify
git diff --check
```

## Coverage

- `worker-behavior.test.mjs`: proxy preservation, subscription conversion and authentication compatibility.
- `frontend-contract.test.mjs`: injection marker, design tokens, forbidden control hooks, stable locators, usage percentages/AWS colors and custom-node card probes.
- `frontend-index.test.mjs`: route map, interaction registry and generated index.

Browser verification is required for real `/login` presentation and for `/admin` changes involving the side rail, forms or save controls.
