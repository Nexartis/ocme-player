// SPDX-License-Identifier: MIT
import { normalizeHttpsUrl } from '@ocme/player-schemas/runtime';

export type CastState = 'unavailable' | 'available' | 'connecting' | 'connected';
export type RemoteTargetKind = 'none' | 'airplay' | 'remote-playback' | 'chromecast';

export interface RemotePlaybackSnapshot {
  airplayAvailable: boolean;
  remoteAvailable: boolean;
  castState: CastState;
  remoteTargetKind: RemoteTargetKind;
  remoteDeviceName?: string;
}

export interface CastMediaDescriptor {
  url: string;
  type: 'hls' | 'mp4' | 'm4a' | 'opus';
  title: string;
  subtitle?: string;
  artworkUrl?: string;
  isLive: boolean;
  currentTimeSec: number;
}

interface WebKitVideoElement extends HTMLMediaElement {
  webkitShowPlaybackTargetPicker?: () => void;
  webkitCurrentPlaybackTargetIsWireless?: boolean;
}

interface CafWindow extends Window {
  __onGCastApiAvailable?: (isAvailable: boolean) => void;
  cast?: {
    framework?: {
      CastContext: {
        getInstance: () => {
          setOptions: (opts: { receiverApplicationId: string; autoJoinPolicy: string }) => void;
          requestSession: () => Promise<unknown>;
          getCastState: () => string;
          getCurrentSession: () => {
            loadMedia: (req: unknown) => Promise<unknown>;
            endSession: (stopCasting: boolean) => void;
            getCastDevice?: () => { friendlyName?: string };
          } | null;
          addEventListener: (type: string, fn: (ev: { castState?: string }) => void) => void;
        };
      };
      CastContextEventType?: { CAST_STATE_CHANGED: string };
      RemotePlayer: new () => {
        isConnected: boolean;
        isPaused: boolean;
        currentTime: number;
        duration: number;
      };
      RemotePlayerController: new (player: unknown) => {
        playOrPause: () => void;
        seek: () => void;
        addEventListener: (type: string, fn: () => void) => void;
      };
      RemotePlayerEventType?: {
        IS_CONNECTED_CHANGED: string;
        IS_PAUSED_CHANGED: string;
        CURRENT_TIME_CHANGED: string;
      };
    };
  };
  chrome?: {
    cast?: {
      AutoJoinPolicy?: { ORIGIN_SCOPED: string };
      media?: {
        DEFAULT_MEDIA_RECEIVER_APP_ID?: string;
        MediaInfo: new (url: string, contentType: string) => {
          streamType?: string;
          metadata?: unknown;
        };
        GenericMediaMetadata: new () => {
          title?: string;
          subtitle?: string;
          images?: { url: string }[];
        };
        LoadRequest: new (mediaInfo: unknown) => {
          currentTime?: number;
          autoplay?: boolean;
        };
        StreamType?: { LIVE: string; BUFFERED: string };
      };
      Image?: new (url: string) => { url: string };
    };
  };
}

export interface RemotePlaybackCallbacks {
  onStateChange(snapshot: RemotePlaybackSnapshot): void;
  onAirPlayWirelessChange(isWireless: boolean): void;
  onCafRemoteControl?(state: {
    connected: boolean;
    isPaused?: boolean;
    currentTimeSec?: number;
    deviceName?: string;
  }): void;
}

export class OcmeRemotePlaybackManager {
  private media: WebKitVideoElement | null = null;
  private callbacks: RemotePlaybackCallbacks;
  private allowLocalDev: boolean;
  private receiverAppId?: string;
  private watchId: number | null = null;
  private cafInitialized = false;
  private remoteSupportedAvail = false;
  private cafDeviceAvail = false;
  private disposed = false;
  private cafPlayer: { isConnected: boolean; isPaused: boolean; currentTime: number } | null = null;
  private cafCtrl: { playOrPause: () => void; seek: () => void } | null = null;

  private snapshot: RemotePlaybackSnapshot = {
    airplayAvailable: false,
    remoteAvailable: false,
    castState: 'unavailable',
    remoteTargetKind: 'none'
  };

  private airplayAvailHandler = (ev: Event) => {
    const avail = (ev as Event & { availability?: string }).availability === 'available';
    this.update({ airplayAvailable: avail });
  };

  private airplayWirelessHandler = () => {
    const wireless = Boolean(this.media?.webkitCurrentPlaybackTargetIsWireless);
    this.callbacks.onAirPlayWirelessChange(wireless);
    this.update({
      castState: wireless
        ? 'connected'
        : this.snapshot.airplayAvailable || this.snapshot.remoteAvailable
          ? 'available'
          : 'unavailable',
      remoteTargetKind: wireless ? 'airplay' : 'none',
      remoteDeviceName: wireless ? 'AirPlay' : undefined
    });
  };

  private remoteConnectingHandler = () => {
    this.update({ castState: 'connecting', remoteTargetKind: 'remote-playback' });
  };

  private remoteConnectHandler = () => {
    this.update({
      castState: 'connected',
      remoteTargetKind: 'remote-playback',
      remoteDeviceName: 'TV'
    });
  };

  private remoteDisconnectHandler = () => {
    this.update({
      castState: this.snapshot.remoteAvailable ? 'available' : 'unavailable',
      remoteTargetKind: 'none',
      remoteDeviceName: undefined
    });
  };

  constructor(
    callbacks: RemotePlaybackCallbacks,
    options: { allowLocalDev?: boolean; castReceiverAppId?: string } = {}
  ) {
    this.callbacks = callbacks;
    this.allowLocalDev = Boolean(options.allowLocalDev);
    this.receiverAppId = options.castReceiverAppId;
  }

  setReceiverAppId(appId?: string): void {
    this.receiverAppId = appId;
  }

  getSnapshot(): RemotePlaybackSnapshot {
    return this.snapshot;
  }

  bindMedia(media: HTMLMediaElement): void {
    this.cleanupMedia();
    if (this.disposed) return;

    const el = media as WebKitVideoElement;
    this.media = el;
    el.removeAttribute('disableremoteplayback');
    if ('disableRemotePlayback' in el) el.disableRemotePlayback = false;
    el.setAttribute('x-webkit-airplay', 'allow');

    const hasAirPlayApi =
      typeof window !== 'undefined' &&
      ('WebKitPlaybackTargetAvailabilityEvent' in window ||
        typeof el.webkitShowPlaybackTargetPicker === 'function');

    if (hasAirPlayApi) {
      el.addEventListener('webkitplaybacktargetavailabilitychanged', this.airplayAvailHandler);
      el.addEventListener(
        'webkitcurrentplaybacktargetiswirelesschanged',
        this.airplayWirelessHandler
      );
      if (typeof el.webkitShowPlaybackTargetPicker === 'function') {
        this.update({ airplayAvailable: true });
      }
    }

    if (!hasAirPlayApi && el.remote) {
      el.remote.addEventListener('connecting', this.remoteConnectingHandler);
      el.remote.addEventListener('connect', this.remoteConnectHandler);
      el.remote.addEventListener('disconnect', this.remoteDisconnectHandler);
      try {
        void el.remote
          .watchAvailability((avail) => {
            if (this.disposed) return;
            this.remoteSupportedAvail = Boolean(avail);
            this.syncRemoteAvail();
          })
          .then((id) => {
            if (this.disposed) {
              void el.remote?.cancelWatchAvailability(id).catch(() => {});
              return;
            }
            this.watchId = id;
          })
          .catch(() => {
            // Browser disables RemotePlayback under strict privacy settings or policy
          });
      } catch {
        // ignore synchronous RemotePlayback denial
      }
    }

    this.initPassiveCaf();
  }

  private syncRemoteAvail(): void {
    const anyAvail = this.remoteSupportedAvail || this.cafDeviceAvail;
    const isConnected = this.snapshot.castState === 'connected' || this.snapshot.castState === 'connecting';
    this.update({
      remoteAvailable: anyAvail,
      castState: isConnected ? this.snapshot.castState : anyAvail ? 'available' : 'unavailable'
    });
  }

  private initPassiveCaf(): void {
    if (this.cafInitialized || typeof window === 'undefined') return;
    const win = window as CafWindow;
    const tryWire = () => {
      if (this.disposed || this.cafInitialized) return;
      const fw = win.cast?.framework;
      const cc = win.chrome?.cast;
      if (!fw?.CastContext || !cc?.media) return;
      this.cafInitialized = true;
      try {
        const ctx = fw.CastContext.getInstance();
        ctx.setOptions({
          receiverApplicationId: this.receiverAppId || cc.media.DEFAULT_MEDIA_RECEIVER_APP_ID || 'CC1AD845',
          autoJoinPolicy: cc.AutoJoinPolicy?.ORIGIN_SCOPED || 'origin_scoped'
        });

        const handleCastState = (raw?: string) => {
          const s = raw || ctx.getCastState();
          if (s === 'CONNECTED') {
            const devName = ctx.getCurrentSession()?.getCastDevice?.()?.friendlyName;
            this.cafDeviceAvail = true;
            this.update({
              remoteAvailable: true,
              castState: 'connected',
              remoteTargetKind: 'chromecast',
              remoteDeviceName: devName || 'Chromecast'
            });
          } else if (s === 'CONNECTING') {
            this.cafDeviceAvail = true;
            this.update({
              remoteAvailable: true,
              castState: 'connecting',
              remoteTargetKind: 'chromecast'
            });
          } else if (s === 'NOT_CONNECTED') {
            this.cafDeviceAvail = true;
            this.update({
              remoteAvailable: true,
              castState: 'available',
              remoteTargetKind: 'none',
              remoteDeviceName: undefined
            });
          } else {
            this.cafDeviceAvail = false;
            if (this.snapshot.remoteTargetKind === 'chromecast') {
              this.update({
                remoteTargetKind: 'none',
                remoteDeviceName: undefined
              });
            }
            this.syncRemoteAvail();
          }
        };

        handleCastState();
        const evType = fw.CastContextEventType?.CAST_STATE_CHANGED || 'caststatechanged';
        ctx.addEventListener(evType, (ev) => handleCastState(ev?.castState));

        const rp = new fw.RemotePlayer();
        const rpc = new fw.RemotePlayerController(rp);
        this.cafPlayer = rp;
        this.cafCtrl = rpc;
        const rpEv = fw.RemotePlayerEventType;
        if (rpEv) {
          rpc.addEventListener(rpEv.IS_CONNECTED_CHANGED, () => {
            this.callbacks.onCafRemoteControl?.({
              connected: rp.isConnected,
              isPaused: rp.isPaused,
              currentTimeSec: rp.currentTime,
              deviceName: this.snapshot.remoteDeviceName
            });
          });
          rpc.addEventListener(rpEv.IS_PAUSED_CHANGED, () => {
            if (rp.isConnected) {
              this.callbacks.onCafRemoteControl?.({ connected: true, isPaused: rp.isPaused });
            }
          });
          rpc.addEventListener(rpEv.CURRENT_TIME_CHANGED, () => {
            if (rp.isConnected) {
              this.callbacks.onCafRemoteControl?.({
                connected: true,
                currentTimeSec: rp.currentTime
              });
            }
          });
        }
      } catch {
        // Host page may partially expose Cast stub
      }
    };

    if (win.cast?.framework?.CastContext && win.chrome?.cast?.media) {
      tryWire();
      return;
    }

    const prev = win.__onGCastApiAvailable;
    win.__onGCastApiAvailable = (avail: boolean) => {
      try {
        prev?.(avail);
      } finally {
        if (avail) tryWire();
      }
    };
  }

  promptAirPlay(): void {
    try {
      this.media?.webkitShowPlaybackTargetPicker?.();
    } catch {
      // ignore user-cancelled picker
    }
  }

  async promptRemotePlayback(desc?: CastMediaDescriptor): Promise<void> {
    const win = typeof window !== 'undefined' ? (window as CafWindow) : undefined;
    const fw = win?.cast?.framework;
    const cc = win?.chrome?.cast;

    if (this.cafInitialized && fw?.CastContext && cc?.media && this.cafDeviceAvail) {
      try {
        const ctx = fw.CastContext.getInstance();
        await ctx.requestSession();
        const session = ctx.getCurrentSession();
        if (session && desc) {
          const safeUrl = normalizeHttpsUrl(desc.url, { allowLocalDev: this.allowLocalDev });
          if (safeUrl) {
            const mime =
              desc.type === 'hls'
                ? 'application/x-mpegurl'
                : desc.type === 'mp4'
                  ? 'video/mp4'
                  : desc.type === 'm4a'
                    ? 'audio/mp4'
                    : 'audio/ogg';
            const mediaInfo = new cc.media.MediaInfo(safeUrl, mime);
            mediaInfo.streamType = desc.isLive
              ? cc.media.StreamType?.LIVE || 'LIVE'
              : cc.media.StreamType?.BUFFERED || 'BUFFERED';
            const md = new cc.media.GenericMediaMetadata();
            md.title = desc.title;
            md.subtitle = desc.subtitle || 'OCME Broadcast Network';
            const safeArt = desc.artworkUrl
              ? normalizeHttpsUrl(desc.artworkUrl, { allowLocalDev: this.allowLocalDev })
              : null;
            if (safeArt && cc.Image) md.images = [new cc.Image(safeArt)];
            mediaInfo.metadata = md;
            const req = new cc.media.LoadRequest(mediaInfo);
            req.autoplay = true;
            req.currentTime = desc.isLive ? 0 : Math.max(0, desc.currentTimeSec);
            await session.loadMedia(req);
            this.media?.pause();
          }
        }
        return;
      } catch {
        // Fall through to W3C Remote Playback prompt if CAF fails
      }
    }

    if (this.media?.remote) {
      try {
        await this.media.remote.prompt();
      } catch {
        // NotAllowedError / AbortError / NotFoundError are expected on dismiss
      }
    }
  }

  isCafConnected(): boolean {
    return Boolean(this.cafPlayer?.isConnected);
  }

  toggleCafPlayPause(): void {
    if (this.cafPlayer?.isConnected) {
      this.cafCtrl?.playOrPause();
    }
  }

  seekCaf(sec: number): void {
    if (this.cafPlayer?.isConnected && this.cafCtrl) {
      this.cafPlayer.currentTime = sec;
      this.cafCtrl.seek();
    }
  }

  private update(patch: Partial<RemotePlaybackSnapshot>): void {
    const next = { ...this.snapshot, ...patch };
    if (
      next.airplayAvailable === this.snapshot.airplayAvailable &&
      next.remoteAvailable === this.snapshot.remoteAvailable &&
      next.castState === this.snapshot.castState &&
      next.remoteTargetKind === this.snapshot.remoteTargetKind &&
      next.remoteDeviceName === this.snapshot.remoteDeviceName
    ) {
      return;
    }
    this.snapshot = next;
    this.callbacks.onStateChange(next);
  }

  private cleanupMedia(): void {
    const el = this.media;
    if (!el) return;
    el.removeEventListener('webkitplaybacktargetavailabilitychanged', this.airplayAvailHandler);
    el.removeEventListener(
      'webkitcurrentplaybacktargetiswirelesschanged',
      this.airplayWirelessHandler
    );
    if (el.remote) {
      el.remote.removeEventListener('connecting', this.remoteConnectingHandler);
      el.remote.removeEventListener('connect', this.remoteConnectHandler);
      el.remote.removeEventListener('disconnect', this.remoteDisconnectHandler);
      if (this.watchId !== null) {
        void el.remote.cancelWatchAvailability(this.watchId).catch(() => {});
      }
    }
    this.watchId = null;
    this.media = null;
  }

  dispose(): void {
    this.disposed = true;
    this.cleanupMedia();
  }
}
