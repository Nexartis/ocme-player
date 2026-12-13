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
  normalizeHttpsUrl
} from '@ocme/player-schemas/runtime';
import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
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

export class OcmePlayerElement extends BaseHTMLElement {
  static get observedAttributes(): string[] {
    return [
      'mode',
      'skin',
      'channel',
      'bootstrap-url',
      'locale',
      'webmcp',
      'worker-path',
      'allow-local-dev',
      'shortcuts',
      'poster'
    ];
  }

  private controller: OcmePlayerController | null = null;
  private mediaAttached = false;
  private unsubscribe: (() => void) | null = null;
  private themeSheet: CSSStyleSheet | null = null;
  private lastSkinKey = '';
  private hudVisible = true;
  private hudHideTimer: ReturnType<typeof setTimeout> | null = null;
  private zapFadeTimer: ReturnType<typeof setTimeout> | null = null;
  private drawerOpen = false;
  private drawerTab: 'guide' | 'provenance' = 'guide';
  private statsOpen = false;
  private paletteOpen = false;
  private paletteQuery = '';
  private miniDismissed = false;
  private lastFocusedBeforeModal: HTMLElement | null = null;
  private sprites: SpriteCue[] = [];
  private loadedSpriteUrl = '';
  private loadedCaptionsKey = '';
  private lastRenderedStateKey = '';

  // Cached DOM refs inside Shadow DOM
  private stageEl!: HTMLDivElement;
  private videoEl!: HTMLVideoElement;
  private zapCanvas!: HTMLCanvasElement;
  private posterImg!: HTMLImageElement;
  private tapUnmuteBtn!: HTMLButtonElement;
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
  private statsHudEl!: HTMLDivElement;
  private drawerEl!: HTMLElement;
  private drawerBodyEl!: HTMLDivElement;
  private paletteEl!: HTMLDivElement;
  private paletteInputEl!: HTMLInputElement;
  private paletteListEl!: HTMLDivElement;
  private statusSlateEl!: HTMLDivElement;
  private miniBarEl!: HTMLDivElement;
  private audioUiEl!: HTMLDivElement;
  private qualitySelectEl!: HTMLSelectElement;
  private captionsBtn!: HTMLButtonElement;
  private fitBtn!: HTMLButtonElement;
  private pipBtn!: HTMLButtonElement;
  private fsBtn!: HTMLButtonElement;
  private guideBtn!: HTMLButtonElement;
  private provBtn!: HTMLButtonElement;
  private statsBtn!: HTMLButtonElement;
  private goLiveBtn!: HTMLButtonElement;
  private sentinelObserver: IntersectionObserver | null = null;

  connectedCallback(): void {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      this.initShadowDom(root);
    }
    this.ensureController();
  }

  disconnectedCallback(): void {
    if (this.hudHideTimer) clearTimeout(this.hudHideTimer);
    if (this.zapFadeTimer) clearTimeout(this.zapFadeTimer);
    this.sentinelObserver?.disconnect();
    this.unsubscribe?.();
    this.controller?.dispose();
    this.controller = null;
    this.mediaAttached = false;
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (!this.controller) return;
    if (name === 'mode' && newVal) {
      this.controller.setMode(newVal as PlayerSurfaceMode);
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
  }
  set channels(val: OcmeChannelV2[]) {
    this.ensureController();
    this.controller!.setChannels(Array.isArray(val) ? val : []);
  }
  set skin(val: string | OcmeSkinV2) {
    this.ensureController();
    this.controller!.setSkin(val);
  }
  set mode(val: PlayerSurfaceMode) {
    this.ensureController();
    this.controller!.setMode(val);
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
      if (this.controller?.getState().mode === 'mini-dock') {
        this.stageEl.style.display = visible || this.miniDismissed ? 'none' : 'block';
      }
    });
    this.sentinelObserver.observe(target);
  }

  private ensureController(): void {
    if (!this.controller) {
      const mode = (this.getAttribute('mode') as PlayerSurfaceMode) || 'cinema';
      const locale = (this.getAttribute('locale') as OcmeLocale) || 'en';
      const skinId = this.getAttribute('skin') || 'ocme-liquid-glass';
      const workerPath = this.getAttribute('worker-path') || undefined;
      const allowLocalDev = this.hasAttribute('allow-local-dev') && this.getAttribute('allow-local-dev') !== 'false';

      this.controller = new OcmePlayerController({
        mode,
        locale,
        skinId,
        workerPath,
        allowLocalDev
      });
      if (this.getAttribute('shortcuts') === 'off') {
        this.controller.setShortcutsEnabled(false);
      }

      this.unsubscribe = this.controller.subscribe((s) => this.renderState(s));
    }

    if (this.videoEl && !this.mediaAttached) {
      this.mediaAttached = true;
      this.controller.attachMedia(this.videoEl);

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

    root.innerHTML = `
      <div class="stage mode-cinema hud-visible" part="stage" tabindex="0" role="region" aria-label="OCME Media Player">
        <video class="media" part="media" playsinline crossorigin="anonymous"></video>
        <img class="poster-layer" alt="" aria-hidden="true" />
        <canvas class="zap-canvas" aria-hidden="true"></canvas>
        <slot name="stage-overlay"></slot>
        <div class="scrim-top" aria-hidden="true"></div>
        <div class="scrim-bottom" aria-hidden="true"></div>
        <div class="status-slate" role="status" aria-live="polite"></div>
        <div class="zap-osd glass" role="status" aria-live="polite"></div>
        <div class="stats-hud glass" aria-live="off"></div>

        <div class="hud" part="hud">
          <div class="top-whisper">
            <div class="whisper-pill glass">
              <span class="ch-num">CH 01</span>
              <span class="live-badge"><span class="live-dot"></span><span>LIVE</span></span>
              <span class="title-truncate">OCME Broadcast</span>
            </div>
            <div class="top-actions">
              <button type="button" class="btn glass" data-act="fit" aria-label="Fit or Fill">${ICONS.fit}</button>
              <button type="button" class="btn glass desktop-only" data-act="stats" aria-label="Stats for Nerds">${ICONS.stats}</button>
              <button type="button" class="btn glass" data-act="guide" aria-label="Channel Guide">${ICONS.guide}<span class="btn-label">Guide</span></button>
              <button type="button" class="btn glass" data-act="provenance" aria-label="Provenance and Split Sheet">${ICONS.shield}<span class="btn-label">Provenance</span></button>
            </div>
          </div>

          <div class="bottom-zone">
            <div class="unmute-row">
              <button type="button" class="tap-unmute" data-act="unmute" hidden>${ICONS.muted}<span>Tap to Unmute</span></button>
            </div>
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
                  <select class="btn desktop-only" data-act="quality" aria-label="Stream quality" hidden></select>
                  <button type="button" class="btn" data-act="captions" aria-label="Captions" aria-pressed="false">${ICONS.captions}</button>
                  <button type="button" class="btn desktop-only" data-act="palette" aria-label="Command Palette" hidden>${ICONS.command}</button>
                  <button type="button" class="btn" data-act="pip" aria-label="Picture in Picture">${ICONS.pip}</button>
                  <button type="button" class="btn" data-act="fullscreen" aria-label="Fullscreen">${ICONS.fullscreen}</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mini-bar">
          <div class="now-meta">
            <div class="now-title" data-mini="title">OCME Broadcast</div>
            <div class="now-sub" data-mini="sub">LIVE</div>
          </div>
          <div class="controls-right">
            <button type="button" class="btn" data-act="prev" aria-label="Previous channel">${ICONS.prev}</button>
            <button type="button" class="btn" data-act="play" aria-label="Play or Pause">${ICONS.play}</button>
            <button type="button" class="btn" data-act="next" aria-label="Next channel">${ICONS.next}</button>
            <button type="button" class="btn" data-act="mute" aria-label="Mute or Unmute">${ICONS.muted}</button>
            <button type="button" class="btn" data-act="dismiss-mini" aria-label="Dismiss mini player">${ICONS.close}</button>
          </div>
        </div>

        <div class="audio-ui">
          <div class="now-row">
            <div class="now-meta">
              <div class="now-title" data-audio="title">Creator Audio Master</div>
              <div class="now-sub" data-audio="sub">Lossless OCME Work</div>
            </div>
            <div class="eq-bars" aria-hidden="true"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></div>
          </div>
          <div class="controls-row">
            <div class="controls-left">
              <button type="button" class="btn btn-accent" data-act="play" aria-label="Play">${ICONS.play}</button>
              <span class="time-readout" data-audio="time">0:00 / 0:00</span>
            </div>
            <div class="controls-right">
              <button type="button" class="btn" data-act="mute" aria-label="Mute">${ICONS.volume}</button>
              <button type="button" class="btn" data-act="provenance" aria-label="Provenance">${ICONS.shield}<span class="btn-label">Credits</span></button>
            </div>
          </div>
        </div>

        <aside class="drawer glass" part="drawer" aria-label="Guide and Provenance Drawer">
          <div class="drawer-header">
            <div class="tabs" role="tablist">
              <button type="button" class="btn" role="tab" data-tab="guide" aria-selected="true">Guide</button>
              <button type="button" class="btn" role="tab" data-tab="provenance" aria-selected="false">Provenance</button>
            </div>
            <button type="button" class="btn" data-act="close-drawer" aria-label="Close drawer">${ICONS.close}</button>
          </div>
          <div class="drawer-body"></div>
        </aside>

        <div class="palette-modal" role="dialog" aria-modal="true" aria-label="Player Command Palette">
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
    `;

    this.stageEl = root.querySelector('.stage')!;
    this.videoEl = root.querySelector('video.media')!;
    this.zapCanvas = root.querySelector('canvas.zap-canvas')!;
    this.posterImg = root.querySelector('img.poster-layer')!;
    this.tapUnmuteBtn = root.querySelector('[data-act="unmute"]')!;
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
    this.statsHudEl = root.querySelector('.stats-hud')!;
    this.drawerEl = root.querySelector('.drawer')!;
    this.drawerBodyEl = root.querySelector('.drawer .drawer-body')!;
    this.paletteEl = root.querySelector('.palette-modal')!;
    this.paletteInputEl = root.querySelector('.palette-input')!;
    this.paletteListEl = root.querySelector('.palette-list')!;
    this.statusSlateEl = root.querySelector('.status-slate')!;
    this.miniBarEl = root.querySelector('.mini-bar')!;
    this.audioUiEl = root.querySelector('.audio-ui')!;
    this.qualitySelectEl = root.querySelector('[data-act="quality"]')!;
    this.captionsBtn = root.querySelector('[data-act="captions"]')!;
    this.fitBtn = root.querySelector('[data-act="fit"]')!;
    this.pipBtn = root.querySelector('[data-act="pip"]')!;
    this.fsBtn = root.querySelector('[data-act="fullscreen"]')!;
    this.guideBtn = root.querySelector('[data-act="guide"]')!;
    this.provBtn = root.querySelector('.hud [data-act="provenance"]')!;
    this.statsBtn = root.querySelector('[data-act="stats"]')!;
    this.goLiveBtn = root.querySelector('[data-act="golive"]')!;

    this.bindUiEvents(root);
  }

  private bindUiEvents(root: ShadowRoot): void {
    this.stageEl.addEventListener('pointermove', () => this.wakeHud());
    this.stageEl.addEventListener('pointerleave', () => this.scheduleHudHide(600));
    this.stageEl.addEventListener('focusin', () => this.wakeHud());

    this.stageEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !this.hudVisible) {
        const target = e.target as HTMLElement | null;
        if (!target?.closest('[data-act="unmute"]')) {
          e.stopPropagation();
          this.wakeHud();
          return;
        }
      }
      this.wakeHud();
    });

    this.videoEl.addEventListener('click', () => {
      if (this.controller?.getState().manifest?.publicMode?.disableStageClickToPlay) return;
      this.controller?.togglePlay();
    });

    root.addEventListener('click', (ev) => {
      const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>('[data-act], [data-tab], [data-tune], [data-peek], [data-cmd]');
      if (!target || !this.controller) return;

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
        case 'unmute':
          this.controller.setMuted(false);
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
        case 'pip':
          void this.togglePictureInPicture();
          break;
        case 'fullscreen':
          void this.toggleFullscreen();
          break;
        case 'stats':
          this.statsOpen = !this.statsOpen;
          this.renderStats(this.controller.getState());
          break;
        case 'guide':
          this.openDrawer('guide', target);
          break;
        case 'provenance':
          this.openDrawer('provenance', target);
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
        case 'dismiss-mini':
          this.miniDismissed = true;
          this.stageEl.style.display = 'none';
          break;
        case 'retry':
          if (this.controller.getState().activeChannel) {
            void this.controller.tuneChannel(this.controller.getState().activeChannel!.slug);
          } else if (this.controller.getState().manifest) {
            void this.controller.loadManifest(this.controller.getState().manifest);
          }
          break;
      }
    });

    this.volSlider.addEventListener('input', () => {
      this.controller?.setVolume(parseFloat(this.volSlider.value));
    });

    this.qualitySelectEl.addEventListener('change', () => {
      this.controller?.setQualityLevel(parseInt(this.qualitySelectEl.value, 10));
    });

    this.scrubWrap.addEventListener('click', (e) => {
      const s = this.controller?.getState();
      if (!s || !s.seekable || !s.durationSec) return;
      const rect = this.scrubWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      this.controller?.seek(ratio * s.durationSec);
    });

    this.scrubWrap.addEventListener('pointermove', (e) => {
      const s = this.controller?.getState();
      if (!s || !s.seekable || !s.durationSec || this.sprites.length === 0) {
        this.spriteTip.classList.remove('visible');
        return;
      }
      const rect = this.scrubWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const cue = findSpriteCueAt(this.sprites, ratio * s.durationSec);
      if (!cue) return;
      this.spriteTip.style.left = `${clampTooltipLeftPx(ratio, rect.width, cue.w, 8)}px`;
      this.spriteTip.style.width = `${cue.w}px`;
      this.spriteTip.style.height = `${cue.h}px`;
      this.spriteTip.style.backgroundImage = `url("${cue.imageUrl}")`;
      this.spriteTip.style.backgroundPosition = `-${cue.x}px -${cue.y}px`;
      this.spriteTip.classList.add('visible');
    });

    this.scrubWrap.addEventListener('pointerleave', () => {
      this.spriteTip.classList.remove('visible');
    });

    this.paletteInputEl.addEventListener('input', () => {
      this.paletteQuery = this.paletteInputEl.value;
      if (this.controller) this.renderPalette(this.controller.getState());
    });

    this.stageEl.addEventListener('keydown', (ev) => {
      if (!this.controller) return;
      const s = this.controller.getState();
      handlePlayerKeydown(
        ev,
        { enabled: s.shortcutsEnabled, isCinemaMode: s.mode === 'cinema' },
        {
          togglePlay: () => this.controller?.togglePlay(),
          toggleMute: () => this.controller?.toggleMute(),
          toggleFullscreen: () => void this.toggleFullscreen(),
          toggleCaptions: () => this.controller?.setCaptions(!s.captionsEnabled),
          toggleStats: () => {
            this.statsOpen = !this.statsOpen;
            this.renderStats(this.controller!.getState());
          },
          toggleGuide: () => {
            if (this.drawerOpen) this.closeDrawer();
            else this.openDrawer('guide', this.guideBtn);
          },
          togglePalette: () => {
            if (this.paletteOpen) this.closePalette();
            else this.openPalette(this.stageEl);
          },
          seekBy: (d) => this.controller?.seekBy(d),
          adjustVolume: (d) => this.controller?.setVolume(s.volume + d),
          dialChannel: (n) => void this.controller?.tuneChannel(n),
          prevChannel: () => void this.controller?.prevChannel(),
          nextChannel: () => void this.controller?.nextChannel(),
          escape: () => {
            if (this.paletteOpen) this.closePalette();
            else if (this.drawerOpen) this.closeDrawer();
            else if (this.statsOpen) {
              this.statsOpen = false;
              this.renderStats(this.controller!.getState());
            }
          }
        }
      );
    });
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
    await this.controller?.tuneChannel(slug);
  }

  private wakeHud(): void {
    this.hudVisible = true;
    this.stageEl.classList.add('hud-visible');
    this.stageEl.classList.remove('cursor-hidden');
    this.scheduleHudHide(2600);
  }

  private scheduleHudHide(delayMs: number): void {
    if (this.hudHideTimer) clearTimeout(this.hudHideTimer);
    this.hudHideTimer = setTimeout(() => {
      const s = this.controller?.getState();
      if (!s) return;
      const focusedInside = Boolean(this.shadowRoot?.activeElement);
      if (
        !s.isPlaying ||
        this.drawerOpen ||
        this.paletteOpen ||
        s.error ||
        focusedInside ||
        s.mode === 'mini-dock' ||
        s.mode === 'audio-card'
      ) {
        return;
      }
      this.hudVisible = false;
      this.stageEl.classList.remove('hud-visible');
      if (s.mode === 'cinema' || document.fullscreenElement === this) {
        this.stageEl.classList.add('cursor-hidden');
      }
    }, delayMs);
  }

  private openDrawer(tab: 'guide' | 'provenance', trigger: HTMLElement): void {
    this.lastFocusedBeforeModal = trigger;
    this.drawerTab = tab;
    this.drawerOpen = true;
    this.drawerEl.classList.add('open');
    this.wakeHud();
    if (this.controller) this.renderDrawer(this.controller.getState());
    this.drawerEl.querySelector<HTMLElement>('[data-act="close-drawer"]')?.focus();
  }

  private closeDrawer(): void {
    this.drawerOpen = false;
    this.drawerEl.classList.remove('open');
    this.lastFocusedBeforeModal?.focus();
    this.lastFocusedBeforeModal = null;
  }

  private openPalette(trigger: HTMLElement): void {
    if (this.controller?.getState().mode !== 'cinema') return;
    this.lastFocusedBeforeModal = trigger;
    this.paletteOpen = true;
    this.paletteQuery = '';
    this.paletteInputEl.value = '';
    this.paletteEl.classList.add('open');
    this.renderPalette(this.controller.getState());
    this.paletteInputEl.focus();
  }

  private closePalette(): void {
    this.paletteOpen = false;
    this.paletteEl.classList.remove('open');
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
    } else if (cmd === 'toggle-stats') {
      this.statsOpen = !this.statsOpen;
      this.renderStats(this.controller.getState());
    } else if (cmd === 'toggle-aspect') {
      this.controller.toggleAspectMode();
    } else if (cmd === 'provenance') {
      this.openDrawer('provenance', this.provBtn);
    }
  }

  private async togglePictureInPicture(): Promise<void> {
    if (!this.controller) return;
    const s = this.controller.getState();
    if (s.manifest?.publicMode?.allowPip === false) return;

    // Document PiP strictly gated to top-level context (throws DOMException inside iframes)
    const docPip = (
      window as unknown as {
        documentPictureInPicture?: {
          window: Window | null;
          requestWindow(opts: { width: number; height: number }): Promise<Window>;
        };
      }
    ).documentPictureInPicture;

    if (window.top === window && docPip) {
      if (docPip.window) {
        docPip.window.close();
        return;
      }
      try {
        const pipWin = await docPip.requestWindow({ width: 420, height: 240 });
        if ('CSSStyleSheet' in pipWin) {
          const sheet = new (pipWin as unknown as { CSSStyleSheet: typeof CSSStyleSheet }).CSSStyleSheet();
          sheet.replaceSync('body { margin: 0; background: #000; display: grid; place-items: center; } video { width: 100vw; height: 100vh; object-fit: contain; }');
          pipWin.document.adoptedStyleSheets = [sheet];
        }
        pipWin.document.body.append(this.videoEl);
        pipWin.addEventListener(
          'pagehide',
          () => {
            this.stageEl.prepend(this.videoEl);
          },
          { once: true }
        );
        return;
      } catch {
        // Fall through to standard video PiP
      }
    }

    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture().catch(() => {});
    } else if (typeof this.videoEl.requestPictureInPicture === 'function') {
      await this.videoEl.requestPictureInPicture().catch(() => {});
    }
  }

  private async toggleFullscreen(): Promise<void> {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else if (typeof this.requestFullscreen === 'function') {
      await this.requestFullscreen().catch(() => {});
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

    // Surface mode + aspect classes
    this.stageEl.className = `stage mode-${s.mode} ${s.aspectMode === 'cover' ? 'aspect-cover' : ''} ${
      this.hudVisible ? 'hud-visible' : ''
    }`;
    if (s.mode === 'mini-dock' && !this.miniDismissed) {
      this.stageEl.style.display = 'block';
    }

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
    this.headerTitleEl.textContent = s.activeChannel?.shortName || title;
    this.nowTitleEl.textContent = title;
    this.nowSubEl.textContent = s.liveLagSec > 0 && s.isLive ? `${sub} · ${s.liveLagSec}s behind edge` : sub;

    // Poster fallback
    const poster = s.manifest?.posterUrl || this.getAttribute('poster');
    if (poster && !s.isPlaying) {
      this.posterImg.src = poster;
      this.posterImg.classList.add('visible');
    } else {
      this.posterImg.classList.remove('visible');
    }

    // Tap-to-unmute (explicit single-tap button, clear of captions & top bar)
    this.tapUnmuteBtn.hidden = !s.muted || (!s.isPlaying && !s.autoplayBlocked);
    this.tapUnmuteBtn.innerHTML = `${ICONS.muted}<span>${escapeHtml(labels.tapToUnmute)}</span>`;

    // Play/Mute state & ARIA
    this.playBtn.innerHTML = s.isPlaying ? ICONS.pause : ICONS.play;
    this.playBtn.setAttribute('aria-label', s.isPlaying ? labels.pause : labels.play);
    this.playBtn.setAttribute('aria-pressed', String(s.isPlaying));
    this.muteBtn.innerHTML = s.muted ? ICONS.muted : ICONS.volume;
    this.muteBtn.setAttribute('aria-label', s.muted ? labels.unmute : labels.mute);
    this.volSlider.value = String(s.muted ? 0 : s.volume);

    // Mini & Audio cards
    const miniTitle = this.miniBarEl.querySelector('[data-mini="title"]');
    const miniSub = this.miniBarEl.querySelector('[data-mini="sub"]');
    const miniPlay = this.miniBarEl.querySelector('[data-act="play"]');
    const miniMute = this.miniBarEl.querySelector('[data-act="mute"]');
    if (miniTitle) miniTitle.textContent = title;
    if (miniSub) miniSub.textContent = `${chNum} · ${s.isLive ? labels.live : fmtSec(s.currentTimeSec)}`;
    if (miniPlay) miniPlay.innerHTML = s.isPlaying ? ICONS.pause : ICONS.play;
    if (miniMute) miniMute.innerHTML = s.muted ? ICONS.muted : ICONS.volume;

    const audTitle = this.audioUiEl.querySelector('[data-audio="title"]');
    const audSub = this.audioUiEl.querySelector('[data-audio="sub"]');
    const audTime = this.audioUiEl.querySelector('[data-audio="time"]');
    const audPlay = this.audioUiEl.querySelector('[data-act="play"]');
    if (audTitle) audTitle.textContent = title;
    if (audSub) audSub.textContent = sub;
    if (audTime) audTime.textContent = `${fmtSec(s.currentTimeSec)} / ${fmtSec(s.durationSec)}`;
    if (audPlay) audPlay.innerHTML = s.isPlaying ? ICONS.pause : ICONS.play;

    // Progress bar: read-only progressbar for live streams, interactive slider for VoD
    if (s.seekable && s.durationSec > 0) {
      const pct = Math.max(0, Math.min(100, (s.currentTimeSec / s.durationSec) * 100));
      this.scrubWrap.classList.remove('readonly');
      this.scrubWrap.setAttribute('role', 'slider');
      this.scrubWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      this.scrubWrap.setAttribute('aria-valuetext', `${fmtSec(s.currentTimeSec)} of ${fmtSec(s.durationSec)}`);
      this.scrubFill.style.width = `${pct}%`;
      this.timeReadout.textContent = `${fmtSec(s.currentTimeSec)} / ${fmtSec(s.durationSec)}`;
    } else {
      this.scrubWrap.classList.add('readonly');
      this.scrubWrap.setAttribute('role', 'progressbar');
      const slot = s.manifest?.epg?.nowPlaying;
      let pct = 100;
      if (slot?.startTimeMs && slot?.endTimeMs && slot.endTimeMs > slot.startTimeMs) {
        pct = Math.max(0, Math.min(100, ((Date.now() - slot.startTimeMs) / (slot.endTimeMs - slot.startTimeMs)) * 100));
      }
      this.scrubWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      this.scrubFill.style.width = `${pct}%`;
      this.timeReadout.textContent = s.isLive ? labels.live : '0:00';
    }

    this.goLiveBtn.hidden = !(s.isLive && s.liveLagSec > 18);
    this.goLiveBtn.textContent = labels.goLive;

    // Quality picker strictly hidden on single-rung Mode B streams
    if (s.levels.length > 1) {
      this.qualitySelectEl.hidden = false;
      const lvlKey = s.levels.map((l) => `${l.index}:${l.height}`).join(',');
      if (this.qualitySelectEl.dataset.key !== lvlKey) {
        this.qualitySelectEl.dataset.key = lvlKey;
        this.qualitySelectEl.innerHTML =
          '<option value="-1">Auto</option>' +
          s.levels.map((l) => `<option value="${l.index}">${l.height}p</option>`).join('');
      }
      this.qualitySelectEl.value = String(s.currentLevel);
    } else {
      this.qualitySelectEl.hidden = true;
    }

    // Feature gates from central config
    this.guideBtn.hidden = !s.config.features.channelSwitcher;
    this.provBtn.hidden = !s.config.features.provenanceDrawer;
    this.statsBtn.hidden = !s.config.features.statsHud;
    this.pipBtn.hidden = !s.config.features.pip || s.manifest?.publicMode?.allowPip === false;
    const paletteBtn = this.shadowRoot?.querySelector<HTMLElement>('[data-act="palette"]');
    if (paletteBtn) paletteBtn.hidden = !(s.mode === 'cinema' && s.config.features.commandPalette);

    // Captions & Sprites
    this.syncCaptionsAndSprites(s);

    // Zap OSD
    if (s.zapBanner) {
      this.zapOsdEl.innerHTML = `
        <div class="zap-head">
          <span class="ch-num">${escapeHtml(s.zapBanner.displayNumber)}</span>
          ${s.zapBanner.isLive ? '<span class="live-badge">LIVE</span>' : ''}
        </div>
        <strong class="zap-title">${escapeHtml(s.zapBanner.title)}</strong>
        <span class="zap-sub">${escapeHtml(s.zapBanner.subtitle)}</span>
      `;
      this.zapOsdEl.classList.add('visible');
    } else {
      this.zapOsdEl.classList.remove('visible');
    }

    // Status slate (offline / coming_soon / preparing / fatal error)
    const st = s.manifest?.status;
    if (s.error?.fatal || st === 'offline' || st === 'coming_soon' || st === 'preparing') {
      const msg = s.error?.fatal
        ? s.error.message
        : st === 'coming_soon'
          ? labels.comingSoonMessage
          : st === 'preparing'
            ? labels.preparingMessage
            : labels.offlineMessage;
      this.statusSlateEl.innerHTML = `
        <span class="ch-num">${escapeHtml(chNum)}</span>
        <strong class="slate-title">${escapeHtml(title)}</strong>
        <p class="slate-msg">${escapeHtml(msg)}</p>
        ${s.error?.fatal ? `<button type="button" class="btn btn-accent" data-act="retry">${escapeHtml(labels.retry)}</button>` : ''}
      `;
      this.statusSlateEl.classList.add('visible');
    } else {
      this.statusSlateEl.classList.remove('visible');
    }

    if (this.statsOpen) this.renderStats(s);
    if (this.drawerOpen) this.renderDrawer(s);

    const stateKey = `${s.isPlaying}:${s.muted}:${s.activeChannel?.slug}:${s.error?.code}`;
    if (stateKey !== this.lastRenderedStateKey) {
      this.lastRenderedStateKey = stateKey;
      this.dispatchEvent(new CustomEvent('ocme-state', { detail: s, bubbles: true, composed: true }));
    }
  }

  private syncCaptionsAndSprites(s: OcmePlayerState): void {
    const capList = s.manifest?.captions ?? [];
    const capKey = capList.map((c) => c.src).join('|');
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

  private renderStats(s: OcmePlayerState): void {
    if (!this.statsOpen) {
      this.statsHudEl.classList.remove('visible');
      return;
    }
    this.statsHudEl.innerHTML = `
      <div><strong>STATS FOR NERDS</strong></div>
      <div>Mode: ${escapeHtml(s.mode)} · Aspect: ${escapeHtml(s.aspectMode)}</div>
      <div>Channel: ${escapeHtml(s.activeChannel?.displayNumber || s.manifest?.slug || '-')}</div>
      <div>Resolution: ${escapeHtml(s.stats.resolution || '-')}</div>
      <div>Codec: ${escapeHtml(s.stats.codec || '-')}</div>
      <div>Bitrate: ${s.stats.bitrateKbps ? `${s.stats.bitrateKbps} kbps` : '-'}</div>
      <div>Buffer: ${s.stats.bufferSec}s · Live lag: ${s.liveLagSec}s</div>
      <div>Recoveries: ${s.stats.recoveryCount}</div>
    `;
    this.statsHudEl.classList.add('visible');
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
    const tabs = this.drawerEl.querySelectorAll<HTMLButtonElement>('[data-tab]');
    tabs.forEach((btn) => {
      const active = btn.dataset.tab === this.drawerTab;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('btn-accent', active);
    });

    if (this.drawerTab === 'guide') {
      const peeking = s.peekingChannel;
      const peekManifest = s.peekingManifest;
      const peekBox = peeking
        ? `<div class="ch-row active peek-card">
             <div class="peek-banner">${escapeHtml(labels.peekingNotice)}</div>
             <strong>${escapeHtml(peeking.displayNumber)} · ${escapeHtml(peeking.name)}</strong>
             <span class="peek-sub">${escapeHtml(peekManifest?.epg?.nowPlaying?.title || peeking.tagline)}</span>
             <div class="peek-actions">
               ${isPlayableChannel(peeking) ? `<button type="button" class="btn btn-accent" data-tune="${escapeHtml(peeking.slug)}">${escapeHtml(labels.tuneNow)}</button>` : ''}
               <button type="button" class="btn" data-peek="">${escapeHtml(labels.returnToPlaying)}</button>
             </div>
           </div>`
        : '';

      const rows = s.channels
        .map((ch) => {
          const active = ch.slug === s.activeChannel?.slug;
          const playable = isPlayableChannel(ch);
          return `<div class="ch-row ${active ? 'active' : ''}">
            <div class="ch-info">
              <div class="ch-num">${escapeHtml(ch.displayNumber)}${!playable ? ' · COMING SOON' : ''}</div>
              <div class="ch-name">${escapeHtml(ch.name)}</div>
              <div class="ch-tag">${escapeHtml(ch.tagline)}</div>
            </div>
            <div class="ch-btns">
              <button type="button" class="btn" data-peek="${escapeHtml(ch.slug)}">Peek</button>
              ${playable ? `<button type="button" class="btn btn-accent" data-tune="${escapeHtml(ch.slug)}">Tune</button>` : ''}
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

    this.drawerBodyEl.innerHTML = `
      <div class="trust-panel">
        ${badgeText ? `<span class="c2pa-badge c2pa-${escapeHtml(c2paState)}">${escapeHtml(badgeText)}</span>` : ''}
        ${
          c2paState === 'registry_attested'
            ? '<div class="trust-note">Original master provenance recorded by OCME Registry; stream is transcoded for playback.</div>'
            : ''
        }
        ${showrunnerHtml}
        <div class="trust-heading">${escapeHtml(labels.splitSheet)}</div>
        ${splitsHtml}
      </div>
    `;
  }

  private renderPalette(s: OcmePlayerState): void {
    const q = this.paletteQuery.trim().toLowerCase();
    const items: { label: string; cmd: string }[] = [
      ...s.channels.map((c) => ({
        label: `${c.displayNumber} · ${c.name}`,
        cmd: `tune:${c.slug}`
      })),
      { label: 'Toggle Stats for Nerds (I)', cmd: 'toggle-stats' },
      { label: 'Toggle Fit / Fill Aspect', cmd: 'toggle-aspect' },
      { label: 'Open Provenance & Split Sheet', cmd: 'provenance' },
      {
        label: s.shortcutsEnabled ? 'Disable Single-Key Shortcuts (WCAG 2.1.4)' : 'Enable Keyboard Shortcuts',
        cmd: 'toggle-shortcuts'
      }
    ].filter((it) => !q || it.label.toLowerCase().includes(q));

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
