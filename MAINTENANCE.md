# Maintenance Notes

This copy keeps the original Worker behavior and changes only the fetched
front-end pages.

## Front-end injection

- `_worker.js` rewrites the remote `/login` and `/admin` HTML responses through
  `注入前端页面(...)`.
- The injected style block is `#edgetunnel-creeper-co-theme`.
- The visual system follows the local references in Downloads:
  `creeper-co-color-system.html` and `creeper-co-atelier-zero-landing.html`.
- Keep Cloudflare/KV/proxy logic outside this injection layer unchanged unless
  the runtime behavior itself needs to change.

## Package for Cloudflare upload

From this folder:

```sh
zip -r ../edgetunnel-frontend-worker.zip _worker.js wrangler.toml README.md LICENSE CHANGELOG img.png .gitignore MAINTENANCE.md
```

Uploading this Worker package does not erase existing Cloudflare KV data by
itself. Keep the same Worker project and the same KV binding name (`KV`) when
deploying.
