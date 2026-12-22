// SPDX-License-Identifier: MIT
import type { OcmePlayerState } from '@ocme/player-core';
import type { OcmePlayerElement } from '@ocme/player-web';
import type { OcmePlaybackManifestV1, OcmePlayerConfigV1 } from '@ocme/player-schemas/runtime';
import { applyPolicy, watchPolicy } from './policy.js';

type SafariVideo = HTMLVideoElement & {
  webkitPresentationMode?: string;
  webkitSetPresentationMode?: (mode: 'inline') => void;
};
type Options = { enabled?: boolean; managed: boolean; local: OcmePlayerConfigV1 };
type Session = { player: OcmePlayerElement; exit: () => void };
type Observer = (owner: OcmePlayerElement | null) => void;

// A single document can present one PiP video. Never persist a source, URL or
// session in storage, or transfer it to another page load.
let active: Session | null = null;
const observers = new Set<Observer>();
export function pipOwner() {
  return active?.player ?? null;
}
export function watchPip(observer: Observer) {
  observers.add(observer);
  observer(pipOwner());
  return () => { observers.delete(observer); };
}
function publish(session: Session | null) {
  active = session;
  for (const observer of observers) observer(pipOwner());
}
export function exitPip() {
  active?.exit();
}

// Some preview surfaces also call themselves live. Only a known public
// channel URL is eligible by default. Other public works need host approval.
export function publicPipSource(manifest: OcmePlaybackManifestV1 | null, enabled?: boolean) {
  if (!manifest || enabled === false || manifest.authStrategy !== 'public' ||
      manifest.publicMode?.allowPip === false || !manifest.sources.length ||
      (manifest.status !== 'live' && manifest.status !== 'vod')) return false;
  return manifest.sources.every(({ url }) => {
    try {
      const source = new URL(url);
      if (source.username || source.password ||
          (source.protocol !== 'https:' && !(source.protocol === 'http:' &&
            ['localhost', '127.0.0.1', '[::1]'].includes(source.hostname)))) return false;
      for (const key of source.searchParams.keys()) {
        if (/token|session|sig(nature)?$|credential|policy|auth|secret|expires|key-pair-id|^x-(amz|goog)-/i.test(key)) return false;
      }
      return enabled === true || (manifest.kind === 'live-channel' && manifest.status === 'live' &&
        source.pathname === '/api/hls/channel/master.m3u8' && !source.search);
    } catch {
      return false;
    }
  });
}

function move(parent: HTMLElement, player: OcmePlayerElement) {
  // Prefer an atomic DOM move. Older WebKit dispatches a synchronous
  // disconnect/reconnect pair, handled by the web component's connection guard.
  const host = parent as HTMLElement & { moveBefore?: (node: Node, before: Node | null) => void };
  if (host.moveBefore && player.isConnected) host.moveBefore(player, null);
  else host.append(player);
}

function allowed(state: OcmePlayerState, enabled?: boolean) {
  return state.config.features.pip && !state.config.killSwitch.global && !state.error?.fatal &&
    publicPipSource(state.manifest, enabled);
}

/** Retain the actual video and controller, including native HLS and Document PiP. */
export function followPip(player: OcmePlayerElement, options: () => Options) {
  const media = player.shadowRoot?.querySelector<SafariVideo>('video');
  const adapter = player.playerController;
  const doc = player.ownerDocument;
  const view = doc.defaultView;
  if (!media || !adapter || !view) return;
  const video = media;
  const controller = adapter;

  let origin = player.parentElement;
  let readOptions: (() => Options) | undefined = options;
  let session: Session | null = null;
  let host: HTMLElement | undefined;
  let retained: Options | undefined;
  let stopPolicy: (() => void) | undefined;
  let unsubscribe: (() => void) | undefined;
  let reported = false;
  const listeners = new AbortController();
  const signal = listeners.signal;

  function cleanup() {
    listeners.abort();
    unsubscribe?.();
    stopPolicy?.();
  }

  function finish(close = false) {
    if (!session) return;
    session = null;
    if (close) {
      try {
        if (video.ownerDocument !== doc) video.ownerDocument.defaultView?.close();
        else if (video.webkitPresentationMode === 'picture-in-picture') video.webkitSetPresentationMode?.('inline');
        else if (doc.exitPictureInPicture) void doc.exitPictureInPicture().catch(() => {});
      } catch { /* The browser may have already closed its PiP window. */ }
    }
    if (origin?.isConnected) {
      move(origin, player);
    } else {
      cleanup();
    }
    host?.remove();
    host = undefined;
    retained = undefined;
    if (pipOwner() === player) publish(null);
  }

  function enter() {
    if (!origin?.isConnected || !readOptions || session || active) return;
    const next = readOptions();
    if (!allowed(controller.getState(), next.enabled)) return;
    retained = next;
    host = doc.createElement('div');
    host.setAttribute('data-ocme-pip-host', '');
    host.inert = true;
    host.style.cssText = 'position:fixed;inset:0 auto auto 0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    doc.body.append(host);
    session = { player, exit: () => finish(true) };
    move(host, player);
    publish(session);
  }

  function leave() { finish(); }
  video.addEventListener('enterpictureinpicture', enter, { signal });
  video.addEventListener('leavepictureinpicture', leave, { signal });
  video.addEventListener('webkitpresentationmodechanged', () => {
    if (video.webkitPresentationMode === 'picture-in-picture') enter();
    else leave();
  }, { signal });
  video.addEventListener('ended', () => finish(true), { signal });
  view.addEventListener('pagehide', () => finish(true), { signal });
  unsubscribe = controller.subscribe(state => {
    // Document PiP moves the video to its own window and reports PiP through
    // the controller. Native WebKit may report only the presentation event.
    const changed = reported !== state.isInPip;
    reported = state.isInPip;
    if (session && !allowed(state, retained?.enabled)) {
      // The web component may still be inside its config setter. Do not
      // disconnect its controller until that synchronous update has finished.
      const stopped = session;
      queueMicrotask(() => {
        if (session === stopped) finish(true);
      });
    }
    else if (changed) {
      if (reported) enter();
      else leave();
    }
  });

  return () => {
    origin = null;
    readOptions = undefined;
    if (!session) {
      cleanup();
      return;
    }
    // The route's component and policy watcher are gone. Fleet stops must
    // still reach the retained player even if the next route has no player.
    if (retained?.managed) {
      const { local } = retained;
      stopPolicy = watchPolicy(policy => {
        if (policy && session) player.config = applyPolicy(local, policy);
      });
      if (!session) stopPolicy();
    }
  };
}
