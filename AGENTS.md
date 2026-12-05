# Production boundary — correction of 05/12/2026

Production is **approved-site/** only: the light page from `http://127.0.0.1:5173/`.
The root Next.js app/components contain the unfinished **Refactor Riegos Dev** project and must never be published as the approved page.
Docker copies only approved-site/dist. CI must validate the source receipt, light default, Projects/Growth content and absence of the refactor runtime before deployment.
Keep Tiago Riêgo and Daniel Riêgo as authors, Instagram after the logo, canonical/SEO and campaign attribution. Preserve the original local projects; do not reset concurrent work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
