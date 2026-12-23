// SPDX-License-Identifier: MIT
import { normalizeHttpsUrl } from '@ocme/player-schemas/runtime';
import type { CastMediaDescriptor, RemotePlaybackCallbacks } from './remote-playback.js';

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
          removeEventListener: (type: string, fn: () => void) => void;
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
        removeEventListener: (type: string, fn: () => void) => void;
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


// Install one callback for pending players and preserve a host's existing hook.
const pending = new Set<() => void>();
let installed = false;
export function whenCastReady(ready: () => void): () => void {
  const win = window as Window & { cast?: { framework?: unknown }; __onGCastApiAvailable?: (ok: boolean) => void };
  if (win.cast?.framework) { ready(); return () => {}; }
  if (!installed) {
    installed = true;
    const previous = win.__onGCastApiAvailable;
    const hook = (ok: boolean) => {
      try { previous?.(ok); } catch { /* Isolate other hosts. */ }
      if (ok) {
        pending.forEach(fn => { try { fn(); } catch { /* Native playback stays active. */ } });
        pending.clear();
        installed = false;
        if (win.__onGCastApiAvailable === hook) win.__onGCastApiAvailable = previous;
      }
    };
    win.__onGCastApiAvailable = hook;
  }
  pending.add(ready);
  return () => { pending.delete(ready); };
}

// The host chooses whether to load Google's sender SDK. A shared CastContext
// describes the whole page, so only the initiating player may control its media.
let owner: object | null = null;
export function bindCast(
  receiverId: () => string | undefined,
  allowLocalDev: boolean,
  callbacks: RemotePlaybackCallbacks,
  status: (available: boolean, connected: boolean, device?: string) => void
) {
  const win = window as CafWindow;
  const fw = win.cast?.framework;
  const cc = win.chrome?.cast;
  if (!fw || !cc?.media) return;
  const api = cc.media;
  const ctx = fw.CastContext.getInstance();
  const configure = () => ctx.setOptions({
    receiverApplicationId: receiverId() || api.DEFAULT_MEDIA_RECEIVER_APP_ID || 'CC1AD845',
    autoJoinPolicy: cc.AutoJoinPolicy?.ORIGIN_SCOPED || 'origin_scoped'
  });
  if (!owner) configure();
  const rp = new fw.RemotePlayer();
  const remote = new fw.RemotePlayerController(rp);
  const connected = () => owner === rp;
  let generation = 0;
  const sync = () => {
    const state = ctx.getCastState();
    if (state !== 'CONNECTED' && connected()) {
      owner = null;
      callbacks.onCafRemoteControl?.({ connected: false });
    }
    status(state !== 'NO_DEVICES_AVAILABLE', connected(), ctx.getCurrentSession()?.getCastDevice?.()?.friendlyName);
  };
  const changed = () => {
    if (connected() && rp.isConnected) callbacks.onCafRemoteControl?.({
      connected: true, isPaused: rp.isPaused, currentTimeSec: rp.currentTime
    });
  };
  const event = fw.CastContextEventType?.CAST_STATE_CHANGED || 'caststatechanged';
  const events = fw.RemotePlayerEventType;
  const watch = events ? [events.IS_PAUSED_CHANGED, events.CURRENT_TIME_CHANGED, events.IS_CONNECTED_CHANGED] : [];
  ctx.addEventListener(event, sync);
  for (const name of watch) remote.addEventListener(name, changed);
  sync();
  function stop() {
    generation++;
    if (!connected()) return;
    owner = null;
    callbacks.onCafRemoteControl?.({ connected: false });
    try { ctx.getCurrentSession()?.endSession(true); } catch { /* Receiver has disconnected. */ }
    sync();
  }
  return {
    connected, stop,
    async load(desc: CastMediaDescriptor) {
      if (owner && !connected()) return false;
      const safeUrl = normalizeHttpsUrl(desc.url, { allowLocalDev });
      if (!safeUrl || /[?#]/.test(safeUrl)) return false;
      const request = ++generation;
      configure();
      await ctx.requestSession();
      const session = ctx.getCurrentSession();
      if (!session || request !== generation || owner) return false;
      const mime =
        desc.type === 'hls'
          ? 'application/x-mpegurl'
          : desc.type === 'mp4'
            ? 'video/mp4'
            : desc.type === 'm4a'
              ? 'audio/mp4'
              : 'audio/ogg';
      const mediaInfo = new api.MediaInfo(safeUrl, mime);
      mediaInfo.streamType = desc.isLive
        ? api.StreamType?.LIVE || 'LIVE'
        : api.StreamType?.BUFFERED || 'BUFFERED';
      const md = new api.GenericMediaMetadata();
      md.title = desc.title;
      md.subtitle = desc.subtitle || 'OCME Broadcast Network';
      const safeArt = desc.artworkUrl && !/[?#]/.test(desc.artworkUrl)
        ? normalizeHttpsUrl(desc.artworkUrl, { allowLocalDev: allowLocalDev })
        : null;
      if (safeArt && cc.Image) md.images = [new cc.Image(safeArt)];
      mediaInfo.metadata = md;
      const req = new api.LoadRequest(mediaInfo);
      req.autoplay = true;
      if (!desc.isLive) req.currentTime = Math.max(0, desc.currentTimeSec);
      await session.loadMedia(req);
      if (request !== generation || ctx.getCurrentSession() !== session) {
        if (!owner) session.endSession(true);
        return false;
      }
      owner = rp;
      sync();
      changed();
      return connected();
    },
    toggle: () => remote.playOrPause(),
    seek(sec: number) { rp.currentTime = sec; remote.seek(); },
    dispose() {
      stop();
      ctx.removeEventListener(event, sync);
      for (const name of watch) remote.removeEventListener(name, changed);
    }
  };
}
