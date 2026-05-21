# Agent instructions

This repository is maintained at:

```text
/Users/hinaw/edgetunnel-frontend-worker
```

The canonical maintenance document is:

```text
/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/edgetunnel-frontend-worker.md
```

`MAINTENANCE.md` in this repository is a symlink to that canonical Obsidian
document.

Before every code or deployment change in this project:

1. Read the canonical Obsidian maintenance document completely.
2. Run or inspect `git status -sb`.
3. Determine whether the request is front-end-only or runtime-affecting.
4. For front-end-only requests, keep edits scoped to the `_worker.js`
   `注入前端页面(...)` injection layer.
5. Preserve existing user changes and never revert unrelated work.

After every code or deployment change:

1. Update the canonical Obsidian maintenance document if project behavior,
   deployment steps, repository location, visual-system rules, or maintenance
   workflow changed.
2. Run `node --check _worker.js` when `_worker.js` changes.
3. Rebuild `/Users/hinaw/Downloads/edgetunnel-frontend-worker.zip` when the
   Worker package changes.
4. Commit and push to
   `https://github.com/hanyunsushi/edgetunnel-frontend-worker` unless the user
   explicitly asks not to.

Important project rule:

- The Klein blue token `#002FA7` is the primary theme color, not a minor accent.
  Paper and ink create the Atelier Zero editorial structure; IKB must remain a
  visible identity color in primary actions, active states, structural markers,
  brand marks, and focus states.
