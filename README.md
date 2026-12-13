# OCME Portable Player (`Nexartis/ocme-player`)

MIT-licensed, cross-platform portable player SDK, Liquid Glass Web Component (`<ocme-player>`), Svelte 5 adapter (`@ocme/player-svelte`), origin-pinned iframe SDK (`@ocme/player-embed-sdk`), canonical schemas (`@ocme/player-schemas`), and cookieless Cloudflare embed edge (`apps/embed-edge`) for the **Open Commercial Media Ecosystem (OCME)**.

## Packages

| Package / App | Purpose | Bundle Budget (gz) |
| --- | --- | --- |
| `@ocme/player-schemas` | Zod v4 + JSON Schema Draft 2020-12 + golden fixtures (`OcmeChannelV2`, `OcmePlayerConfigV1`, `OcmePlaybackManifestV1`, `OcmeSkinV2`, `OcmePublicTelemetryV1`, `OcmeEmbedMessageV1`) + lightweight `/runtime` | `<= 6.0 KB` (`/runtime`) |
| `@ocme/player-core` | Headless `OcmePlayerController`, lazy full `hls.js` + Safari native HLS + progressive MP4/M4A, single-decoder zap, `EXT-X-PROGRAM-DATE-TIME` EPG sync, MediaSession lock, default-off WebMCP | `<= 18.0 KB` (excl. lazy `hls.js`) |
| `@ocme/player-web` | `<ocme-player>` SSR-safe Shadow DOM Web Component (`adoptedStyleSheets`, `@container ocme-stage`, 5 surface modes, 5 verified skins, WCAG 2.2 AA, 4-tier C2PA Honesty Badge, 10,000-bps Split Sheet drawer) | `<= 48.0 KB` (entry + skins + CSS) |
| `@ocme/player-svelte` | Thin SSR-safe Svelte 5 runes wrapper (`<OcmePlayer>`, `<OcmeMiniPlayer>`) | Thin wrapper |
| `@ocme/player-embed-sdk` | Origin-pinned `postMessage` iframe client + `ocme:hello` handshake + embed URL/markup builder | `<= 3.5 KB` |
| `apps/embed-edge` | Cookieless Cloudflare Worker (`/ch/:slugOrNum`, `/w/:did`, `/api/oembed`, `/api/v1/bootstrap`, `/api/v1/telemetry`, `/v1/player.js`, Live Switchboard Studio) | Strict CSP (`script-src 'self'`, `style-src 'self'`, `worker-src 'self'`) |

## Quick Start

```bash
pnpm install
pnpm run validate
```

See [docs/PORTABLE-PLAYER-STRATEGY-REPORT.md](./docs/PORTABLE-PLAYER-STRATEGY-REPORT.md) for the full architecture report, 3-round SoTA research synthesis, 3-round Board Review resolutions, and rollout roadmap.
