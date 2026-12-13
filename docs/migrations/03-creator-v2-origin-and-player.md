# Migration Spec 03 — `core-cubi-creator-v2` & `djsquircle-com`

**Target Repos:** `Nexartis/core-cubi-creator-v2`, `Nexartis/djsquircle-com`  
**Phase:** Wave 2

## 1. Critical Cloudflare Edge-Cache & CORS Fixes
- **`src/routes/media/public/[contentDid]/[artifact]/+server.ts:120-124`:**
  - **REMOVE `Vary: Range`** from `SHARED_EDGE_HEADERS` (currently forces 100% CDN edge cache bypass on `.mp4`/`.m4a`/`peaks.json`/`poster.webp`!).
  - Add explicit `OPTIONS` handler returning `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET, HEAD, OPTIONS`, `Access-Control-Allow-Headers: Range, Content-Type, Accept, Origin`, `Access-Control-Expose-Headers: Content-Length, Content-Range, Accept-Ranges, ETag`, `Cross-Origin-Resource-Policy: cross-origin`, including on `4xx`/`5xx` error paths.
  - Extend `ALLOWED_ARTIFACTS` to permit `captions.vtt` and `sprites.vtt` when present.
- **`src/routes/api/telemetry/[contentDid]/+server.ts` & `src/lib/server/security-headers.ts:40-58`:**
  - Add `/api/telemetry` to `CROSS_ORIGIN_RESOURCE_PREFIXES`.
  - Add `OPTIONS` + `Access-Control-Allow-Origin: *` + `Cross-Origin-Resource-Policy: cross-origin` strictly when the work is public (`isPublic === true`), preserving `Cache-Control: private, no-store` and `Vary: Cookie, Authorization` for private works.

## 2. Player Consolidation (`@ocme/player-svelte`)
- Replace Vidstack 1.x (`djsquircle-com/src/lib/components/media-player.svelte`) and `PersistentPlayerBar.svelte` / `LiveChannelMiniPlayer.svelte` with `<OcmePlayer>` (`audio-card`, `cinema`, `mini-dock`).
- Map `video/quicktime` via `normalizeMimeType()`, pass `locale="es" | "en"`, wire `FramePinPlayerStage.svelte` via `<div slot="stage-overlay">` + `publicMode.disableStageClickToPlay = true`, and opt into `publicMode.allowPip = true` on public showcase works.
- Update `/api/oembed` to emit `https://embed.ocmeco.org/w/${did}` with `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"` once work bootstrap resolves in Wave 2.
