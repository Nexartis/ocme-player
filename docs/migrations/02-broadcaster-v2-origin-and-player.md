# Migration Spec 02 — `core-cubi-broadcaster-v2` & `musicvideochannel-ai`

**Target Repos:** `Nexartis/core-cubi-broadcaster-v2`, `Nexartis/musicvideochannel-ai`, `Nexartis/djsquircle-broadcaster-cubi-v2`  
**Phase:** Wave 2

## 1. Origin Stream & Header Hardening
- **`src/routes/api/hls/[broadcastId]/[...path]/+server.ts` & `src/lib/server/hls-simplified.ts`:**
  - Add `X-HLS-Go-Live, X-HLS-Go-Live-Title` to `Access-Control-Expose-Headers`.
  - Fix `serveSimplifiedMaster()` (`hls-simplified.ts:501-509`) to emit accurate `#EXT-X-VERSION:6` and `BANDWIDTH=4500000` matching Mode B MPEG-TS output.
  - Separate `Cache-Control: no-store, max-age=0` from `CDN-Cache-Control: public, max-age=1, stale-while-revalidate=2` on non-Go-Live Mode B playlists to lift PoP cache hit ratio above 90%.
  - Add `CMCD-Object, CMCD-Request, CMCD-Session, CMCD-Status` to `Access-Control-Allow-Headers` alongside a Cloudflare Cache Rule stripping `?CMCD=` before enabling CMCD in Wave 4.

## 2. Player Consolidation (`@ocme/player-svelte`)
- Replace `VideoPlayer.svelte` (Svelte 4), `HeroStreamPlayer.svelte`, `BroadcastPreviewPlayer.svelte`, and `LiveChannelMiniPlayer.svelte` with `<OcmePlayer>` (`cinema`, `hero-ambient`, `mini-dock`).
- Replace `src/lib/components/schedule/StreamEmbedCode.svelte` `<iframe src="${baseUrl}/channel">` with `buildIframeMarkup({ origin: 'https://embed.ocmeco.org', targetType: 'channel', targetId: channelSlug })` from `@ocme/player-embed-sdk`.
- Close `frame-ancestors *` on `/channel` in `musicvideochannel-ai/src/hooks.server.ts:38,75-99` back to `'none'` / `X-Frame-Options: DENY` once third-party embeds route to `embed.ocmeco.org`.
- Sync `djsquircle-broadcaster-cubi-v2` to `core-cubi-broadcaster-v2` baseline (`CORP: cross-origin`, `broadcaster-analytics.ts`, Go-Live splice).
