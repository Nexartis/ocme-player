# Migration Spec 02 — `core-cubi-broadcaster-v2` & `musicvideochannel-ai`

**Target Repos:** `Nexartis/core-cubi-broadcaster-v2`, `Nexartis/musicvideochannel-ai` *(Note: `Nexartis/djsquircle-broadcaster-cubi-v2` is archived.)*  
**Phase:** Wave 2

## 1. Origin Stream & Header Hardening
- **`src/routes/api/hls/[broadcastId]/[...path]/+server.ts` & `src/lib/server/hls-simplified.ts`:**
  - Add `X-HLS-Go-Live, X-HLS-Go-Live-Title` to `Access-Control-Expose-Headers`.
  - Fix `serveSimplifiedMaster()` (`hls-simplified.ts:501-509`) to emit `#EXT-X-VERSION:6` and maintain Option 1 locked `BANDWIDTH=8000000, AVERAGE-BANDWIDTH=5010000` until legacy `5000k` wheels rotate out (`Nexartis/nexartis-system-architecture` stabilization lock).
  - Emit `Cache-Control: private, no-store, no-cache, must-revalidate` and `CDN-Cache-Control: no-store` on Mode B `master.m3u8` (`core-cubi-broadcaster-v2#126` / `P20`), preventing PoP caching of live master playlists while segments use signed cacheable URLs.
  - Add `CMCD-Object, CMCD-Request, CMCD-Session, CMCD-Status` to `Access-Control-Allow-Headers` alongside a Cloudflare Cache Rule stripping `?CMCD=` before enabling CMCD in Wave 4.

## 2. Player Consolidation (`@ocme/player-svelte`)
- Replace `VideoPlayer.svelte` (Svelte 4), `HeroStreamPlayer.svelte`, `BroadcastPreviewPlayer.svelte`, and `LiveChannelMiniPlayer.svelte` with `<OcmePlayer>` (`cinema`, `hero-ambient`, `mini-dock`).
- Replace `src/lib/components/schedule/StreamEmbedCode.svelte` `<iframe src="${baseUrl}/channel">` with `buildIframeMarkup({ origin: 'https://embed.ocmeco.org', targetType: 'channel', targetId: channelSlug })` from `@ocme/player-embed-sdk`.
- Close `frame-ancestors *` on `/channel` in `musicvideochannel-ai/src/hooks.server.ts:38,75-99` back to `'none'` / `X-Frame-Options: DENY` once third-party embeds route to `embed.ocmeco.org`.
