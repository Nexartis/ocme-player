// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { OcmePlayerElement, defineOcmePlayer } from '../src/index.js';
import { BASE_PLAYER_CSS, buildThemeCssText } from '../src/styles.js';
import { BUILT_IN_SKINS } from '@ocme/player-schemas/skins';

describe('@ocme/player-web', () => {
  it('is safe to import and invoke defineOcmePlayer in SSR Node environments without HTMLElement', () => {
    expect(typeof OcmePlayerElement).toBe('function');
    expect(() => defineOcmePlayer()).not.toThrow();
  });

  it('uses @container ocme-stage, zero rem units, zero @font-face, and locked trust chrome', () => {
    expect(BASE_PLAYER_CSS).toContain('@container ocme-stage');
    expect(BASE_PLAYER_CSS).not.toContain('@font-face');
    expect(BASE_PLAYER_CSS).not.toMatch(/\drem\b/);
    expect(BASE_PLAYER_CSS).toContain('.trust-panel');
    expect(BASE_PLAYER_CSS).toContain('!important');
  });

  it('generates valid constructed CSS custom properties from OcmeSkinV2 without raw CSS strings', () => {
    const css = buildThemeCssText(BUILT_IN_SKINS['aimvc-lunar']!);
    expect(css).toContain('--_skin-accent: #818cf8;');
    expect(css).toContain('--_skin-glass-blur: 18px;');
  });

  it('includes fullscreen safe areas, cast stage, seek ripple, DID verification trust chrome, and mini-dock horizontal mobile rules', () => {
    expect(BASE_PLAYER_CSS).toContain('env(safe-area-inset-top');
    expect(BASE_PLAYER_CSS).toContain('.cast-stage');
    expect(BASE_PLAYER_CSS).toContain('.seek-ripple');
    expect(BASE_PLAYER_CSS).toContain('.trust-did-list');
    expect(BASE_PLAYER_CSS).toContain('.trust-did-btn');
    expect(BASE_PLAYER_CSS).toContain('@container ocme-stage (min-width: 1280px)');
  });

  it('supports dismissable mini-dock attributes and compact restore pill styling', () => {
    expect(OcmePlayerElement.observedAttributes).toContain('dismissable');
    expect(OcmePlayerElement.observedAttributes).toContain('dismissed');
    expect(BASE_PLAYER_CSS).toContain('.mini-restore-pill');
  });

  it('supports hero-ambient ambient-controls modes, floating mute pill, and 44x44 touch target CSS', () => {
    expect(OcmePlayerElement.observedAttributes).toContain('ambient-controls');
    expect(BASE_PLAYER_CSS).toContain('.stage.mode-hero-ambient .bottom-capsule');
    expect(BASE_PLAYER_CSS).toContain('width: fit-content;');
    expect(BASE_PLAYER_CSS).toContain('.stage.mode-hero-ambient .unmute-row');
    expect(BASE_PLAYER_CSS).toContain('.stage.mode-hero-ambient .controls-right');
    expect(BASE_PLAYER_CSS).toContain('.stage.mode-hero-ambient .hud [data-act="mute"]');
    expect(BASE_PLAYER_CSS).toContain('.stage.mode-hero-ambient.ambient-controls-badge-only .bottom-zone');
    expect(BASE_PLAYER_CSS).toContain('.stage.mode-hero-ambient.ambient-controls-none .top-whisper');

    const attrs = new Map<string, string>();
    const classes = new Set<string>();
    const el = new OcmePlayerElement() as unknown as {
      ambientControls: 'pill' | 'badge-only' | 'none';
      getAttribute: (name: string) => string | null;
      setAttribute: (name: string, val: string) => void;
      attributeChangedCallback: (name: string, oldVal: string | null, newVal: string | null) => void;
      stageEl: { classList: { toggle: (cls: string, force?: boolean) => void } };
    };
    el.getAttribute = (name: string) => attrs.get(name) ?? null;
    el.setAttribute = (name: string, val: string) => {
      attrs.set(name, val);
    };
    el.stageEl = {
      classList: {
        toggle: (cls: string, force?: boolean) => {
          if (force) classes.add(cls);
          else classes.delete(cls);
        }
      }
    };

    expect(el.ambientControls).toBe('pill');
    el.ambientControls = 'badge-only';
    expect(el.ambientControls).toBe('badge-only');
    expect(attrs.get('ambient-controls')).toBe('badge-only');
    expect(classes.has('ambient-controls-badge-only')).toBe(true);
    expect(classes.has('ambient-controls-pill')).toBe(false);

    el.attributeChangedCallback('ambient-controls', 'badge-only', 'none');
    expect(el.ambientControls).toBe('none');
    expect(classes.has('ambient-controls-none')).toBe(true);
    expect(classes.has('ambient-controls-badge-only')).toBe(false);

    el.attributeChangedCallback('ambient-controls', 'none', 'invalid-value');
    expect(el.ambientControls).toBe('pill');
    expect(classes.has('ambient-controls-pill')).toBe(true);
    expect(classes.has('ambient-controls-none')).toBe(false);
  });

  it('exposes ad-telemetry-url observed attribute with HTTPS SSRF validation', () => {
    expect(OcmePlayerElement.observedAttributes).toContain('ad-telemetry-url');
    const attrs = new Map<string, string>();
    const el = new OcmePlayerElement() as unknown as {
      adTelemetryUrl: string | null;
      getAttribute: (name: string) => string | null;
      setAttribute: (name: string, val: string) => void;
      removeAttribute: (name: string) => void;
      hasAttribute: (name: string) => boolean;
      attributeChangedCallback: (name: string, oldVal: string | null, newVal: string | null) => void;
    };
    el.getAttribute = (name: string) => attrs.get(name) ?? null;
    el.setAttribute = (name: string, val: string) => {
      attrs.set(name, val);
    };
    el.removeAttribute = (name: string) => {
      attrs.delete(name);
    };
    el.hasAttribute = (name: string) => attrs.has(name);

    expect(el.adTelemetryUrl).toBeNull();
    el.adTelemetryUrl = 'https://ads.example.com/v1/telemetry';
    expect(attrs.get('ad-telemetry-url')).toBe('https://ads.example.com/v1/telemetry');
    expect(el.adTelemetryUrl).toBe('https://ads.example.com/v1/telemetry');

    el.attributeChangedCallback('ad-telemetry-url', null, 'http://127.0.0.1/evil');
    expect(el.adTelemetryUrl).toBeNull();

    el.adTelemetryUrl = null;
    expect(attrs.has('ad-telemetry-url')).toBe(false);
    expect(el.adTelemetryUrl).toBeNull();
  });
});
