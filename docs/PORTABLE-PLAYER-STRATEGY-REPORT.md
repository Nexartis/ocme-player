# OCME Portable Player Strategy Report, Analysis & Master Roadmap

**Date:** December 13, 2026  
**Status:** Architecture v3 Ratified (`RATIFIED WITH CONDITIONS`) · Beta `v0.1.0-beta.1` Implemented  
**Repository:** `Nexartis/ocme-player` (MIT Open-Source)

---

## 1. Executive Summary

The Open Commercial Media Ecosystem (OCME) v2 network spans linear 24/7 broadcasters (`core-cubi-broadcaster-v2`, `musicvideochannel-ai`, `djsquircle-broadcaster-cubi-v2`, channels `CH 01`–`CH 10`), showrunner studios (`core-cubi-showrunner-v2`, `musicvideoshow-ai`), creator hubs (`core-cubi-creator-v2`, `djsquircle-com`), native Omarchy Linux desktops (`omarchy-rocks` / `aimvc-omarchy`), and the central switchboard (`ocmeco-org` + `ocmeregistry-com`).

Before this initiative, OCME suffered from **9 fragmented, non-portable player implementations** totaling **5,383+ lines of duplicated Svelte/HLS/Vidstack code**:
- `musicvideochannel-ai`: Svelte 4 `VideoPlayer.svelte` (browser-native `<video controls>`), Svelte 5 `HeroStreamPlayer.svelte` (`object-cover` cropping 16:9 titles, empty `<track>`), `BroadcastPreviewPlayer.svelte`, plus `StreamEmbedCode.svelte` recommending `<iframe src=".../channel">` which leaks full site navigation and footer chrome.
- `musicvideoshow-ai`: Inline full `hls.js` home hero with **zero user controls** (cannot unmute, pause, or fullscreen) and `gallery` modal `<video controls>`.
- `djsquircle-com`: Vidstack 1.x wrapper blocking PiP and AirPlay by default, with `X-Frame-Options: DENY`.
- `ocmeco-org`: `HlsVideoPlayer.svelte` and `PublicMiniPlayer.svelte` ignoring per-channel `accentColor` and hardcoding `#ff582d` / `#0a0a0a`.
- `core-cubi-creator-v2` & `core-cubi-showrunner-v2`: Separate audio-only `PersistentPlayerBar.svelte`, sprite-VTT `HlsPlayer.svelte`, `LiveChannelMiniPlayer.svelte`, and missing cross-origin CORS headers on Showrunner HLS and Creator telemetry.

Simultaneously, **Omarchy Rocks Video Player (`Nexartis/omarchy-rocks`, now `v2.4.0`)** proved what an authentic, zero-chrome, Liquid Glass broadcast cinema player feels like on Wayland/Hyprland.

Following **3 rounds of SoTA research** and **3 rounds of adversarial Board Reviews**, this strategy consolidates OCME playback onto **one clean-room MIT architecture (`Nexartis/ocme-player`)** built around:
1. **`@ocme/player-schemas`**: Canonical Zod v4 + JSON Schema Draft 2020-12 contracts + `<= 6 KB` gz `/runtime` SSRF/contrast validators shared across Web, Omarchy Linux C++/Qt, iOS, Android, and Smart TV.
2. **`@ocme/player-core`**: Headless TypeScript engine (`<= 18 KB` gz) with lazy full `hls.js`, Safari native HLS + AirPlay preservation, zero-`hls.js` progressive playback, `403` manifest-reload recovery, Mode B MPEG-TS ↔ Go-Live fMP4 recovery, single-decoder fast zap, `EXT-X-PROGRAM-DATE-TIME` EPG lag sync, global MediaSession lock, and default-off WebMCP.
3. **`@ocme/player-web` (`<ocme-player>`) & `@ocme/player-svelte`**: SSR-safe Shadow DOM Web Component (`<= 48 KB` gz) using singleton `adoptedStyleSheets`, pure `@container ocme-stage` responsiveness across **5 surface modes** (`cinema`, `hero-ambient`, `embed`, `mini-dock`, `audio-card`), WCAG 2.2 AA compliance, 4-tier C2PA Honesty Badge, and locked 10,000-bps Split Sheet inspector.
4. **`@ocme/player-embed-sdk` & `apps/embed-edge` (`embed.ocmeco.org`)**: Cookieless, zero-proxy, zero-`THE_RIC` static embed origin (`/ch/:slugOrNum`, `/w/:did`, `/api/oembed`, `/api/v1/bootstrap`, Analytics Engine `/api/v1/telemetry`, and the **60-Second Switchboard & Embed Builder Studio**).

---

## 2. Omarchy Rocks UI/UX Review & Web Translation Audit

Direct codebase inspection of `Nexartis/omarchy-rocks` (`Main.qml`, `CinemaStage.qml`, `PlayerStageHud.qml`, `LiquidNavDock.qml`, `LiquidGlassDrawer.qml`, `CommandPalette.qml`, `StatsOverlay.qml`, `GlassPanel.qml`, `EdgeScrim.qml`, `skin_manager.cpp`) identified what creates its distinct broadcast feel versus what must be adapted for web browsers and third-party embeds:

| Omarchy Rocks Element | Keep / Adapt / Drop | Web Architecture Implementation |
| --- | --- | --- |
| Zero outer chrome + 2.6s auto-hiding `PlayerStageHud` | **Keep** | `opacity: 0; pointer-events: none` (preserving DOM focus for keyboard/AT), `cursor: none` in `cinema`/fullscreen. |
| Liquid Glass half-res blur + specular top rim + `EdgeScrim` | **Keep (Bounded)** | 5-stop exponential `EdgeScrim` (`0 -> 0.14 -> 0.42 -> 0.72 -> 0.88`); `backdrop-filter` restricted to compact capsules/drawer with `prefers-reduced-transparency` fallback. |
| Non-destructive Channel Peeker & `1–9` Dial + 2.2s Zap OSD | **Keep** | Peek any channel's guide/splits without interrupting playback; 2.2s Zap OSD; `I` Stats for Nerds; `cinema`-only `Ctrl+K` Palette. |
| Default `object-contain` framing + `Fit/Fill` toggle | **Keep** | Fixes MVC/MVS `object-cover` video cropping; reserves `cover` exclusively for `hero-ambient`. |
| Declarative `skin.json` & `accentColor` fidelity | **Keep + Harden** | `OcmeSkinV2` maps all 12 Omarchy `kSurfaceKeys` + perceptual WCAG contrast clamping + zero raw CSS/SVG. |
| 5-tier hover-dwell `LiquidNavDock` | **Adapt** | Replaced by explicit 2-state Overlay Drawer (`Guide & Peeker` \| `Provenance & Splits`) + `@container ocme-stage` breakpoints (`<640px` bottom-sheet, `768–1023px` tablet, `>=1024px` 360px side-over). |
| Mandelbrot GPU shader, `WavingFlag`, `7.5°` perspective TV | **Drop on Web** | Excluded from `<ocme-player>` to preserve mobile battery, video decode bandwidth, and subpixel text crispness; stays in `extensions.omarchyDesktop`. |
| Global single-key shortcuts (`1–9`, `Space`, `Q`) | **Adapt (WCAG 2.1.4)** | Scoped strictly to `:focus-within` / `cinema`, ignores inputs, never binds `Q`, includes disable toggle. |

---

## 3. Synthesis of 3 Rounds of SoTA Research

1. **Round 1 — Player Architecture, MSE/MMS, Control Plane & Embed Security:** Evaluated Video.js v10 / Media Chrome / Vidstack consolidation (Vidstack 1.x is in maintenance mode); iOS `ManagedMediaSource` buffer eviction & AirPlay caveats; centralized remote config + EPG control plane patterns; and Document PiP / Shadow DOM / CSP constraints.
2. **Round 2 — Live Provenance, Timed Metadata, WebMCP & Privacy Telemetry:** Audited C2PA v2.2–v2.5 fMP4 `uuid` binding limitations vs transcoded linear HLS; `EXT-X-PROGRAM-DATE-TIME` vs `EXT-X-DATERANGE` synchronization; WebMCP (`navigator.modelContext`) prompt-injection surfaces; and cookieless QoE telemetry / VPPA-GDPR boundaries.
3. **Round 3 — Liquid Glass Choreography, Fast Zapping, WCAG 2.2 AA & 60s DX:** Benchmarked 5-stop exponential scrims, single-decoder fast zapping vs hardware `MediaCodec` limits, WCAG 2.1.4/2.4.11 focus preservation, and Cloudflare Stream/Mux zero-bundler DX.

---

## 4. Synthesis of 3 Rounds of Board Reviews

### Round 1 — Rejections & Structural Corrections
- **Chief Media Systems Architect (REJECT AS DRAFTED):** Caught CMCD query-param Cloudflare cache-key busting + missing `CMCD-*` CORS headers; `hls.js/light` stripping captions/subtitles/alt-audio; iOS MMS breaking native AirPlay; missing CORS & `caches.default` on Showrunner `/hls/*` and Creator `/api/telemetry`; `embed-edge` proxying risk to `recordAiringCore` (`play_records`) and IP-bound `omarchytv`; speculative `EXT-X-DATERANGE` (origins emit `EXT-X-PROGRAM-DATE-TIME` only); dual-decoder hardware limits; and `@ocme/*` vs `@nexartis/*` scope split.
- **Principal Security & Trust Reviewer (BLOCK):** Locked 6 P0/P1 boundaries: zero settlement authority on public players (`THE_RIC` / `.internal` absence); cookieless `embed.ocmeco.org` isolation; zero raw CSS/SVG in `OcmeSkinV2` + strict `isPublicHostname` SSRF checks; 4-tier C2PA Honesty Rule; default-off WebMCP; and MIT open-source firewall against `@nexartis/*` GPR dependencies.
- **VP Product, UX & DX (CONDITIONAL APPROVE):** Defined the 5 `@container` surface modes, central vs local governance split, ruthless Beta scope discipline, and 60-second Switchboard DX wedge.

### Round 2 — Deep Contract, Edge-Economics & Adversarial Audits
- **Contract & Edge Systems (APPROVE WITH MINOR FIXES):** Uncovered an active bug in `ocmeco-org/src/lib/server/tv-guide-aggregator.ts:259` (`contentDid.startsWith('did:')` synthesizing `c2paVerified: true`); uncovered `Vary: Range` in `core-cubi-creator-v2/src/routes/media/public/[contentDid]/[artifact]/+server.ts:123` killing Cloudflare CDN edge caching; added `reservations[]` & `channel-probe.ts` SSRF parity; mapped all 12 Omarchy `kSurfaceKeys` into `OcmeSkinV2`; and mandated short-cached `/v1/player.js` importing content-hashed `/v1/assets/*`.
- **Adversarial Security Auditor (HOLD — 7 P0/P1 Fixes):** Caught `hls.js` `enableWorker: true` spawning `blob:` workers under `worker-src 'self'` (fixed via static same-origin `workerPath`); caught Document PiP failing inside iframes and under `style-src 'self'` (gated strictly to `window.top === window`); caught `Referrer-Policy: no-referrer` + Firefox missing `ancestorOrigins` breaking naive `postMessage` origin pinning (fixed via `ocme:hello` handshake); added browser-side `.m3u8` loader SSRF hooks, `/api/oembed` userinfo smuggling rejection, and Analytics Engine + `'__unknown__'` cardinality defense on `/api/v1/telemetry`.
- **Beta UX & Verification Reviewer (APPROVE WITH MINOR FIXES):** Enforced zero `@font-face` / zero `rem` in Shadow DOM, 5-stop exponential `EdgeScrim`, `1500ms` single-decoder zap fail-safe, `6 KB` `/runtime` split, SSR-safe `HTMLElement` guard, and deterministic `ffmpeg` + 3-viewport Playwright E2E matrix.

### Round 3 — Final Ratification (`RATIFIED WITH CONDITIONS`)
Both Round 3 ratifiers issued **`RATIFIED WITH CONDITIONS`**, resolving the final CSP inline-style/script checks (`embed.<hash>.css` + `embed-boot.<hash>.js`), Firefox-safe `ocme:hello` pinning, `768x1024` tablet drawer breakpoint, `375px` single-tap unmute clearance, and clean-room Beta origin fallback from `player-bootstrap.json` to `channels` + `tv-guide`. All conditions are implemented in Beta `v0.1.0-beta.1`.

---

## 5. Master Phased Roadmap

1. **Wave 1 — Beta Foundation (`Nexartis/ocme-player`, COMPLETE in Beta v0.1.0-beta.1):**
   - Clean-room MIT monorepo (`packages/schemas`, `core`, `web`, `svelte`, `embed-sdk`, `apps/embed-edge`, `examples/sveltekit-ssr-smoke`), deterministic `ffmpeg` + Playwright E2E + live production read-only smoke test.
2. **Wave 2 — Origin Prerequisites & Control Plane (`docs/migrations/`):**
   - Deployed `embed.ocmeco.org` Cloudflare Worker (`apps/embed-edge`, serving all 10 live channels `CH 01`–`CH 10`).
   - Land `01-ocmeco-org-control-plane.md` (fix `tv-guide-aggregator.ts`, ship `/api/public/player-bootstrap.json`, Admin Switchboard UI, separate Corner Mini-Player with Hide/Show pill + `/tv-guide` Cinema Stage).
   - Land `03-creator-v2-origin-and-player.md` (remove `Vary: Range` edge-cache killer, add CORS on `/media/public/*` and `/api/telemetry/[contentDid]`).
   - Land `04-showrunner-v2-and-registry.md` (Showrunner `/hls/*` & `/wheel/stream` CORS + `caches.default`, Registry `reservations[]` + `CDN-Cache-Control`).
   - Land `02-broadcaster-v2-origin-and-player.md` (expose `X-HLS-Go-Live`, fix `serveSimplifiedMaster()`, migrate all 10 channel sites to `@ocme/player-svelte`, tighten `frame-ancestors`).
3. **Wave 3 — Cross-Platform Native Parity:**
   - Upgrade **Omarchy Rocks Video Player (`omarchy-rocks`)** `SkinManager` to dual v1/v2 parsing consuming `ocme-skin-v2.schema.json` + `player-bootstrap.json`.
   - Ship `ocme-player-apple` (Swift/AVPlayer) and `ocme-player-android` (Kotlin/Media3) consuming published JSON Schemas + golden fixtures.
4. **Wave 4 — Smart TV & Next-Gen Streaming:**
   - Roku SceneGraph adapter, webOS/Tizen ES2019 TV shell (`omarchy-door` authStrategy), LL-HLS partial segments (`EXT-X-PART`), `EXT-X-DATERANGE` emission, and coordinated Cloudflare Cache Rule query-stripping for CMCD v2 telemetry.
