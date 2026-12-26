// SPDX-License-Identifier: MIT
import {
  DEFAULT_PLAYER_CONFIG_V1,
  type OcmeChannelV2,
  type OcmeEpgProgramItem,
  type OcmePlaybackManifestV1,
  type OcmePlayerConfigV1,
  type OcmeSkinV2,
  isPlayableChannel,
  isSafeRasterUrl,
  normalizeHttpsUrl,
  parseOcmePlaybackManifestV1,
  parseOcmePlayerConfigV1
} from '@ocme/player-schemas/runtime';
import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
import { BUILT_IN_SKINS, applyChannelBrandToSkin, parseOcmeSkinV2 } from '@ocme/player-schemas/skins';
import {
  channelToManifest,
  computeEpgLagSec,
  fetchBootstrap,
  fetchChannelNowPlaying
} from './directory.js';
import type { WebMcpMode } from '@ocme/player-schemas/runtime';
import { OCME_I18N, type OcmeLocale } from './i18n.js';
import { OcmeMediaEngine, isAbortError } from './media-engine.js';
import { WakeLockManager, mediaCoordinator } from './media-session.js';
import {
  type CastState,
  OcmeRemotePlaybackManager,
  type RemoteTargetKind
} from './remote-playback.js';
import {
  SponsorAdTelemetryReporter,
  type SponsorDateRangeCue,
  findActiveSponsorCue
} from './sponsor-cues.js';
import { QoETelemetryReporter } from './telemetry.js';
import { WebMcpManager } from './webmcp.js';

const SCID_SEGMENT_RE = /^z?[1-9A-HJ-NP-Za-km-z]{44,48}$/;
const HOSTNAME_RE = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;

function parseKillSwitchWebvhDid(raw: string): { envBucket: string; kind: string; canonicalId: string } | null {
  if (!raw || /[\u0000-\u0020\u007f\s]/.test(raw)) return null;
  const parts = raw.split(':');
  if (parts.length < 5 || parts[0] !== 'did' || parts[1] !== 'webvh') return null;

  let domain: string;
  let kind: string;
  let rest: string[];
  if (
    parts.length >= 6 &&
    SCID_SEGMENT_RE.test(parts[2] ?? '') &&
    (parts[3]?.includes('.') ?? false) &&
    HOSTNAME_RE.test((parts[3] ?? '').toLowerCase())
  ) {
    domain = parts[3]!.toLowerCase();
    kind = (parts[4] ?? '').toLowerCase();
    rest = parts.slice(5);
  } else if ((parts[2]?.includes('.') ?? false) && HOSTNAME_RE.test((parts[2] ?? '').toLowerCase())) {
    domain = parts[2]!.toLowerCase();
    kind = (parts[3] ?? '').toLowerCase();
    rest = parts.slice(4);
  } else {
    return null;
  }

  if (kind === 'split-sheet') kind = 'splitsheet';
  if (!kind || rest.length === 0 || rest.some((seg) => seg.length === 0)) return null;
  const validShowrunnerSite = kind === 'showrunner' && rest.length === 3 && rest[1]!.toLowerCase() === 'site';
  if (rest.length !== 1 && !validShowrunnerSite) return null;
  if (validShowrunnerSite) rest = [rest[0]!, 'site', rest[2]!];

  const envBucket =
    domain === 'prod.ocmeregistry.com' || domain === 'did.ocmeregistry.com'
      ? 'prod'
      : domain === 'dev.ocmeregistry.com'
        ? 'dev'
        : domain === 'local-did.ocmeregistry.com'
          ? 'local'
          : `host:${domain}`;
  return { envBucket, kind, canonicalId: rest.join(':') };
}

export function isWorkDisabledByKillSwitch(contentDid: string, disabledWorks?: readonly string[]): boolean {
  const target = contentDid.trim();
  if (!target || !disabledWorks || disabledWorks.length === 0) return false;
  const parsedTarget = parseKillSwitchWebvhDid(target);
  for (const entry of disabledWorks) {
    const candidate = typeof entry === 'string' ? entry.trim() : '';
    if (!candidate) continue;
    if (candidate === target) return true;
    if (parsedTarget) {
      const parsedCandidate = parseKillSwitchWebvhDid(candidate);
      if (
        parsedCandidate &&
        parsedCandidate.kind === parsedTarget.kind &&
        parsedCandidate.envBucket === parsedTarget.envBucket &&
        parsedCandidate.canonicalId === parsedTarget.canonicalId
      ) {
        return true;
      }
    }
  }
  return false;
}

export const OCME_PLAYER_VERSION = '0.4.2';

export interface OcmeDirectStreamInput {
  hlsUrl: string;
  channelId?: string;
  channelName: string;
  channelCode?: string;
  posterUrl?: string;
  programTitle?: string;
  creatorName?: string;
  artworkUrl?: string;
  artwork?: MediaImage[];
  isLive?: boolean;
  autoplay?: boolean;
  muted?: boolean;
  onPrevChannel?: () => void;
  onNextChannel?: () => void;
}

export interface OcmeMetadataUpdateInput {
  channelName?: string;
  channelCode?: string;
  programTitle?: string;
  creatorName?: string;
  posterUrl?: string;
  artworkUrl?: string;
  artwork?: MediaImage[];
  isLive?: boolean;
  onPrevChannel?: () => void;
  onNextChannel?: () => void;
}

export interface OcmePlayerState {
  ready: boolean;
  mode: PlayerSurfaceMode;
  collapsed: boolean;
  locale: OcmeLocale;
  isPlaying: boolean;
  isBuffering: boolean;
  autoplayBlocked: boolean;
  muted: boolean;
  volume: number;
  currentTimeSec: number;
  durationSec: number;
  isLive: boolean;
  seekable: boolean;
  liveLagSec: number;
  aspectMode: 'contain' | 'cover';
  captionsEnabled: boolean;
  shortcutsEnabled: boolean;
  airplayAvailable: boolean;
  remoteAvailable: boolean;
  castState: CastState;
  remoteTargetKind: RemoteTargetKind;
  remoteDeviceName?: string;
  isFullscreen: boolean;
  pipSupported: boolean;
  isInPip: boolean;
  levels: { index: number; height: number; bitrate: number }[];
  currentLevel: number;
  channels: OcmeChannelV2[];
  activeChannel: OcmeChannelV2 | null;
  peekingChannel: OcmeChannelV2 | null;
  peekingManifest: OcmePlaybackManifestV1 | null;
  manifest: OcmePlaybackManifestV1 | null;
  config: OcmePlayerConfigV1;
  skin: OcmeSkinV2;
  stats: {
    codec?: string;
    resolution?: string;
    bitrateKbps?: number;
    bufferSec: number;
    playingDateMs: number | null;
    recoveryCount: number;
  };
  error: { code: string; message: string; fatal: boolean } | null;
  zapBanner: { displayNumber: string; title: string; subtitle: string; isLive: boolean } | null;
  activeSponsorCue: SponsorDateRangeCue | null;
  sponsorCues: SponsorDateRangeCue[];
}

export interface OcmeControllerInit {
  /** Keep the browser's own routing controls and skip the Google sender. */
  nativeOnly?: boolean;
  /** Initial playback restrictions cannot relax the owner's autoplay policy. */
  startPaused?: boolean;
  startMuted?: boolean;
  /** Disable the QoE reporter for the controller's entire lifetime. */
  disableQoE?: boolean;
  mode?: PlayerSurfaceMode;
  collapsed?: boolean;
  locale?: OcmeLocale;
  skinId?: string;
  workerPath?: string;
  allowLocalDev?: boolean;
  webmcp?: WebMcpMode;
  adTelemetryEndpoint?: string | null;
  onSponsorCueChange?: (activeCue: SponsorDateRangeCue | null, cues: SponsorDateRangeCue[]) => void;
}

type StateListener = (state: OcmePlayerState) => void;
type TvGuideBySlug = Record<string, { nowPlaying?: OcmeEpgProgramItem; upcoming: OcmeEpgProgramItem[] }>;

export class OcmePlayerController {
  readonly instanceId = `ocme_${Math.random().toString(36).slice(2, 12)}`;
  #media: HTMLMediaElement | null = null;
  private engine: OcmeMediaEngine | null = null;
  #listeners = new Set<StateListener>();
  readonly #telemetry?: QoETelemetryReporter;
  #adTelemetry: SponsorAdTelemetryReporter;
  #onSponsorCueChange?: (
    activeCue: SponsorDateRangeCue | null,
    cues: SponsorDateRangeCue[]
  ) => void;
  #webmcp = new WebMcpManager();
  #wakeLock = new WakeLockManager();
  #remoteMgr: OcmeRemotePlaybackManager;
  #preferredSlug?: string;
  #allowLocalDev: boolean;
  readonly #startPaused: boolean;
  #workerPath?: string;
  #zapTimer: ReturnType<typeof setTimeout> | null = null;
  #nowPlayingTimer: ReturnType<typeof setInterval> | null = null;
  #telemetryHeartbeatTimer: ReturnType<typeof setInterval> | null = null;
  #loadStartedAtMs = 0;
  #hasReportedStartup = false;
  #bufferingStartedAtMs = 0;
  #rebufferCount = 0;
  #manifestGen = 0;
  #bootstrapGen = 0;
  #hostConfig = false;
  #userPaused = false;
  #restoringPaused = false;
  #liveMuted: boolean | undefined;
  #lastAudibleVolume = 1;
  #directStreamInput: OcmeDirectStreamInput | null = null;
  #directPrevChannel?: () => void;
  #directNextChannel?: () => void;
  #tvGuideBySlug: TvGuideBySlug = {};
  #onlineHandler = () => this.engine?.handleOnline();
  #onEnterPip = () => this.setPipState(true);
  #onLeavePip = () => this.setPipState(false);
  #isNativePip(media: HTMLMediaElement): boolean {
    const video = media as HTMLMediaElement & { webkitPresentationMode?: string };
    return video.webkitPresentationMode === 'picture-in-picture' ||
      (typeof document !== 'undefined' && document.pictureInPictureElement === media);
  }
  #onPresentationModeChange = () => {
    if (this.#media) this.setPipState(this.#isNativePip(this.#media));
  };
  #visHandler = () => {
    if (typeof document !== 'undefined') {
      const visible = document.visibilityState === 'visible';
      this.engine?.handleVisibilityChange(visible);
      // Never pause audible playback, CarPlay, audio-card, cinema, embed, or mini-dock on screen lock;
      // only pause muted ambient hero backgrounds while tab is hidden to save decode CPU.
      if (!visible && this.#state.mode === 'hero-ambient' && this.#state.muted && this.#state.isPlaying) {
        this.#media?.pause();
      }
      this.#syncWakeLock();
    }
  };

  #state: OcmePlayerState;

  constructor(init: OcmeControllerInit = {}) {
    this.#allowLocalDev = Boolean(init.allowLocalDev);
    this.#startPaused = init.startPaused === true;
    this.#workerPath = init.workerPath;
    if (!init.disableQoE) this.#telemetry = new QoETelemetryReporter(null, this.#allowLocalDev);
    this.#adTelemetry = new SponsorAdTelemetryReporter(
      init.adTelemetryEndpoint ?? null,
      this.#allowLocalDev
    );
    this.#onSponsorCueChange = init.onSponsorCueChange;

    const initialSkin =
      BUILT_IN_SKINS[init.skinId ?? 'ocme-liquid-glass'] ?? BUILT_IN_SKINS['ocme-liquid-glass']!;

    this.#remoteMgr = new OcmeRemotePlaybackManager(
      {
        onStateChange: (snap) => {
          this.#patch({
            airplayAvailable: snap.airplayAvailable,
            remoteAvailable: snap.remoteAvailable,
            castState: snap.castState,
            remoteTargetKind: snap.remoteTargetKind,
            remoteDeviceName: snap.remoteDeviceName
          });
        },
        onAirPlayWirelessChange: (wireless) => {
          this.engine?.setAirPlaying(wireless);
        },
        onBlockedRemote: () => this.#blockWirelessOutput(),
        onCafRemoteControl: (caf) => {
          if (!caf.connected) {
            this.#patch({ isPlaying: false });
          } else {
            this.#patch({
              ...(typeof caf.isPaused === 'boolean' ? { isPlaying: !caf.isPaused } : {}),
              ...(typeof caf.currentTimeSec === 'number' ? { currentTimeSec: caf.currentTimeSec } : {})
            });
            mediaCoordinator.updatePosition(this.instanceId, true);
          }
        }
      },
      { allowLocalDev: this.#allowLocalDev, nativeOnly: init.nativeOnly }
    );

    const mode = init.mode ?? 'cinema';
    this.#state = {
      ready: false,
      mode,
      collapsed: mode === 'mini-dock' ? (init.collapsed ?? true) : false,
      locale: init.locale ?? 'en',
      isPlaying: false,
      isBuffering: false,
      autoplayBlocked: false,
      muted: init.startMuted === true || mode === 'hero-ambient' || mode === 'mini-dock',
      volume: 1,
      currentTimeSec: 0,
      durationSec: 0,
      isLive: true,
      seekable: false,
      liveLagSec: 0,
      aspectMode: mode === 'hero-ambient' ? 'cover' : 'contain',
      captionsEnabled: false,
      shortcutsEnabled: true,
      airplayAvailable: false,
      remoteAvailable: false,
      castState: 'unavailable',
      remoteTargetKind: 'none',
      isFullscreen: false,
      pipSupported: false,
      isInPip: false,
      levels: [],
      currentLevel: -1,
      channels: [],
      activeChannel: null,
      peekingChannel: null,
      peekingManifest: null,
      manifest: null,
      config: structuredClone(DEFAULT_PLAYER_CONFIG_V1),
      skin: initialSkin,
      stats: { bufferSec: 0, playingDateMs: null, recoveryCount: 0 },
      error: null,
      zapBanner: null,
      activeSponsorCue: null,
      sponsorCues: []
    };
  }

  getState(): OcmePlayerState {
    return this.#state;
  }

  get activeSponsorCue(): SponsorDateRangeCue | null {
    return this.#state.activeSponsorCue;
  }

  getAdTelemetryEndpoint(): string | null {
    return this.#adTelemetry.endpoint;
  }

  setAdTelemetryEndpoint(url: string | null): void {
    this.#adTelemetry.setEndpoint(url);
  }

  isUserPaused(): boolean {
    return this.engine ? this.engine.isUserPaused() : this.#userPaused;
  }

  getLabels() {
    return OCME_I18N[this.#state.locale];
  }

  subscribe(fn: StateListener): () => void {
    this.#listeners.add(fn);
    fn(this.#state);
    return () => this.#listeners.delete(fn);
  }

  #patch(partial: Partial<OcmePlayerState>): void {
    this.#state = { ...this.#state, ...partial };
    for (const fn of this.#listeners) fn(this.#state);
  }

  #detectPipSupported(media: HTMLMediaElement): boolean {
    if (typeof document === 'undefined' || typeof window === 'undefined') return false;
    const isVideo =
      typeof HTMLVideoElement !== 'undefined'
        ? media instanceof HTMLVideoElement
        : media.tagName?.toUpperCase() === 'VIDEO';
    if (!isVideo) return false;
    const v = media as HTMLVideoElement & {
      disablePictureInPicture?: boolean;
      requestPictureInPicture?: () => Promise<PictureInPictureWindow>;
      webkitSupportsPresentationMode?: (mode: string) => boolean;
    };
    if (v.disablePictureInPicture) return false;
    const docPip = Boolean(
      window.top === window &&
        (window as unknown as { documentPictureInPicture?: { requestWindow?: unknown } })
          .documentPictureInPicture?.requestWindow
    );
    const stdPip = Boolean(
      document.pictureInPictureEnabled && typeof v.requestPictureInPicture === 'function'
    );
    const safariPip = Boolean(
      typeof v.webkitSupportsPresentationMode === 'function' &&
        v.webkitSupportsPresentationMode('picture-in-picture')
    );
    return docPip || stdPip || safariPip;
  }

  #trackChange = () => {
    const enabled = this.#captionTracks().some(t => t.mode === 'showing');
    if (enabled !== this.#state.captionsEnabled) this.#patch({ captionsEnabled: enabled });
  };

  #captionTracks() {
    return Array.from(this.#media?.textTracks ?? []).filter(t => t.kind === 'captions' || t.kind === 'subtitles');
  }

  attachMedia(media: HTMLMediaElement): void {
    if (this.#media && this.#media !== media) {
      this.#media.textTracks?.removeEventListener?.('change', this.#trackChange);
      this.#media.removeEventListener('enterpictureinpicture', this.#onEnterPip);
      this.#media.removeEventListener('leavepictureinpicture', this.#onLeavePip);
      this.#media.removeEventListener('webkitpresentationmodechanged', this.#onPresentationModeChange);
    }
    this.#media = media;
    media.textTracks?.addEventListener?.('change', this.#trackChange);
    this.engine?.dispose();
    this.engine = new OcmeMediaEngine(media, {
      prepareOutput: () => this.#prepareOutput(),
      onPlaying: () => {
        this.#userPaused = false;
        this.#patch({ isPlaying: true, isBuffering: false, error: null });
        this.#syncWakeLock();
        if (!media.muted) mediaCoordinator.claimActive(this.instanceId);
        mediaCoordinator.updateMetadata(this.instanceId);
        this.#flushStallQoE();
        if (!this.#hasReportedStartup) {
          this.#hasReportedStartup = true;
          const startupMs =
            this.#loadStartedAtMs > 0 ? Math.max(0, Date.now() - this.#loadStartedAtMs) : undefined;
          this.#reportQoE('startup', { startupMs });
        }
        this.#startTelemetryHeartbeat();
      },
      onPaused: () => {
        if (this.#remoteMgr.isCafConnected()) return;
        this.#userPaused = this.engine?.isUserPaused() ?? true;
        this.#patch({ isPlaying: false, isBuffering: false });
        this.#stopTelemetryHeartbeat();
        this.#syncWakeLock();
        mediaCoordinator.updateMetadata(this.instanceId);
      },
      onBuffering: (isBuffering) => {
        this.#patch({ isBuffering });
        if (isBuffering && this.#hasReportedStartup && this.#bufferingStartedAtMs === 0) {
          this.#bufferingStartedAtMs = Date.now();
          this.#rebufferCount += 1;
          this.#reportQoE('rebuffer', { rebufferCount: this.#rebufferCount });
        } else if (!isBuffering) {
          this.#flushStallQoE();
        }
      },
      onTimeUpdate: (currentTimeSec, durationSec) => {
        if (this.#remoteMgr.isCafConnected()) return;
        this.#patch({ currentTimeSec, durationSec });
        mediaCoordinator.updatePosition(this.instanceId);
      },
      onLevels: (levels, currentLevel) => this.#patch({ levels, currentLevel }),
      onAutoplayBlocked: () => this.#patch({ muted: true, autoplayBlocked: true }),
      onRecovering: () => this.#patch({ isBuffering: true }),
      onError: (code, message, fatal) => {
        this.#patch({ error: { code, message, fatal }, isBuffering: false });
        this.#syncWakeLock();
        this.#reportQoE('error', {
          errorCategory: code.includes('SSRF') ? 'ssrf' : code.includes('AUTH') ? 'auth' : 'media',
          includeBitrate: false
        });
      },
      onStatsUpdate: (stats) => {
        const liveLagSec = computeEpgLagSec(stats.playingDateMs);
        this.#patch({ stats, liveLagSec });
        this.#evaluateSponsorCue(stats.playingDateMs);
      },
      onSponsorDateRanges: (cues) => {
        this.#evaluateSponsorCue(this.#state.stats.playingDateMs, cues);
      }
    });

    media.addEventListener('enterpictureinpicture', this.#onEnterPip);
    media.addEventListener('leavepictureinpicture', this.#onLeavePip);
    media.addEventListener('webkitpresentationmodechanged', this.#onPresentationModeChange);
    const pipSupported = this.#detectPipSupported(media);
    const isInPip = this.#isNativePip(media);

    this.#remoteMgr.bindMedia(media);

    mediaCoordinator.register({
      id: this.instanceId,
      pauseFromCoordinator: () => this.pause(),
      getMediaSessionPayload: () => ({
        title:
          this.#state.manifest?.epg?.nowPlaying?.title ||
          this.#state.manifest?.title ||
          'OCME Broadcast',
        artist:
          this.#state.manifest?.epg?.nowPlaying?.creatorName ||
          this.#state.activeChannel?.name ||
          this.#directStreamInput?.channelName ||
          'OCME Network',
        album: this.#directStreamInput
          ? this.#directStreamInput.channelCode
            ? `${this.#directStreamInput.channelCode} · ${this.#directStreamInput.channelName}`
            : this.#directStreamInput.channelName
          : this.#state.activeChannel?.name || 'OCME Broadcast Network',
        artworkUrl: this.#state.manifest?.posterUrl,
        artwork: this.#state.manifest?.artwork,
        isLive: this.#state.isLive,
        isPlaying: this.#state.isPlaying,
        currentTimeSec: this.#state.currentTimeSec,
        durationSec: this.#state.durationSec,
        playbackRate: this.#media?.playbackRate || 1,
        onPlay: () => this.play(),
        onPause: () => this.pause(),
        onStop: () => {
          this.pause();
          if (!this.#state.isLive && this.#state.seekable) this.seek(0);
        },
        onPrev:
          this.#directPrevChannel ??
          (this.#state.channels.length > 1 ? () => void this.prevChannel() : undefined),
        onNext:
          this.#directNextChannel ??
          (this.#state.channels.length > 1 ? () => void this.nextChannel() : undefined),
        onSeekTo: (s) => this.seek(Math.max(0, s)),
        onSeekBy: (d) => this.seek(Math.max(0, this.#state.currentTimeSec + d))
      })
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.#onlineHandler);
      document.addEventListener('visibilitychange', this.#visHandler);
    }

    this.#patch({ ready: true, pipSupported, isInPip });
    if (this.#directStreamInput) {
      void this.loadDirectStream(this.#directStreamInput);
    } else if (this.#state.manifest) {
      void this.loadManifest(this.#state.manifest);
    }
  }

  setMode(mode: PlayerSurfaceMode): void {
    this.#patch({
      mode,
      ...(mode !== 'mini-dock' ? { collapsed: false } : {}),
      aspectMode: mode === 'hero-ambient' ? 'cover' : 'contain'
    });
    this.#syncWakeLock();
  }

  setCollapsed(collapsed: boolean): void {
    if (this.#state.collapsed === collapsed) return;
    this.#patch({ collapsed });
    if (!collapsed) {
      if (this.#state.channels.length > 0 && !this.#state.manifest) {
        const first = this.#state.channels.find(isPlayableChannel) ?? this.#state.channels[0]!;
        const target = this.#preferredSlug || first.slug || first.channelNumber;
        void this.tuneChannel(target);
      } else if (this.#state.manifest && !this.#state.isPlaying) {
        this.play();
      }
    }
  }

  setFullscreenState(isFullscreen: boolean): void {
    if (this.#state.isFullscreen !== isFullscreen) {
      this.#patch({ isFullscreen });
    }
  }

  setPipState(isInPip: boolean): void {
    if (this.#state.isInPip !== isInPip) {
      this.#patch({ isInPip });
    }
  }

  async togglePictureInPicture(): Promise<boolean> {
    if (typeof document === 'undefined' || !this.#media) return false;
    if (this.#state.manifest?.publicMode?.allowPip === false) return false;
    const v = this.#media as HTMLVideoElement & {
      requestPictureInPicture?: () => Promise<PictureInPictureWindow>;
      webkitPresentationMode?: string;
      webkitSetPresentationMode?: (mode: string) => void;
      webkitSupportsPresentationMode?: (mode: string) => boolean;
    };
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        this.#patch({ isInPip: false });
        return false;
      }
      if (typeof v.requestPictureInPicture === 'function' && document.pictureInPictureEnabled !== false) {
        await v.requestPictureInPicture();
        this.#patch({ isInPip: true });
        return true;
      }
      if (
        typeof v.webkitSupportsPresentationMode === 'function' &&
        typeof v.webkitSetPresentationMode === 'function' &&
        v.webkitSupportsPresentationMode('picture-in-picture')
      ) {
        const entering = v.webkitPresentationMode !== 'picture-in-picture';
        v.webkitSetPresentationMode(entering ? 'picture-in-picture' : 'inline');
        this.#patch({ isInPip: entering });
        return entering;
      }
    } catch {
      // Ignore user-gesture or unsupported PiP errors
    }
    return this.#state.isInPip;
  }

  promptAirPlay(): void {
    if (!this.#state.error && !this.#state.config.killSwitch.global && this.#state.config.features.airplay && this.#state.manifest?.authStrategy === 'public')
      this.#remoteMgr.promptAirPlay();
  }

  async promptRemotePlayback(): Promise<void> {
    if (this.#remoteMgr.isCafConnected()) {
      const at = this.#state.currentTimeSec;
      this.#remoteMgr.stopCasting();
      if (this.#state.seekable) this.seek(at);
      this.play();
      return;
    }
    if (!this.#state.config.features.cast || this.#state.manifest?.authStrategy !== 'public' ||
        this.#state.config.killSwitch.global || this.#state.error) return;
    const src = this.#state.manifest?.sources[0];
    await this.#remoteMgr.promptRemotePlayback(
      src
        ? {
            url: src.url,
            type: src.type,
            title:
              this.#state.manifest?.epg?.nowPlaying?.title ||
              this.#state.manifest?.title ||
              'OCME Broadcast',
            subtitle:
              this.#state.manifest?.epg?.nowPlaying?.creatorName ||
              this.#state.activeChannel?.name ||
              this.#state.manifest?.subtitle,
            artworkUrl: this.#state.manifest?.posterUrl,
            isLive: this.#state.isLive,
            currentTimeSec: this.#state.currentTimeSec
          }
        : undefined
    );
  }

  #syncWakeLock(): void {
    const visible = typeof document === 'undefined' || document.visibilityState === 'visible';
    const hold =
      visible &&
      this.#state.isPlaying &&
      !this.#state.muted &&
      this.#state.mode !== 'audio-card' &&
      this.#state.mode !== 'hero-ambient';
    void this.#wakeLock.sync(hold);
  }

  setLocale(locale: OcmeLocale): void {
    this.#patch({ locale });
  }

  #blocked(channel?: string | null, did?: string, target: OcmeChannelV2 | null = null): boolean {
    const k = this.#state.config.killSwitch;
    const work = did && isWorkDisabledByKillSwitch(did, k.disabledWorks);
    const disabled = [channel, target?.id, target?.publicOrigin].some(
      key => key && k.disabledChannels?.includes(key)
    );
    if (!k.global && !work && !disabled) return false;
    ++this.#manifestGen;
    if (this.#nowPlayingTimer) clearInterval(this.#nowPlayingTimer);
    this.#stopTelemetryHeartbeat();
    this.#teardownAndStop({
      activeChannel: target,
      error: {
        code: work ? 'ERR_WORK_DISABLED' : 'ERR_CHANNEL_DISABLED',
        message: k.reason || (work ? 'Work unavailable' : 'Channel temporarily unavailable'),
        fatal: true
      }
    });
    return true;
  }

  #blockWirelessOutput(): void {
    this.#teardownAndStop({
      error: {
        code: 'ERR_REMOTE_OUTPUT_RESTRICTED',
        message: 'Disconnect the wireless display before playing this media.',
        fatal: true
      }
    });
  }

  #prepareOutput(): boolean {
    const { manifest, config, error } = this.#state;
    const shareable = manifest?.authStrategy === 'public' && !error?.fatal &&
      !config.killSwitch.global && (manifest.status === 'live' || manifest.status === 'vod');
    const allowed = this.#remoteMgr.setPermissions(
      shareable && config.features.airplay, shareable && config.features.cast
    );
    if (!allowed && !error?.fatal) this.#blockWirelessOutput();
    return allowed;
  }

  /** Explicit host policy takes precedence over bootstrap defaults, including during refreshes. */
  setConfig(rawConfig: unknown): void {
    this.#hostConfig = true;
    this.#applyConfig(rawConfig);
  }

  #applyConfig(rawConfig: unknown): void {
    const config = parseOcmePlayerConfigV1(rawConfig, { allowLocalDev: this.#allowLocalDev });
    this.#telemetry?.setEndpoint(config.telemetryEndpoint);
    this.#remoteMgr.setReceiverAppId(config.castReceiverAppId);
    if (!config.features.cast) this.#remoteMgr.stopCasting();
    this.#patch({ config });
    this.syncWebMcp(config.features.webmcp);
    const { manifest, activeChannel, error, collapsed } = this.#state;
    if (!manifest && !activeChannel) return;
    if (this.#blocked(activeChannel?.slug ?? manifest?.slug, manifest?.provenance.contentDid, activeChannel)) return;
    // Only re-enter the normal source validation path for the current policy stop.
    // A dismissed dock or an explicitly paused program must stay quiet.
    if (error?.code.endsWith('_DISABLED') && this.engine && manifest?.authStrategy === 'public') {
      this.#restoringPaused = collapsed || this.#userPaused;
      void this.retry();
      if (this.#restoringPaused) this.pause();
      this.#restoringPaused = false;
    } else {
      this.#prepareOutput();
    }
  }

  setSkin(skinOrId: string | OcmeSkinV2): void {
    let resolved: OcmeSkinV2 | null = null;
    if (typeof skinOrId === 'string') {
      resolved = BUILT_IN_SKINS[skinOrId] ?? BUILT_IN_SKINS['ocme-liquid-glass']!;
    } else {
      resolved = parseOcmeSkinV2(skinOrId, {
        allowLocalDev: this.#allowLocalDev,
        enforceSourceKind: 'remote-https'
      });
    }
    if (!resolved) return;
    if (resolved.id === 'channel-brand' && this.#state.activeChannel?.branding.accentColor) {
      resolved = applyChannelBrandToSkin(resolved, this.#state.activeChannel.branding.accentColor);
    }
    this.#patch({ skin: resolved });
  }

  setChannels(channels: OcmeChannelV2[]): void {
    this.#patch({ channels });
  }

  async loadBootstrap(
    bootstrapUrl: string,
    initialSlug?: string
  ): Promise<OcmeChannelV2[]> {
    const startGen = this.#manifestGen;
    const request = ++this.#bootstrapGen;
    // A newer directory, media selection or disconnect owns this session now.
    const stale = () => request !== this.#bootstrapGen || startGen !== this.#manifestGen;
    const res = await fetchBootstrap(bootstrapUrl, { allowLocalDev: this.#allowLocalDev }).catch(error => {
      if (!stale()) throw error;
    });
    if (!res || stale()) return this.#state.channels;
    this.#preferredSlug = initialSlug;
    if (!this.#hostConfig) this.#applyConfig(res.config);
    this.setChannels(res.channels);
    this.#tvGuideBySlug = res.tvGuideBySlug as TvGuideBySlug;
    // Defer tuning/HLS fetch when mini-dock starts collapsed (zero background HLS churn until expanded)
    if (this.#state.mode === 'mini-dock' && this.#state.collapsed) {
      const previewCh =
        (initialSlug
          ? res.channels.find((c) => c.slug === initialSlug || String(c.channelNumber) === initialSlug)
          : undefined) ??
        res.channels.find(isPlayableChannel) ??
        res.channels[0] ??
        null;
      if (previewCh) this.#patch({ activeChannel: previewCh });
      return res.channels;
    }
    if (startGen === this.#manifestGen) {
      if (initialSlug) {
        await this.tuneChannel(initialSlug);
      } else if (!this.#state.activeChannel && res.channels.length > 0) {
        const firstPlayable = res.channels.find(isPlayableChannel) ?? res.channels[0]!;
        await this.tuneChannel(firstPlayable.slug ?? firstPlayable.channelNumber);
      }
    }
    return res.channels;
  }

  #evaluateSponsorCue(
    playingDateMs: number | null,
    cues: SponsorDateRangeCue[] = this.#state.sponsorCues
  ): void {
    const prev = this.#state.activeSponsorCue;
    const next = findActiveSponsorCue(cues, playingDateMs);
    if (next && playingDateMs !== null) this.#adTelemetry.trackPlayback(next, playingDateMs);
    const activeChanged =
      prev?.id !== next?.id ||
      prev?.startDateMs !== next?.startDateMs ||
      prev?.endDateMs !== next?.endDateMs;
    if (activeChanged || cues !== this.#state.sponsorCues) {
      this.#patch({ activeSponsorCue: next, sponsorCues: cues });
    }
    if (activeChanged) this.#onSponsorCueChange?.(next, cues);
  }

  #teardownAndStop(extraPatch: Partial<OcmePlayerState> = {}): void {
    this.#remoteMgr.stopCasting();
    this.#remoteMgr.setPermissions(false, false);
    this.engine?.teardownPlayback();
    this.#evaluateSponsorCue(null, []);
    this.#patch({ isPlaying: false, isBuffering: false, ...extraPatch });
    this.#syncWakeLock();
    mediaCoordinator.updateMetadata(this.instanceId);
  }

  async tuneChannel(slugOrNumber: string | number): Promise<void> {
    this.#directStreamInput = null;
    this.#directPrevChannel = undefined;
    this.#directNextChannel = undefined;
    this.#userPaused = false;
    const target = this.#state.channels.find((c) =>
      typeof slugOrNumber === 'number'
        ? c.channelNumber === slugOrNumber
        : (c.slug !== null && c.slug === slugOrNumber) || String(c.channelNumber) === slugOrNumber
    );
    if (!target) {
      this.#patch({
        error: { code: 'ERR_CHANNEL_NOT_FOUND', message: `Channel ${slugOrNumber} not found`, fatal: true }
      });
      return;
    }

    // Synchronously clear provenance + trigger 2.2s Zap OSD before switching stream
    const guide = target.slug ? this.#tvGuideBySlug[target.slug] : undefined;
    const manifest = channelToManifest(target, guide);
    const updatedSkin =
      this.#state.skin.id === 'channel-brand'
        ? applyChannelBrandToSkin(BUILT_IN_SKINS['channel-brand']!, target.branding.accentColor)
        : this.#state.skin;

    this.#showZapBanner({
      displayNumber: target.displayNumber,
      title: target.name,
      subtitle: guide?.nowPlaying?.title || target.tagline,
      isLive: isPlayableChannel(target)
    });

    const isChannelSwitch = Boolean(this.#state.activeChannel && this.#state.activeChannel.id !== target.id);
    this.#loadStartedAtMs = Date.now();
    this.#hasReportedStartup = false;
    this.#bufferingStartedAtMs = 0;
    this.#rebufferCount = 0;
    if (isChannelSwitch) {
      this.#telemetry?.report({
        event: 'zap',
        surfaceMode: this.#state.mode,
        targetType: 'channel',
        targetId: target.slug || String(target.channelNumber) || 'unknown',
        playerVersion: OCME_PLAYER_VERSION
      });
    }

    this.#patch({
      activeChannel: target,
      collapsed: this.#restoringPaused && this.#state.collapsed,
      peekingChannel: null,
      peekingManifest: null,
      skin: updatedSkin,
      error: null
    });

    const expectedGen = ++this.#manifestGen;
    await this.loadManifest(manifest, { fromChannel: target, preAllocatedGen: expectedGen });
    if (expectedGen === this.#manifestGen && this.#state.activeChannel?.id === target.id) {
      void this.#refreshActiveNowPlaying(target, expectedGen);
      this.#startNowPlayingPolling(target, expectedGen);
    }
  }

  #normalizeMediaImages(input: {
    posterUrl?: string;
    artworkUrl?: string;
    artwork?: MediaImage[];
  }) {
    const safeImg = (u?: string) =>
      u && isSafeRasterUrl(u, this.#allowLocalDev)
        ? (normalizeHttpsUrl(u, { allowLocalDev: this.#allowLocalDev }) ?? undefined)
        : undefined;
    const safePoster = safeImg(input.posterUrl);
    const safeArtworkUrl = safeImg(input.artworkUrl);
    const safeArtwork = input.artwork
      ?.map((a) => {
        const src = safeImg(a.src);
        return src
          ? { src, ...(a.sizes ? { sizes: a.sizes } : {}), ...(a.type ? { type: a.type } : {}) }
          : null;
      })
      .filter((a): a is NonNullable<typeof a> => a !== null)
      .slice(0, 12);
    return { safePoster, safeArtworkUrl, safeArtwork };
  }

  // Startup policy and direct stream defaults apply until the listener chooses
  // sound. Keep that choice on this controller only, across live retunes.
  #initialMute(isLive: boolean, initial?: boolean): boolean {
    if (!isLive) this.#liveMuted = undefined;
    if (isLive && this.#state.autoplayBlocked) return true;
    return this.#liveMuted ?? initial ?? (
      this.#state.muted ||
      this.#state.config.autoplayPolicy === 'muted-autoplay' ||
      this.#state.mode === 'hero-ambient'
    );
  }

  #canAutoplay(): boolean {
    return !this.#startPaused && !this.#restoringPaused && this.#state.config.autoplayPolicy !== 'user-gesture';
  }

  async loadDirectStream(input: OcmeDirectStreamInput): Promise<void> {
    this.#manifestGen++;
    if (this.#nowPlayingTimer) {
      clearInterval(this.#nowPlayingTimer);
      this.#nowPlayingTimer = null;
    }
    this.#userPaused = false;
    this.#directStreamInput = { ...input };
    this.#directPrevChannel = input.onPrevChannel;
    this.#directNextChannel = input.onNextChannel;

    const safeUrl = normalizeHttpsUrl(input.hlsUrl, { allowLocalDev: this.#allowLocalDev });
    if (!safeUrl) {
      this.#teardownAndStop({
        activeChannel: null,
        error: { code: 'ERR_SSRF_BLOCKED', message: 'Blocked unsafe stream URL', fatal: true }
      });
      return;
    }

    const isLive = input.isLive ?? true;
    const { safePoster, safeArtworkUrl, safeArtwork } = this.#normalizeMediaImages(input);

    const manifest: OcmePlaybackManifestV1 = {
      schemaVersion: 1,
      kind: isLive ? 'live-channel' : 'vod-wheel',
      authStrategy: 'public',
      status: isLive ? 'live' : 'vod',
      slug: input.channelId,
      title: input.programTitle || input.channelName,
      subtitle: input.channelCode || input.channelName,
      sources: [{ url: safeUrl, type: 'hls', label: isLive ? 'Live HLS' : 'HLS' }],
      posterUrl: safeArtworkUrl ?? safePoster,
      artwork: safeArtwork && safeArtwork.length > 0 ? safeArtwork : undefined,
      provenance: {
        c2paVerificationState: 'none',
        creators: [],
        splitState: 'dynamic',
        splits: []
      },
      epg: {
        nowPlaying: {
          title: input.programTitle || input.channelName,
          creatorName: input.creatorName || input.channelName
        },
        upcoming: []
      }
    };

    if (this.#blocked(input.channelId)) {
      this.#patch({ manifest });
      return;
    }
    const muted = this.#initialMute(isLive, input.muted);

    this.#evaluateSponsorCue(null, []);
    this.#patch({
      activeChannel: null,
      peekingChannel: null,
      peekingManifest: null,
      manifest,
      isLive,
      seekable: !isLive,
      muted,
      error: null,
      levels: []
    });

    mediaCoordinator.updateMetadata(this.instanceId);

    if (!this.engine) return;

    this.#remoteMgr.stopCasting();
    await this.engine.load({
      url: safeUrl,
      type: 'hls',
      isLive,
      autoplay: input.autoplay !== false && this.#canAutoplay(),
      muted,
      workerPath: this.#workerPath,
      allowLocalDev: this.#allowLocalDev,
      hlsOverrides: this.#state.config.hlsOverrides
    });
  }

  updateMetadata(input: OcmeMetadataUpdateInput): void {
    if (input.onPrevChannel !== undefined) this.#directPrevChannel = input.onPrevChannel;
    if (input.onNextChannel !== undefined) this.#directNextChannel = input.onNextChannel;
    if (this.#directStreamInput) {
      const merged = { ...this.#directStreamInput };
      for (const k of [
        'channelName',
        'channelCode',
        'programTitle',
        'creatorName',
        'posterUrl',
        'artworkUrl',
        'artwork',
        'isLive'
      ] as const) {
        if (input[k] !== undefined) (merged as Record<string, unknown>)[k] = input[k];
      }
      this.#directStreamInput = merged;
    }

    const cur = this.#state.manifest;
    if (cur) {
      const { safePoster, safeArtworkUrl, safeArtwork } = this.#normalizeMediaImages(input);

      const nextTitle = input.programTitle ?? cur.epg?.nowPlaying?.title ?? cur.title;
      const nextCreator =
        input.creatorName !== undefined ? input.creatorName : cur.epg?.nowPlaying?.creatorName;

      this.#patch({
        ...(input.isLive !== undefined ? { isLive: input.isLive, seekable: !input.isLive } : {}),
        manifest: {
          ...cur,
          ...(input.programTitle !== undefined ? { title: input.programTitle } : {}),
          ...(input.channelCode !== undefined ? { subtitle: input.channelCode } : {}),
          ...(safeArtworkUrl || safePoster ? { posterUrl: safeArtworkUrl ?? safePoster } : {}),
          ...(safeArtwork ? { artwork: safeArtwork } : {}),
          epg: {
            nowPlaying: {
              ...(cur.epg?.nowPlaying ?? { title: nextTitle }),
              ...(input.programTitle !== undefined ? { title: input.programTitle } : {}),
              ...(nextCreator !== undefined ? { creatorName: nextCreator } : {})
            },
            upcoming: cur.epg?.upcoming ?? []
          }
        }
      });
    }

    mediaCoordinator.updateMetadata(this.instanceId);
  }

  async loadManifest(
    rawManifest: unknown,
    options?: { fromChannel?: OcmeChannelV2; preAllocatedGen?: number }
  ): Promise<void> {
    if (options?.preAllocatedGen === undefined) {
      this.#manifestGen++;
    }
    this.#userPaused = false;
    if (!options?.fromChannel) {
      this.#directStreamInput = null;
      this.#directPrevChannel = undefined;
      this.#directNextChannel = undefined;
    }
    if (!options?.fromChannel && this.#nowPlayingTimer) {
      clearInterval(this.#nowPlayingTimer);
      this.#nowPlayingTimer = null;
    }
    const manifest = parseOcmePlaybackManifestV1(rawManifest, {
      allowLocalDev: this.#allowLocalDev
    });
    if (!manifest) {
      this.#teardownAndStop({
        ...(!options?.fromChannel ? { activeChannel: null } : {}),
        error: { code: 'ERR_INVALID_MANIFEST', message: 'Invalid playback manifest', fatal: true }
      });
      return;
    }

    if (this.#blocked(options?.fromChannel?.slug ?? manifest.slug, manifest.provenance.contentDid, options?.fromChannel)) {
      this.#patch({ manifest });
      return;
    }

    if (manifest.authStrategy === 'omarchy-sentinel-session') {
      this.#teardownAndStop({
        ...(!options?.fromChannel ? { activeChannel: null } : {}),
        manifest,
        isLive: manifest.kind === 'live-channel',
        seekable: false,
        error: {
          code: 'ERR_NATIVE_AUTH_REQUIRED',
          message: 'Stream requires native Omarchy / TV Sentinel session authentication',
          fatal: true
        }
      });
      return;
    }

    const primary = manifest.sources[0];
    const isLive = manifest.kind === 'live-channel';
    const seekable = !isLive && manifest.status === 'vod';
    const muted = this.#initialMute(isLive);

    this.#evaluateSponsorCue(null, []);
    this.#patch({
      ...(!options?.fromChannel ? { activeChannel: null } : {}),
      manifest,
      isLive,
      seekable,
      muted,
      error: null,
      levels: []
    });

    if (manifest.status === 'coming_soon' || manifest.status === 'offline' || manifest.status === 'preparing' || !primary) {
      this.#teardownAndStop();
      return;
    }

    if (!this.engine) return;

    this.#remoteMgr.stopCasting();
    await this.engine.load({
      url: primary.url,
      type: primary.type,
      mimeType: primary.mimeType,
      isLive,
      autoplay: this.#canAutoplay(),
      muted,
      workerPath: this.#workerPath,
      allowLocalDev: this.#allowLocalDev,
      hlsOverrides: this.#state.config.hlsOverrides
    });
  }

  async peekChannel(slug: string | null): Promise<void> {
    if (!slug) {
      this.#patch({ peekingChannel: null, peekingManifest: null });
      return;
    }
    const target = this.#state.channels.find((c) => c.slug !== null && c.slug === slug);
    if (!target) return;
    const baseManifest = channelToManifest(target, target.slug ? this.#tvGuideBySlug[target.slug] : undefined);
    this.#patch({ peekingChannel: target, peekingManifest: baseManifest });
    const liveInfo = await fetchChannelNowPlaying(target, { allowLocalDev: this.#allowLocalDev }).catch(
      () => null
    );
    if (liveInfo && this.#state.peekingChannel?.slug === slug) {
      this.#patch({
        peekingManifest: {
          ...baseManifest,
          provenance: liveInfo.provenance ?? baseManifest.provenance,
          epg: { nowPlaying: liveInfo.nowPlaying, upcoming: liveInfo.upcoming }
        }
      });
    }
  }

  async #refreshActiveNowPlaying(ch: OcmeChannelV2, expectedGen?: number): Promise<void> {
    const gen = expectedGen ?? this.#manifestGen;
    const res = await fetchChannelNowPlaying(ch, { allowLocalDev: this.#allowLocalDev }).catch(
      () => null
    );
    if (
      !res ||
      gen !== this.#manifestGen ||
      this.#state.activeChannel?.id !== ch.id ||
      !this.#state.manifest
    ) {
      return;
    }
    this.#patch({
      manifest: {
        ...this.#state.manifest,
        provenance: res.provenance ?? this.#state.manifest.provenance,
        epg: { nowPlaying: res.nowPlaying, upcoming: res.upcoming }
      }
    });
    mediaCoordinator.updateMetadata(this.instanceId);
  }

  #startNowPlayingPolling(ch: OcmeChannelV2, expectedGen: number): void {
    if (this.#nowPlayingTimer) clearInterval(this.#nowPlayingTimer);
    this.#nowPlayingTimer = setInterval(() => {
      if (expectedGen !== this.#manifestGen || this.#state.activeChannel?.id !== ch.id) {
        if (this.#nowPlayingTimer) {
          clearInterval(this.#nowPlayingTimer);
          this.#nowPlayingTimer = null;
        }
        return;
      }
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void this.#refreshActiveNowPlaying(ch, expectedGen);
    }, 15_000);
  }

  #showZapBanner(banner: NonNullable<OcmePlayerState['zapBanner']>): void {
    if (this.#zapTimer) clearTimeout(this.#zapTimer);
    this.#patch({ zapBanner: banner });
    this.#zapTimer = setTimeout(() => {
      this.#patch({ zapBanner: null });
    }, 2200);
  }

  async retry(): Promise<void> {
    this.#userPaused = false;
    this.engine?.setUserPaused(false);
    this.#patch({ error: null });
    if (this.#directStreamInput) {
      await this.loadDirectStream(this.#directStreamInput);
    } else if (this.#state.activeChannel) {
      await this.tuneChannel(this.#state.activeChannel.slug ?? this.#state.activeChannel.channelNumber);
    } else if (this.#state.manifest) {
      await this.loadManifest(this.#state.manifest);
    }
  }

  play(): void {
    if (this.#state.config.killSwitch.global || this.#state.error?.code.endsWith('_DISABLED')) return;
    this.#userPaused = false;
    if (this.#remoteMgr.isCafConnected()) {
      if (!this.#state.isPlaying) this.#remoteMgr.toggleCafPlayPause();
      return;
    }
    if (!this.#media) return;
    this.engine?.prepareResume();
    if (!this.#media.muted) mediaCoordinator.claimActive(this.instanceId);
    const generation = this.#manifestGen;
    void this.#media.play().catch((err: unknown) => {
      if (generation !== this.#manifestGen || isAbortError(err)) return;
      const name = (err as { name?: string } | null)?.name;
      if (name === 'NotAllowedError') {
        if (this.#media) this.#media.muted = true;
        this.#patch({ autoplayBlocked: true, muted: true });
      }
    });
    this.#syncWakeLock();
  }

  pause(): void {
    this.#userPaused = true;
    this.engine?.setUserPaused(true);
    if (this.#remoteMgr.isCafConnected()) {
      if (this.#state.isPlaying) this.#remoteMgr.toggleCafPlayPause();
      this.#patch({ isPlaying: false });
      mediaCoordinator.updateMetadata(this.instanceId);
      return;
    }
    this.#media?.pause();
    this.#patch({ isPlaying: false });
    this.#syncWakeLock();
    mediaCoordinator.updateMetadata(this.instanceId);
  }

  togglePlay(): void {
    if (this.#remoteMgr.isCafConnected()) {
      this.#remoteMgr.toggleCafPlayPause();
      return;
    }
    if (this.#media?.paused) this.play();
    else this.pause();
  }

  setMuted(muted: boolean): void {
    if (this.#remoteMgr.isCafConnected()) return;
    const volume = !muted && this.#state.volume === 0 ? this.#lastAudibleVolume : this.#state.volume;
    this.#applySound(muted, volume);
  }

  toggleMute(): void {
    this.setMuted(!this.#state.muted);
  }

  setVolume(volume: number): void {
    if (this.#remoteMgr.isCafConnected()) return;
    if (!Number.isFinite(volume)) return;
    const v = Math.max(0, Math.min(1, volume));
    this.#applySound(v === 0, v);
  }

  #applySound(muted: boolean, volume: number): void {
    if (this.#state.isLive) this.#liveMuted = muted;
    if (volume > 0) this.#lastAudibleVolume = volume;
    if (this.#media) {
      if (this.#media.volume !== volume) this.#media.volume = volume;
      this.#media.muted = muted;
    }
    this.#patch({ volume, muted, autoplayBlocked: muted && this.#state.autoplayBlocked });
    this.#syncWakeLock();
    if (!muted && this.#state.isPlaying) mediaCoordinator.claimActive(this.instanceId);
  }

  seek(timeSec: number): void {
    if (!this.#state.seekable) return;
    const target = Math.max(0, Math.min(this.#state.durationSec || timeSec, timeSec));
    if (this.#remoteMgr.isCafConnected()) {
      this.#remoteMgr.seekCaf(target);
      return;
    }
    if (!this.#media) return;
    this.#media.currentTime = target;
    this.#patch({ currentTimeSec: target });
    mediaCoordinator.updatePosition(this.instanceId, true);
  }

  seekBy(deltaSec: number): void {
    if (!this.#state.seekable) return;
    this.seek(this.#state.currentTimeSec + deltaSec);
  }

  jumpToLiveEdge(): void {
    this.engine?.jumpToLiveEdge();
  }

  setQualityLevel(index: number): void {
    this.engine?.setQualityLevel(index);
    this.#patch({ currentLevel: index });
  }

  toggleAspectMode(): void {
    this.#patch({
      aspectMode: this.#state.aspectMode === 'contain' ? 'cover' : 'contain'
    });
  }

  setCaptions(enabled: boolean): void {
    const tracks = this.#captionTracks();
    const selected = tracks.find(t => t.mode === 'showing') ??
      tracks.find(t => t.language === this.#state.locale) ?? tracks[0];
    for (const track of tracks) track.mode = enabled && track === selected ? 'showing' : 'disabled';
    this.#trackChange();
  }

  setShortcutsEnabled(enabled: boolean): void {
    this.#patch({ shortcutsEnabled: enabled });
  }

  async nextChannel(): Promise<void> {
    if (!this.#state.config.features.channelSwitcher || this.#state.channels.length === 0) return;
    const idx = this.#state.channels.findIndex((c) => c.id === this.#state.activeChannel?.id);
    const next = this.#state.channels[(idx + 1) % this.#state.channels.length]!;
    await this.tuneChannel(next.slug ?? next.channelNumber);
  }

  async prevChannel(): Promise<void> {
    if (!this.#state.config.features.channelSwitcher || this.#state.channels.length === 0) return;
    const idx = this.#state.channels.findIndex((c) => c.id === this.#state.activeChannel?.id);
    const prev =
      this.#state.channels[(idx - 1 + this.#state.channels.length) % this.#state.channels.length]!;
    await this.tuneChannel(prev.slug ?? prev.channelNumber);
  }

  syncWebMcp(mode: WebMcpMode): void {
    this.#webmcp.sync(mode, {
      getStateSnapshot: () => ({
        isPlaying: this.#state.isPlaying,
        currentTimeSec: this.#state.currentTimeSec,
        durationSec: this.#state.durationSec,
        muted: this.#state.muted,
        captionsEnabled: this.#state.captionsEnabled,
        isLive: this.#state.isLive,
        title:
          this.#state.manifest?.epg?.nowPlaying?.title ||
          this.#state.manifest?.title ||
          'OCME Broadcast',
        channelSlug: this.#state.activeChannel?.slug ?? undefined,
        c2paVerificationState: this.#state.manifest?.provenance.c2paVerificationState ?? 'none',
        creators: this.#state.manifest?.provenance.creators ?? [],
        splits: this.#state.manifest?.provenance.splits ?? []
      }),
      play: () => this.play(),
      pause: () => this.pause(),
      seek: (s) => this.seek(s),
      setMuted: (m) => this.setMuted(m),
      setCaptions: (c) => this.setCaptions(c)
    });
  }

  #flushStallQoE(): void {
    if (this.#bufferingStartedAtMs > 0 && this.#hasReportedStartup) {
      const stalledMs = Math.max(0, Date.now() - this.#bufferingStartedAtMs);
      this.#bufferingStartedAtMs = 0;
      if (stalledMs >= 8000) {
        this.#reportQoE('stall', { stalledMs, rebufferCount: this.#rebufferCount });
      }
    }
  }

  #reportQoE(
    event: 'startup' | 'rebuffer' | 'stall' | 'heartbeat' | 'zap' | 'error',
    extra: {
      startupMs?: number;
      rebufferCount?: number;
      stalledMs?: number;
      errorCategory?: 'ssrf' | 'auth' | 'media';
      includeBitrate?: boolean;
    } = {}
  ): void {
    const m = this.#state.manifest;
    if (!m) return;
    const rawBr = extra.includeBitrate === false ? undefined : this.#state.stats.bitrateKbps;
    const bitrateKbps =
      typeof rawBr === 'number' && Number.isFinite(rawBr) && rawBr > 0 ? Math.round(rawBr) : undefined;
    this.#telemetry?.report({
      event,
      surfaceMode: this.#state.mode,
      targetType: m.kind === 'live-channel' ? 'channel' : 'work',
      targetId: m.slug || m.provenance.contentDid || 'unknown',
      playerVersion: OCME_PLAYER_VERSION,
      ...(extra.startupMs !== undefined ? { startupMs: Math.round(extra.startupMs) } : {}),
      ...(extra.rebufferCount !== undefined ? { rebufferCount: extra.rebufferCount } : {}),
      ...(extra.stalledMs !== undefined ? { stalledMs: Math.round(extra.stalledMs) } : {}),
      ...(extra.errorCategory ? { errorCategory: extra.errorCategory } : {}),
      ...(bitrateKbps !== undefined ? { bitrateKbps } : {})
    });
  }

  #startTelemetryHeartbeat(): void {
    if (!this.#telemetry || this.#telemetryHeartbeatTimer) return;
    this.#telemetryHeartbeatTimer = setInterval(() => {
      if (this.#state.isPlaying && !this.#state.isBuffering) {
        this.#reportQoE('heartbeat');
      }
    }, 30_000);
  }

  #stopTelemetryHeartbeat(): void {
    if (this.#telemetryHeartbeatTimer) {
      clearInterval(this.#telemetryHeartbeatTimer);
      this.#telemetryHeartbeatTimer = null;
    }
  }

  dispose(): void {
    // Invalidate pending tunes and bootstrap reads before they can restart polling.
    ++this.#manifestGen;
    if (this.#zapTimer) clearTimeout(this.#zapTimer);
    if (this.#nowPlayingTimer) clearInterval(this.#nowPlayingTimer);
    this.#stopTelemetryHeartbeat();
    if (this.#media) {
      this.#media.textTracks?.removeEventListener?.('change', this.#trackChange);
      this.#media.removeEventListener('enterpictureinpicture', this.#onEnterPip);
      this.#media.removeEventListener('leavepictureinpicture', this.#onLeavePip);
      this.#media.removeEventListener('webkitpresentationmodechanged', this.#onPresentationModeChange);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.#onlineHandler);
      document.removeEventListener('visibilitychange', this.#visHandler);
    }
    void this.#wakeLock.release();
    this.#remoteMgr.dispose();
    this.#webmcp.unregisterAll();
    mediaCoordinator.unregister(this.instanceId);
    this.engine?.dispose();
    this.engine = null;
    this.#listeners.clear();
  }
}
