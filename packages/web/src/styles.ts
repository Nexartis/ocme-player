// SPDX-License-Identifier: MIT
import type { OcmeSkinV2 } from '@ocme/player-schemas/runtime';

export function buildThemeCssText(skin: OcmeSkinV2): string {
  const p = skin.core.palette;
  const t = skin.core.typography;
  const r = skin.core.radii;
  const g = skin.core.glass;
  const fontMap: Record<string, string> = {
    Inter: "'Inter', system-ui, -apple-system, sans-serif",
    Poppins: "'Poppins', system-ui, -apple-system, sans-serif",
    'Space Grotesk': "'Space Grotesk', system-ui, -apple-system, sans-serif",
    'JetBrains Mono': "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    'system-ui': 'system-ui, -apple-system, sans-serif',
    'ui-monospace': 'ui-monospace, SFMono-Regular, monospace'
  };
  return `:host {
  --_skin-bg: ${p.background};
  --_skin-panel: ${p.panelBg};
  --_skin-hover: ${p.surfaceHover};
  --_skin-border: ${p.borderPanel};
  --_skin-border-idle: ${p.borderIdle};
  --_skin-ink: ${p.inkTitle};
  --_skin-meta: ${p.inkMeta};
  --_skin-domain: ${p.inkDomain};
  --_skin-accent: ${p.accent};
  --_skin-accent-bright: ${p.accentBright};
  --_skin-red: ${p.red};
  --_skin-green: ${p.green};
  --_skin-yellow: ${p.yellow};
  --_skin-font-sans: var(--ocme-font-sans, ${fontMap[t.bodyFamily] ?? fontMap.Inter});
  --_skin-font-display: var(--ocme-font-display, ${fontMap[t.displayFamily] ?? fontMap.Inter});
  --_skin-font-mono: var(--ocme-font-mono, ${fontMap[t.monoFamily] ?? fontMap['JetBrains Mono']});
  --_skin-radius-panel: ${r.panelPx}px;
  --_skin-radius-capsule: ${r.capsulePx}px;
  --_skin-radius-btn: ${r.buttonPx}px;
  --_skin-glass-blur: ${g.blurPx}px;
  --_skin-glass-sat: ${g.saturatePct}%;
  --_skin-glass-alpha: ${g.panelAlpha};
  --_skin-rim-alpha: ${g.specularRimAlpha};
}`;
}

export const BASE_PLAYER_CSS = `
:host {
  display: block;
  position: relative;
  font-family: var(--_skin-font-sans, system-ui, -apple-system, sans-serif);
  font-size: 14px;
  line-height: 1.4;
  text-align: left;
  color: var(--_skin-ink, #f3f5f8);
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
  --_accent: var(--ocme-accent, var(--_skin-accent, #818cf8));
  --_radius: var(--ocme-radius, var(--_skin-radius-panel, 16px));
  --_ease-glass: cubic-bezier(0.22, 1, 0.36, 1);
  --_ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --_ease-modal: cubic-bezier(0.16, 1, 0.3, 1);
}
:host *, :host *::before, :host *::after {
  box-sizing: border-box;
}
:host([hidden]), [hidden] {
  display: none !important;
}
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 180px;
  aspect-ratio: 16 / 9;
  background: var(--_skin-bg, #090a10);
  border-radius: var(--_radius);
  overflow: hidden;
  container-type: inline-size;
  container-name: ocme-stage;
  outline: none;
  user-select: none;
}
:host(:fullscreen),
:host(:fullscreen) .stage,
.stage.is-fullscreen,
.stage:fullscreen {
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: 100dvh;
  border-radius: 0;
  aspect-ratio: auto;
}
.stage.mode-hero-ambient {
  aspect-ratio: auto;
  min-height: 360px;
  border-radius: 0;
}
.stage.mode-hero-ambient::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  box-shadow: inset 0 0 90px rgba(0, 0, 0, 0.44);
  z-index: 2;
}
.stage.mode-hero-ambient .media {
  pointer-events: none;
}
.stage.mode-hero-ambient .top-actions [data-act="fit"],
.stage.mode-hero-ambient .top-actions [data-act="guide"],
.stage.mode-hero-ambient .top-actions [data-act="provenance"],
.stage.mode-hero-ambient .scrub-wrap,
.stage.mode-hero-ambient .now-row,
.stage.mode-hero-ambient .time-readout,
.stage.mode-hero-ambient .volume-slider,
.stage.mode-hero-ambient [data-act="play"],
.stage.mode-hero-ambient [data-act="captions"],
.stage.mode-hero-ambient [data-act="palette"],
.stage.mode-hero-ambient [data-act="pip"],
.stage.mode-hero-ambient [data-act="fullscreen"],
.stage.mode-hero-ambient [data-act="airplay"],
.stage.mode-hero-ambient [data-act="cast"] {
  display: none;
}
.stage.mode-hero-ambient .poster-layer {
  transition-duration: 420ms;
}
.stage.mode-hero-ambient .scrim-bottom {
  height: 26%;
}
.stage.mode-hero-ambient .bottom-zone {
  align-items: flex-start;
  pointer-events: none;
}
.stage.mode-hero-ambient .bottom-capsule {
  width: fit-content;
  max-width: max-content;
  padding: 0;
  border: 0;
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
  pointer-events: auto;
}
.stage.mode-hero-ambient .controls-right {
  display: none;
}
.stage.mode-hero-ambient .hud [data-act="mute"] {
  min-height: 44px;
  min-width: 44px;
  padding: 0 14px;
  border-radius: 999px;
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.84));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) 84%, transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid rgba(255,255,255,0.22);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 10px 28px rgba(0,0,0,0.48);
  color: #f8fafc;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
  transition: transform 180ms var(--_ease-glass), background 160ms ease, border-color 160ms ease;
}
.stage.mode-hero-ambient .hud [data-act="mute"]:hover {
  border-color: var(--_accent);
  transform: translate3d(0, -1px, 0);
}
.stage.mode-hero-ambient .hud [data-act="mute"]:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.stage.mode-hero-ambient.ambient-controls-badge-only .bottom-zone,
.stage.mode-hero-ambient.ambient-controls-badge-only .scrim-bottom {
  display: none;
}
.stage.mode-hero-ambient.ambient-controls-none .top-whisper,
.stage.mode-hero-ambient.ambient-controls-none .bottom-zone,
.stage.mode-hero-ambient.ambient-controls-none .scrim-top,
.stage.mode-hero-ambient.ambient-controls-none .scrim-bottom {
  display: none;
}
.stage.mode-embed {
  min-height: 180px;
}
.stage.mode-mini-dock {
  position: var(--ocme-mini-position, fixed);
  right: var(--ocme-mini-right, max(16px, env(safe-area-inset-right, 0px)));
  bottom: var(--ocme-mini-bottom, calc(16px + env(safe-area-inset-bottom, 0px) + var(--ocme-dock-offset-bottom, 0px)));
  width: min(var(--ocme-mini-width, 360px), calc(100vw - 32px));
  min-height: 0;
  height: auto;
  aspect-ratio: auto;
  z-index: 9990;
  border-radius: var(--_skin-radius-panel, 16px);
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.84));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) 88%, transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), 0 22px 60px rgba(0,0,0,0.65);
  transition: opacity 240ms var(--_ease-glass), transform 260ms var(--_ease-glass), visibility 0s;
}
.stage.mode-mini-dock.mini-hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate3d(0, 16px, 0) scale(0.96);
  transition: opacity 200ms var(--_ease-glass), transform 220ms var(--_ease-glass), visibility 0s linear 220ms;
}
.mini-restore-pill {
  position: fixed;
  right: max(16px, env(safe-area-inset-right, 0px));
  bottom: calc(16px + env(safe-area-inset-bottom, 0px) + var(--ocme-dock-offset-bottom, 0px));
  z-index: 9991;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(14, 16, 26, 0.9);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  color: var(--_skin-ink, #f3f5f8);
  font-family: var(--_skin-font-sans, system-ui, -apple-system, sans-serif);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), 0 14px 36px rgba(0,0,0,0.55);
  transition: transform 180ms var(--_ease-glass), border-color 180ms var(--_ease-glass);
}
.mini-restore-pill:hover {
  border-color: var(--_accent);
  transform: translate3d(0, -1px, 0);
}
.mini-restore-pill:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.stage.mode-audio-card {
  aspect-ratio: auto;
  min-height: 148px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(145deg, rgba(16,18,30,0.96), rgba(9,10,16,0.98));
  border: 1px solid rgba(255,255,255,0.14);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 14px 36px rgba(0,0,0,0.45);
}
.stage.cursor-hidden {
  cursor: none;
}
.media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
  display: block;
}
.stage.aspect-cover .media {
  object-fit: cover;
}
.stage.mode-audio-card .media {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.poster-layer, .zap-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  opacity: 0;
  transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.poster-layer.visible, .zap-canvas.visible {
  opacity: 1;
}
.scrim-top, .scrim-bottom {
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.scrim-top {
  top: 0;
  height: 30%;
  background: linear-gradient(
    to bottom,
    rgba(4,5,10,0.76) 0%,
    rgba(4,5,10,0.48) 30%,
    rgba(4,5,10,0.22) 60%,
    rgba(4,5,10,0.06) 84%,
    rgba(4,5,10,0) 100%
  );
}
.scrim-bottom {
  bottom: 0;
  height: 40%;
  background: linear-gradient(
    to top,
    rgba(4,5,10,0.84) 0%,
    rgba(4,5,10,0.56) 28%,
    rgba(4,5,10,0.26) 58%,
    rgba(4,5,10,0.07) 82%,
    rgba(4,5,10,0) 100%
  );
}
.hud-visible .scrim-top,
.hud-visible .scrim-bottom {
  opacity: 1;
}
.glass {
  background: rgba(14, 16, 26, var(--_skin-glass-alpha, 0.78));
  background: color-mix(in srgb, var(--_skin-panel, #0e101a) calc(var(--_skin-glass-alpha, 0.78) * 100%), transparent);
  backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  -webkit-backdrop-filter: blur(var(--_skin-glass-blur, 20px)) saturate(var(--_skin-glass-sat, 165%));
  border: 1px solid rgba(255,255,255,0.14);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,var(--_skin-rim-alpha, 0.16)),
    inset 0 0 0 0.5px rgba(255,255,255,0.05),
    0 14px 36px rgba(0,0,0,0.46),
    0 2px 8px rgba(0,0,0,0.24);
}
.hud {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(10px, 2cqi, 22px);
  padding-bottom: calc(clamp(10px, 2cqi, 22px) + env(safe-area-inset-bottom, 0px));
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 240ms var(--_ease-glass), visibility 0s linear 240ms;
  z-index: 4;
}
:host(:fullscreen) .hud,
.stage.is-fullscreen .hud {
  padding-top: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-top, 0px));
  padding-right: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-right, 0px));
  padding-bottom: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-bottom, 0px));
  padding-left: calc(clamp(12px, 2cqi, 24px) + env(safe-area-inset-left, 0px));
}
.hud-visible .hud {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 240ms var(--_ease-glass), visibility 0s;
}
.top-whisper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
  transform: translate3d(0, -8px, 0);
  transition: transform 260ms var(--_ease-glass);
}
.hud-visible .top-whisper {
  transform: translate3d(0, 0, 0);
}
.whisper-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--_skin-radius-capsule, 999px);
  max-width: min(68cqi, 520px);
  min-height: 38px;
}
.ch-num {
  font-family: var(--_skin-font-mono);
  font-size: clamp(11px, 1.4cqi, 13px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--_accent);
  white-space: nowrap;
}
.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(244, 63, 94, 0.2);
  border: 1px solid rgba(244, 63, 94, 0.48);
  color: #fecdd3;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #fb7185;
  animation: ocme-pulse 1.6s ease-in-out infinite;
}
@keyframes ocme-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.82); }
}
.title-truncate {
  font-family: var(--_skin-font-display);
  font-size: clamp(12px, 1.6cqi, 15px);
  font-weight: 600;
  color: var(--_skin-ink, #f3f5f8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.btn {
  appearance: none;
  border: 1px solid rgba(255,255,255,0.14);
  background: rgba(20, 22, 34, 0.72);
  color: var(--_skin-ink, #f3f5f8);
  border-radius: var(--_skin-radius-btn, 12px);
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--_skin-font-sans);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease, transform 160ms ease;
}
.btn:hover {
  background: rgba(34, 38, 56, 0.9);
  border-color: rgba(255,255,255,0.28);
}
.btn:active:not(:disabled) {
  transform: scale(0.95);
}
.btn.is-active {
  border-color: var(--_accent);
  background: rgba(129, 140, 248, 0.22);
  color: #ffffff;
}
.btn:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.btn svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.btn-accent {
  background: var(--_accent);
  color: #090b10;
  border-color: transparent;
}
.btn-accent:hover {
  filter: brightness(1.08);
  background: var(--_accent);
}
.bottom-zone {
  display: flex;
  flex-direction: column;
  gap: 8px;
  transform: translate3d(0, 10px, 0);
  transition: transform 260ms var(--_ease-glass);
}
.hud-visible .bottom-zone {
  transform: translate3d(0, 0, 0);
}
.bottom-capsule {
  border-radius: var(--_radius);
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.now-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.now-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.now-title {
  font-family: var(--_skin-font-display);
  font-size: clamp(13px, 1.8cqi, 16px);
  font-weight: 600;
  color: var(--_skin-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.now-sub {
  font-size: 12px;
  font-weight: 500;
  color: var(--_skin-meta);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.scrub-wrap {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  cursor: pointer;
  touch-action: none;
}
.scrub-wrap:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
  border-radius: 8px;
}
.scrub-wrap.readonly {
  cursor: default;
  touch-action: auto;
}
.scrub-track {
  position: relative;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.2);
  overflow: visible;
  transition: height 150ms var(--_ease-glass);
}
.scrub-wrap:not(.readonly):hover .scrub-track,
.scrub-wrap.is-scrubbing .scrub-track {
  height: 6px;
}
.scrub-fill {
  position: relative;
  height: 100%;
  width: 0%;
  background: var(--_accent);
  border-radius: 999px;
}
.scrub-fill::after {
  content: '';
  position: absolute;
  right: -6px;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 2px 6px rgba(0,0,0,0.45);
  transform: translateY(-50%) scale(0);
  transition: transform 160ms var(--_ease-spring);
}
.scrub-wrap:not(.readonly):hover .scrub-fill::after,
.scrub-wrap.is-scrubbing .scrub-fill::after {
  transform: translateY(-50%) scale(1);
}
.scrub-wrap.readonly .scrub-fill::after {
  display: none;
}
.sprite-tip {
  position: absolute;
  bottom: 46px;
  width: 160px;
  height: 90px;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.28);
  background-color: #090a10;
  background-repeat: no-repeat;
  box-shadow: 0 12px 28px rgba(0,0,0,0.65);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transform: translate3d(0, 6px, 0) scale(0.96);
  transition: opacity 150ms var(--_ease-glass), transform 150ms var(--_ease-glass), visibility 0s linear 150ms;
}
.sprite-tip.visible {
  opacity: 1;
  visibility: visible;
  transform: translate3d(0, 0, 0) scale(1);
  transition: opacity 150ms var(--_ease-glass), transform 150ms var(--_ease-glass), visibility 0s;
}
.controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.controls-left, .controls-right {
  display: flex;
  align-items: center;
  gap: 6px;
}
.time-readout {
  font-family: var(--_skin-font-mono);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--_skin-ink);
  padding: 0 6px;
  white-space: nowrap;
}
.volume-slider {
  width: 76px;
  accent-color: var(--_accent);
  cursor: pointer;
}
.drawer {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top, 0px));
  right: calc(12px + env(safe-area-inset-right, 0px));
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  width: 360px;
  max-width: calc(100% - 24px);
  z-index: 10;
  border-radius: var(--_radius);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translate3d(24px, 0, 0);
  transition: opacity 240ms var(--_ease-glass), transform 280ms var(--_ease-glass), visibility 0s linear 280ms;
}
.drawer.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translate3d(0, var(--_drawer-drag-y, 0px), 0);
  transition: opacity 240ms var(--_ease-glass), transform 280ms var(--_ease-glass), visibility 0s;
}
.drawer.is-dragging {
  transition: none !important;
}
.drawer-handle {
  display: none;
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.28);
  margin: -4px auto 2px;
  flex-shrink: 0;
  touch-action: none;
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tabs {
  display: flex;
  gap: 6px;
}
.drawer-body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 4px;
}
.ch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.1);
}
.ch-row.active {
  border-color: var(--_accent);
  background: rgba(129, 140, 248, 0.14);
}
.slate-title {
  font-size: 16px;
}
.slate-msg {
  margin: 0;
  color: var(--_skin-meta);
  font-size: 13px;
}
.peek-card {
  flex-direction: column;
  align-items: stretch;
}
.peek-banner {
  font-size: 11px;
  color: var(--_accent);
  font-weight: 600;
}
.peek-sub {
  font-size: 12px;
  color: var(--_skin-meta);
}
.peek-actions {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}
.ch-info {
  min-width: 0;
}
.ch-name {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ch-tag {
  font-size: 12px;
  color: var(--_skin-meta);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ch-btns {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
.empty-msg {
  color: var(--_skin-meta);
}
.palette-item {
  justify-content: flex-start;
  width: 100%;
}
.trust-note {
  font-size: 11px !important;
  color: #cbd5e1 !important;
}
.trust-sr {
  font-size: 12px !important;
}
.trust-link {
  color: #93c5fd !important;
}
.trust-heading {
  font-size: 12px !important;
  font-weight: 600 !important;
  margin-top: 4px !important;
}
.trust-empty {
  font-size: 12px !important;
  color: #94a3b8 !important;
}
.trust-did-list {
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}
.trust-did-row {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  padding: 8px !important;
  border-radius: 8px !important;
  background: #111827 !important;
  border: 1px solid #334155 !important;
}
.trust-did-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
}
.trust-did-label {
  font-size: 11px !important;
  font-weight: 600 !important;
  color: #cbd5e1 !important;
}
.trust-did-actions {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
}
.trust-did-btn {
  appearance: none !important;
  background: #1e293b !important;
  color: #f8fafc !important;
  border: 1px solid #475569 !important;
  border-radius: 6px !important;
  padding: 2px 8px !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
}
.trust-verify-link {
  font-size: 11px !important;
  font-weight: 600 !important;
}
.trust-did-val {
  font-family: ui-monospace, monospace !important;
  font-size: 11px !important;
  color: #e2e8f0 !important;
  word-break: break-all !important;
}
/* Locked non-custom-property trust chrome (Board Security Condition) */
.trust-panel {
  background: #0d111a !important;
  color: #f8fafc !important;
  border: 1px solid #334155 !important;
  border-radius: 12px !important;
  padding: 12px !important;
  opacity: 1 !important;
  pointer-events: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
.c2pa-badge {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 5px 10px !important;
  border-radius: 999px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  width: fit-content !important;
  opacity: 1 !important;
}
.c2pa-verified_cryptographic {
  background: #064e3b !important;
  color: #a7f3d0 !important;
  border: 1px solid #10b981 !important;
}
.c2pa-registry_attested {
  background: #172554 !important;
  color: #bfdbfe !important;
  border: 1px solid #3b82f6 !important;
}
.c2pa-self_asserted_unverified {
  background: #451a03 !important;
  color: #fde68a !important;
  border: 1px solid #f59e0b !important;
}
.c2pa-failed {
  background: #450a0a !important;
  color: #fecaca !important;
  border: 1px solid #ef4444 !important;
}
.split-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  font-size: 12px !important;
  font-variant-numeric: tabular-nums !important;
  color: #e2e8f0 !important;
}
.palette-modal {
  position: absolute;
  inset: 0;
  z-index: 15;
  background: rgba(4, 5, 10, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 48px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 200ms var(--_ease-modal), visibility 0s linear 220ms;
}
.palette-modal.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 200ms var(--_ease-modal), visibility 0s;
}
.palette-box {
  width: min(460px, calc(100% - 24px));
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transform: translate3d(0, -12px, 0) scale(0.97);
  transition: transform 220ms var(--_ease-modal);
}
.palette-modal.open .palette-box {
  transform: translate3d(0, 0, 0) scale(1);
}
.palette-input {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.22);
  background: rgba(9,10,16,0.92);
  color: #f3f5f8;
  font-family: var(--_skin-font-sans);
  font-size: 14px;
}
.palette-input:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 2px;
}
.status-slate {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  text-align: center;
  background: radial-gradient(circle at center, rgba(24, 28, 48, 0.86), rgba(9, 10, 16, 0.96));
}
.status-slate.visible {
  display: flex;
}
.cast-stage {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--_accent) 22%, rgba(14,16,26,0.92)), rgba(6,8,14,0.96));
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 260ms var(--_ease-glass), visibility 0s linear 260ms;
}
.cast-stage.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 260ms var(--_ease-glass), visibility 0s;
}
.cast-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 24px;
  border-radius: 18px;
  text-align: center;
  max-width: min(360px, 90%);
}
.cast-card svg {
  width: 32px;
  height: 32px;
  color: var(--_accent);
}
.cast-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(52, 211, 153, 0.45);
  color: #a7f3d0;
  font-size: 12px;
  font-weight: 600;
}
.seek-ripple {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 42%;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transition: opacity 200ms var(--_ease-glass);
}
.seek-ripple.left {
  left: 0;
  background: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.22), transparent 70%);
}
.seek-ripple.right {
  right: 0;
  background: radial-gradient(circle at 80% 50%, rgba(255,255,255,0.22), transparent 70%);
}
.seek-ripple.active {
  opacity: 1;
}
.seek-ripple-badge {
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(14, 16, 26, 0.86);
  border: 1px solid rgba(255,255,255,0.2);
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  transform: scale(0.9);
  transition: transform 220ms var(--_ease-spring);
}
.seek-ripple.active .seek-ripple-badge {
  transform: scale(1);
}
.media-frame {
  position: absolute;
  inset: 0;
  pointer-events: auto;
}
.stage.mode-mini-dock .media-frame {
  position: relative;
  inset: auto;
  width: 100%;
  overflow: hidden;
  border-top-left-radius: inherit;
  border-top-right-radius: inherit;
}
.stage.mode-mini-dock.is-collapsed .media-frame,
.stage.mode-mini-dock.is-collapsed .media,
.stage.mode-mini-dock.is-collapsed .poster-layer {
  display: none;
}
.stage.mode-audio-card .media-frame {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.mini-live-chip {
  display: none;
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 3;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}
.stage.mode-mini-dock .mini-live-chip {
  display: inline-flex;
}
.stage.mode-mini-dock.is-collapsed .mini-live-chip {
  display: none;
}
.mini-progress {
  display: none;
  width: 100%;
  height: 2px;
  background: rgba(255,255,255,0.14);
}
.mini-progress-fill {
  height: 100%;
  width: 0%;
  background: var(--_accent);
}
.stage.mode-mini-dock .mini-progress {
  display: block;
}
.stage.mode-mini-dock.is-collapsed .mini-progress {
  display: none;
}
.mini-bar {
  display: none;
  padding: 10px 12px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.stage.mode-mini-dock .mini-bar {
  display: flex;
}
.stage.mode-mini-dock .hud,
.stage.mode-mini-dock .scrim-top,
.stage.mode-mini-dock .scrim-bottom {
  display: none;
}
.stage.mode-mini-dock .media {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  max-height: 220px;
}
.audio-ui {
  display: none;
  flex-direction: column;
  gap: 10px;
}
.stage.mode-audio-card .audio-ui {
  display: flex;
}
.audio-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.audio-row .now-meta {
  flex: 1;
  min-width: 0;
}
.audio-art {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.14);
}
.audio-scrub {
  position: relative;
  height: 28px;
  display: flex;
  align-items: center;
  cursor: pointer;
}
.audio-scrub-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255,255,255,0.18);
  overflow: hidden;
}
.audio-scrub-fill {
  height: 100%;
  width: 0%;
  background: var(--_accent);
}
.stage.mode-audio-card .hud,
.stage.mode-audio-card .scrim-top,
.stage.mode-audio-card .scrim-bottom {
  display: none;
}
.eq-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}
.eq-bar {
  width: 3px;
  height: 8px;
  border-radius: 2px;
  background: var(--_accent);
  transform: scaleY(0.45);
}
.stage.is-playing .eq-bar {
  animation: ocme-eq 0.9s ease-in-out infinite alternate;
}
.eq-bar:nth-child(2) { animation-delay: 0.2s; height: 14px; }
.eq-bar:nth-child(3) { animation-delay: 0.4s; height: 10px; }
@keyframes ocme-eq {
  from { transform: scaleY(0.4); }
  to { transform: scaleY(1); }
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* Pure @container ocme-stage responsiveness */
@container ocme-stage (max-width: 520px) {
  .hud {
    padding: 6px 8px;
  }
  .top-whisper {
    min-height: 30px;
    gap: 6px;
  }
  .whisper-pill {
    max-width: 58cqi;
    min-height: 28px;
    padding: 3px 8px;
    gap: 5px;
    font-size: 11px;
  }
  .hud .btn {
    min-width: 34px;
    min-height: 34px;
    padding: 0 7px;
  }
  .hud .btn.btn-accent,
  .hud [data-act="play"] {
    min-width: 44px;
    min-height: 44px;
  }
  .stage.mode-hero-ambient .hud [data-act="mute"] {
    min-height: 44px;
    min-width: 44px;
    padding: 0 12px;
  }
  .controls-left, .controls-right {
    gap: 2px;
  }
  .bottom-capsule {
    padding: 6px 10px;
    gap: 4px;
  }
  .now-sub {
    display: none;
  }
  .volume-slider, .btn-label, .desktop-only, [data-act="fit"] {
    display: none;
  }
}
@container ocme-stage (max-width: 639px) {
  .volume-slider, .btn-label {
    display: none;
  }
  .drawer-handle {
    display: block;
  }
  .drawer {
    top: auto;
    left: 8px;
    right: 8px;
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    width: auto;
    max-width: none;
    height: 72%;
    transform: translate3d(0, 28px, 0);
  }
}
@container ocme-stage (min-width: 640px) and (max-width: 767px) {
  .drawer-handle {
    display: block;
  }
  .drawer {
    top: auto;
    left: 12px;
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    width: auto;
    max-width: none;
    height: 68%;
    transform: translate3d(0, 28px, 0);
  }
}
@container ocme-stage (min-width: 768px) and (max-width: 1023px) {
  .drawer {
    width: clamp(280px, 44cqi, 340px);
  }
}
@container ocme-stage (min-width: 1280px) {
  .hud {
    padding: clamp(18px, 2.4cqi, 30px);
  }
  .whisper-pill {
    max-width: 600px;
  }
  .now-title {
    font-size: clamp(15px, 1.8cqi, 22px);
  }
  .btn {
    min-width: 46px;
    min-height: 46px;
  }
  .btn svg {
    width: 20px;
    height: 20px;
  }
  .drawer {
    width: 390px;
  }
}
/* Cinema uses the picture as its canvas. Only the two edges shade on interaction. */
.stage.browser-mode, .stage.is-fullscreen {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  color: inherit;
  background: #000;
  z-index: 2147483646;
}
.stage.browser-mode::backdrop { background: #000; }
.stage:focus-visible { outline: 2px solid var(--_accent); outline-offset: -3px; }
.mode-hero-ambient .options, .mode-hero-ambient [data-act="browser"] { display: none; }
:is(.mode-embed,.mode-cinema) .hud { pointer-events: none; }
:is(.mode-embed,.mode-cinema).hud-visible :is(.top-actions,.controls-row,.scrub-wrap,.now-row .btn) { pointer-events: auto; }
:is(.mode-embed,.mode-cinema) :is(.bottom-capsule,.whisper-pill,.hud .btn,.options summary),
.mini-bar .btn {
  background: transparent;
  color: white;
  border: 0;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
:is(.mode-embed,.mode-cinema) .now-meta { display: none; }
:is(.mode-embed,.mode-cinema) .now-row { position: absolute; right: 0; bottom: 100%; }
:is(.mode-embed,.mode-cinema) .now-row .btn { background: var(--_skin-panel); }
:is(.mode-embed,.mode-cinema) .bottom-capsule { padding: 0; gap: 0; }
:is(.mode-embed,.mode-cinema) .whisper-pill { padding: 0; min-width: 0; text-shadow: 0 1px 4px #000; }
.scrim-top, .scrim-bottom { max-height: 144px; }
.scrim-top { background: linear-gradient(#000c,transparent); }
.scrim-bottom { background: linear-gradient(transparent,#000e); }
.stage .hud .btn, .mini-bar .btn {
  min-width: 44px;
  min-height: 44px;
  padding: 0 9px;
  border-radius: var(--ocme-control-radius, 8px);
  flex-shrink: 0;
}
.stage .hud .btn:is(:hover,:focus-visible), .mini-bar .btn:is(:hover,:focus-visible) { background: #ffffff26; }
.stage .hud .btn.is-active, .mini-bar .btn.is-active, .stage .hud [data-act="browser"][aria-pressed="true"] { color: var(--_accent); }
.top-actions, .top-whisper { z-index: 2; }
.options { position: relative; }
.options summary { list-style: none; }
.options summary::-webkit-details-marker { display: none; }
.options-list {
  position: absolute;
  right: 0;
  top: 100%;
  padding: 6px;
  min-width: 200px;
  max-height: min(300px, calc(56cqw - 72px));
  overflow: auto;
  overscroll-behavior: contain;
  border-radius: var(--_radius);
  background: var(--_skin-panel, #11131b);
  box-shadow: 0 8px 24px #0006;
}
.options-list .btn { width: 100%; justify-content: flex-start; gap: 12px; }
.zap-osd {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.mode-mini-dock:not(.is-collapsed) .mini-bar :is(.now-meta,[data-act="expand-mini"]),
.mode-mini-dock.is-collapsed .mini-bar button:not([data-act="expand-mini"],[data-act="dismiss-mini"]) { display: none; }
.mini-actions { display: flex; }
.mode-mini-dock:not(.is-collapsed) .mini-bar {
  position: absolute;
  inset: 0;
  z-index: 4;
  align-items: flex-end;
  background: linear-gradient(#0009,transparent 40%,transparent 55%,#000d);
  padding: 4px;
  pointer-events: none;
  transition: opacity 180ms var(--_ease-glass);
}
.mode-mini-dock:not(.is-collapsed) .mini-actions { position: absolute; top: 2px; right: 4px; }
.mode-mini-dock:not(.is-collapsed) .mini-bar .controls-right { width: 100%; gap: 0; justify-content: flex-end; }
.mode-mini-dock:not(.is-collapsed) .mini-bar [data-act="mute"],
.mode-mini-dock:not(.is-collapsed) .mini-bar [data-act="play"]:has(+ [data-act="mute"][hidden]) { margin-right: auto; }
.mode-mini-dock.is-collapsed .mini-bar .now-meta { flex: 1; }
.mode-mini-dock.is-collapsed .mini-actions { order: 1; }
.mode-mini-dock.hud-visible .mini-bar .btn { pointer-events: auto; }
.mode-mini-dock:not(.hud-visible).is-playing:not(.is-collapsed) :is(.mini-bar,.mini-live-chip,.mini-progress) {
  opacity: 0;
  pointer-events: none;
}
.mode-mini-dock .media { display: block; }
.mode-mini-dock .mini-live-chip { pointer-events: none; }
@container ocme-stage (max-width: 520px) {
  .hud .controls-row { gap: 0; }
  .hud .controls-left, .hud .controls-right { gap: 0; }
  .hud .time-readout { display: none; }
  .hud .whisper-pill { max-width: calc(100cqw - 116px); }
  .drawer { height: calc(100% - 16px); padding: 6px; gap: 4px; }
  .drawer .ch-row { flex-wrap: wrap; padding: 6px; }
}
@container ocme-stage (max-width: 335px) {
  .hud .controls-row { flex-wrap: wrap; }
  .hud .controls-right { margin-left: auto; }
}
@container ocme-stage (max-width: 271px) {
  .mini-bar .controls-right .btn { min-width: calc((100cqi - 8px) / 6); padding-inline: 0; }
}
@media (prefers-reduced-transparency: reduce) {
  .glass,
  .stage.mode-hero-ambient .hud [data-act="mute"],
  .palette-modal,
  .stage.mode-mini-dock,
  .stage.mode-audio-card,
  .cast-stage {
    background: rgba(14, 16, 26, 0.96);
    border-color: rgba(255,255,255,0.24);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .live-dot, .eq-bar, .seek-ripple {
    animation: none !important;
  }
}
@media (forced-colors: active) {
  .glass, .btn, .drawer {
    background: Canvas;
    color: CanvasText;
    border-color: ButtonBorder;
  }
  .btn:focus-visible {
    outline: 2px solid Highlight;
  }
}
`;
