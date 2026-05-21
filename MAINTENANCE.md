# edgetunnel frontend worker maintenance

This repository is the maintained local copy of a customized edgetunnel
Cloudflare Worker/Pages deployment.

Local path:

```text
/Users/hinaw/edgetunnel-frontend-worker
```

GitHub remote:

```text
https://github.com/hanyunsushi/edgetunnel-frontend-worker
```

The repository keeps the original edgetunnel runtime behavior and adds a
front-end injection layer for the remote `/login` and `/admin` pages.

## Project purpose

The original project fetches UI pages from:

```js
const Pages静态页面 = 'https://edt-pages.github.io';
```

This customized version still fetches those remote pages, but rewrites their
HTML responses before returning them to the browser. The goal is to improve the
visual design without changing proxy, subscription, KV, WebSocket, gRPC, XHTTP,
or backend configuration behavior.

## Important architecture

Relevant entry points in `_worker.js`:

- `/login` calls `注入前端页面(await fetch(Pages静态页面 + '/login'), 'login')`.
- `/admin` calls `注入前端页面(await fetch(Pages静态页面 + '/admin' + url.search), 'admin')`.
- The injection function starts at `async function 注入前端页面(...)`.
- The injected CSS block has id `edgetunnel-creeper-co-theme`.
- The injected script adds the Zero shell, removes colorful emoji noise, applies
  reveal animation indexes, initializes Lenis smooth scrolling, and synchronizes
  `html.dark-mode`.

Do not edit proxy/runtime logic when the task is only visual. Keep front-end
changes inside the injection layer unless the requested behavior explicitly
requires Worker runtime changes.

## Visual system

Design references:

- `/Users/hinaw/Downloads/creeper-co-color-system.html`
- `/Users/hinaw/Downloads/creeper-co-atelier-zero-landing.html`

Core tokens:

| Token | Hex | Role |
| --- | --- | --- |
| paper | `#f3efe5` | light canvas |
| paper-2 | `#e9e1d2` | secondary light surface |
| ink | `#171512` | text and structural ink |
| muted | `#70685c` | quiet metadata |
| IKB | `#002FA7` | primary brand/theme color |
| IKB dark | `#001E6E` | hover and deep blue state |
| butter | `#c79a3a` | secondary warm accent |
| dust | `#4f6a8c` | subdued supporting color |
| white | `#fffaf0` | warm white text |

IKB is the theme color, not a minor accent. Paper/ink provide the editorial
Atelier Zero structure; IKB should remain visible as the identity color through
primary actions, active states, structural markers, brand marks, and key focus
states.

## Required workflow for every future edit

Before changing code:

1. Read this file completely.
2. Inspect `git status -sb`.
3. Identify whether the request is front-end-only or runtime-affecting.
4. If front-end-only, keep edits scoped to `注入前端页面(...)`.
5. Preserve existing user changes; do not revert unrelated files.

After changing code:

1. Update this file if the architecture, deployment steps, visual system,
   repository location, or maintenance rules changed.
2. Run `node --check _worker.js`.
3. Rebuild the upload zip when the Worker source changes.
4. Commit and push to GitHub unless the user explicitly asks not to.
5. Tell the user which files changed, what was verified, and where the new zip
   is located.

## Validation

Minimum validation after `_worker.js` changes:

```sh
node --check _worker.js
```

Useful static checks:

```sh
rg -n "注入前端页面|edgetunnel-creeper-co-theme|html\\.dark-mode|--et-ikb" _worker.js
```

For browser preview, use a local Worker wrapper or Cloudflare preview. The
plain Node runtime needs small compatibility shims for MD5 and `request.cf`,
so do not treat a naive Node server failure as proof that the Worker is broken.

## Packaging for Cloudflare upload

From this folder:

```sh
rm -f /Users/hinaw/Downloads/edgetunnel-frontend-worker.zip
zip -r /Users/hinaw/Downloads/edgetunnel-frontend-worker.zip \
  _worker.js \
  wrangler.toml \
  README.md \
  LICENSE \
  CHANGELOG \
  img.png \
  .gitignore \
  MAINTENANCE.md \
  AGENTS.md
```

The resulting package is:

```text
/Users/hinaw/Downloads/edgetunnel-frontend-worker.zip
```

## Deployment notes

This package can be used for Cloudflare Workers or Pages advanced mode, but the
deployment target matters.

Workers:

- Update the existing Worker, not a new unrelated Worker.
- Keep existing environment variables.
- Keep the same KV binding name if using KV.
- Custom domains are managed under Worker triggers/custom domains.

Pages:

- Upload to the same Pages project if you want the same Pages custom domain.
- Confirm the Pages project still has `ADMIN` configured.
- Confirm the Pages project has KV bound with binding name `KV`.
- Pages custom domains must be attached to that exact Pages project.

Uploading a new package does not erase existing Cloudflare KV data by itself.
KV data is preserved as long as the same KV namespace is still bound. The most
common breakage after upload is deploying to the wrong Worker/Pages project or
losing the `ADMIN`/`KV` binding, not database deletion.

## Git maintenance

Standard commands after a successful change:

```sh
git status -sb
git add _worker.js MAINTENANCE.md AGENTS.md README.md
git commit -m "Describe the change"
git push
```

Use explicit file paths when staging. Do not run broad cleanup or destructive
git commands unless the user asks for them.
