# Canaries AI as an installable app (PWA)

canariesai.com is served by the Cloudflare Worker `canariesai-website` (route `canariesai.com/*`),
which wraps the main site (`canariesai-staging`, via the `DIY_BACKEND` binding).

`install-layer.mjs` is a copy of the tail of that Worker's `worker.mjs` (from `function installReply`
onwards, plus the new constants above it), as deployed on 3 December 2026. It relies on
`installIcons`, `installHead`, `installManifest`, `installPage` and `originalCanaries`, which are
defined earlier in the deployed file.

What it does:
- `/manifest.webmanifest`, `/app-icons/*` and `/install-app` (already there before this change)
- `/sw.js`: a service worker that only handles page navigations: network first, and the
  `/offline` page when there is no connection. It never caches pages, so signed-in pages stay fresh.
- `/app-register.js`: registers the service worker
- adds the manifest, Apple icon and register script to every HTML page on canariesai.com
  (previously only the homepage). The "Install the app" footer link stays on the homepage only.

Not covered: `/privacy` and `/terms` are served by the separate `canariesai-legal` Worker, so they
don't carry the manifest link. Installing from any other page works.

To change the offline page or caching, bump `V` in `swScript` so browsers pick up the new version.
