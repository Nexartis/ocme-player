// SPDX-License-Identifier: MIT
import {
  OCME_PLAYER_VERSION,
  OcmePlayerController,
  type OcmeLocale,
  type OcmePlayerState,
  type SpriteCue,
  clampTooltipLeftPx,
  findSpriteCueAt,
  handlePlayerKeydown,
  parseSpriteVtt
} from '@ocme/player-core';
import {
  type C2paVerificationState,
  type OcmeChannelV2,
  type OcmeSkinV2,
  type WebMcpMode,
  isPlayableChannel,
  isSafeRasterUrl,
  isValidOcmeDid,
  normalizeHttpsUrl
} from '@ocme/player-schemas/runtime';
import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
import { canEnableSender, enableSender } from './google-cast.js';
import { ICONS } from './icons.js';
import { BASE_PLAYER_CSS, buildThemeCssText } from './styles.js';

const BaseHTMLElement = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

let singletonBaseSheet: CSSStyleSheet | null = null;
function getBaseSheet(): CSSStyleSheet | null {
  if (typeof CSSStyleSheet === 'undefined') return null;
  if (!singletonBaseSheet) {
    singletonBaseSheet = new CSSStyleSheet();
    singletonBaseSheet.replaceSync(BASE_PLAYER_CSS);
  }
  return singletonBaseSheet;
}

function escapeHtml(raw: unknown): string {
  const s = typeof raw === 'string' ? raw : String(raw ?? '');
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export type AmbientControlsMode = 'pill' | 'badge-only' | 'none';

function normalizeAmbientControls(val: string | null | undefined): AmbientControlsMode {
  return val === 'badge-only' || val === 'none' ? val : 'pill';
}

export class OcmePlayerElement extends BaseHTMLElement {
  static get observedAttributes(): string[] {
    return [
      'mode',
      'ambient-controls',
      'collapsed',
      'dismissable',
      'dismissed',
      'skin',
      'channel',
      'bootstrap-url',
      'locale',
      'webmcp',
      'worker-path',
      'allow-local-dev',
      'shortcuts',
      'poster',
      'ad-telemetry-url'
    ];
  }

  private controller: OcmePlayerController | null = null;
  private mediaAttached = false;
  private unsubscribe: (() => void) | null = null;
  private themeSheet: CSSStyleSheet | null = null;
  private pendingSkin?: OcmeSkinV2;
  private lastSkinKey = '';
  private hudVisible = true;
  private hudHideTimer: ReturnType<typeof setTimeout> | null = null;
  private zapFadeTimer: ReturnType<typeof setTimeout> | null = null;
  private tapTimer: ReturnType<typeof setTimeout> | null = null;
  private seekRippleTimer: ReturnType<typeof setTimeout> | null = null;
  private lastTapAt = 0;
  private lastTapZone: 'left' | 'right' | 'center' | null = null;
  private seekBurstSec = 0;
  private pointerOverControls = false;
  private isScrubbing = false;
  private lastPointerType = 'mouse';
  private drawerOpen = false;
  private drawerTab: 'guide' | 'provenance' = 'guide';
  private drawerDragStartY: number | null = null;
  private drawerDragY = 0;
  private drawerDragStartAt = 0;
  private paletteOpen = false;
  private paletteQuery = '';
  private miniDismissable = false;
  private miniDismissed = false;
  private sentinelHidden = false;
  private ambientControlsMode: AmbientControlsMode = 'pill';
  private adTelemetryUrlValue: string | null = null;
  private miniDismissBtn!: HTMLButtonElement;
  private miniRestoreBtn!: HTMLButtonElement;
  private lastFocusedBeforeModal: HTMLElement | null = null;
  private sprites: SpriteCue[] = [];
  private loadedSpriteUrl = '';
  private loadedCaptionsKey = '';
  private lastRenderedStateKey = '';
  private lastRenderedTimeKey = '';
  private lastPlayKey = '';
  private lastMuteKey = '';
  private lastZapKey = '';
  private lastSlateKey = '';
  private lastCastKey = '';
  private lastDrawerKey = '';
  private fsHandler = () => {
    this.syncFullscreenState();
  };

  // Cached DOM refs inside Shadow DOM
  private stageEl!: HTMLDivElement;
  private mediaFrameEl!: HTMLDivElement;
  private videoEl!: HTMLVideoElement;
  private zapCanvas!: HTMLCanvasElement;
  private posterImg!: HTMLImageElement;
  private castStageEl!: HTMLDivElement;
  private seekRippleLeftEl!: HTMLDivElement;
  private seekRippleRightEl!: HTMLDivElement;
  private playBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;
  private volSlider!: HTMLInputElement;
  private scrubWrap!: HTMLDivElement;
  private scrubFill!: HTMLDivElement;
  private spriteTip!: HTMLDivElement;
  private timeReadout!: HTMLSpanElement;
  private chNumEl!: HTMLSpanElement;
  private liveBadgeEl!: HTMLSpanElement;
  private headerTitleEl!: HTMLSpanElement;
  private nowTitleEl!: HTMLDivElement;
  private nowSubEl!: HTMLDivElement;
  private zapOsdEl!: HTMLDivElement;
  private drawerEl!: HTMLElement;
  private drawerHandleEl!: HTMLDivElement;
  private drawerBodyEl!: HTMLDivElement;
  private paletteEl!: HTMLDivElement;
  private paletteInputEl!: HTMLInputElement;
  private paletteListEl!: HTMLDivElement;
  private statusSlateEl!: HTMLDivElement;
  private miniBarEl!: HTMLDivElement;
  private miniProgressFill!: HTMLDivElement;
  private audioUiEl!: HTMLDivElement;
  private audioArtImg!: HTMLImageElement;
  private audioScrubWrap!: HTMLDivElement;
  private audioScrubFill!: HTMLDivElement;
  private captionsBtn!: HTMLButtonElement;
  private fitBtn!: HTMLButtonElement;
  private guideBtn!: HTMLButtonElement;
  private provBtn!: HTMLButtonElement;
  private goLiveBtn!: HTMLButtonElement;
  private browserMode = false;
  private pipWindow: Window | null = null;
  private previousFocus?: HTMLElement;
  private menu!: HTMLDetailsElement;
  private sentinelObserver: IntersectionObserver | null = null;

  connectedCallback(): void {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      this.initShadowDom(root);
    }
    this.ensureController();
  }

  // A same-document move keeps the media session and subscription alive.
  connectedMoveCallback(): void {}

  disconnectedCallback(): void {
    if (this.isConnected) return;
    if (this.pipWindow) {
      const win = this.pipWindow;
      this.pipWindow = null;
      this.mediaFrameEl.prepend(this.videoEl);
      win.close();
    }
    if (this.browserMode) this.setBrowserMode(false);
    if (this.hudHideTimer) clearTimeout(this.hudHideTimer);
    if (this.zapFadeTimer) clearTimeout(this.zapFadeTimer);
    if (this.tapTimer) clearTimeout(this.tapTimer);
    if (this.seekRippleTimer) clearTimeout(this.seekRippleTimer);
    if (typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', this.fsHandler);
      document.removeEventListener('webkitfullscreenchange', this.fsHandler);
    }
    this.videoEl?.removeEventListener('webkitbeginfullscreen', this.fsHandler);
    this.videoEl?.removeEventListener('webkitendfullscreen', this.fsHandler);
    this.sentinelObserver?.disconnect();
    this.unsubscribe?.();
    this.controller?.dispose();
    this.controller = null;
    this.mediaAttached = false;
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (name === 'ambient-controls') {
      this.ambientControlsMode = normalizeAmbientControls(newVal);
      this.syncAmbientControlsClass();
      return;
    }
    if (name === 'ad-telemetry-url') {
      this.adTelemetryUrlValue = newVal;
      this.controller?.setAdTelemetryEndpoint(newVal);
      return;
    }
    if (!this.controller) return;
    if (name === 'mode' && newVal) {
      this.controller.setMode(newVal as PlayerSurfaceMode);
      this.syncMiniDismissUi();
    } else if (name === 'collapsed') {
      this.controller.setCollapsed(newVal !== null && newVal !== 'false' && newVal !== '0');
    } else if (name === 'dismissable') {
      this.miniDismissable = newVal !== null && newVal !== 'false' && newVal !== '0';
      this.syncMiniDismissUi();
    } else if (name === 'dismissed') {
      const next = newVal !== null && newVal !== 'false' && newVal !== '0';
      this.setMiniDismissedState(next, false);
    } else if (name === 'skin' && newVal) {
      this.controller.setSkin(newVal);
    } else if (name === 'locale' && (newVal === 'en' || newVal === 'es')) {
      this.controller.setLocale(newVal);
    } else if (name === 'channel' && newVal) {
      void this.controller.tuneChannel(newVal);
    } else if (name === 'shortcuts') {
      this.controller.setShortcutsEnabled(newVal !== 'off' && newVal !== 'false');
    } else if (name === 'webmcp' && (newVal === 'off' || newVal === 'readonly' || newVal === 'transport')) {
      this.controller.syncWebMcp(newVal as WebMcpMode);
    } else if (name === 'bootstrap-url' && newVal) {
      void this.controller.loadBootstrap(newVal, this.getAttribute('channel') ?? undefined);
    }
  }

  // Rich JS property setters for Svelte 5 / framework consumers
  set manifest(val: unknown) {
    this.ensureController();
    void this.controller!.loadManifest(val);
  }
  set config(val: unknown) {
    this.ensureController();
    this.controller!.setConfig(val);
    if (!this.hasAttribute('skin')) this.controller!.setSkin(this.controller!.getState().config.defaultSkinId);
  }
  set channels(val: OcmeChannelV2[]) {
    this.ensureController();
    this.controller!.setChannels(Array.isArray(val) ? val : []);
  }
  // On a remount the element is already defined. Frameworks assign these
  // properties before worker-path and allow-local-dev have been attached.
  // Let connectedCallback construct the controller with the complete options.
  set skin(val: string | OcmeSkinV2 | undefined) {
    if (this.controller) {
      if (val) this.controller.setSkin(val);
      return;
    }
    this.pendingSkin = typeof val === 'object' ? val : undefined;
    if (typeof val === 'string') this.setAttribute('skin', val);
    else this.removeAttribute('skin');
  }
  set mode(val: PlayerSurfaceMode) {
    if (this.getAttribute('mode') !== val) this.setAttribute('mode', val);
  }
  get ambientControls(): AmbientControlsMode {
    return this.ambientControlsMode;
  }
  set ambientControls(val: AmbientControlsMode) {
    const next = normalizeAmbientControls(val);
    this.ambientControlsMode = next;
    if (this.getAttribute('ambient-controls') !== next) {
      this.setAttribute('ambient-controls', next);
    }
    this.syncAmbientControlsClass();
  }
  get adTelemetryUrl(): string | null {
    if (this.controller) return this.controller.getAdTelemetryEndpoint();
    const raw = this.adTelemetryUrlValue ?? this.getAttribute('ad-telemetry-url');
    if (!raw) return null;
    const allowLocalDev =
      this.hasAttribute('allow-local-dev') && this.getAttribute('allow-local-dev') !== 'false';
    return normalizeHttpsUrl(raw, { allowLocalDev });
  }
  set adTelemetryUrl(val: string | null) {
    const next = typeof val === 'string' && val.trim() ? val.trim() : null;
    this.adTelemetryUrlValue = next;
    if (next) {
      if (this.getAttribute('ad-telemetry-url') !== next) {
        this.setAttribute('ad-telemetry-url', next);
      }
    } else if (this.getAttribute('ad-telemetry-url') !== null) {
      this.removeAttribute('ad-telemetry-url');
    }
    this.controller?.setAdTelemetryEndpoint(next);
  }
  set collapsed(val: boolean | string) {
    const next =
      typeof val === 'string'
        ? val !== 'false' && val !== '0' && val !== ''
        : Boolean(val);
    const attrVal = next ? 'true' : 'false';
    if (this.getAttribute('collapsed') !== attrVal) {
      this.setAttribute('collapsed', attrVal);
    } else if (this.controller?.getState().collapsed !== next) {
      this.controller?.setCollapsed(next);
    }
  }
  get collapsed(): boolean {
    return this.controller?.getState().collapsed ?? (this.getAttribute('collapsed') === 'true');
  }
  set dismissable(val: boolean | string) {
    const next =
      typeof val === 'string'
        ? val !== 'false' && val !== '0' && val !== ''
        : Boolean(val);
    this.miniDismissable = next;
    const attrVal = next ? 'true' : 'false';
    if (this.getAttribute('dismissable') !== attrVal) {
      this.setAttribute('dismissable', attrVal);
    }
    this.syncMiniDismissUi();
  }
  get dismissable(): boolean {
    return this.miniDismissable;
  }
  set dismissed(val: boolean | string) {
    const next =
      typeof val === 'string'
        ? val !== 'false' && val !== '0' && val !== ''
        : Boolean(val);
    this.setMiniDismissedState(next, false);
  }
  get dismissed(): boolean {
    return this.miniDismissed;
  }
  get playerController(): OcmePlayerController | null {
    return this.controller;
  }

  play(): void {
    this.ensureController();
    this.controller!.play();
  }
  pause(): void {
    this.ensureController();
    this.controller!.pause();
  }
  seek(sec: number): void {
    this.ensureController();
    this.controller!.seek(sec);
  }
  setMuted(muted: boolean): void {
    this.ensureController();
    this.controller!.setMuted(muted);
  }
  setVolume(vol: number): void {
    this.ensureController();
    this.controller!.setVolume(vol);
  }
  setCaptions(enabled: boolean): void {
    this.ensureController();
    this.controller!.setCaptions(enabled);
  }
  tuneChannel(slugOrNum: string | number): Promise<void> {
    this.ensureController();
    return this.controller!.tuneChannel(slugOrNum);
  }
  getPlaybackState(): OcmePlayerState | null {
    return this.controller ? this.controller.getState() : null;
  }

  observeHeroSentinel(selector: string): void {
    this.sentinelObserver?.disconnect();
    if (typeof IntersectionObserver === 'undefined' || typeof document === 'undefined') return;
    const target = document.querySelector(selector);
    if (!target) return;
    this.sentinelObserver = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      this.sentinelHidden = visible;
      this.syncMiniDismissUi();
    });
    this.sentinelObserver.observe(target);
  }

  private syncAmbientControlsClass(): void {
    if (!this.stageEl) return;
    const mode = this.ambientControlsMode;
    this.stageEl.classList.toggle('ambient-controls-pill', mode === 'pill');
    this.stageEl.classList.toggle('ambient-controls-badge-only', mode === 'badge-only');
    this.stageEl.classList.toggle('ambient-controls-none', mode === 'none');
  }

  private syncMiniDismissUi(): void {
    const mode =
      this.controller?.getState().mode ??
      ((this.getAttribute('mode') as PlayerSurfaceMode) || 'cinema');
    const isMini = mode === 'mini-dock';
    const stageHidden = isMini && !this.browserMode && !this.controller?.getState().isFullscreen && (this.sentinelHidden || this.miniDismissed);
    this.stageEl?.classList.toggle('mini-hidden', stageHidden);
    if (this.miniDismissBtn) this.miniDismissBtn.hidden = !this.miniDismissable;
    if (this.miniRestoreBtn) {
      this.miniRestoreBtn.hidden = !(
        isMini &&
        this.miniDismissable &&
        this.miniDismissed &&
        !this.sentinelHidden
      );
    }
  }

  private setMiniDismissedState(next: boolean, emitEvent: boolean): void {
    const changed = next !== this.miniDismissed;
    this.miniDismissed = next;
    const attrVal = next ? 'true' : 'false';
    if (this.getAttribute('dismissed') !== attrVal) {
      this.setAttribute('dismissed', attrVal);
    }
    if (next) {
      if (this.browserMode) this.setBrowserMode(false);
      this.controller?.pause();
    }
    this.syncMiniDismissUi();
    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent(next ? 'ocme-dismiss' : 'ocme-restore', {
          bubbles: true,
          composed: true
        })
      );
    }
  }

  private ensureController(): void {
    if (!this.controller) {
      const mode = (this.getAttribute('mode') as PlayerSurfaceMode) || 'cinema';
      const collapsedAttr = this.getAttribute('collapsed');
      const collapsed =
        mode === 'mini-dock'
          ? collapsedAttr !== 'false'
          : collapsedAttr === 'true';
      const locale = (this.getAttribute('locale') as OcmeLocale) || 'en';
      const skinId = this.getAttribute('skin') || 'ocme-liquid-glass';
      const dismissableAttr = this.getAttribute('dismissable');
      this.miniDismissable =
        dismissableAttr !== null && dismissableAttr !== 'false' && dismissableAttr !== '0';
      const dismissedAttr = this.getAttribute('dismissed');
      this.miniDismissed =
        dismissedAttr !== null && dismissedAttr !== 'false' && dismissedAttr !== '0';
      this.ambientControlsMode = normalizeAmbientControls(this.getAttribute('ambient-controls'));
      this.syncAmbientControlsClass();
      const workerPath = this.getAttribute('worker-path') || undefined;
      const allowLocalDev = this.hasAttribute('allow-local-dev') && this.getAttribute('allow-local-dev') !== 'false';
      const adTelemetryEndpoint = this.adTelemetryUrlValue ?? this.getAttribute('ad-telemetry-url');

      this.controller = new OcmePlayerController({
        mode,
        startPaused: this.hasAttribute('start-paused'),
        startMuted: this.hasAttribute('start-muted'),
        disableQoE: this.hasAttribute('disable-qoe'),
        collapsed,
        locale,
        skinId,
        workerPath,
        allowLocalDev,
        adTelemetryEndpoint,
        onSponsorCueChange: (activeCue, cues) => {
          this.dispatchEvent(
            new CustomEvent('ocme:sponsor-cue', {
              detail: { activeCue, cues },
              bubbles: true,
              composed: true
            })
          );
        }
      });
      if (this.pendingSkin) {
        this.controller.setSkin(this.pendingSkin);
        this.pendingSkin = undefined;
      }
      if (this.getAttribute('shortcuts') === 'off') {
        this.controller.setShortcutsEnabled(false);
      }

      this.unsubscribe = this.controller.subscribe((s) => this.renderState(s));
    }

    if (this.videoEl && !this.mediaAttached) {
      this.mediaAttached = true;
      this.controller.attachMedia(this.videoEl);

      if (typeof document !== 'undefined') {
        document.addEventListener('fullscreenchange', this.fsHandler);
        document.addEventListener('webkitfullscreenchange', this.fsHandler);
      }
      this.videoEl.addEventListener('webkitbeginfullscreen', this.fsHandler);
      this.videoEl.addEventListener('webkitendfullscreen', this.fsHandler);

      const bootstrapUrl = this.getAttribute('bootstrap-url');
      if (bootstrapUrl) {
        void this.controller.loadBootstrap(bootstrapUrl, this.getAttribute('channel') ?? undefined);
      }
      const webmcp = this.getAttribute('webmcp') as WebMcpMode | null;
      if (webmcp) this.controller.syncWebMcp(webmcp);

      this.dispatchEvent(
        new CustomEvent('ocme-ready', {
          detail: { version: OCME_PLAYER_VERSION },
          bubbles: true,
          composed: true
        })
      );
    }
  }

  private initShadowDom(root: ShadowRoot): void {
    const base = getBaseSheet();
    this.themeSheet = typeof CSSStyleSheet !== 'undefined' ? new CSSStyleSheet() : null;
    if (base && this.themeSheet && 'adoptedStyleSheets' in root) {
      root.adoptedStyleSheets = [base, this.themeSheet];
    }

    const screenControls = `
      <button type="button" class="btn" data-act="pip" aria-label="Picture-in-Picture" aria-pressed="false" hidden>${ICONS.pip}</button>
      <button type="button" class="btn" data-act="browser" aria-label="Fill browser" aria-pressed="false">${ICONS.browser}</button>
      <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen" aria-pressed="false">${ICONS.fullscreen}</button>
    `;
    root.innerHTML = `
      <div class="stage mode-cinema hud-visible" part="stage" tabindex="0" role="region" aria-label="OCME Media Player">
        <div class="media-frame">
          <video class="media" part="media" playsinline webkit-playsinline="true" disableremoteplayback x-webkit-airplay="deny" crossorigin="anonymous"></video>
          <img class="poster-layer" alt="" aria-hidden="true" />
          <canvas class="zap-canvas" aria-hidden="true"></canvas>
          <div class="mini-live-chip glass"><span class="live-dot"></span><span data-mini="badge">LIVE</span></div>
        </div>
        <slot name="stage-overlay"></slot>
        <div class="cast-stage" aria-hidden="true"></div>
        <div class="seek-ripple left" aria-hidden="true"><span class="seek-ripple-badge">-10s</span></div>
        <div class="seek-ripple right" aria-hidden="true"><span class="seek-ripple-badge">+10s</span></div>
        <div class="scrim-top" aria-hidden="true"></div>
        <div class="scrim-bottom" aria-hidden="true"></div>
        <div class="status-slate" role="status" aria-live="polite"></div>
        <div class="zap-osd" role="status" aria-live="polite"></div>

        <div class="hud" part="hud">
          <div class="top-whisper">
            <div class="whisper-pill glass">
              <span class="ch-num">CH 01</span>
              <span class="live-badge"><span class="live-dot"></span><span>LIVE</span></span>
              <span class="title-truncate">OCME Broadcast</span>
            </div>
            <div class="top-actions">
              <button type="button" class="btn" data-act="guide" aria-label="Channel guide">${ICONS.guide}<span class="btn-label">Channels</span></button>
              <details class="options">
                <summary class="btn" aria-label="Player options">${ICONS.more}</summary>
                <div class="options-list" part="menu">
                  <button type="button" class="btn" data-act="enable-cast" aria-live="polite" hidden></button>
                  <button type="button" class="btn" data-act="fit">${ICONS.fit} Fit / Fill</button>
                  <button type="button" class="btn" data-act="provenance">${ICONS.shield} Credits &amp; rights</button>
                  <button type="button" class="btn" data-act="palette" hidden>${ICONS.command} Commands</button>
                </div>
              </details>
            </div>
          </div>

          <div class="bottom-zone">
            <div class="bottom-capsule glass">
              <div class="now-row">
                <div class="now-meta">
                  <div class="now-title">OCME Broadcast</div>
                  <div class="now-sub">Ready</div>
                </div>
                <button type="button" class="btn btn-accent" data-act="golive" hidden>Go Live</button>
              </div>
              <div class="scrub-wrap readonly" role="progressbar" aria-label="Program progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="scrub-track"><div class="scrub-fill"></div></div>
                <div class="sprite-tip" aria-hidden="true"></div>
              </div>
              <div class="controls-row">
                <div class="controls-left">
                  <button type="button" class="btn" data-act="play" aria-label="Play" aria-pressed="false">${ICONS.play}</button>
                  <button type="button" class="btn" data-act="mute" aria-label="Mute">${ICONS.volume}</button>
                  <input class="volume-slider" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume" />
                  <span class="time-readout">LIVE</span>
                </div>
                <div class="controls-right">
                  <button type="button" class="btn" data-act="captions" aria-label="Captions" aria-pressed="false">${ICONS.captions}</button>
                  <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${ICONS.airplay}</button>
                  <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${ICONS.cast}</button>
                  ${screenControls}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mini-progress" aria-hidden="true"><div class="mini-progress-fill"></div></div>
        <div class="mini-bar" part="mini-controls">
          <div class="now-meta">
            <div class="now-title" data-mini="title">OCME Broadcast</div>
            <div class="now-sub" data-mini="sub">LIVE</div>
          </div>
          <div class="mini-actions">
            <button type="button" class="btn" data-act="guide" aria-label="Channel guide">${ICONS.guide}</button>
            <button type="button" class="btn" data-act="dismiss-mini" data-testid="ocme-mini-dismiss-btn" aria-label="Hide Live TV">${ICONS.close}</button>
          </div>
          <div class="controls-right">
            <button type="button" class="btn" data-act="play" aria-label="Play or Pause">${ICONS.play}</button>
            <button type="button" class="btn" data-act="mute" aria-label="Mute or Unmute">${ICONS.muted}</button>
            <button type="button" class="btn" data-act="airplay" hidden aria-label="AirPlay">${ICONS.airplay}</button>
            <button type="button" class="btn" data-act="cast" hidden aria-label="Cast to TV">${ICONS.cast}</button>
            ${screenControls}
            <button type="button" class="btn" data-act="expand-mini" aria-label="Expand player">${ICONS.expand}</button>
          </div>
        </div>

        <div class="audio-ui">
          <div class="audio-row">
            <img class="audio-art" data-audio="art" alt="" hidden />
            <div class="now-meta">
              <div class="now-title" data-audio="title">Creator Audio Master</div>
              <div class="now-sub" data-audio="sub">Lossless OCME Work</div>
            </div>
            <div class="eq-bars" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></div>
          </div>
          <div class="audio-scrub" role="slider" aria-label="Audio progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
            <div class="audio-scrub-track"><div class="audio-scrub-fill"></div></div>
          </div>
          <div class="controls-row">
            <div class="controls-left">
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${ICONS.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${ICONS.volume}</button>
              <button type="button" class="btn" data-act="airplay" aria-label="AirPlay" aria-pressed="false" hidden>${ICONS.airplay}</button>
              <button type="button" class="btn" data-act="cast" aria-label="Cast to TV" aria-pressed="false" hidden>${ICONS.cast}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${ICONS.shield}<span class="btn-label">Credits</span></button>
            </div>
          </div>
        </div>

        <aside class="drawer glass" part="drawer" aria-label="Guide and Provenance Drawer" aria-hidden="true" inert>
          <div class="drawer-handle" aria-hidden="true"></div>
          <div class="drawer-header">
            <div class="tabs" role="tablist">
              <button type="button" class="btn" id="tab-guide" role="tab" data-tab="guide" aria-selected="true">Guide</button>
              <button type="button" class="btn" id="tab-provenance" role="tab" data-tab="provenance" aria-selected="false">Provenance</button>
            </div>
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${ICONS.close}</button>
          </div>
          <div class="drawer-body" role="tabpanel" aria-labelledby="tab-guide"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette" aria-hidden="true" inert>
          <div class="palette-box glass">
            <div class="drawer-header">
              <strong>Command Palette</strong>
              <button type="button" class="btn" data-act="close-palette" aria-label="Close command palette">${ICONS.close}</button>
            </div>
            <input class="palette-input" type="search" placeholder="Dial channel or run command..." aria-label="Search channels and commands" />
            <div class="drawer-body palette-list"></div>
          </div>
        </div>
      </div>
      <button type="button" class="mini-restore-pill glass" data-act="restore-mini" data-testid="ocme-mini-restore-pill" aria-label="Show Live TV" hidden><span class="live-dot"></span><span>Show Live TV</span></button>
    `;

    this.stageEl = root.querySelector('.stage')!;
    this.mediaFrameEl = root.querySelector('.media-frame')!;
    this.videoEl = root.querySelector('video.media')!;
    this.zapCanvas = root.querySelector('canvas.zap-canvas')!;
    this.posterImg = root.querySelector('img.poster-layer')!;
    this.castStageEl = root.querySelector('.cast-stage')!;
    this.seekRippleLeftEl = root.querySelector('.seek-ripple.left')!;
    this.seekRippleRightEl = root.querySelector('.seek-ripple.right')!;
    this.playBtn = root.querySelector('.hud [data-act="play"]')!;
    this.muteBtn = root.querySelector('.hud [data-act="mute"]')!;
    this.volSlider = root.querySelector('.volume-slider')!;
    this.scrubWrap = root.querySelector('.scrub-wrap')!;
    this.scrubFill = root.querySelector('.scrub-fill')!;
    this.spriteTip = root.querySelector('.sprite-tip')!;
    this.timeReadout = root.querySelector('.hud .time-readout')!;
    this.chNumEl = root.querySelector('.ch-num')!;
    this.liveBadgeEl = root.querySelector('.live-badge')!;
    this.headerTitleEl = root.querySelector('.title-truncate')!;
    this.nowTitleEl = root.querySelector('.hud .now-title')!;
    this.nowSubEl = root.querySelector('.hud .now-sub')!;
    this.zapOsdEl = root.querySelector('.zap-osd')!;
    this.drawerEl = root.querySelector('.drawer')!;
    this.drawerHandleEl = root.querySelector('.drawer-handle')!;
    this.drawerBodyEl = root.querySelector('.drawer .drawer-body')!;
    this.paletteEl = root.querySelector('.palette-modal')!;
    this.paletteInputEl = root.querySelector('.palette-input')!;
    this.paletteListEl = root.querySelector('.palette-list')!;
    this.statusSlateEl = root.querySelector('.status-slate')!;
    this.menu = root.querySelector('details.options')!;
    this.miniBarEl = root.querySelector('.mini-bar')!;
    this.miniProgressFill = root.querySelector('.mini-progress-fill')!;
    this.audioUiEl = root.querySelector('.audio-ui')!;
    this.audioArtImg = root.querySelector('[data-audio="art"]')!;
    this.audioScrubWrap = root.querySelector('.audio-scrub')!;
    this.audioScrubFill = root.querySelector('.audio-scrub-fill')!;
    this.captionsBtn = root.querySelector('[data-act="captions"]')!;
    this.fitBtn = root.querySelector('[data-act="fit"]')!;
    this.guideBtn = root.querySelector('[data-act="guide"]')!;
    this.provBtn = root.querySelector('.hud [data-act="provenance"]')!;
    this.goLiveBtn = root.querySelector('[data-act="golive"]')!;
    this.miniDismissBtn = root.querySelector('[data-act="dismiss-mini"]')!;
    this.miniRestoreBtn = root.querySelector('[data-act="restore-mini"]')!;

    this.bindUiEvents(root);
    this.ambientControlsMode = normalizeAmbientControls(this.getAttribute('ambient-controls'));
    this.syncAmbientControlsClass();
    this.syncMiniDismissUi();
  }

  private bindUiEvents(root: ShadowRoot): void {
    this.stageEl.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') this.wakeHud(); });
    this.stageEl.addEventListener('focusout', () => this.scheduleHudHide(1500));
    this.menu.addEventListener('toggle', () => this.wakeHud());
    this.stageEl.addEventListener('pointermove', (e) => {
      this.lastPointerType = e.pointerType || 'mouse';
      if (e.pointerType !== 'touch') this.wakeHud();
    });
    this.stageEl.addEventListener('pointerleave', () => {
      this.pointerOverControls = false;
      this.scheduleHudHide(500);
    });
    this.stageEl.addEventListener('focusin', () => this.wakeHud());

    this.stageEl.addEventListener('pointerover', (e) => {
      const target = e.target as HTMLElement | null;
      this.pointerOverControls = Boolean(
        target?.closest('.top-whisper, .mini-bar, .bottom-capsule, .drawer, .palette-modal')
      );
      if (this.pointerOverControls) this.wakeHud();
    });
    this.stageEl.addEventListener('pointerout', (e) => {
      const rel = e.relatedTarget as HTMLElement | null;
      this.pointerOverControls = Boolean(
        rel?.closest('.top-whisper, .mini-bar, .bottom-capsule, .drawer, .palette-modal')
      );
    });

    this.stageEl.addEventListener('pointerdown', (e) => {
      this.lastPointerType = e.pointerType || 'mouse';
      if (!this.menu.contains(e.target as Node)) this.menu.open = false;
      if (e.pointerType !== 'touch' || e.target !== this.videoEl) this.wakeHud();
    });

    this.videoEl.addEventListener('click', (e) => {
      const s = this.controller?.getState();
      if (!s || s.mode === 'hero-ambient') return;
      const isTouch =
        this.lastPointerType === 'touch' ||
        (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches);
      if (s.mode === 'mini-dock' && !this.browserMode && !s.isFullscreen) {
        this.wakeHud();
        return;
      }
      if (isTouch) {
        this.handleTouchStageTap(e.clientX);
        return;
      }
      if (s.manifest?.publicMode?.disableStageClickToPlay) return;
      this.controller?.togglePlay();
    });

    root.addEventListener('click', (ev) => {
      if (ev.target === this.paletteEl) {
        this.closePalette();
        return;
      }
      const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-act], [data-tab], [data-tune], [data-peek], [data-cmd], [data-copy-did]'
      );
      if (!target || !this.controller) return;

      if (target.dataset.act === 'enable-cast') {
        const state = this.controller.getState();
        if (ev.isTrusted && canEnableSender(state)) enableSender(target as HTMLButtonElement, state.locale === 'es');
        return;
      }
      if (target.tagName === 'BUTTON' && this.menu.contains(target)) {
        this.menu.open = false;
        this.menu.querySelector('summary')?.focus();
      }
      const copyDid = target.dataset.copyDid;
      if (copyDid) {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          void navigator.clipboard
            .writeText(copyDid)
            .then(() => {
              const orig = target.textContent;
              target.textContent = 'Copied';
              setTimeout(() => {
                if (target.isConnected) target.textContent = orig;
              }, 1500);
            })
            .catch(() => {});
        }
        return;
      }

      const tab = target.dataset.tab;
      if (tab === 'guide' || tab === 'provenance') {
        this.drawerTab = tab;
        this.renderDrawer(this.controller.getState());
        return;
      }

      const tuneSlug = target.dataset.tune;
      if (tuneSlug) {
        void this.triggerZapWithCrossfade(tuneSlug);
        return;
      }

      const peekSlug = target.dataset.peek;
      if (peekSlug !== undefined) {
        void this.controller.peekChannel(peekSlug || null);
        return;
      }

      const cmd = target.dataset.cmd;
      if (cmd) {
        this.executeCommand(cmd);
        return;
      }

      switch (target.dataset.act) {
        case 'play':
          this.controller.togglePlay();
          break;
        case 'mute':
          this.controller.toggleMute();
          break;
        case 'prev':
          void this.controller.prevChannel();
          break;
        case 'next':
          void this.controller.nextChannel();
          break;
        case 'fit':
          this.controller.toggleAspectMode();
          break;
        case 'golive':
          this.controller.jumpToLiveEdge();
          break;
        case 'captions':
          this.controller.setCaptions(!this.controller.getState().captionsEnabled);
          break;
        case 'airplay':
          this.controller.promptAirPlay();
          break;
        case 'cast':
          void this.controller.promptRemotePlayback();
          break;
        case 'pip':
          void this.togglePictureInPicture();
          break;
        case 'browser':
          this.setBrowserMode(!this.browserMode);
          break;
        case 'fullscreen':
          void this.toggleFullscreen();
          break;
        case 'guide':
          this.openDrawer('guide', target);
          break;
        case 'provenance':
          this.openDrawer('provenance', this.menu.querySelector('summary')!);
          break;
        case 'close-drawer':
          this.closeDrawer();
          break;
        case 'palette':
          this.openPalette(target);
          break;
        case 'close-palette':
          this.closePalette();
          break;
        case 'expand-mini':
          this.controller.setCollapsed(false);
          this.dispatchEvent(new CustomEvent('ocme-expand', { bubbles: true, composed: true }));
          break;
        case 'dismiss-mini':
          this.setMiniDismissedState(true, true);
          break;
        case 'retry':
          void this.controller.retry();
          break;
      }
    });

    this.miniRestoreBtn.addEventListener('click', () => {
      this.setMiniDismissedState(false, true);
    });

    this.volSlider.addEventListener('input', () => {
      this.controller?.setVolume(parseFloat(this.volSlider.value));
    });

    const commitScrub = (el: HTMLElement, clientX: number) => {
      const s = this.controller?.getState();
      if (!s || !s.seekable || !s.durationSec) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      this.controller?.seek(ratio * s.durationSec);
    };

    const bindScrubber = (el: HTMLElement, fillEl: HTMLElement) => {
      el.addEventListener('pointerdown', (e) => {
        const s = this.controller?.getState();
        if (!s || !s.seekable || !s.durationSec) return;
        this.isScrubbing = true;
        el.classList.add('is-scrubbing');
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        commitScrub(el, e.clientX);
      });
      el.addEventListener('pointermove', (e) => {
        const s = this.controller?.getState();
        if (!s || !s.seekable || !s.durationSec) return;
        const rect = el.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        if (this.isScrubbing) {
          fillEl.style.width = `${ratio * 100}%`;
          this.controller?.seek(ratio * s.durationSec);
        }
        if (el === this.scrubWrap && this.sprites.length > 0) {
          const cue = findSpriteCueAt(this.sprites, ratio * s.durationSec);
          if (cue) {
            this.spriteTip.style.left = `${clampTooltipLeftPx(ratio, rect.width, cue.w, 8)}px`;
            this.spriteTip.style.width = `${cue.w}px`;
            this.spriteTip.style.height = `${cue.h}px`;
            this.spriteTip.style.backgroundImage = `url("${cue.imageUrl}")`;
            this.spriteTip.style.backgroundPosition = `-${cue.x}px -${cue.y}px`;
            this.spriteTip.classList.add('visible');
          }
        }
      });
      const finishScrub = () => {
        if (!this.isScrubbing) return;
        this.isScrubbing = false;
        el.classList.remove('is-scrubbing');
        this.scheduleHudHide(2600);
      };
      el.addEventListener('pointerup', finishScrub);
      el.addEventListener('pointercancel', finishScrub);
      el.addEventListener('keydown', (e) => {
        const s = this.controller?.getState();
        if (!s || !s.seekable) return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          e.stopPropagation();
          this.controller?.seekBy(-5);
          this.triggerSeekFeedback(-5);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          this.controller?.seekBy(5);
          this.triggerSeekFeedback(5);
        }
      });
    };

    bindScrubber(this.scrubWrap, this.scrubFill);
    bindScrubber(this.audioScrubWrap, this.audioScrubFill);

    this.scrubWrap.addEventListener('pointerleave', () => {
      this.spriteTip.classList.remove('visible');
    });

    // Mobile bottom-sheet drawer swipe-down dismiss gesture
    const onDrawerDragStart = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' && e.button !== 0) return;
      if (this.drawerBodyEl.contains(e.target as Node) && this.drawerBodyEl.scrollTop > 0) return;
      this.drawerDragStartY = e.clientY;
      this.drawerDragY = 0;
      this.drawerDragStartAt = Date.now();
      this.drawerEl.classList.add('is-dragging');
    };
    const onDrawerDragMove = (e: PointerEvent) => {
      if (this.drawerDragStartY === null) return;
      const dy = Math.max(0, e.clientY - this.drawerDragStartY);
      this.drawerDragY = dy;
      this.drawerEl.style.setProperty('--_drawer-drag-y', `${dy}px`);
    };
    const onDrawerDragEnd = () => {
      if (this.drawerDragStartY === null) return;
      const dy = this.drawerDragY;
      const elapsed = Math.max(1, Date.now() - this.drawerDragStartAt);
      const velocity = dy / elapsed;
      this.drawerDragStartY = null;
      this.drawerDragY = 0;
      this.drawerEl.classList.remove('is-dragging');
      this.drawerEl.style.removeProperty('--_drawer-drag-y');
      if (dy > 72 || velocity > 0.45) {
        this.closeDrawer();
      }
    };
    this.drawerHandleEl.addEventListener('pointerdown', onDrawerDragStart);
    this.drawerEl.querySelector('.drawer-header')?.addEventListener('pointerdown', onDrawerDragStart as EventListener);
    this.drawerEl.addEventListener('pointermove', onDrawerDragMove);
    this.drawerEl.addEventListener('pointerup', onDrawerDragEnd);
    this.drawerEl.addEventListener('pointercancel', onDrawerDragEnd);

    this.paletteInputEl.addEventListener('input', () => {
      this.paletteQuery = this.paletteInputEl.value;
      if (this.controller) this.renderPalette(this.controller.getState());
    });

    this.stageEl.addEventListener('keydown', (ev) => {
      if (!this.controller) return;
      const s = this.controller.getState();
      if (ev.key === 'Escape' && !this.drawerOpen && !this.paletteOpen) {
        if (this.browserMode || this.menu.open) {
          ev.preventDefault();
          ev.stopPropagation();
        }
        if (this.menu.open) {
          this.menu.open = false;
          this.menu.querySelector('summary')?.focus();
        } else if (this.browserMode) this.setBrowserMode(false);
        return;
      }
      if (ev.key === 'Escape' && (this.drawerOpen || this.paletteOpen)) {
        ev.stopPropagation();
      }
      if (ev.key === ' ' && (ev.target as Element)?.closest('button, summary')) return;
      const handled = handlePlayerKeydown(
        ev,
        { enabled: s.shortcutsEnabled, isCinemaMode: s.mode === 'cinema' },
        {
          togglePlay: () => this.controller?.togglePlay(),
          toggleMute: () => this.controller?.toggleMute(),
          toggleFullscreen: () => void this.toggleFullscreen(),
          toggleCaptions: () => this.controller?.setCaptions(!s.captionsEnabled),
          toggleGuide: () => {
            if (this.drawerOpen) this.closeDrawer();
            else if (!this.guideBtn.hidden) this.openDrawer('guide', this.stageEl);
          },
          togglePalette: () => {
            if (this.paletteOpen) this.closePalette();
            else if (s.config.features.commandPalette) this.openPalette(this.stageEl);
          },
          seekBy: (d) => {
            this.controller?.seekBy(d);
            if (s.seekable) this.triggerSeekFeedback(d);
          },
          adjustVolume: (d) => this.controller?.setVolume(s.volume + d),
          dialChannel: (n) => { if (s.config.features.channelSwitcher) void this.controller?.tuneChannel(n); },
          prevChannel: () => void this.controller?.prevChannel(),
          nextChannel: () => void this.controller?.nextChannel(),
          escape: () => {
            if (this.paletteOpen) this.closePalette();
            else if (this.drawerOpen) this.closeDrawer();
          }
        }
      );
      if (handled) this.wakeHud();
    });
  }

  private handleTouchStageTap(clientX: number): void {
    const s = this.controller?.getState();
    if (!s) return;
    if (!s.seekable || !s.durationSec) {
      if (this.hudVisible) this.hideHudImmediate();
      else this.wakeHud();
      return;
    }

    const rect = this.stageEl.getBoundingClientRect();
    const xRatio = (clientX - rect.left) / Math.max(1, rect.width);
    const zone: 'left' | 'right' | 'center' = xRatio < 0.35 ? 'left' : xRatio > 0.65 ? 'right' : 'center';
    const now = Date.now();

    if (zone !== 'center' && this.lastTapZone === zone && now - this.lastTapAt < 280) {
      if (this.tapTimer) {
        clearTimeout(this.tapTimer);
        this.tapTimer = null;
      }
      this.lastTapAt = now;
      const delta = zone === 'left' ? -10 : 10;
      this.controller?.seekBy(delta);
      this.triggerSeekFeedback(delta);
      return;
    }

    this.lastTapAt = now;
    this.lastTapZone = zone;
    if (this.tapTimer) clearTimeout(this.tapTimer);
    if (zone === 'center') {
      if (this.hudVisible) this.hideHudImmediate();
      else this.wakeHud();
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = null;
      if (this.hudVisible) this.hideHudImmediate();
      else this.wakeHud();
    }, 240);
  }

  private triggerSeekFeedback(deltaSec: number): void {
    if (Math.sign(this.seekBurstSec) === Math.sign(deltaSec)) {
      this.seekBurstSec += deltaSec;
    } else {
      this.seekBurstSec = deltaSec;
    }
    const targetEl = deltaSec < 0 ? this.seekRippleLeftEl : this.seekRippleRightEl;
    const otherEl = deltaSec < 0 ? this.seekRippleRightEl : this.seekRippleLeftEl;
    const badge = targetEl.querySelector('.seek-ripple-badge');
    if (badge) {
      badge.textContent = this.seekBurstSec > 0 ? `+${this.seekBurstSec}s` : `${this.seekBurstSec}s`;
    }
    otherEl.classList.remove('active');
    targetEl.classList.add('active');
    if (this.seekRippleTimer) clearTimeout(this.seekRippleTimer);
    this.seekRippleTimer = setTimeout(() => {
      this.seekBurstSec = 0;
      this.seekRippleLeftEl.classList.remove('active');
      this.seekRippleRightEl.classList.remove('active');
    }, 750);
  }

  private async triggerZapWithCrossfade(slug: string): Promise<void> {
    try {
      if (this.videoEl.videoWidth > 0 && this.videoEl.videoHeight > 0) {
        this.zapCanvas.width = Math.min(640, this.videoEl.videoWidth);
        this.zapCanvas.height = Math.min(360, this.videoEl.videoHeight);
        const ctx = this.zapCanvas.getContext('2d');
        ctx?.drawImage(this.videoEl, 0, 0, this.zapCanvas.width, this.zapCanvas.height);
        this.zapCanvas.classList.add('visible');
      }
    } catch {
      // Cross-origin tainted frame cleanly skips canvas capture and uses poster crossfade
    }
    if (this.zapFadeTimer) clearTimeout(this.zapFadeTimer);
    this.zapFadeTimer = setTimeout(() => {
      this.zapCanvas.classList.remove('visible');
    }, 1500);
    if (this.drawerOpen) this.closeDrawer();
    if (this.controller?.getState().config.features.channelSwitcher) await this.controller.tuneChannel(slug);
  }

  private wakeHud(): void {
    this.hudVisible = true;
    this.stageEl.classList.add('hud-visible');
    this.stageEl.classList.remove('cursor-hidden');
    this.scheduleHudHide(this.controller?.getState().mode === 'mini-dock' ? 1600 : 2400);
  }

  private hideHudImmediate(): void {
    const s = this.controller?.getState();
    if (!s || !s.isPlaying || this.drawerOpen || this.paletteOpen) return;
    if (this.hudHideTimer) clearTimeout(this.hudHideTimer);
    this.hudVisible = false;
    this.stageEl.classList.remove('hud-visible');
    if (s.mode === 'cinema' || s.isFullscreen) {
      this.stageEl.classList.add('cursor-hidden');
    }
  }

  private scheduleHudHide(delayMs: number): void {
    if (this.hudHideTimer) clearTimeout(this.hudHideTimer);
    this.hudHideTimer = setTimeout(() => {
      const s = this.controller?.getState();
      if (!s) return;
      const activeEl = this.shadowRoot?.activeElement as HTMLElement | null;
      const focusedControl = Boolean(
        activeEl &&
          activeEl !== this.stageEl &&
          activeEl !== this.videoEl &&
          (activeEl.tagName === 'INPUT' ||
            activeEl.matches?.(':focus-visible'))
      );
      if (
        !s.isPlaying ||
        this.drawerOpen ||
        this.paletteOpen ||
        (this.pointerOverControls && this.lastPointerType !== 'touch') ||
        this.isScrubbing ||
        s.error ||
        focusedControl ||
        this.menu.open ||
        s.mode === 'audio-card' ||
        s.mode === 'hero-ambient'
      ) {
        return;
      }
      this.hudVisible = false;
      this.stageEl.classList.remove('hud-visible');
      if (s.mode === 'cinema' || s.isFullscreen) {
        this.stageEl.classList.add('cursor-hidden');
      }
    }, delayMs);
  }

  private openDrawer(tab: 'guide' | 'provenance', trigger: HTMLElement): void {
    this.lastFocusedBeforeModal = trigger;
    this.drawerTab = tab;
    this.drawerOpen = true;
    this.drawerEl.inert = false;
    this.drawerEl.classList.add('open');
    this.drawerEl.setAttribute('aria-hidden', 'false');
    this.wakeHud();
    if (this.controller) this.renderDrawer(this.controller.getState());
    this.drawerEl.querySelector<HTMLElement>('[data-act="close-drawer"]')?.focus();
  }

  private closeDrawer(): void {
    this.drawerOpen = false;
    this.drawerEl.classList.remove('open');
    this.drawerEl.setAttribute('aria-hidden', 'true');
    this.drawerEl.inert = true;
    this.lastFocusedBeforeModal?.focus();
    this.lastFocusedBeforeModal = null;
  }

  private openPalette(trigger: HTMLElement): void {
    if (this.controller?.getState().mode !== 'cinema') return;
    this.lastFocusedBeforeModal = trigger;
    this.paletteOpen = true;
    this.paletteQuery = '';
    this.paletteInputEl.value = '';
    this.paletteEl.inert = false;
    this.paletteEl.classList.add('open');
    this.paletteEl.setAttribute('aria-hidden', 'false');
    this.renderPalette(this.controller.getState());
    this.paletteInputEl.focus();
  }

  private closePalette(): void {
    this.paletteOpen = false;
    this.paletteEl.classList.remove('open');
    this.paletteEl.setAttribute('aria-hidden', 'true');
    this.paletteEl.inert = true;
    this.lastFocusedBeforeModal?.focus();
    this.lastFocusedBeforeModal = null;
  }

  private executeCommand(cmd: string): void {
    this.closePalette();
    if (!this.controller) return;
    if (cmd.startsWith('tune:')) {
      void this.triggerZapWithCrossfade(cmd.slice(5));
    } else if (cmd === 'toggle-shortcuts') {
      this.controller.setShortcutsEnabled(!this.controller.getState().shortcutsEnabled);
    } else if (cmd === 'toggle-aspect') {
      this.controller.toggleAspectMode();
    } else if (cmd === 'provenance') {
      this.openDrawer('provenance', this.provBtn);
    }
  }

  private canUsePip(s: OcmePlayerState): boolean {
    return s.pipSupported && s.config.features.pip && !s.config.killSwitch.global &&
      !s.error && !!s.manifest && s.manifest.publicMode?.allowPip !== false;
  }

  private async togglePictureInPicture(): Promise<void> {
    if (this.pipWindow) {
      this.pipWindow.close();
      return;
    }
    const controller = this.controller;
    if (!controller) return;
    const s = controller.getState();
    if (!this.canUsePip(s)) return;
    const stillAllowed = () => this.isConnected && this.controller === controller &&
      controller.getState().manifest === s.manifest && this.canUsePip(controller.getState());

    // Document PiP strictly gated to top-level context (throws DOMException inside iframes)
    const docPip = (
      window as unknown as {
        documentPictureInPicture?: {
          window: Window | null;
          requestWindow(opts: { width: number; height: number }): Promise<Window>;
        };
      }
    ).documentPictureInPicture;

    if (window.top === window && docPip && !s.isInPip) {
      let pipWin: Window | undefined;
      try {
        pipWin = await docPip.requestWindow({ width: 420, height: 240 });
        // The host, source or permissions may have changed during the request.
        if (!stillAllowed()) {
          pipWin.close();
          return;
        }
        if ('CSSStyleSheet' in pipWin) {
          const sheet = new (pipWin as unknown as { CSSStyleSheet: typeof CSSStyleSheet }).CSSStyleSheet();
          sheet.replaceSync('body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }');
          pipWin.document.adoptedStyleSheets = [sheet];
        }
        pipWin.document.body.append(this.videoEl);
        this.pipWindow = pipWin;
        pipWin.addEventListener(
          'pagehide',
          () => {
            if (this.pipWindow !== pipWin) return;
            this.pipWindow = null;
            this.mediaFrameEl.prepend(this.videoEl);
            controller.setPipState(false);
          },
          { once: true }
        );
        controller.setPipState(true);
        return;
      } catch {
        pipWin?.close();
        // Fall through to standard video PiP if the original source is still current.
      }
    }

    if (stillAllowed()) await controller.togglePictureInPicture();
  }

  private syncFullscreenState(): void {
    if (typeof document === 'undefined') return;
    const docFs =
      document.fullscreenElement ||
      (document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement;
    const vidFs = Boolean(
      (this.videoEl as HTMLVideoElement & { webkitDisplayingFullscreen?: boolean })
        ?.webkitDisplayingFullscreen
    );
    const active = Boolean(docFs === this || docFs === this.stageEl || vidFs);
    this.controller?.setFullscreenState(active);
    if (!active && typeof screen !== 'undefined' && 'orientation' in screen) {
      try {
        (screen.orientation as ScreenOrientation & { unlock?: () => void }).unlock?.();
      } catch {
        // ignore
      }
    }
  }

  // Use the top layer without moving or re-creating the media element.
  setBrowserMode(enabled: boolean): void {
    if (enabled === this.browserMode || !this.stageEl || this.controller?.getState().isFullscreen) return;
    const stage = this.stageEl;
    if (enabled) {
      this.previousFocus = this.shadowRoot?.activeElement as HTMLElement ?? undefined;
      if (typeof stage.showPopover === 'function') {
        stage.popover = 'manual';
        try { stage.showPopover(); } catch { stage.removeAttribute('popover'); }
      }
    } else {
      if (stage.hasAttribute('popover') && stage.isConnected) stage.hidePopover();
      stage.removeAttribute('popover');
    }
    this.browserMode = enabled;
    stage.classList.toggle('browser-mode', enabled);
    if (this.controller) this.renderState(this.controller.getState());
    (enabled ? stage : this.previousFocus ?? stage).focus({ preventScroll: true });
    this.wakeHud();
    this.dispatchEvent(new CustomEvent('ocme-browser-mode', { detail: { enabled }, bubbles: true, composed: true }));
  }

  async toggleFullscreen(): Promise<void> {
    if (this.browserMode) this.setBrowserMode(false);
    if (typeof document === 'undefined') return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const host = this as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
    const vid = this.videoEl as HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
      webkitExitFullscreen?: () => void;
      webkitDisplayingFullscreen?: boolean;
    };
    const active = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement || vid?.webkitDisplayingFullscreen);
    if (active) {
      if (doc.fullscreenElement && doc.exitFullscreen) {
        await doc.exitFullscreen().catch(() => {});
      } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
        await Promise.resolve(doc.webkitExitFullscreen()).catch(() => {});
      } else if (vid?.webkitDisplayingFullscreen && vid.webkitExitFullscreen) {
        vid.webkitExitFullscreen();
      }
      return;
    }

    let entered = false;
    if (typeof host.requestFullscreen === 'function') {
      try {
        await host.requestFullscreen();
        entered = true;
      } catch {
        // Fall back to vendor / iOS video fullscreen
      }
    }
    if (!entered && typeof host.webkitRequestFullscreen === 'function') {
      try {
        await Promise.resolve(host.webkitRequestFullscreen());
        entered = true;
      } catch {
        // ignore
      }
    }
    if (!entered && typeof vid?.webkitEnterFullscreen === 'function') {
      try {
        vid.webkitEnterFullscreen();
        entered = true;
      } catch {
        // ignore
      }
    }
    if (
      entered &&
      typeof navigator !== 'undefined' &&
      navigator.maxTouchPoints > 0 &&
      (this.videoEl.videoWidth || 16) >= (this.videoEl.videoHeight || 9) &&
      typeof screen !== 'undefined'
    ) {
      try {
        await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.(
          'landscape'
        );
      } catch {
        // Orientation lock unsupported outside installed PWA/Android Chrome
      }
    }
  }

  private renderState(s: OcmePlayerState): void {
    if (!this.stageEl) return;

    // Update constructed theme stylesheet (zero inline style attributes, CSP style-src 'self' safe)
    const skinKey = `${s.skin.id}:${s.skin.core.palette.accent}:${s.skin.core.palette.panelBg}`;
    if (this.themeSheet && skinKey !== this.lastSkinKey) {
      this.themeSheet.replaceSync(buildThemeCssText(s.skin));
      this.lastSkinKey = skinKey;
    }

    // Surface mode + aspect + choreography classes (classList.toggle preserves .cursor-hidden)
    const modes: PlayerSurfaceMode[] = ['cinema', 'hero-ambient', 'embed', 'mini-dock', 'audio-card'];
    const viewing = s.mode === 'mini-dock' && (this.browserMode || s.isFullscreen) ? 'cinema' : s.mode;
    for (const m of modes) this.stageEl.classList.toggle(`mode-${m}`, viewing === m);
    if (s.isPlaying !== this.stageEl.classList.contains('is-playing')) this.wakeHud();
    this.syncAmbientControlsClass();
    this.stageEl.classList.toggle('aspect-cover', s.aspectMode === 'cover');
    this.stageEl.classList.toggle('hud-visible', this.hudVisible);
    this.stageEl.classList.toggle('is-playing', s.isPlaying);
    this.stageEl.classList.toggle('is-fullscreen', s.isFullscreen);
    this.stageEl.classList.toggle('is-casting', s.castState === 'connected');
    this.stageEl.classList.toggle('is-collapsed', s.mode === 'mini-dock' && s.collapsed);
    if (s.mode === 'mini-dock') {
      const attrVal = s.collapsed ? 'true' : 'false';
      if (this.getAttribute('collapsed') !== attrVal) {
        this.setAttribute('collapsed', attrVal);
      }
    }
    this.syncMiniDismissUi();

    // Zap canvas clears on playing
    if (s.isPlaying) {
      this.zapCanvas.classList.remove('visible');
    }

    const labels = this.controller!.getLabels();
    const chNum = s.activeChannel?.displayNumber || (s.manifest?.channelNumber ? `CH ${String(s.manifest.channelNumber).padStart(2, '0')}` : 'OCME');
    const title = s.manifest?.epg?.nowPlaying?.title || s.manifest?.title || 'OCME Broadcast';
    const sub =
      s.manifest?.epg?.nowPlaying?.creatorName ||
      s.activeChannel?.name ||
      s.manifest?.subtitle ||
      'Open Commercial Media Ecosystem';

    this.chNumEl.textContent = chNum;
    this.liveBadgeEl.hidden = !s.isLive;
    this.headerTitleEl.textContent = s.zapBanner?.title || title;
    this.chNumEl.hidden = chNum === 'OCME';
    this.nowTitleEl.textContent = title;
    this.nowSubEl.textContent = s.liveLagSec > 0 && s.isLive ? `${sub} · ${s.liveLagSec}s behind edge` : sub;

    // Poster fallback (validate attribute URL via SSRF + raster-only guard)
    const allowLocalDev =
      this.hasAttribute('allow-local-dev') && this.getAttribute('allow-local-dev') !== 'false';
    const rawPosterAttr = this.getAttribute('poster');
    const safePosterAttr =
      rawPosterAttr && isSafeRasterUrl(rawPosterAttr, allowLocalDev)
        ? normalizeHttpsUrl(rawPosterAttr, { allowLocalDev })
        : null;
    const poster = s.manifest?.posterUrl || safePosterAttr;
    if (poster && !s.isPlaying) {
      if (this.posterImg.src !== poster) this.posterImg.src = poster;
      this.posterImg.classList.add('visible');
    } else {
      this.posterImg.classList.remove('visible');
    }

    // Active AirPlay / Remote Playback / Chromecast Ambient Stage
    const isCasting = s.castState === 'connected' && s.remoteTargetKind !== 'none';
    const castBadgeText =
      s.remoteTargetKind === 'airplay'
        ? labels.playingOnAirplay
        : s.remoteDeviceName
          ? `${labels.playingOnCast}: ${s.remoteDeviceName}`
          : labels.playingOnCast;
    const castKey = `${isCasting}:${s.remoteTargetKind}:${title}:${sub}:${castBadgeText}`;
    if (castKey !== this.lastCastKey) {
      this.lastCastKey = castKey;
      if (isCasting) {
        const switchAct = s.remoteTargetKind === 'airplay' ? 'airplay' : 'cast';
        const castIcon = s.remoteTargetKind === 'airplay' ? ICONS.airplay : ICONS.cast;
        this.castStageEl.innerHTML = `
          <div class="cast-card glass">
            ${castIcon}
            <div class="cast-pill"><span class="live-dot"></span><span>${escapeHtml(castBadgeText)}</span></div>
            <strong class="slate-title">${escapeHtml(title)}</strong>
            <p class="slate-msg">${escapeHtml(sub)}</p>
            <button type="button" class="btn btn-accent" data-act="${switchAct}">${escapeHtml(labels.switchDevice)}</button>
          </div>
        `;
        this.castStageEl.classList.add('visible');
        this.castStageEl.setAttribute('aria-hidden', 'false');
      } else {
        this.castStageEl.classList.remove('visible');
        this.castStageEl.setAttribute('aria-hidden', 'true');
      }
    }

    // Play/Mute state & ARIA (cached so 4Hz timeupdate never destroys button focus/hover transitions)
    const playKey = `${s.isPlaying}:${s.locale}`;
    if (playKey !== this.lastPlayKey) {
      this.lastPlayKey = playKey;
      this.playBtn.innerHTML = s.isPlaying ? ICONS.pause : ICONS.play;
      this.playBtn.setAttribute('aria-label', s.isPlaying ? labels.pause : labels.play);
      this.playBtn.setAttribute('aria-pressed', String(s.isPlaying));
      const miniPlay = this.miniBarEl.querySelector('[data-act="play"]');
      const audPlay = this.audioUiEl.querySelector('[data-act="play"]');
      if (miniPlay) {
        miniPlay.innerHTML = s.isPlaying ? ICONS.pause : ICONS.play;
        miniPlay.setAttribute('aria-label', s.isPlaying ? labels.pause : labels.play);
      }
      if (audPlay) {
        audPlay.innerHTML = s.isPlaying ? ICONS.pause : ICONS.play;
        audPlay.setAttribute('aria-label', s.isPlaying ? labels.pause : labels.play);
      }
    }

    const muteKey = `${s.muted}:${s.locale}:${s.mode}`;
    if (muteKey !== this.lastMuteKey) {
      this.lastMuteKey = muteKey;
      const muteIcon = s.muted ? ICONS.muted : ICONS.volume;
      const muteLabel = s.muted ? labels.unmute : labels.mute;
      this.muteBtn.innerHTML =
        s.mode === 'hero-ambient'
          ? `${muteIcon}<span class="ambient-mute-label">${escapeHtml(muteLabel)}</span>`
          : muteIcon;
      this.muteBtn.setAttribute('aria-label', muteLabel);
      const miniMute = this.miniBarEl.querySelector('[data-act="mute"]');
      const audMute = this.audioUiEl.querySelector('[data-act="mute"]');
      if (miniMute) {
        miniMute.innerHTML = muteIcon;
        miniMute.setAttribute('aria-label', muteLabel);
      }
      if (audMute) {
        audMute.innerHTML = muteIcon;
        audMute.setAttribute('aria-label', muteLabel);
      }
    }
    // CAF routes sound to the receiver. A local volume gesture cannot control it.
    const receiverAudio = isCasting && s.remoteTargetKind === 'chromecast';
    this.volSlider.hidden = receiverAudio;
    for (const btn of this.shadowRoot!.querySelectorAll<HTMLElement>('[data-act="mute"]')) {
      btn.hidden = receiverAudio;
    }
    this.volSlider.value = String(s.muted ? 0 : s.volume);

    // Mini & Audio cards
    const miniBadge = this.mediaFrameEl.querySelector('[data-mini="badge"]');
    const miniTitle = this.miniBarEl.querySelector('[data-mini="title"]');
    const miniSub = this.miniBarEl.querySelector('[data-mini="sub"]');
    if (miniBadge) miniBadge.textContent = `${chNum} · ${s.isLive ? labels.live : labels.vod}`;
    if (miniTitle) miniTitle.textContent = title;
    if (miniSub) miniSub.textContent = `${chNum} · ${s.isLive ? labels.live : fmtSec(s.currentTimeSec)}`;

    const audTitle = this.audioUiEl.querySelector('[data-audio="title"]');
    const audSub = this.audioUiEl.querySelector('[data-audio="sub"]');
    const audTime = this.audioUiEl.querySelector('[data-audio="time"]');
    if (audTitle) audTitle.textContent = title;
    if (audSub) audSub.textContent = sub;
    if (audTime) audTime.textContent = `${fmtSec(s.currentTimeSec)} / ${fmtSec(s.durationSec)}`;
    if (poster) {
      if (this.audioArtImg.src !== poster) this.audioArtImg.src = poster;
      this.audioArtImg.hidden = false;
    } else {
      this.audioArtImg.hidden = true;
    }

    // Progress bar: read-only progressbar for live streams, interactive focusable slider for VoD
    const program = s.manifest?.epg?.nowPlaying;
    const hasWindow = Boolean(program?.startTimeMs && program.endTimeMs && program.endTimeMs > program.startTimeMs);
    const canSeek = s.seekable && s.durationSec > 0;
    this.timeReadout.hidden = !canSeek;
    this.scrubWrap.hidden = !canSeek && !hasWindow;
    this.miniProgressFill.parentElement!.hidden = !canSeek && !hasWindow;
    let barPct = 0;
    if (s.seekable && s.durationSec > 0) {
      barPct = Math.max(0, Math.min(100, (s.currentTimeSec / s.durationSec) * 100));
      this.scrubWrap.classList.remove('readonly');
      this.scrubWrap.setAttribute('role', 'slider');
      this.scrubWrap.setAttribute('tabindex', '0');
      this.scrubWrap.setAttribute('aria-valuenow', String(Math.round(barPct)));
      this.scrubWrap.setAttribute('aria-valuetext', `${fmtSec(s.currentTimeSec)} of ${fmtSec(s.durationSec)}`);
      if (!this.isScrubbing) this.scrubFill.style.width = `${barPct}%`;
      this.audioScrubFill.style.width = `${barPct}%`;
      this.audioScrubWrap.setAttribute('aria-valuenow', String(Math.round(barPct)));
      this.timeReadout.textContent = `${fmtSec(s.currentTimeSec)} / ${fmtSec(s.durationSec)}`;
    } else {
      this.scrubWrap.classList.add('readonly');
      this.scrubWrap.setAttribute('role', 'progressbar');
      this.scrubWrap.removeAttribute('tabindex');
      const slot = s.manifest?.epg?.nowPlaying;
      barPct = 100;
      if (slot?.startTimeMs && slot?.endTimeMs && slot.endTimeMs > slot.startTimeMs) {
        barPct = Math.max(
          0,
          Math.min(100, ((Date.now() - slot.startTimeMs) / (slot.endTimeMs - slot.startTimeMs)) * 100)
        );
      }
      this.scrubWrap.setAttribute('aria-valuenow', String(Math.round(barPct)));
      this.scrubFill.style.width = `${barPct}%`;
      this.audioScrubFill.style.width = `${barPct}%`;
      this.timeReadout.textContent = s.isLive ? labels.live : '0:00';
    }
    this.miniProgressFill.style.width = `${barPct}%`;

    this.goLiveBtn.hidden = !(s.isLive && s.liveLagSec > 18 && !s.zapBanner && s.isPlaying);
    this.goLiveBtn.textContent = labels.goLive;

    // Zero-dead-button AirPlay / Cast / Fullscreen / Feature gates
    const canSend = s.manifest?.authStrategy === 'public' && !s.error;
    const showAirPlay = canSend && s.airplayAvailable && s.config.features.airplay;
    const sender = this.menu.querySelector<HTMLButtonElement>('[data-act="enable-cast"]')!;
    sender.hidden = s.remoteAvailable || !canEnableSender(s);
    if (!sender.hidden && !sender.textContent) {
      sender.textContent = s.locale === 'es' ? 'Activar Google Cast' : 'Enable Google Cast';
    }
    const showCast = canSend && !showAirPlay && s.remoteAvailable && s.config.features.cast;
    this.shadowRoot?.querySelectorAll<HTMLElement>('[data-act="airplay"]').forEach((btn) => {
      btn.hidden = !showAirPlay;
      const isApActive = s.castState === 'connected' && s.remoteTargetKind === 'airplay';
      btn.classList.toggle('is-active', isApActive);
      btn.setAttribute('aria-pressed', String(isApActive));
      btn.setAttribute('aria-label', labels.airplay);
    });
    this.shadowRoot?.querySelectorAll<HTMLElement>('[data-act="cast"]').forEach((btn) => {
      btn.hidden = !showCast;
      const isCastActive = s.castState === 'connected' && s.remoteTargetKind !== 'airplay';
      btn.classList.toggle('is-active', isCastActive);
      btn.setAttribute('aria-pressed', String(isCastActive));
      btn.setAttribute('aria-label', isCastActive && s.remoteTargetKind === 'chromecast' ? (s.locale === 'es' ? 'Reproducir aquí' : 'Play here') : labels.cast);
    });

    const es = s.locale === 'es';
    const canPip = this.canUsePip(s);
    for (const btn of this.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-act="pip"]')) {
      btn.hidden = !canPip;
      btn.setAttribute('aria-label', labels.pip);
      btn.setAttribute('aria-pressed', String(s.isInPip));
      btn.classList.toggle('is-active', s.isInPip);
      btn.title = labels.pip;
    }
    for (const btn of this.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-act="browser"]')) {
      btn.hidden = s.isFullscreen;
      btn.setAttribute('aria-pressed', String(this.browserMode));
      btn.setAttribute('aria-label', this.browserMode ? (es ? 'Restaurar tamaño' : 'Restore size') : (es ? 'Llenar ventana' : 'Fill browser'));
    }
    for (const btn of this.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-act="fullscreen"]')) {
      btn.setAttribute('aria-label', s.isFullscreen ? labels.exitFullscreen : labels.fullscreen);
      if (btn.getAttribute('aria-pressed') !== String(s.isFullscreen)) {
        btn.innerHTML = s.isFullscreen ? ICONS.exitFullscreen : ICONS.fullscreen;
        btn.setAttribute('aria-pressed', String(s.isFullscreen));
      }
    }

    const guide = s.config.features.channelSwitcher && s.channels.some(ch => ch.slug);
    if (this.drawerOpen && (this.drawerTab === 'guide' ? !guide : !s.config.features.provenanceDrawer)) {
      this.closeDrawer();
    }
    if (this.paletteOpen && !s.config.features.commandPalette) this.closePalette();
    for (const btn of this.shadowRoot!.querySelectorAll<HTMLElement>('[data-act="guide"], [data-tab="guide"]')) {
      btn.hidden = !guide;
      const text = btn.querySelector('.btn-label');
      if (text) text.textContent = es ? 'Canales' : 'Channels';
      if (!btn.dataset.tab) btn.setAttribute('aria-label', es ? 'Canales' : 'Channels');
    }
    this.shadowRoot!.querySelector<HTMLElement>('[data-tab="provenance"]')!.hidden = !s.config.features.provenanceDrawer;
    this.fitBtn.lastChild!.textContent = s.aspectMode === 'cover' ? (es ? ' Ajustar' : ' Fit to frame') : (es ? ' Rellenar' : ' Fill frame');
    this.captionsBtn.classList.toggle('is-active', s.captionsEnabled);
    this.captionsBtn.setAttribute('aria-pressed', String(s.captionsEnabled));
    this.captionsBtn.setAttribute('aria-label', labels.captions);
    this.provBtn.hidden = !s.config.features.provenanceDrawer;
    const paletteBtn = this.shadowRoot?.querySelector<HTMLElement>('[data-act="palette"]');
    if (paletteBtn) paletteBtn.hidden = !(s.mode === 'cinema' && s.config.features.commandPalette);

    // Captions & Sprites
    this.syncCaptionsAndSprites(s);

    // The header already shows the current channel. Announce a tune once
    // without covering the picture with a second copy of the programme.
    const announcement = s.zapBanner
      ? [s.zapBanner.displayNumber, s.zapBanner.title, s.zapBanner.subtitle].filter(Boolean).join(' · ')
      : '';
    if (announcement !== this.lastZapKey) {
      this.lastZapKey = announcement;
      this.zapOsdEl.textContent = announcement;
      if (announcement) this.wakeHud();
    }

    // Status slate (offline / coming_soon / preparing / fatal error; cached)
    const st = s.manifest?.status;
    const isSlate = Boolean(s.error?.fatal || st === 'offline' || st === 'coming_soon' || st === 'preparing');
    const slateMsg = s.error?.fatal
      ? s.error.message
      : st === 'coming_soon'
        ? labels.comingSoonMessage
        : st === 'preparing'
          ? labels.preparingMessage
          : labels.offlineMessage;
    const slateKey = isSlate ? `${chNum}:${title}:${slateMsg}:${Boolean(s.error?.fatal)}` : '';
    if (slateKey !== this.lastSlateKey) {
      this.lastSlateKey = slateKey;
      if (isSlate) {
        this.statusSlateEl.innerHTML = `
          <span class="ch-num">${escapeHtml(chNum)}</span>
          <strong class="slate-title">${escapeHtml(title)}</strong>
          <p class="slate-msg">${escapeHtml(slateMsg)}</p>
          ${s.error?.fatal ? `<button type="button" class="btn btn-accent" data-act="retry">${escapeHtml(labels.retry)}</button>` : ''}
        `;
        this.statusSlateEl.classList.add('visible');
      } else {
        this.statusSlateEl.classList.remove('visible');
      }
    }

    if (this.drawerOpen) this.renderDrawer(s);

    const timeKey = `${Math.floor(s.currentTimeSec * 4)}:${Math.floor(s.durationSec)}`;
    if (timeKey !== this.lastRenderedTimeKey) {
      this.lastRenderedTimeKey = timeKey;
      this.dispatchEvent(
        new CustomEvent('ocme-timeupdate', {
          detail: { currentTimeSec: s.currentTimeSec, durationSec: s.durationSec },
          bubbles: true,
          composed: true
        })
      );
    }

    const stateKey = `${s.isBuffering}:${s.captionsEnabled}:${s.isPlaying}:${s.muted}:${s.activeChannel?.slug}:${s.error?.code}:${s.castState}:${s.isFullscreen}:${s.isInPip}:${s.collapsed}`;
    if (stateKey !== this.lastRenderedStateKey) {
      this.lastRenderedStateKey = stateKey;
      this.dispatchEvent(new CustomEvent('ocme-state', { detail: s, bubbles: true, composed: true }));
    }
  }

  private syncCaptionsAndSprites(s: OcmePlayerState): void {
    const capList = s.manifest?.captions ?? [];
    const capKey = JSON.stringify(capList);
    if (capKey !== this.loadedCaptionsKey) {
      this.loadedCaptionsKey = capKey;
      this.videoEl.querySelectorAll('track').forEach((t) => t.remove());
      for (const cap of capList) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.src = cap.src;
        track.srclang = cap.srclang;
        track.label = cap.label;
        if (cap.default) track.default = true;
        this.videoEl.appendChild(track);
      }
      this.captionsBtn.hidden = capList.length === 0;
    }

    const vttUrl = s.manifest?.spriteVttUrl ?? '';
    if (vttUrl !== this.loadedSpriteUrl) {
      this.loadedSpriteUrl = vttUrl;
      this.sprites = [];
      if (vttUrl) {
        const allowLocalDev =
          this.hasAttribute('allow-local-dev') && this.getAttribute('allow-local-dev') !== 'false';
        const safe = normalizeHttpsUrl(vttUrl, { allowLocalDev });
        if (safe) {
          void fetch(safe)
            .then((r) => (r.ok ? r.text() : ''))
            .then((txt) => {
              if (txt) this.sprites = parseSpriteVtt(txt, safe);
            })
            .catch(() => {});
        }
      }
    }
  }

  private c2paLabel(state: C2paVerificationState): string {
    const l = this.controller!.getLabels();
    if (state === 'verified_cryptographic') return l.c2paVerified;
    if (state === 'registry_attested') return l.registryAttested;
    if (state === 'self_asserted_unverified') return l.selfAsserted;
    if (state === 'failed') return l.c2paFailed;
    return '';
  }

  private renderDrawer(s: OcmePlayerState): void {
    const labels = this.controller!.getLabels();
    const drawerKey = [
      this.drawerTab,
      s.locale,
      s.activeChannel?.id ?? '',
      s.peekingChannel?.id ?? '',
      s.peekingManifest?.epg?.nowPlaying?.title ?? '',
      s.channels.map((c) => `${c.id}:${c.directoryVisibility}`).join(','),
      s.manifest?.provenance?.c2paVerificationState ?? 'none',
      s.manifest?.provenance?.contentDid ?? '',
      s.manifest?.provenance?.broadcasterDid ?? '',
      s.manifest?.provenance?.splits?.map((x) => `${x.name}:${x.shareBps}`).join(',') ?? ''
    ].join('|');
    if (drawerKey === this.lastDrawerKey) return;
    this.lastDrawerKey = drawerKey;

    const tabs = this.drawerEl.querySelectorAll<HTMLButtonElement>('[data-tab]');
    tabs.forEach((btn) => {
      const active = btn.dataset.tab === this.drawerTab;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('btn-accent', active);
    });
    this.drawerBodyEl.setAttribute('aria-labelledby', `tab-${this.drawerTab}`);

    if (this.drawerTab === 'guide') {
      const peeking = s.peekingChannel;
      const peekManifest = s.peekingManifest;
      const peekBox = peeking
        ? `<div class="ch-row active peek-card">
             <div class="peek-banner">${escapeHtml(labels.peekingNotice)}</div>
             <strong>${escapeHtml(peeking.displayNumber)} · ${escapeHtml(peeking.name)}</strong>
             <span class="peek-sub">${escapeHtml(peekManifest?.epg?.nowPlaying?.title || peeking.tagline)}</span>
             <div class="peek-actions">
               ${isPlayableChannel(peeking) && peeking.slug ? `<button type="button" class="btn btn-accent" data-tune="${escapeHtml(peeking.slug)}">${escapeHtml(labels.tuneNow)}</button>` : ''}
               <button type="button" class="btn" data-peek="">${escapeHtml(labels.returnToPlaying)}</button>
             </div>
           </div>`
        : '';

      const rows = s.channels
        .map((ch) => {
          const active = ch.id === s.activeChannel?.id;
          const playable = isPlayableChannel(ch);
          return `<div class="ch-row ${active ? 'active' : ''}">
            <div class="ch-info">
              <div class="ch-num">${escapeHtml(ch.displayNumber)}${!playable ? ' · COMING SOON' : ''}</div>
              <div class="ch-name">${escapeHtml(ch.name)}</div>
              <div class="ch-tag">${escapeHtml(ch.tagline)}</div>
            </div>
            <div class="ch-btns">
              ${ch.slug ? `<button type="button" class="btn" data-peek="${escapeHtml(ch.slug)}">Peek</button>` : ''}
              ${playable && ch.slug ? `<button type="button" class="btn btn-accent" data-tune="${escapeHtml(ch.slug)}">Tune</button>` : ''}
            </div>
          </div>`;
        })
        .join('');

      this.drawerBodyEl.innerHTML = peekBox + (rows || '<p class="empty-msg">No channels loaded yet.</p>');
      return;
    }

    // Provenance & 10,000-bps Split Sheet (Locked non-themeable trust chrome)
    const prov = s.manifest?.provenance;
    const c2paState = prov?.c2paVerificationState ?? 'none';
    const badgeText = this.c2paLabel(c2paState);
    const splitsHtml =
      prov?.splits && prov.splits.length > 0
        ? prov.splits
            .map(
              (sp) => `<div class="split-row">
                <span>${escapeHtml(sp.name)} (${escapeHtml(sp.role)}${sp.rightsSide ? ` · ${escapeHtml(sp.rightsSide)}` : ''})</span>
                <strong>${(sp.shareBps / 100).toFixed(2)}% (${sp.shareBps} bps)</strong>
              </div>`
            )
            .join('')
        : `<div class="trust-empty">Split state: ${escapeHtml(prov?.splitState ?? 'dynamic')}</div>`;

    const showrunnerHtml = prov?.showrunner
      ? `<div class="trust-sr">Showrunner: ${
          prov.showrunner.url
            ? `<a class="trust-link" href="${escapeHtml(prov.showrunner.url)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(prov.showrunner.name)}</a>`
            : escapeHtml(prov.showrunner.name)
        }</div>`
      : '';

    const didEntries = [
      { label: 'Content DID', did: prov?.contentDid },
      { label: 'Broadcaster DID', did: prov?.broadcasterDid }
    ].filter((entry): entry is { label: string; did: string } => isValidOcmeDid(entry.did));

    const didsHtml =
      didEntries.length > 0
        ? `<div class="trust-did-list">${didEntries
            .map(
              (entry) => `<div class="trust-did-row">
                <div class="trust-did-head">
                  <span class="trust-did-label">${escapeHtml(entry.label)}</span>
                  <div class="trust-did-actions">
                    <button type="button" class="trust-did-btn" data-copy-did="${escapeHtml(entry.did)}" aria-label="Copy ${escapeHtml(entry.label)}">Copy DID</button>
                    <a class="trust-link trust-verify-link" href="https://ocmeco.org/verify?did=${encodeURIComponent(entry.did)}" target="_blank" rel="noopener noreferrer nofollow">Verify</a>
                  </div>
                </div>
                <code class="trust-did-val">${escapeHtml(entry.did)}</code>
              </div>`
            )
            .join('')}</div>`
        : '';

    this.drawerBodyEl.innerHTML = `
      <div class="trust-panel">
        ${badgeText ? `<span class="c2pa-badge c2pa-${escapeHtml(c2paState)}">${escapeHtml(badgeText)}</span>` : ''}
        ${
          c2paState === 'registry_attested'
            ? '<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>'
            : ''
        }
        ${showrunnerHtml}
        ${didsHtml}
        <div class="trust-heading">${escapeHtml(labels.splitSheet)}</div>
        ${splitsHtml}
      </div>
    `;
  }

  private renderPalette(s: OcmePlayerState): void {
    const q = this.paletteQuery.trim().toLowerCase();
    const items: { label: string; cmd: string }[] = [
      ...(s.config.features.channelSwitcher ? s.channels : [])
        .filter((c): c is OcmeChannelV2 & { slug: string } => Boolean(c.slug))
        .map((c) => ({
          label: `${c.displayNumber} · ${c.name}`,
          cmd: `tune:${c.slug}`
        })),
      { label: 'Toggle Fit / Fill Aspect', cmd: 'toggle-aspect' },
      { label: 'Open Provenance & Split Sheet', cmd: 'provenance' },
      {
        label: s.shortcutsEnabled ? 'Disable Single-Key Shortcuts (WCAG 2.1.4)' : 'Enable Keyboard Shortcuts',
        cmd: 'toggle-shortcuts'
      }
    ].filter((it) =>
      (it.cmd !== 'provenance' || s.config.features.provenanceDrawer) &&
      (!q || it.label.toLowerCase().includes(q)));

    this.paletteListEl.innerHTML = items
      .map(
        (it) =>
          `<button type="button" class="btn palette-item" data-cmd="${escapeHtml(it.cmd)}">${escapeHtml(it.label)}</button>`
      )
      .join('');
  }
}

export function defineOcmePlayer(tagName = 'ocme-player'): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, OcmePlayerElement as unknown as CustomElementConstructor);
  }
}
