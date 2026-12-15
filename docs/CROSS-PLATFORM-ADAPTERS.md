# Cross-Platform Native & TV Adapter Specification

`Nexartis/ocme-player` serves as the **canonical contract hub** (JSON Schema Draft 2020-12 in `packages/schemas/schemas/` + golden fixtures in `packages/schemas/fixtures/`) so native desktop, mobile, and Connected TV platforms achieve behavioral and visual parity without bundling Node.js or JavaScript.

---

## 1. Omarchy Linux Desktop — Omarchy Rocks Video Player (`Nexartis/omarchy-rocks`, C++20 / Qt 6 Quick)
- **Zero JS Coupling:** `CMakeLists.txt` remains 100% pure C++/Qt. Check in synced copies of `packages/schemas/schemas/ocme-skin-v2.schema.json` and `packages/schemas/fixtures/valid/*.json` and validate via `QTest` (`aimvc_tests`).
- **Dual v1/v2 `SkinManager` (`src/platform/skin_manager.cpp`):**
  - Branch on `obj["schemaVersion"].toInt() == 2 || obj["version"].toInt() == 2`.
  - Read `core.palette` (base/ANSI + all 12 `kSurfaceKeys` + `light`), `core.typography`, and `extensions.omarchyDesktop` (`stage.tvPlacement`, `fractal`, `flag`, `celestial`, `defaultPlayback`) strictly from local-package paths (`resolveSafeAssetUrl`).
- **Control Plane Sync (`src/ocme_guide_poller.cpp`):**
  - Migrate from N×30s per-origin `now-playing` polling to `GET https://ocmeco.org/api/public/player-bootstrap.json` (`ETag` / `304`), cutting origin fan-out by 9× while honoring `OcmePlayerConfigV1.killSwitch`.
- **Auth Strategy:** Retains `omarchy-sentinel-session` (`POST /api/omarchy/v1/session` Ed25519 device PoP + IP-bound `sid`) alongside public streams.

## 2. Apple Platforms (`ocme-player-apple` — Swift / AVFoundation / iOS, tvOS, macOS)
- **Playback:** `AVPlayer` + `AVQueuePlayer` consuming `OcmePlaybackManifestV1.sources` (`hls`, `mp4`, `m4a`).
- **EPG Sync:** Read `AVPlayerItem.currentDate()` (backed by `#EXT-X-PROGRAM-DATE-TIME`) and compute lag against `epg.nowPlaying` UTC boundaries.
- **System Integration:** `MPNowPlayingInfoCenter` + `MPRemoteCommandCenter` + native AirPlay 2 (`allowsExternalPlayback = true`) + `AVPictureInPictureController`.
- **Branding:** Map `OcmeSkinV2.core.palette` into `SwiftUI` `Color` tokens; lock C2PA & 10,000-bps split sheet views to high-contrast system colors matching the Trust Chrome invariant.

## 3. Android & Google TV (`ocme-player-android` — Kotlin / Jetpack Media3 ExoPlayer)
- **Playback:** `ExoPlayer` (`media3-exoplayer-hls`) with custom OkHttp/DataSource interceptor enforcing `isPublicHostname` + HTTPS-only redirect checks.
- **TV D-Pad & Overscan:** Respect `36dp` title-safe overscan, `DPAD_UP`/`DPAD_DOWN` channel surfing, 2.2s Zap OSD overlay, and `MediaSessionService`.
- **Recovery:** On HTTP `403` segment expiry, invalidate playlist cache and call `player.seekToDefaultPosition()` + `prepare()` rather than retrying expired signed URLs.

## 4. Connected TV (`Roku` & `webOS / Tizen`)
- **Roku (`BrightScript / SceneGraph`):** Consumes `/roku/channels.json` + `OcmePlaybackManifestV1` H.264/AAC MPEG-TS (`authStrategy: 'public'` or partner token). No Web Component or JS runtime.
- **webOS & Tizen:** Legacy Chromium 69–108 TV webviews lack Shadow DOM `adoptedStyleSheets`, Document PiP, and WebMCP. Ship a dedicated ES2019 lightweight TV shell (`omarchy-door` session flow, `Origin: null` allowed for `file://`/TV packaged origin) consuming `@ocme/player-schemas/runtime` + `@ocme/player-core` (`enableWorker: false` or TV AVPlay adapter).
