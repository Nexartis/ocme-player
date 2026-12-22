// SPDX-License-Identifier: MIT
import { describe, expect, it, vi } from 'vitest';
import { OcmePlayerElement, defineOcmePlayer } from '../src/index.js';
import { BASE_PLAYER_CSS, buildThemeCssText } from '../src/styles.js';
import { BUILT_IN_SKINS } from '@ocme/player-schemas/skins';

describe('@ocme/player-web', () => {
  it('is safe to import and invoke defineOcmePlayer in SSR Node environments without HTMLElement', () => {
    expect(typeof OcmePlayerElement).toBe('function');
    expect(() => defineOcmePlayer()).not.toThrow();
  });

  it('keeps display actions together in both control bars and removes diagnostics from the HUD and palette', () => {
    const player = Object.assign(new OcmePlayerElement(), { getAttribute: () => null });
    const root = { innerHTML: '', querySelector: () => null };
    const web = player as unknown as {
      initShadowDom: (root: unknown) => void;
      bindUiEvents: () => void;
      paletteListEl: { innerHTML: string };
      renderPalette: (s: unknown) => void;
    };
    web.bindUiEvents = vi.fn();
    web.initShadowDom(root);
    const [video, audio] = root.innerHTML.split('<div class="audio-ui">');
    expect(audio).not.toMatch(/data-act="(pip|browser|fullscreen)"/);
    const bars = video!.split('<div class="controls-right">').slice(1);
    expect(bars).toHaveLength(2);
    for (const bar of bars) {
      const actions = bar.split('</div>')[0]!.match(/data-act="(pip|browser|fullscreen)"/g);
      expect(actions).toEqual(['data-act="pip"', 'data-act="browser"', 'data-act="fullscreen"']);
    }
    expect(root.innerHTML.match(/data-act="pip"/g)).toHaveLength(2);
    expect(root.innerHTML).not.toMatch(/stats|stream quality|data-act="quality"/i);
    web.paletteListEl = { innerHTML: '' };
    web.renderPalette({ config: { features: { statsHud: true } } });
    expect(web.paletteListEl.innerHTML).toContain('toggle-aspect');
    expect(web.paletteListEl.innerHTML).not.toMatch(/stats|quality|nerds/i);
  });

  it.each([true, false])('reads late connection options on remount (allowLocalDev %s)', async (allowLocalDev) => {
    const player = new OcmePlayerElement();
    const attrs = new Map<string, string>();
    Object.assign(player, {
      shadowRoot: {},
      getAttribute: (key: string) => attrs.get(key) ?? null,
      hasAttribute: (key: string) => attrs.has(key),
      setAttribute: (key: string, value: string) => {
        const previous = attrs.get(key) ?? null;
        attrs.set(key, value);
        player.attributeChangedCallback(key, previous, value);
      },
      removeAttribute: (key: string) => attrs.delete(key)
    });
    // Match Svelte's assignment order after the element has already been defined.
    player.mode = 'mini-dock';
    player.collapsed = 'true';
    player.dismissable = true;
    player.dismissed = false;
    player.skin = undefined;
    player.skin = 'aimvc-lunar';
    expect(player.collapsed).toBe(true);
    expect(player.playerController).toBeNull();
    player.setAttribute('locale', 'es');
    player.setAttribute('worker-path', '/ocme/hls.worker.js');
    if (allowLocalDev) player.setAttribute('allow-local-dev', 'true');
    player.connectedCallback();
    try {
      expect(player.getPlaybackState()).toMatchObject({
        mode: 'mini-dock', collapsed: true, locale: 'es', skin: { id: 'aimvc-lunar' }
      });
      player.mode = 'cinema';
      player.collapsed = false;
      expect(player.getPlaybackState()).toMatchObject({ mode: 'cinema', collapsed: false });
      await player.playerController!.loadManifest({
        schemaVersion: 1, kind: 'creator-work', authStrategy: 'public', status: 'vod',
        title: 'Local playback fixture',
        sources: [{ url: 'http://127.0.0.1:8080/fixture.mp4', type: 'mp4' }],
        provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
      });
      expect(player.getPlaybackState()?.manifest?.sources).toHaveLength(allowLocalDev ? 1 : 0);
    } finally {
      player.disconnectedCallback();
    }
  });

  it('retains the same controller and decoder across moves and disposes them on actual removal', () => {
    const controller = { dispose: vi.fn(), attachMedia: vi.fn() };
    const unsubscribe = vi.fn();
    const player = new OcmePlayerElement();
    const videoEl = { removeEventListener: vi.fn() };
    Object.assign(player, {
      isConnected: true, shadowRoot: {}, controller, mediaAttached: true, videoEl, unsubscribe
    });
    // Legacy insertBefore triggers both callbacks. moveBefore sends only connectedMoveCallback.
    player.disconnectedCallback();
    player.connectedCallback();
    player.connectedMoveCallback();
    expect(player.playerController).toBe(controller);
    expect(controller.attachMedia).not.toHaveBeenCalled();
    expect(controller.dispose).not.toHaveBeenCalled();
    expect(unsubscribe).not.toHaveBeenCalled();
    expect(videoEl.removeEventListener).not.toHaveBeenCalled();

    Object.assign(player, { isConnected: false });
    player.disconnectedCallback();
    expect(unsubscribe).toHaveBeenCalledOnce();
    expect(controller.dispose).toHaveBeenCalledOnce();
  });

  it.each(['removed', 'source changed', 'policy revoked', 'request failed after removal', 'success'])(
    'guards Document PiP across an asynchronous request (%s)',
    async (scenario) => {
      const state = {
        pipSupported: true, manifest: { publicMode: { allowPip: true } },
        config: { features: { pip: true }, killSwitch: { global: false } }
      };
      const controller = {
        getState: () => state, setPipState: vi.fn(), togglePictureInPicture: vi.fn(), dispose: vi.fn()
      };
      const pip = {
        close: vi.fn(), addEventListener: vi.fn(), document: { body: { append: vi.fn() } }
      };
      const documentPictureInPicture = {
        requestWindow: async () => {
          if (scenario === 'request failed after removal') throw new Error('Cancelled');
          return pip;
        }
      };
      const win = { documentPictureInPicture };
      vi.stubGlobal('window', Object.assign(win, { top: win }));
      try {
        const videoEl = { removeEventListener: vi.fn() };
        const mediaFrameEl = { prepend: vi.fn() };
        const player = new OcmePlayerElement();
        Object.assign(player, { controller, isConnected: true, videoEl, mediaFrameEl });
        const pending = (player as unknown as { togglePictureInPicture(): Promise<void> }).togglePictureInPicture();
        if (scenario === 'removed' || scenario === 'request failed after removal') {
          Object.assign(player, { isConnected: false });
          player.disconnectedCallback();
        }
        if (scenario === 'source changed') state.manifest = { publicMode: { allowPip: false } };
        if (scenario === 'policy revoked') state.config.features.pip = false;
        await pending;
        expect(controller.togglePictureInPicture).not.toHaveBeenCalled();
        if (scenario === 'success') {
          expect(pip.document.body.append).toHaveBeenCalledWith(videoEl);
          expect(controller.setPipState).toHaveBeenCalledWith(true);
          expect(pip.addEventListener.mock.calls[0]?.[0]).toBe('pagehide');
          pip.addEventListener.mock.calls[0]![1]();
          expect(mediaFrameEl.prepend).toHaveBeenCalledWith(videoEl);
          expect(controller.setPipState).toHaveBeenLastCalledWith(false);
        } else {
          expect(pip.document.body.append).not.toHaveBeenCalled();
          expect(controller.setPipState).not.toHaveBeenCalled();
          if (scenario !== 'request failed after removal') expect(pip.close).toHaveBeenCalledOnce();
        }
      } finally {
        vi.unstubAllGlobals();
      }
    }
  );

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
    expect(BASE_PLAYER_CSS).not.toContain('.unmute-row');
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
