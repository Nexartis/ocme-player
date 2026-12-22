// SPDX-License-Identifier: MIT
import type { bindCast } from './cast-sender.js';

// Install one callback for pending players and preserve a host's existing hook.
const pending = new Set<() => void>();
let installed = false;
function whenCastReady(ready: () => void) {
  const win = window as Window & { cast?: { framework?: unknown }; __onGCastApiAvailable?: (ok: boolean) => void };
  if (win.cast?.framework) return ready();
  if (!installed) {
    installed = true;
    const previous = win.__onGCastApiAvailable;
    win.__onGCastApiAvailable = ok => {
      try { previous?.(ok); } finally {
        if (ok) pending.forEach(fn => fn());
        pending.clear();
        installed = false;
        win.__onGCastApiAvailable = previous;
      }
    };
  }
  pending.add(ready);
}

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

export interface RemotePlaybackCallbacks {
  onStateChange(snapshot: RemotePlaybackSnapshot): void;
  onAirPlayWirelessChange(isWireless: boolean): void;
  onBlockedRemote?(): void;
  onCafRemoteControl?(state: {
    connected: boolean;
    isPaused?: boolean;
    currentTimeSec?: number;
    deviceName?: string;
  }): void;
}

export class OcmeRemotePlaybackManager {
  #media: WebKitVideoElement | null = null;
  #callbacks: RemotePlaybackCallbacks;
  #allowLocalDev: boolean;
  readonly #nativeOnly: boolean;
  #receiverAppId?: string;
  #watchId: number | null = null;
  #watchGeneration = 0;
  #hasAirPlay = false;
  #airplayAllowed = false;
  #castAllowed = false;
  #remoteSupportedAvail = false;
  #cafDeviceAvail = false;
  #disposed = false;
  #caf: ReturnType<typeof bindCast>;
  #initCast = () => {
    void import('./cast-sender.js').then(({ bindCast }) => {
      if (this.#disposed || this.#caf) return;
      this.#caf = bindCast(() => this.#receiverAppId, this.#allowLocalDev, this.#callbacks,
        (available, active, device) => {
          this.#cafDeviceAvail = available;
          if (active) this.#update({ castState: 'connected', remoteTargetKind: 'chromecast', remoteDeviceName: device || 'Chromecast' });
          else if (this.#snapshot.remoteTargetKind === 'chromecast') this.#remoteDisconnectHandler();
          this.#syncRemoteAvail();
        });
    }).catch(() => { /* Native Remote Playback remains available. */ });
  };

  #snapshot: RemotePlaybackSnapshot = {
    airplayAvailable: false,
    remoteAvailable: false,
    castState: 'unavailable',
    remoteTargetKind: 'none'
  };

  #airplayAvailHandler = (ev: Event) => {
    const avail = (ev as Event & { availability?: string }).availability === 'available';
    this.#update({ airplayAvailable: avail });
  };

  #airplayWirelessHandler = () => {
    const wireless = Boolean(this.#media?.webkitCurrentPlaybackTargetIsWireless);
    if (wireless && !this.#airplayAllowed) {
      this.#callbacks.onBlockedRemote?.();
      return;
    }
    this.#callbacks.onAirPlayWirelessChange(wireless);
    this.#update({
      castState: wireless
        ? 'connected'
        : this.#snapshot.airplayAvailable || this.#snapshot.remoteAvailable
          ? 'available'
          : 'unavailable',
      remoteTargetKind: wireless ? 'airplay' : 'none',
      remoteDeviceName: wireless ? 'AirPlay' : undefined
    });
  };

  #remoteConnectingHandler = () => {
    if (!this.#castAllowed) return this.#callbacks.onBlockedRemote?.();
    this.#update({ castState: 'connecting', remoteTargetKind: 'remote-playback' });
  };

  #remoteConnectHandler = () => {
    if (!this.#castAllowed) return this.#callbacks.onBlockedRemote?.();
    this.#update({
      castState: 'connected',
      remoteTargetKind: 'remote-playback',
      remoteDeviceName: 'TV'
    });
  };

  #remoteDisconnectHandler = () => {
    this.#update({
      castState: this.#snapshot.remoteAvailable ? 'available' : 'unavailable',
      remoteTargetKind: 'none',
      remoteDeviceName: undefined
    });
  };

  constructor(
    callbacks: RemotePlaybackCallbacks,
    options: { allowLocalDev?: boolean; castReceiverAppId?: string; nativeOnly?: boolean } = {}
  ) {
    this.#callbacks = callbacks;
    this.#nativeOnly = Boolean(options.nativeOnly);
    this.#allowLocalDev = Boolean(options.allowLocalDev);
    this.#receiverAppId = options.castReceiverAppId;
  }

  setReceiverAppId(appId?: string): void {
    this.#receiverAppId = appId;
  }

  getSnapshot(): RemotePlaybackSnapshot {
    return this.#snapshot;
  }

  bindMedia(media: HTMLMediaElement): void {
    this.#cleanupMedia();
    if (this.#disposed) return;

    const el = media as WebKitVideoElement;
    this.#media = el;
    this.#hasAirPlay =
      typeof window !== 'undefined' &&
      ('WebKitPlaybackTargetAvailabilityEvent' in window ||
        typeof el.webkitShowPlaybackTargetPicker === 'function');
    this.setPermissions(false, false);

    if (this.#hasAirPlay) {
      el.addEventListener('webkitplaybacktargetavailabilitychanged', this.#airplayAvailHandler);
      el.addEventListener(
        'webkitcurrentplaybacktargetiswirelesschanged',
        this.#airplayWirelessHandler
      );
      if (typeof el.webkitShowPlaybackTargetPicker === 'function') {
        this.#update({ airplayAvailable: true });
      }
    }

    if (!this.#hasAirPlay && el.remote) {
      el.remote.addEventListener('connecting', this.#remoteConnectingHandler);
      el.remote.addEventListener('connect', this.#remoteConnectHandler);
      el.remote.addEventListener('disconnect', this.#remoteDisconnectHandler);
    }

    if (!this.#nativeOnly && typeof window !== 'undefined') whenCastReady(this.#initCast);
  }

  /** Browser pickers and wireless routing must obey the same policy as the SDK controls. */
  setPermissions(airplay: boolean, cast: boolean): boolean {
    const el = this.#media;
    const changed = this.#castAllowed !== cast;
    this.#airplayAllowed = airplay;
    this.#castAllowed = cast;
    if (!el) return true;
    const native = this.#hasAirPlay ? airplay : cast;
    if (native) el.removeAttribute('disableremoteplayback');
    else el.setAttribute('disableremoteplayback', '');
    if ('disableRemotePlayback' in el) el.disableRemotePlayback = !native;
    el.setAttribute('x-webkit-airplay', airplay ? 'allow' : 'deny');

    // watchAvailability can reject while disableRemotePlayback is set.
    if (changed && !this.#hasAirPlay && el.remote) {
      const generation = ++this.#watchGeneration;
      if (!cast) {
        if (this.#watchId !== null) void el.remote.cancelWatchAvailability(this.#watchId).catch(() => {});
        this.#watchId = null;
        this.#remoteSupportedAvail = false;
        this.#syncRemoteAvail();
      } else {
        try {
          void el.remote
            .watchAvailability((avail) => {
              if (this.#disposed || el !== this.#media || generation !== this.#watchGeneration) return;
              this.#remoteSupportedAvail = Boolean(avail);
              this.#syncRemoteAvail();
            })
            .then((id) => {
              if (this.#disposed || el !== this.#media || generation !== this.#watchGeneration) {
                void el.remote?.cancelWatchAvailability(id).catch(() => {});
                return;
              }
              this.#watchId = id;
            })
            .catch(() => {
              // Browser disables RemotePlayback under strict privacy settings or policy
            });
        } catch {
          // ignore synchronous RemotePlayback denial
        }
      }
    }
    // Revoking permission does not guarantee an existing receiver has detached.
    return (airplay || !el.webkitCurrentPlaybackTargetIsWireless) &&
      (native || (el.remote?.state !== 'connected' && el.remote?.state !== 'connecting'));
  }

  #syncRemoteAvail(): void {
    const anyAvail = this.#remoteSupportedAvail || this.#cafDeviceAvail;
    const isConnected = this.#snapshot.castState === 'connected' || this.#snapshot.castState === 'connecting';
    this.#update({
      remoteAvailable: anyAvail,
      castState: isConnected ? this.#snapshot.castState : anyAvail ? 'available' : 'unavailable'
    });
  }

  promptAirPlay(): void {
    if (!this.#airplayAllowed) return;
    try {
      this.#media?.webkitShowPlaybackTargetPicker?.();
    } catch {
      // ignore user-cancelled picker
    }
  }

  async promptRemotePlayback(desc?: CastMediaDescriptor): Promise<void> {
    if (!this.#castAllowed) return;
    if (desc && this.#caf && this.#cafDeviceAvail) {
      try {
        if (await this.#caf.load(desc)) this.#media?.pause();
      } catch { /* Picker closed. Do not open a second picker. */ }
      return;
    }
    if (this.#media?.remote && !this.#hasAirPlay) {
      try {
        await this.#media.remote.prompt();
      } catch {
        // NotAllowedError / AbortError / NotFoundError are expected on dismiss
      }
    }
  }

  stopCasting(): void { this.#caf?.stop(); }
  isCafConnected(): boolean { return this.#caf?.connected() ?? false; }
  toggleCafPlayPause(): void { if (this.isCafConnected()) this.#caf?.toggle(); }
  seekCaf(sec: number): void { if (this.isCafConnected()) this.#caf?.seek(sec); }

  #update(patch: Partial<RemotePlaybackSnapshot>): void {
    const next = { ...this.#snapshot, ...patch };
    if (
      next.airplayAvailable === this.#snapshot.airplayAvailable &&
      next.remoteAvailable === this.#snapshot.remoteAvailable &&
      next.castState === this.#snapshot.castState &&
      next.remoteTargetKind === this.#snapshot.remoteTargetKind &&
      next.remoteDeviceName === this.#snapshot.remoteDeviceName
    ) {
      return;
    }
    this.#snapshot = next;
    this.#callbacks.onStateChange(next);
  }

  #cleanupMedia(): void {
    const el = this.#media;
    if (!el) return;
    this.#watchGeneration++;
    el.removeEventListener('webkitplaybacktargetavailabilitychanged', this.#airplayAvailHandler);
    el.removeEventListener(
      'webkitcurrentplaybacktargetiswirelesschanged',
      this.#airplayWirelessHandler
    );
    if (el.remote) {
      el.remote.removeEventListener('connecting', this.#remoteConnectingHandler);
      el.remote.removeEventListener('connect', this.#remoteConnectHandler);
      el.remote.removeEventListener('disconnect', this.#remoteDisconnectHandler);
      if (this.#watchId !== null) {
        void el.remote.cancelWatchAvailability(this.#watchId).catch(() => {});
      }
    }
    this.#watchId = null;
    this.#media = null;
  }

  dispose(): void {
    this.#disposed = true;
    pending.delete(this.#initCast);
    this.#caf?.dispose();
    this.#cleanupMedia();
  }
}
