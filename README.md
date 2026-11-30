# MemeReel

A bilingual workspace for making images and short videos from prompts, photos, and configured video references. The production origin is **www.memereel.io**.

See [简体中文](README.zh-CN.md) and the [migration record](MIGRATION.md).

## Local setup

1. Install the pinned dependencies with `pnpm install --frozen-lockfile`.
2. Copy `.env.example` to `.env.local`. Set a new `AUTH_SECRET` from `openssl rand -base64 48`.
3. Run `mkdir -p .local`, then `pnpm db:push --env=.env.local` and `pnpm dev`. Match `NEXT_PUBLIC_APP_URL` to the development server's address.
4. Register your own account. Run `pnpm rbac:init --env=.env.local --admin-email=you@example.com` and sign in again to open `/admin`.

## Application and content

- `/ai-video-generator`, `/ai-image-generator`, and `/reference-studio` use the existing generator and task APIs.
- `/pricing` offers one-time packs. `/subscribe` offers recurring plans. The checkout API uses the same plan configuration as the site.
- `/admin/posts` manages articles and pages. Published articles use `/blog/<slug>`. Published pages use `/p/<slug>`. File-based documentation and editorial content live in `content/`.
- Keep provider credentials in Worker secrets or the protected settings panel. Model and multi-video settings live under `/admin/settings`.
- The source includes the ShipAny license and attribution. Keep the source repository private. See [LICENSE](LICENSE).
