// SPDX-License-Identifier: MIT
import type { OcmePlayerState } from '@ocme/player-core';
import { isPlayableChannel, normalizeHttpsOrigin } from '@ocme/player-schemas/runtime';
import type { OcmePlayerElement } from '@ocme/player-web';

export interface PlayerAudienceOptions {
  /** Canonical HTTPS origins from trusted host configuration, independent of the guide. */
  stationOrigins: readonly string[];
  surface: 'hero_watch' | 'mini';
}

type ViewerEvent = 'start' | 'heartbeat' | 'end';
const endpoint = '/api/telemetry/viewer';

function station(state: OcmePlayerState, trusted: Set<string>): string | null {
  const ch = state.activeChannel;
  const m = state.manifest;
  const origin = ch?.publicOrigin;
  if (!origin || !trusted.has(origin) || ch.directoryVisibility !== 'public' ||
      !isPlayableChannel(ch) || ch.branding.placeholder || ch.liveState?.channelMode === 'test' ||
      ch.liveState?.isLive === false ||
      !state.ready || !state.isLive || state.config.killSwitch.global ||
      m?.kind !== 'live-channel' || m.status !== 'live' || m.authStrategy !== 'public' ||
      m.sources.length !== 1 || m.sources[0]?.type !== 'hls' ||
      state.config.telemetryEndpoint === origin + endpoint) return null;
  const master = origin + '/api/hls/channel/master.m3u8';
  return ch.hlsMasterUrl === master && ch.hlsUrl === master && m.sources[0].url === master
    ? origin : null;
}

// These events bubble through the shadow root after the player's controls run.
// A hover, guide preview, synthetic click or autoplay transition is never intent.
function playbackAction(event: Event, video: HTMLVideoElement, playing: boolean): string | undefined {
  if (!event.isTrusted) return;
  if (event.type === 'keydown') {
    const key = event as KeyboardEvent;
    if (/^(?:PageUp|PageDown|[1-9])$/.test(key.key)) {
      if (key.defaultPrevented && !key.repeat && !key.ctrlKey && !key.metaKey && !key.altKey) return 'tune';
      return;
    }
    if (key.defaultPrevented && !key.repeat && !key.ctrlKey && !key.metaKey && !key.altKey &&
        /^(?: |k|m|f|c|ArrowUp|ArrowDown)$/i.test(key.key)) return 'shortcut';
    return;
  }
  if (event.type === 'input') {
    if ((event.target as Element)?.matches?.('.volume-slider')) return 'volume';
    return;
  }
  if (event.target === video && !video.paused && !playing) return 'play';
  const button = event.composedPath().find(node => (node as Element).tagName === 'BUTTON') as HTMLButtonElement | undefined;
  if (!button) return;
  const { act, tune, cmd } = button.dataset;
  if (tune || cmd?.startsWith('tune:')) return 'tune';
  if (act && ['play', 'mute', 'expand-mini', 'next', 'prev', 'retry', 'golive',
    'fullscreen', 'browser', 'pip', 'captions'].includes(act)) return act;
}

/** Independent of SDK QoE. No persistent IDs, host metadata or source URLs in the payload. */
export function followAudience(player: OcmePlayerElement, options?: PlayerAudienceOptions) {
  const surface = options?.surface;
  if (!options || (surface !== 'hero_watch' && surface !== 'mini') || !Array.isArray(options.stationOrigins)) return;
  const trusted = new Set<string>(options.stationOrigins.filter(
    origin => typeof origin === 'string' && normalizeHttpsOrigin(origin) === origin
  ));
  const root = player.shadowRoot;
  const video = root?.querySelector('video');
  const controller = player.playerController;
  const doc = player.ownerDocument;
  const view = doc.defaultView;
  if (!trusted.size || !root || !controller || !video || !view ||
      typeof globalThis.crypto?.randomUUID !== 'function') return;

  const listeners = new AbortController();
  const { signal } = listeners;
  const mode = surface === 'mini' ? 'mini-dock' : 'cinema';
  const dock = surface === 'mini' ? root.querySelector('.stage') : null;
  let origin: string | null = null;
  let sessionId: string | undefined;
  let intended = false;
  let expandingUntil = 0;
  let playing = false;
  let inView = typeof IntersectionObserver === 'undefined';
  let since: number | undefined;
  let watched = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  let idle: ReturnType<typeof setTimeout> | undefined;

  function send(event: ViewerEvent) {
    if (!sessionId || !origin) return;
    const watchDeltaSec = Math.min(75, Math.floor(watched / 1000));
    const delta = event === 'heartbeat' || event === 'end';
    if (delta) watched %= 1000;
    try {
      void fetch(origin + endpoint, {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
        redirect: 'error', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: 1, sessionId, event, surface, mode: 'live', ...(delta ? { watchDeltaSec } : {})
        })
      }).catch(() => {});
    } catch { /* Reporting never affects playback. */ }
  }

  function accrue() {
    if (since !== undefined) watched += Math.max(0, performance.now() - since);
    since = undefined;
  }

  function endSession() {
    accrue();
    send('end');
    clearInterval(timer);
    clearTimeout(idle);
    idle = undefined;
    sessionId = undefined;
    watched = expandingUntil = 0;
    intended = false;
  }

  function finish() {
    endSession();
    playing = false;
    origin = null;
  }

  function visible(state: OcmePlayerState) {
    return state.isInPip || (!doc.hidden && inView && !dock?.classList.contains('mini-hidden'));
  }

  // Selection precedes media load. Never carry a previous station's playing
  // flag, gesture, watch time or anonymous session across this boundary.
  const sync = () => {
    const state = controller.getState();
    const target = state.mode === mode && !state.collapsed && !player.dismissed
      ? station(state, trusted) : null;
    if (state.collapsed || player.dismissed || state.error || (state.manifest && !target)) {
      expandingUntil = 0;
    }
    if (target !== origin) {
      const expanded = expandingUntil > performance.now();
      finish();
      origin = target;
      intended = expanded && target !== null;
    }
    if (!origin || !intended) return;
    const active = visible(state) && !video.paused && !video.ended && state.isPlaying;
    if (state.error?.fatal) {
      finish();
      return;
    }
    if (!active || state.isBuffering || !playing) {
      accrue();
      // Bound the lifetime of an idle session or unfulfilled play request.
      idle ??= setTimeout(endSession, 300_000);
      return;
    }
    clearTimeout(idle);
    idle = undefined;
    if (!sessionId) {
      try { sessionId = crypto.randomUUID(); }
      catch { intended = false; return; }
      send('start');
      timer = setInterval(() => {
        sync();
        if (since === undefined) return;
        accrue();
        send('heartbeat');
        since = performance.now();
      }, 30_000);
    }
    since ??= performance.now();
  };

  const intent = (event: Event) => {
    const action = playbackAction(event, video, playing);
    const state = controller.getState();
    if ((action === 'tune' || action === 'next' || action === 'prev') &&
        !state.config.features.channelSwitcher) return;
    if (!action || state.mode !== mode || state.collapsed || player.dismissed ||
        (doc.hidden && !state.isInPip)) return;
    // A mini can expand before its managed policy and directory arrive.
    if (!origin && surface === 'mini' && action === 'expand-mini' && !state.manifest) {
      expandingUntil = performance.now() + 10_000;
    }
    intended = !!origin;
    sync();
  };

  const observer = inView ? undefined : new IntersectionObserver(entries => {
    if (signal.aborted) return;
    inView = entries.at(-1)?.isIntersecting === true;
    sync();
  });
  observer?.observe(video);
  // A hero sentinel can hide the dock without changing its intersection.
  const sentinel = dock && typeof MutationObserver !== 'undefined' ? new MutationObserver(sync) : null;
  if (dock) sentinel?.observe(dock, { attributes: true, attributeFilter: ['class'] });
  const unsubscribe = controller.subscribe(sync);
  // Late host opt-in can find media already running. It still needs a fresh gesture.
  if (origin && !video.paused && !video.ended && video.readyState >= 3) playing = true;
  for (const event of ['click', 'input', 'keydown']) root.addEventListener(event, intent, { signal });
  video.addEventListener('playing', () => {
    playing = !video.paused && video.readyState >= 3;
    sync();
  }, { signal });
  video.addEventListener('pause', () => {
    playing = false;
    sync();
  }, { signal });
  video.addEventListener('ended', finish, { signal });
  doc.addEventListener('visibilitychange', sync, { signal });
  view.addEventListener('pagehide', finish, { signal });
  return () => {
    listeners.abort();
    unsubscribe();
    observer?.disconnect();
    sentinel?.disconnect();
    finish();
  };
}
