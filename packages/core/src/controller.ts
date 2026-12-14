// SPDX-License-Identifier: MIT
import {
  DEFAULT_PLAYER_CONFIG_V1,
  type OcmeChannelV2,
  type OcmeEpgProgramItem,
  type OcmePlaybackManifestV1,
  type OcmePlayerConfigV1,
  type OcmeSkinV2,
  isPlayableChannel,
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
import { OcmeMediaEngine } from './media-engine.js';
import { WakeLockManager, mediaCoordinator } from './media-session.js';
import {
  type CastState,
  OcmeRemotePlaybackManager,
  type RemoteTargetKind
} from './remote-playback.js';
import { QoETelemetryReporter } from './telemetry.js';
import { WebMcpManager } from './webmcp.js';

export const OCME_PLAYER_VERSION = '0.2.0';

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
}

export interface OcmeControllerInit {
  mode?: PlayerSurfaceMode;
  collapsed?: boolean;
  locale?: OcmeLocale;
  skinId?: string;
  workerPath?: string;
  allowLocalDev?: boolean;
  webmcp?: WebMcpMode;
}

type StateListener = (state: OcmePlayerState) => void;

export class OcmePlayerController {
  readonly instanceId = `ocme_${Math.random().toString(36).slice(2, 12)}`;
  private media: HTMLMediaElement | null = null;
  private engine: OcmeMediaEngine | null = null;
  private listeners = new Set<StateListener>();
  private telemetry: QoETelemetryReporter;
  private webmcp = new WebMcpManager();
  private wakeLock = new WakeLockManager();
  private remoteMgr: OcmeRemotePlaybackManager;
  private preferredSlug?: string;
  private allowLocalDev: boolean;
  private workerPath?: string;
  private zapTimer: ReturnType<typeof setTimeout> | null = null;
  private nowPlayingTimer: ReturnType<typeof setInterval> | null = null;
  private manifestGen = 0;
  private tvGuideBySlug: Record<string, { nowPlaying?: OcmeEpgProgramItem; upcoming: OcmeEpgProgramItem[] }> = {};
  private onlineHandler = () => this.engine?.handleOnline();
  private visHandler = () => {
    if (typeof document !== 'undefined') {
      const visible = document.visibilityState === 'visible';
      this.engine?.handleVisibilityChange(visible);
      // Never pause audible playback, CarPlay, audio-card, cinema, embed, or mini-dock on screen lock;
      // only pause muted ambient hero backgrounds while tab is hidden to save decode CPU.
      if (!visible && this.state.mode === 'hero-ambient' && this.state.muted && this.state.isPlaying) {
        this.media?.pause();
      }
      this.syncWakeLock();
    }
  };

  private state: OcmePlayerState;

  constructor(init: OcmeControllerInit = {}) {
    this.allowLocalDev = Boolean(init.allowLocalDev);
    this.workerPath = init.workerPath;
    this.telemetry = new QoETelemetryReporter(null, this.allowLocalDev);

    const initialSkin =
      BUILT_IN_SKINS[init.skinId ?? 'ocme-liquid-glass'] ?? BUILT_IN_SKINS['ocme-liquid-glass']!;

    this.remoteMgr = new OcmeRemotePlaybackManager(
      {
        onStateChange: (snap) => {
          this.patch({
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
        onCafRemoteControl: (caf) => {
          if (caf.connected) {
            this.patch({
              ...(typeof caf.isPaused === 'boolean' ? { isPlaying: !caf.isPaused } : {}),
              ...(typeof caf.currentTimeSec === 'number' ? { currentTimeSec: caf.currentTimeSec } : {})
            });
            mediaCoordinator.updatePosition(this.instanceId, true);
          }
        }
      },
      { allowLocalDev: this.allowLocalDev }
    );

    const mode = init.mode ?? 'cinema';
    this.state = {
      ready: false,
      mode,
      collapsed: mode === 'mini-dock' ? (init.collapsed ?? true) : false,
      locale: init.locale ?? 'en',
      isPlaying: false,
      isBuffering: false,
      autoplayBlocked: false,
      muted: mode === 'hero-ambient' || mode === 'mini-dock',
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
      zapBanner: null
    };
  }

  getState(): OcmePlayerState {
    return this.state;
  }

  getLabels() {
    return OCME_I18N[this.state.locale];
  }

  subscribe(fn: StateListener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  private patch(partial: Partial<OcmePlayerState>): void {
    this.state = { ...this.state, ...partial };
    for (const fn of this.listeners) fn(this.state);
  }

  attachMedia(media: HTMLMediaElement): void {
    this.media = media;
    this.engine?.dispose();
    this.engine = new OcmeMediaEngine(media, {
      onPlaying: () => {
        this.patch({ isPlaying: true, isBuffering: false, error: null });
        this.syncWakeLock();
        if (!media.muted) mediaCoordinator.claimActive(this.instanceId);
        mediaCoordinator.updateMetadata(this.instanceId);
        if (this.state.manifest) {
          this.telemetry.report({
            event: 'startup',
            surfaceMode: this.state.mode,
            targetType: this.state.manifest.kind === 'live-channel' ? 'channel' : 'work',
            targetId: this.state.manifest.slug || this.state.manifest.provenance.contentDid || 'unknown',
            playerVersion: OCME_PLAYER_VERSION
          });
        }
      },
      onBuffering: (isBuffering) => this.patch({ isBuffering }),
      onTimeUpdate: (currentTimeSec, durationSec) => {
        this.patch({ currentTimeSec, durationSec });
        mediaCoordinator.updatePosition(this.instanceId);
      },
      onLevels: (levels, currentLevel) => this.patch({ levels, currentLevel }),
      onAutoplayBlocked: () => this.patch({ muted: true, autoplayBlocked: true }),
      onRecovering: () => this.patch({ isBuffering: true }),
      onError: (code, message, fatal) => {
        this.patch({ error: { code, message, fatal }, isBuffering: false });
        this.syncWakeLock();
        if (this.state.manifest) {
          this.telemetry.report({
            event: 'error',
            surfaceMode: this.state.mode,
            targetType: this.state.manifest.kind === 'live-channel' ? 'channel' : 'work',
            targetId: this.state.manifest.slug || this.state.manifest.provenance.contentDid || 'unknown',
            playerVersion: OCME_PLAYER_VERSION,
            errorCategory: code.includes('SSRF') ? 'ssrf' : code.includes('AUTH') ? 'auth' : 'media'
          });
        }
      },
      onStatsUpdate: (stats) => {
        const liveLagSec = computeEpgLagSec(stats.playingDateMs);
        this.patch({ stats, liveLagSec });
      }
    });

    this.remoteMgr.bindMedia(media);

    mediaCoordinator.register({
      id: this.instanceId,
      pauseFromCoordinator: () => this.pause(),
      getMediaSessionPayload: () => ({
        title:
          this.state.manifest?.epg?.nowPlaying?.title ||
          this.state.manifest?.title ||
          'OCME Broadcast',
        artist:
          this.state.manifest?.epg?.nowPlaying?.creatorName ||
          this.state.activeChannel?.name ||
          'OCME Network',
        artworkUrl: this.state.manifest?.posterUrl,
        artwork: this.state.manifest?.artwork,
        isLive: this.state.isLive,
        isPlaying: this.state.isPlaying,
        currentTimeSec: this.state.currentTimeSec,
        durationSec: this.state.durationSec,
        playbackRate: this.media?.playbackRate || 1,
        onPlay: () => this.play(),
        onPause: () => this.pause(),
        onStop: () => {
          this.pause();
          if (!this.state.isLive && this.state.seekable) this.seek(0);
        },
        onPrev: this.state.channels.length > 1 ? () => void this.prevChannel() : undefined,
        onNext: this.state.channels.length > 1 ? () => void this.nextChannel() : undefined,
        onSeekTo: (s) => this.seek(Math.max(0, s)),
        onSeekBy: (d) => this.seek(Math.max(0, this.state.currentTimeSec + d))
      })
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.onlineHandler);
      document.addEventListener('visibilitychange', this.visHandler);
    }

    this.patch({ ready: true });
    if (this.state.manifest) {
      void this.loadManifest(this.state.manifest);
    }
  }

  setMode(mode: PlayerSurfaceMode): void {
    this.patch({
      mode,
      ...(mode !== 'mini-dock' ? { collapsed: false } : {}),
      aspectMode: mode === 'hero-ambient' ? 'cover' : 'contain'
    });
    this.syncWakeLock();
  }

  setCollapsed(collapsed: boolean): void {
    if (this.state.collapsed === collapsed) return;
    this.patch({ collapsed });
    if (!collapsed) {
      if (this.state.channels.length > 0 && !this.state.manifest) {
        const slug =
          this.preferredSlug ||
          (this.state.channels.find(isPlayableChannel) ?? this.state.channels[0]!).slug;
        void this.tuneChannel(slug);
      } else if (this.state.manifest && !this.state.isPlaying) {
        this.play();
      }
    }
  }

  setFullscreenState(isFullscreen: boolean): void {
    if (this.state.isFullscreen !== isFullscreen) {
      this.patch({ isFullscreen });
    }
  }

  promptAirPlay(): void {
    this.remoteMgr.promptAirPlay();
  }

  async promptRemotePlayback(): Promise<void> {
    const src = this.state.manifest?.sources[0];
    await this.remoteMgr.promptRemotePlayback(
      src
        ? {
            url: src.url,
            type: src.type,
            title:
              this.state.manifest?.epg?.nowPlaying?.title ||
              this.state.manifest?.title ||
              'OCME Broadcast',
            subtitle:
              this.state.manifest?.epg?.nowPlaying?.creatorName ||
              this.state.activeChannel?.name ||
              this.state.manifest?.subtitle,
            artworkUrl: this.state.manifest?.posterUrl,
            isLive: this.state.isLive,
            currentTimeSec: this.state.currentTimeSec
          }
        : undefined
    );
  }

  private syncWakeLock(): void {
    const visible = typeof document === 'undefined' || document.visibilityState === 'visible';
    const hold =
      visible &&
      this.state.isPlaying &&
      !this.state.muted &&
      this.state.mode !== 'audio-card' &&
      this.state.mode !== 'hero-ambient';
    void this.wakeLock.sync(hold);
  }

  setLocale(locale: OcmeLocale): void {
    this.patch({ locale });
  }

  setConfig(rawConfig: unknown): void {
    const config = parseOcmePlayerConfigV1(rawConfig, { allowLocalDev: this.allowLocalDev });
    this.telemetry.setEndpoint(config.telemetryEndpoint);
    this.remoteMgr.setReceiverAppId(config.castReceiverAppId);
    this.patch({ config });
    this.syncWebMcp(config.features.webmcp);
  }

  setSkin(skinOrId: string | OcmeSkinV2): void {
    let resolved: OcmeSkinV2 | null = null;
    if (typeof skinOrId === 'string') {
      resolved = BUILT_IN_SKINS[skinOrId] ?? BUILT_IN_SKINS['ocme-liquid-glass']!;
    } else {
      resolved = parseOcmeSkinV2(skinOrId, {
        allowLocalDev: this.allowLocalDev,
        enforceSourceKind: 'remote-https'
      });
    }
    if (!resolved) return;
    if (resolved.id === 'channel-brand' && this.state.activeChannel?.branding.accentColor) {
      resolved = applyChannelBrandToSkin(resolved, this.state.activeChannel.branding.accentColor);
    }
    this.patch({ skin: resolved });
  }

  setChannels(channels: OcmeChannelV2[]): void {
    this.patch({ channels });
  }

  async loadBootstrap(
    bootstrapUrl: string,
    initialSlug?: string
  ): Promise<OcmeChannelV2[]> {
    const startGen = this.manifestGen;
    if (initialSlug) this.preferredSlug = initialSlug;
    const res = await fetchBootstrap(bootstrapUrl, { allowLocalDev: this.allowLocalDev });
    if (!res) return this.state.channels;
    this.setConfig(res.config);
    this.setChannels(res.channels);
    this.tvGuideBySlug = res.tvGuideBySlug as typeof this.tvGuideBySlug;
    // Defer tuning/HLS fetch when mini-dock starts collapsed (zero background HLS churn until expanded)
    if (this.state.mode === 'mini-dock' && this.state.collapsed) {
      const previewCh =
        (initialSlug
          ? res.channels.find((c) => c.slug === initialSlug || String(c.channelNumber) === initialSlug)
          : undefined) ??
        res.channels.find(isPlayableChannel) ??
        res.channels[0] ??
        null;
      if (previewCh) this.patch({ activeChannel: previewCh });
      return res.channels;
    }
    if (startGen === this.manifestGen) {
      if (initialSlug) {
        await this.tuneChannel(initialSlug);
      } else if (!this.state.activeChannel && res.channels.length > 0) {
        const firstPlayable = res.channels.find(isPlayableChannel) ?? res.channels[0]!;
        await this.tuneChannel(firstPlayable.slug);
      }
    }
    return res.channels;
  }

  async tuneChannel(slugOrNumber: string | number): Promise<void> {
    const target = this.state.channels.find((c) =>
      typeof slugOrNumber === 'number'
        ? c.channelNumber === slugOrNumber
        : c.slug === slugOrNumber || String(c.channelNumber) === slugOrNumber
    );
    if (!target) {
      this.patch({
        error: { code: 'ERR_CHANNEL_NOT_FOUND', message: `Channel ${slugOrNumber} not found`, fatal: true }
      });
      return;
    }

    if (
      this.state.config.killSwitch.global ||
      this.state.config.killSwitch.disabledChannels?.includes(target.slug)
    ) {
      this.patch({
        activeChannel: target,
        error: {
          code: 'ERR_CHANNEL_DISABLED',
          message: this.state.config.killSwitch.reason || 'Channel temporarily unavailable',
          fatal: true
        }
      });
      this.engine?.teardownPlayback();
      return;
    }

    // Synchronously clear provenance + trigger 2.2s Zap OSD before switching stream
    const guide = this.tvGuideBySlug[target.slug];
    const manifest = channelToManifest(target, guide);
    const updatedSkin =
      this.state.skin.id === 'channel-brand'
        ? applyChannelBrandToSkin(BUILT_IN_SKINS['channel-brand']!, target.branding.accentColor)
        : this.state.skin;

    this.showZapBanner({
      displayNumber: target.displayNumber,
      title: target.name,
      subtitle: guide?.nowPlaying?.title || target.tagline,
      isLive: isPlayableChannel(target)
    });

    this.patch({
      activeChannel: target,
      collapsed: false,
      peekingChannel: null,
      peekingManifest: null,
      skin: updatedSkin,
      error: null
    });

    await this.loadManifest(manifest, { fromChannel: target });
    const expectedGen = this.manifestGen;
    void this.refreshActiveNowPlaying(target, expectedGen);
    this.startNowPlayingPolling(target, expectedGen);
  }

  async loadManifest(rawManifest: unknown, options?: { fromChannel?: OcmeChannelV2 }): Promise<void> {
    this.manifestGen++;
    if (!options?.fromChannel && this.nowPlayingTimer) {
      clearInterval(this.nowPlayingTimer);
      this.nowPlayingTimer = null;
    }
    const manifest = parseOcmePlaybackManifestV1(rawManifest, {
      allowLocalDev: this.allowLocalDev
    });
    if (!manifest) {
      this.patch({
        ...(!options?.fromChannel ? { activeChannel: null } : {}),
        error: { code: 'ERR_INVALID_MANIFEST', message: 'Invalid playback manifest', fatal: true }
      });
      return;
    }

    if (
      manifest.provenance.contentDid &&
      this.state.config.killSwitch.disabledWorks?.includes(manifest.provenance.contentDid)
    ) {
      this.patch({
        ...(!options?.fromChannel ? { activeChannel: null } : {}),
        manifest,
        error: {
          code: 'ERR_WORK_DISABLED',
          message: this.state.config.killSwitch.reason || 'Work unavailable',
          fatal: true
        }
      });
      this.engine?.teardownPlayback();
      return;
    }

    if (manifest.authStrategy === 'omarchy-sentinel-session') {
      this.patch({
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
    const autoplay = this.state.config.autoplayPolicy !== 'user-gesture';
    const muted =
      this.state.muted ||
      this.state.config.autoplayPolicy === 'muted-autoplay' ||
      this.state.mode === 'hero-ambient';

    this.patch({
      ...(!options?.fromChannel ? { activeChannel: null } : {}),
      manifest,
      isLive,
      seekable,
      muted,
      error: null,
      levels: []
    });

    if (manifest.status === 'coming_soon' || manifest.status === 'offline' || manifest.status === 'preparing' || !primary) {
      this.engine?.teardownPlayback();
      return;
    }

    if (!this.engine) return;

    await this.engine.load({
      url: primary.url,
      type: primary.type,
      mimeType: primary.mimeType,
      isLive,
      autoplay,
      muted,
      workerPath: this.workerPath,
      allowLocalDev: this.allowLocalDev,
      hlsOverrides: this.state.config.hlsOverrides
    });
  }

  async peekChannel(slug: string | null): Promise<void> {
    if (!slug) {
      this.patch({ peekingChannel: null, peekingManifest: null });
      return;
    }
    const target = this.state.channels.find((c) => c.slug === slug);
    if (!target) return;
    const baseManifest = channelToManifest(target, this.tvGuideBySlug[target.slug]);
    this.patch({ peekingChannel: target, peekingManifest: baseManifest });
    const liveInfo = await fetchChannelNowPlaying(target, { allowLocalDev: this.allowLocalDev }).catch(
      () => null
    );
    if (liveInfo && this.state.peekingChannel?.slug === slug) {
      this.patch({
        peekingManifest: {
          ...baseManifest,
          provenance: liveInfo.provenance ?? baseManifest.provenance,
          epg: { nowPlaying: liveInfo.nowPlaying, upcoming: liveInfo.upcoming }
        }
      });
    }
  }

  private async refreshActiveNowPlaying(ch: OcmeChannelV2, expectedGen?: number): Promise<void> {
    const gen = expectedGen ?? this.manifestGen;
    const res = await fetchChannelNowPlaying(ch, { allowLocalDev: this.allowLocalDev }).catch(
      () => null
    );
    if (
      !res ||
      gen !== this.manifestGen ||
      this.state.activeChannel?.slug !== ch.slug ||
      !this.state.manifest
    ) {
      return;
    }
    this.patch({
      manifest: {
        ...this.state.manifest,
        provenance: res.provenance ?? this.state.manifest.provenance,
        epg: { nowPlaying: res.nowPlaying, upcoming: res.upcoming }
      }
    });
    mediaCoordinator.updateMetadata(this.instanceId);
  }

  private startNowPlayingPolling(ch: OcmeChannelV2, expectedGen: number): void {
    if (this.nowPlayingTimer) clearInterval(this.nowPlayingTimer);
    this.nowPlayingTimer = setInterval(() => {
      if (expectedGen !== this.manifestGen || this.state.activeChannel?.slug !== ch.slug) {
        if (this.nowPlayingTimer) {
          clearInterval(this.nowPlayingTimer);
          this.nowPlayingTimer = null;
        }
        return;
      }
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void this.refreshActiveNowPlaying(ch, expectedGen);
    }, 15_000);
  }

  private showZapBanner(banner: NonNullable<OcmePlayerState['zapBanner']>): void {
    if (this.zapTimer) clearTimeout(this.zapTimer);
    this.patch({ zapBanner: banner });
    this.zapTimer = setTimeout(() => {
      this.patch({ zapBanner: null });
    }, 2200);
  }

  play(): void {
    if (this.remoteMgr.isCafConnected()) {
      if (!this.state.isPlaying) this.remoteMgr.toggleCafPlayPause();
      return;
    }
    if (!this.media) return;
    if (!this.media.muted) mediaCoordinator.claimActive(this.instanceId);
    void this.media.play().catch(() => {
      this.patch({ autoplayBlocked: true, muted: true });
    });
    this.syncWakeLock();
  }

  pause(): void {
    if (this.remoteMgr.isCafConnected()) {
      if (this.state.isPlaying) this.remoteMgr.toggleCafPlayPause();
      this.patch({ isPlaying: false });
      mediaCoordinator.updateMetadata(this.instanceId);
      return;
    }
    this.media?.pause();
    this.patch({ isPlaying: false });
    this.syncWakeLock();
    mediaCoordinator.updateMetadata(this.instanceId);
  }

  togglePlay(): void {
    if (this.remoteMgr.isCafConnected()) {
      this.remoteMgr.toggleCafPlayPause();
      return;
    }
    if (this.media?.paused) this.play();
    else this.pause();
  }

  setMuted(muted: boolean): void {
    if (this.media) this.media.muted = muted;
    this.patch({ muted, autoplayBlocked: muted ? this.state.autoplayBlocked : false });
    this.syncWakeLock();
    if (!muted && this.state.isPlaying) {
      mediaCoordinator.claimActive(this.instanceId);
    }
  }

  toggleMute(): void {
    this.setMuted(!this.state.muted);
  }

  setVolume(volume: number): void {
    const v = Math.max(0, Math.min(1, volume));
    if (this.media) {
      this.media.volume = v;
      if (v > 0 && this.media.muted) this.media.muted = false;
    }
    this.patch({ volume: v, muted: v === 0 ? true : false, autoplayBlocked: false });
    this.syncWakeLock();
  }

  seek(timeSec: number): void {
    if (!this.state.seekable) return;
    const target = Math.max(0, Math.min(this.state.durationSec || timeSec, timeSec));
    if (this.remoteMgr.isCafConnected()) {
      this.remoteMgr.seekCaf(target);
      return;
    }
    if (!this.media) return;
    this.media.currentTime = target;
    this.patch({ currentTimeSec: target });
    mediaCoordinator.updatePosition(this.instanceId, true);
  }

  seekBy(deltaSec: number): void {
    if (!this.state.seekable) return;
    this.seek(this.state.currentTimeSec + deltaSec);
  }

  jumpToLiveEdge(): void {
    this.engine?.jumpToLiveEdge();
  }

  setQualityLevel(index: number): void {
    this.engine?.setQualityLevel(index);
    this.patch({ currentLevel: index });
  }

  toggleAspectMode(): void {
    this.patch({
      aspectMode: this.state.aspectMode === 'contain' ? 'cover' : 'contain'
    });
  }

  setCaptions(enabled: boolean): void {
    if (this.media) {
      for (let i = 0; i < this.media.textTracks.length; i++) {
        const tr = this.media.textTracks[i];
        if (tr && (tr.kind === 'captions' || tr.kind === 'subtitles')) {
          tr.mode = enabled ? 'showing' : 'disabled';
        }
      }
    }
    this.patch({ captionsEnabled: enabled });
  }

  setShortcutsEnabled(enabled: boolean): void {
    this.patch({ shortcutsEnabled: enabled });
  }

  async nextChannel(): Promise<void> {
    if (this.state.channels.length === 0) return;
    const idx = this.state.channels.findIndex((c) => c.slug === this.state.activeChannel?.slug);
    const next = this.state.channels[(idx + 1) % this.state.channels.length]!;
    await this.tuneChannel(next.slug);
  }

  async prevChannel(): Promise<void> {
    if (this.state.channels.length === 0) return;
    const idx = this.state.channels.findIndex((c) => c.slug === this.state.activeChannel?.slug);
    const prev =
      this.state.channels[(idx - 1 + this.state.channels.length) % this.state.channels.length]!;
    await this.tuneChannel(prev.slug);
  }

  syncWebMcp(mode: WebMcpMode): void {
    this.webmcp.sync(mode, {
      getStateSnapshot: () => ({
        isPlaying: this.state.isPlaying,
        currentTimeSec: this.state.currentTimeSec,
        durationSec: this.state.durationSec,
        muted: this.state.muted,
        captionsEnabled: this.state.captionsEnabled,
        isLive: this.state.isLive,
        title:
          this.state.manifest?.epg?.nowPlaying?.title ||
          this.state.manifest?.title ||
          'OCME Broadcast',
        channelSlug: this.state.activeChannel?.slug,
        c2paVerificationState: this.state.manifest?.provenance.c2paVerificationState ?? 'none',
        creators: this.state.manifest?.provenance.creators ?? [],
        splits: this.state.manifest?.provenance.splits ?? []
      }),
      play: () => this.play(),
      pause: () => this.pause(),
      seek: (s) => this.seek(s),
      setMuted: (m) => this.setMuted(m),
      setCaptions: (c) => this.setCaptions(c)
    });
  }

  dispose(): void {
    if (this.zapTimer) clearTimeout(this.zapTimer);
    if (this.nowPlayingTimer) clearInterval(this.nowPlayingTimer);
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.onlineHandler);
      document.removeEventListener('visibilitychange', this.visHandler);
    }
    void this.wakeLock.release();
    this.remoteMgr.dispose();
    this.webmcp.unregisterAll();
    mediaCoordinator.unregister(this.instanceId);
    this.engine?.dispose();
    this.listeners.clear();
  }
}
