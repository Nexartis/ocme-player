# Migration Spec 04 — `core-cubi-showrunner-v2`, `musicvideoshow-ai` & `ocmeregistry-com`

**Target Repos:** `Nexartis/core-cubi-showrunner-v2`, `Nexartis/musicvideoshow-ai`, `Nexartis/ocmeregistry-com`  
**Phase:** Wave 2

## 1. `core-cubi-showrunner-v2` & `musicvideoshow-ai`
- **`src/routes/api/showrunner/playlists/[id]/hls/[...path]/+server.ts` & `src/routes/api/showrunner/playlists/[id]/wheel/stream/+server.ts`:**
  - Add `OPTIONS` handler + `Access-Control-Allow-Origin: *`, `Access-Control-Expose-Headers: Content-Length, Content-Range, Accept-Ranges, ETag`, and `Cross-Origin-Resource-Policy: cross-origin` for `approved` public playlists (keeping `Cache-Control: private, no-store` + `Vary: Cookie, Origin` for draft/private reviews).
  - Wrap public `.m4s`/`.ts`/`init.mp4`/`sprites.vtt` R2 reads in Cloudflare `caches.default` so cross-origin `<ocme-player>` playback maintains >90% edge cache hit ratio without D1 hammering.
- **Player Arbitration & Migration:**
  - Near-term Wave 2C: Wire `ocme:playback-claim` arbitration into `HlsPlayer.svelte` and `GalleryPublicVideo.svelte`, and pass `channel` prop in `<LiveChannelMiniPlayer>` (`core-cubi-showrunner-v2` Wave 2C).
  - Full replacement (deferred): Replace `HlsPlayer.svelte`, `GalleryPublicVideo.svelte`, `LiveChannelMiniPlayer.svelte`, and `musicvideoshow-ai/src/routes/+page.svelte` zero-control `<video>` with `<OcmePlayer>` (`hero-ambient` on landing, `cinema` in gallery, `embed` for previews) using `publicMode.disableDownload` where required and `sprites.vtt` clamped scrubbing.

## 2. `ocmeregistry-com`
- **`src/routes/api/public/channels/+server.ts:124-130`:**
  - Include `reservations[]` in JSON output (matching `@nexartis/ocme-channels` and `OcmeChannelV2`).
  - Emit `CDN-Cache-Control: max-age=15, stale-while-revalidate=30` and `Cross-Origin-Resource-Policy: cross-origin`.
- **`src/routes/api/verify/did/+server.ts` & `src/routes/api/v1/provenance/resolve/+server.ts`:**
  - Ensure `OPTIONS` + `Access-Control-Allow-Origin: *` + `Cross-Origin-Resource-Policy: cross-origin` so portable player provenance drawers can verify public `did:webvh` / provenance records cleanly.
