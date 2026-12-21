// SPDX-License-Identifier: MIT
import type HlsType from 'hls.js';
import type { OcmeHlsOverridesV1 } from '@ocme/player-schemas/runtime';
import { normalizeHttpsUrl, normalizeMimeType } from '@ocme/player-schemas/runtime';
import { type SponsorDateRangeCue, parseSponsorDateRangeMap } from './sponsor-cues.js';

export function isAbortError(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && (err as { name?: string }).name === 'AbortError');
}

let hlsModulePromise: Promise<{ default: typeof HlsType }> | null = null;
function importHlsModule(): Promise<{ default: typeof HlsType }> {
  return (hlsModulePromise ??= import('hls.js').catch((err) => {
    hlsModulePromise = null;
    throw err;
  }));
}

export interface MediaEngineCallbacks {
  onPlaying(): void;
  onPaused?(): void;
  onBuffering(buffering: boolean): void;
  onTimeUpdate(currentTimeSec: number, durationSec: number): void;
  onLevels(levels: { index: number; height: number; bitrate: number }[], current: number): void;
  onAutoplayBlocked(): void;
  onRecovering(reason: string): void;
  onError(code: string, message: string, fatal: boolean): void;
  onStatsUpdate(stats: {
    codec?: string;
    resolution?: string;
    bitrateKbps?: number;
    bufferSec: number;
    playingDateMs: number | null;
    recoveryCount: number;
  }): void;
  onSponsorDateRanges?(cues: SponsorDateRangeCue[]): void;
}

export interface LoadMediaOptions {
  url: string;
  type: 'hls' | 'mp4' | 'm4a' | 'opus';
  mimeType?: string;
  isLive: boolean;
  autoplay: boolean;
  muted: boolean;
  workerPath?: string;
  allowLocalDev?: boolean;
  hlsOverrides?: OcmeHlsOverridesV1;
}

export function isSafariNativeHlsPreferred(): boolean {
  if (typeof navigator === 'undefined' || typeof document === 'undefined') return false;
  const ua = navigator.userAgent;
  const hasMsStream =
    typeof window !== 'undefined' && Boolean((window as unknown as { MSStream?: unknown }).MSStream);
  const isIOS =
    (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) &&
    !hasMsStream;
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  if (!isIOS && !isSafari) return false;
  const v = document.createElement('video');
  return v.canPlayType('application/vnd.apple.mpegurl') !== '';
}

export class OcmeMediaEngine {
  #media: HTMLMediaElement;
  #callbacks: MediaEngineCallbacks;
  #hls: HlsType | null = null;
  #hlsCtor: typeof HlsType | null = null;
  private currentOptions: LoadMediaOptions | null = null;
  #recoveryCount = 0;
  #retryTimer: ReturnType<typeof setTimeout> | null = null;
  #watchdogTimer: ReturnType<typeof setInterval> | null = null;
  #retryAttempt = 0;
  #codecRecoveryStep = 0;
  #lastCodecRecoveryMs = 0;
  #pendingBoundaryRecovery = false;
  #lastProgressTime = 0;
  #lastProgressAt = 0;
  #isAirPlaying = false;
  #loadGeneration = 0;
  #hasStartedLoad = false;
  #userPaused = false;
  #pausedAtMs = 0;
  #suppressNativePause = false;
  #isTearingDown = false;
  #disposed = false;

  #onMediaPlaying = (): void => {
    if (this.#disposed) return;
    this.#userPaused = false;
    this.#pausedAtMs = 0;
    this.#retryAttempt = 0;
    this.#codecRecoveryStep = 0;
    this.#callbacks.onBuffering(false);
    this.#callbacks.onPlaying();
    this.#lastProgressTime = this.#media.currentTime;
    this.#lastProgressAt = Date.now();
  };

  #onMediaPause = (): void => {
    if (this.#disposed || this.#suppressNativePause || this.#isTearingDown || !this.currentOptions) return;
    if (!this.#media.ended) {
      this.#userPaused = true;
      this.#pausedAtMs = Date.now();
    }
    this.#callbacks.onPaused?.();
  };

  #onMediaWaiting = (): void => {
    if (this.#disposed) return;
    this.#callbacks.onBuffering(true);
    if (!this.#userPaused && this.#pendingBoundaryRecovery && this.#getBufferAhead().ahead < 0.15) {
      this.#recoverCodecTransition(true);
    }
  };

  #onMediaTimeUpdate = (): void => {
    if (this.#disposed) return;
    this.#callbacks.onTimeUpdate(
      this.#media.currentTime || 0,
      Number.isFinite(this.#media.duration) ? this.#media.duration : 0
    );
    if (this.#media.currentTime !== this.#lastProgressTime) {
      this.#lastProgressTime = this.#media.currentTime;
      this.#lastProgressAt = Date.now();
    }
    this.#emitStats();
    if (!this.#userPaused && this.#pendingBoundaryRecovery && this.#getBufferAhead().ahead < 0.15) {
      this.#recoverCodecTransition(true);
    }
  };

  #onMediaError = (): void => {
    if (this.#disposed || this.#isTearingDown) return;
    const code = this.#media.error?.code;
    this.#callbacks.onError('ERR_MEDIA', `Media element error (${code ?? 'unknown'})`, false);
  };

  constructor(media: HTMLMediaElement, callbacks: MediaEngineCallbacks) {
    this.#media = media;
    this.#callbacks = callbacks;
    this.#bindMediaListeners(true);
  }

  #bindMediaListeners(add: boolean): void {
    const fn = add ? 'addEventListener' : 'removeEventListener';
    for (const [ev, handler] of [
      ['playing', this.#onMediaPlaying],
      ['pause', this.#onMediaPause],
      ['waiting', this.#onMediaWaiting],
      ['timeupdate', this.#onMediaTimeUpdate],
      ['error', this.#onMediaError]
    ] as const) {
      this.#media[fn](ev, handler);
    }
  }

  isUserPaused(): boolean {
    return this.#userPaused;
  }

  setUserPaused(paused: boolean): void {
    this.#userPaused = paused;
    this.#pausedAtMs = paused ? Date.now() : 0;
  }

  prepareResume(): void {
    const wasPaused = this.#userPaused || this.#pausedAtMs > 0;
    this.#userPaused = false;
    this.#pausedAtMs = 0;

    if (this.#hls) {
      const isLive = Boolean(this.currentOptions?.isLive);
      if (!this.#hasStartedLoad || (wasPaused && isLive)) {
        this.#hasStartedLoad = true;
        this.#hls.startLoad(isLive ? -1 : 0);
      }
      if (wasPaused && isLive) {
        const syncPos = this.#hls.liveSyncPosition;
        if (
          typeof syncPos === 'number' &&
          Number.isFinite(syncPos) &&
          syncPos > (this.#media.currentTime || 0) + 1.5
        ) {
          this.#media.currentTime = syncPos;
        }
      }
      return;
    }

    if (wasPaused && this.currentOptions?.isLive && this.currentOptions.type === 'hls') {
      const safeReload = this.resolveSafeReloadUrl();
      if (safeReload) {
        this.#reloadNativeSrc(safeReload);
      }
    }
  }

  #reloadNativeSrc(url: string): void {
    this.#suppressNativePause = true;
    try {
      this.#media.src = url;
      this.#media.load();
    } finally {
      this.#suppressNativePause = false;
    }
  }

  async load(options: LoadMediaOptions): Promise<void> {
    this.teardownPlayback();
    const gen = this.#loadGeneration;
    this.#userPaused = false;
    this.#pausedAtMs = 0;
    this.#retryAttempt = 0;
    this.#codecRecoveryStep = 0;
    this.#lastCodecRecoveryMs = 0;
    this.#pendingBoundaryRecovery = false;

    const safeUrl = normalizeHttpsUrl(options.url, { allowLocalDev: options.allowLocalDev === true });
    if (!safeUrl) {
      this.#callbacks.onError('ERR_SSRF_BLOCKED', 'Blocked unsafe stream URL', true);
      return;
    }
    this.currentOptions = { ...options, url: safeUrl };

    this.#media.muted = options.muted;
    this.#media.removeAttribute('disableremoteplayback');
    if ('disableRemotePlayback' in this.#media) {
      (this.#media as HTMLMediaElement & { disableRemotePlayback: boolean }).disableRemotePlayback = false;
    }
    this.#media.setAttribute('playsinline', '');
    this.#media.setAttribute('webkit-playsinline', 'true');
    this.#media.setAttribute('x-webkit-airplay', 'allow');

    if (options.type !== 'hls') {
      const mime = normalizeMimeType(options.mimeType);
      if (mime) this.#media.setAttribute('data-ocme-mime', mime);
      this.#reloadNativeSrc(safeUrl);
      if (options.autoplay) await this.#tryAutoplay(gen);
      return;
    }

    if (isSafariNativeHlsPreferred()) {
      this.#reloadNativeSrc(safeUrl);
      if (options.autoplay) await this.#tryAutoplay(gen);
      return;
    }

    try {
      const mod = await importHlsModule();
      if (this.#disposed || gen !== this.#loadGeneration) return;
      const Hls = mod.default;
      this.#hlsCtor = Hls;
      if (!Hls.isSupported()) {
        this.#reloadNativeSrc(safeUrl);
        if (options.autoplay) await this.#tryAutoplay(gen);
        return;
      }

      const allowLocalDev = options.allowLocalDev === true;
      const BaseLoader = Hls.DefaultConfig.loader;
      class SsrfGuardedLoader extends BaseLoader {
        override load(
          context: Parameters<InstanceType<typeof BaseLoader>['load']>[0],
          config: Parameters<InstanceType<typeof BaseLoader>['load']>[1],
          callbacks: Parameters<InstanceType<typeof BaseLoader>['load']>[2]
        ) {
          if (!normalizeHttpsUrl(context.url, { allowLocalDev })) {
            callbacks.onError(
              { code: 403, text: 'Blocked unsafe HLS sub-resource URL' },
              context,
              null,
              this.stats
            );
            return;
          }
          const wrappedCallbacks: typeof callbacks = {
            ...callbacks,
            onSuccess: (response, stats, ctx, networkDetails) => {
              const finalUrl = response.url || ctx.url;
              if (finalUrl && !normalizeHttpsUrl(finalUrl, { allowLocalDev })) {
                callbacks.onError(
                  { code: 403, text: 'Blocked unsafe redirected HLS URL' },
                  ctx,
                  networkDetails,
                  stats
                );
                return;
              }
              callbacks.onSuccess(response, stats, ctx, networkDetails);
            }
          };
          super.load(context, config, wrappedCallbacks);
        }
      }

      // Only enable worker when same-origin workerPath is explicitly provided (zero blob: CSP error)
      const useWorker = Boolean(
        options.workerPath &&
          (options.workerPath.startsWith('/') ||
            normalizeHttpsUrl(options.workerPath, { allowLocalDev }))
      );

      const ov = options.hlsOverrides ?? {};
      const hls = new Hls({
        autoStartLoad: false,
        enableWorker: useWorker,
        ...(useWorker && options.workerPath ? { workerPath: options.workerPath } : {}),
        lowLatencyMode: false,
        liveDurationInfinity: options.isLive,
        liveSyncDurationCount: ov.liveSyncDurationCount ?? 3,
        liveMaxLatencyDurationCount: ov.liveMaxLatencyDurationCount ?? 10,
        maxBufferLength: ov.maxBufferLength ?? 30,
        maxMaxBufferLength: ov.maxMaxBufferLength ?? 60,
        backBufferLength: ov.backBufferLength ?? 30,
        capLevelToPlayerSize: ov.capLevelToPlayerSize ?? true,
        abrEwmaDefaultEstimate: ov.abrEwmaDefaultEstimate ?? 2_500_000,
        startFragPrefetch: true,
        maxBufferHole: 0.5,
        highBufferWatchdogPeriod: 1,
        nudgeMaxRetry: 8,
        loader: SsrfGuardedLoader
      });

      this.#hls = hls;
      hls.attachMedia(this.#media);
      hls.loadSource(safeUrl);

      const isStale = () => this.#disposed || gen !== this.#loadGeneration || this.#hls !== hls;
      const mapLevels = (list: { height?: number; bitrate?: number }[]) =>
        list.map((lvl, index) => ({
          index,
          height: lvl.height || 1080,
          bitrate: lvl.bitrate || 0
        }));

      hls.on(Hls.Events.MANIFEST_PARSED, (_ev, data) => {
        if (isStale()) return;
        this.#callbacks.onLevels(mapLevels(data.levels), hls.currentLevel);
        if (!this.#userPaused) {
          this.#hasStartedLoad = true;
          hls.startLoad(options.isLive ? -1 : 0);
          if (options.autoplay) void this.#tryAutoplay(gen);
        }
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_ev, data) => {
        if (isStale()) return;
        this.#callbacks.onLevels(mapLevels(hls.levels), data.level);
        this.#emitStats();
      });

      if (Hls.Events?.LEVEL_UPDATED) {
        hls.on(Hls.Events.LEVEL_UPDATED, (_ev, data) => {
          if (isStale()) return;
          this.#callbacks.onSponsorDateRanges?.(parseSponsorDateRangeMap(data?.details?.dateRanges));
        });
      }

      hls.on(Hls.Events.FRAG_LOADED, () => {
        if (isStale()) return;
        if (!this.#media.paused && !this.#userPaused) {
          this.#retryAttempt = 0;
          this.#codecRecoveryStep = 0;
        }
      });

      hls.on(Hls.Events.ERROR, (_ev, data) => {
        if (isStale()) return;
        const statusCode = data.response?.code;
        // 403 signed-segment expiry: refresh manifest and rejoin live edge rather than retrying expired segment URL
        if (statusCode === 403) {
          this.#scheduleManifestRejoin('Segment signature expired (403); refreshing manifest');
          return;
        }
        const isBoundaryDetail =
          data.details === 'bufferAppendError' ||
          data.details === 'bufferAddCodecError' ||
          data.details === 'fragParsingError';
        if (isBoundaryDetail) {
          this.#pendingBoundaryRecovery = true;
          const { ahead } = this.#getBufferAhead();
          if (ahead > 0.35) return;
          this.#recoverCodecTransition(true);
          return;
        }
        if (data.details === 'bufferStalledError' && this.#pendingBoundaryRecovery) {
          this.#recoverCodecTransition(true);
          return;
        }
        if (!data.fatal) {
          return;
        }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          this.#recoverCodecTransition();
          return;
        }
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          this.#scheduleManifestRejoin(`Network error (${data.details})`);
          return;
        }
        this.#callbacks.onError('ERR_HLS_FATAL', `Fatal HLS error: ${data.details}`, true);
      });

      this.#startWatchdog();
    } catch (err) {
      if (this.#disposed || gen !== this.#loadGeneration) return;
      this.#callbacks.onError(
        'ERR_HLS_LOAD',
        err instanceof Error ? err.message : 'Failed to initialize HLS engine',
        true
      );
    }
  }

  async #tryAutoplay(expectedGen = this.#loadGeneration): Promise<void> {
    if (this.#disposed || this.#userPaused || expectedGen !== this.#loadGeneration) return;
    try {
      await this.#media.play();
    } catch (err) {
      if (this.#disposed || expectedGen !== this.#loadGeneration) return;
      if (isAbortError(err)) return;
      const name = (err as { name?: string } | null)?.name;
      if (name === 'NotAllowedError' && !this.#media.muted) {
        this.#media.muted = true;
        this.#callbacks.onAutoplayBlocked();
        try {
          if (this.#disposed || this.#userPaused || expectedGen !== this.#loadGeneration) return;
          await this.#media.play();
        } catch (mutedErr) {
          if (isAbortError(mutedErr)) return;
          // User gesture required
        }
      }
    }
  }

  #getBufferAhead(): { ahead: number; bufferedEnd: number } {
    const t = this.#media.currentTime || 0;
    try {
      const buf = this.#media.buffered;
      if (!buf || buf.length === 0) return { ahead: 0, bufferedEnd: t };
      for (let i = 0; i < buf.length; i++) {
        if (t >= buf.start(i) - 0.1 && t <= buf.end(i) + 0.1) {
          const end = buf.end(i);
          return { ahead: Math.max(0, end - t), bufferedEnd: end };
        }
      }
      const lastEnd = buf.end(buf.length - 1);
      return { ahead: Math.max(0, lastEnd - t), bufferedEnd: lastEnd };
    } catch {
      return { ahead: 0, bufferedEnd: t };
    }
  }

  #recoverCodecTransition(crossDiscontinuity = false): void {
    if (!this.#hls || !this.currentOptions || this.#disposed || this.#userPaused) return;
    const now = Date.now();
    const bypassCooldown = crossDiscontinuity && this.#getBufferAhead().ahead < 0.25;
    if (!bypassCooldown && now - this.#lastCodecRecoveryMs < 2500) return;
    this.#lastCodecRecoveryMs = now;
    this.#recoveryCount++;
    this.#codecRecoveryStep++;
    this.#callbacks.onRecovering('Recovering stream codec boundary');

    if (crossDiscontinuity && this.#hlsCtor) {
      this.#pendingBoundaryRecovery = false;
      const { bufferedEnd } = this.#getBufferAhead();
      const targetTime = Math.max(this.#media.currentTime || 0, bufferedEnd) + 0.15;
      const hls = this.#hls;
      const gen = this.#loadGeneration;
      hls.once(this.#hlsCtor.Events.MEDIA_ATTACHED, () => {
        queueMicrotask(() => {
          if (this.#hls !== hls || this.#disposed || gen !== this.#loadGeneration || this.#userPaused) return;
          this.#media.currentTime = targetTime;
          this.#hasStartedLoad = true;
          hls.startLoad(targetTime);
          void this.#tryAutoplay(gen);
        });
      });
      hls.recoverMediaError();
      return;
    }

    if (this.#codecRecoveryStep === 1) {
      this.#hls.recoverMediaError();
    } else if (this.#codecRecoveryStep === 2) {
      this.#hls.swapAudioCodec();
      this.#hls.recoverMediaError();
    } else if (this.#codecRecoveryStep <= 4) {
      this.#scheduleManifestRejoin('Resetting pipeline after codec transition');
    } else {
      this.#callbacks.onError('ERR_MEDIA_TRANSITION', 'Unrecoverable codec transition error', true);
    }
  }

  setAirPlaying(active: boolean): void {
    this.#isAirPlaying = active;
    if (active && !this.#userPaused) {
      const gen = this.#loadGeneration;
      if (this.#hls && !this.#media.paused) {
        this.#hasStartedLoad = true;
        this.#hls.startLoad(this.currentOptions?.isLive ? -1 : 0);
      }
      if (!this.#media.paused) {
        setTimeout(() => {
          if (!this.#disposed && !this.#media.paused && !this.#userPaused && gen === this.#loadGeneration) {
            void this.#tryAutoplay(gen);
          }
        }, 300);
      }
    }
  }

  private resolveSafeReloadUrl(): string | null {
    if (!this.currentOptions) return null;
    const allowLocalDev = this.currentOptions.allowLocalDev === true;
    const safeBase = normalizeHttpsUrl(this.currentOptions.url, { allowLocalDev });
    if (!safeBase) return null;
    if (!this.#hls && this.currentOptions.isLive) {
      try {
        const u = new URL(safeBase);
        u.searchParams.set('_live', String(Date.now()));
        return normalizeHttpsUrl(u.toString(), { allowLocalDev });
      } catch {
        return null;
      }
    }
    return safeBase;
  }

  #scheduleManifestRejoin(reason: string): void {
    if (this.#disposed || !this.currentOptions || this.#userPaused) return;
    if (this.#retryTimer) return;
    if (this.#retryAttempt >= 6) {
      this.#callbacks.onError('ERR_STREAM_UNAVAILABLE', reason, true);
      return;
    }
    const minDelay = this.#isAirPlaying ? 2000 : 1000;
    const delayMs = Math.max(minDelay, Math.min(16_000, 1000 * Math.pow(2, this.#retryAttempt)));
    this.#retryAttempt++;
    this.#recoveryCount++;
    this.#callbacks.onRecovering(reason);

    const gen = this.#loadGeneration;
    this.#retryTimer = setTimeout(() => {
      this.#retryTimer = null;
      if (this.#disposed || !this.currentOptions || gen !== this.#loadGeneration || this.#userPaused) return;
      const safeReload = this.resolveSafeReloadUrl();
      if (!safeReload) return;
      if (this.#hls) {
        this.#hls.loadSource(safeReload);
        this.#hasStartedLoad = true;
        this.#hls.startLoad(this.currentOptions.isLive ? -1 : 0);
      } else {
        this.#reloadNativeSrc(safeReload);
        if (!this.#userPaused) {
          void this.#tryAutoplay(gen);
        }
      }
    }, delayMs);
  }

  #startWatchdog(): void {
    if (!this.#hls) return;
    if (this.#watchdogTimer) clearInterval(this.#watchdogTimer);
    this.#lastProgressAt = Date.now();
    this.#watchdogTimer = setInterval(() => {
      if (!this.currentOptions?.isLive || this.#media.paused || this.#userPaused) return;
      const idleMs = Date.now() - this.#lastProgressAt;
      if (idleMs > 8000 && this.#hls) {
        this.#lastProgressAt = Date.now();
        this.#hasStartedLoad = true;
        this.#hls.startLoad(-1);
      }
    }, 2000);
  }

  jumpToLiveEdge(): void {
    if (this.#hls && typeof this.#hls.liveSyncPosition === 'number') {
      this.#media.currentTime = this.#hls.liveSyncPosition;
      this.#hasStartedLoad = true;
      this.#hls.startLoad(-1);
    }
  }

  setQualityLevel(levelIndex: number): void {
    if (this.#hls) {
      this.#hls.currentLevel = levelIndex;
    }
  }

  handleOnline(): void {
    if (this.#disposed || !this.currentOptions) return;
    this.#retryAttempt = 0;
    if (this.#userPaused) return;
    const gen = this.#loadGeneration;
    const safeReload = this.resolveSafeReloadUrl();
    if (!safeReload) return;
    if (this.#hls) {
      this.#hls.loadSource(safeReload);
      this.#hasStartedLoad = true;
      this.#hls.startLoad(this.currentOptions.isLive ? -1 : 0);
      if (this.#media.paused && !this.#userPaused) {
        void this.#tryAutoplay(gen);
      }
    } else {
      this.#reloadNativeSrc(safeReload);
      if (!this.#userPaused) {
        void this.#tryAutoplay(gen);
      }
    }
  }

  handleVisibilityChange(visible: boolean): void {
    if (!this.#hls || !this.currentOptions?.isLive || this.#userPaused) return;
    if (visible && !this.#media.paused) {
      this.#hasStartedLoad = true;
      this.#hls.startLoad(-1);
    }
  }

  #emitStats(): void {
    let bufferSec = 0;
    try {
      const buf = this.#media.buffered;
      for (let i = 0; i < buf.length; i++) {
        if (this.#media.currentTime >= buf.start(i) && this.#media.currentTime <= buf.end(i)) {
          bufferSec = Math.max(0, Math.round((buf.end(i) - this.#media.currentTime) * 10) / 10);
          break;
        }
      }
    } catch {
      // ignore
    }

    let playingDateMs: number | null = null;
    if (this.#hls?.playingDate instanceof Date) {
      playingDateMs = this.#hls.playingDate.getTime();
    } else if (typeof (this.#media as HTMLVideoElement & { getStartDate?: () => Date }).getStartDate === 'function') {
      const sd = (this.#media as HTMLVideoElement & { getStartDate: () => Date }).getStartDate();
      if (sd instanceof Date && !Number.isNaN(sd.getTime())) {
        playingDateMs = sd.getTime() + this.#media.currentTime * 1000;
      }
    }

    const lvl =
      this.#hls && this.#hls.currentLevel >= 0 ? this.#hls.levels[this.#hls.currentLevel] : undefined;
    const vEl = this.#media as HTMLVideoElement;
    const res =
      vEl.videoWidth && vEl.videoHeight
        ? `${vEl.videoWidth}x${vEl.videoHeight}`
        : lvl
          ? `${lvl.width}x${lvl.height}`
          : undefined;

    this.#callbacks.onStatsUpdate({
      codec: lvl ? `${lvl.videoCodec || 'avc1'} / ${lvl.audioCodec || 'mp4a'}` : undefined,
      resolution: res,
      bitrateKbps: lvl ? Math.round(lvl.bitrate / 1000) : undefined,
      bufferSec,
      playingDateMs,
      recoveryCount: this.#recoveryCount
    });
  }

  teardownPlayback(): void {
    this.#loadGeneration++;
    this.#hasStartedLoad = false;
    this.currentOptions = null;
    this.#pendingBoundaryRecovery = false;
    this.#isTearingDown = true;
    this.#suppressNativePause = true;
    try {
      if (this.#retryTimer) {
        clearTimeout(this.#retryTimer);
        this.#retryTimer = null;
      }
      if (this.#watchdogTimer) {
        clearInterval(this.#watchdogTimer);
        this.#watchdogTimer = null;
      }
      if (this.#hls) {
        this.#hls.destroy();
        this.#hls = null;
      }
      this.#media.removeAttribute('src');
      this.#media.load();
    } finally {
      this.#isTearingDown = false;
      this.#suppressNativePause = false;
    }
  }

  dispose(): void {
    this.#disposed = true;
    this.#bindMediaListeners(false);
    this.teardownPlayback();
  }
}

export type { HlsType };
