# Migration Spec 01 — `ocmeco-org` (Control Plane, Bug Fix & Player Migration)

**Target Repo:** `Nexartis/ocmeco-org`  
**Phase:** Wave 2 (Do NOT apply during Beta v0.1.0 freeze)

## 1. P0 Bug Fix — C2PA False Positive in `tv-guide-aggregator.ts`
- **File:** `src/lib/server/tv-guide-aggregator.ts:250-259`
- **Issue:** Currently computes `c2paVerified = ... || Boolean(contentDid && contentDid.startsWith('did:'))`, marking every catalog work with a DID as C2PA-verified.
- **Fix:** Remove the `contentDid.startsWith('did:')` fallback; replace boolean `c2paVerified` with 4-tier+`none` `c2paVerificationState` mapped via `mapOriginC2paStatus(raw.c2paStatus, 'registry')`.

## 2. Ship Canonical `/api/public/player-bootstrap.json`
- **New Route:** `src/routes/api/public/player-bootstrap.json/+server.ts`
- **Behavior:**
  - Combines full `OcmeChannelV2[]` (preserving `status`, `originAliases`, `streamOverrides`, `reservations`), normalized `tvGuideBySlug`, and `OcmePlayerConfigV1` stored in `FRONTEND_CONFIG` KV.
  - Emits exact edge-cache headers: `Cache-Control: public, max-age=15, stale-while-revalidate=45`, `CDN-Cache-Control: max-age=15, stale-while-revalidate=45`, `Vary: Accept-Encoding`, `ETag`, `304 Not Modified`, `Access-Control-Allow-Origin: *`, `Cross-Origin-Resource-Policy: cross-origin` (zero cookies, zero `Vary: Origin`).

## 3. Admin Switchboard Controls (`src/routes/dashboard/admin/channels/*`)
- Add `OcmePlayerConfigV1` editor (autoplay policy, global/per-channel/per-work `killSwitch`, `allowedEmbedOrigins`, feature flags, default skin) + live WCAG contrast warning when channel `accentColor` falls below 4.5:1 against `#090a10`.

## 4. Retire Legacy Players
- Replace `src/lib/components/HlsVideoPlayer.svelte` and `src/lib/components/PublicMiniPlayer.svelte` with `@ocme/player-svelte` (`<OcmePlayer>` and `<OcmeMiniPlayer heroSentinelSelector="[data-hero-sentinel]" />`), passing channel `accentColor` through `channel-brand` skin and `--ocme-dock-offset-bottom`.
- Keep `X-Frame-Options: DENY` and `frame-ancestors 'none'` strict on all `ocmeco.org` routes; embeds live solely on `https://embed.ocmeco.org`.
