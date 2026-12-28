// SPDX-License-Identifier: MIT
import type { OcmePlayerElement } from './ocme-player-element.js';
import {
  isWorkDisabledByKillSwitch,
  type OcmePlayerState,
} from '@ocme/player-core';
import { isPlayableChannel } from '@ocme/player-schemas/runtime';

export interface WorldPortal {
  channelId: string;
  stationMaster?: boolean;
  disabledWorks?: readonly string[];
  channel: number;
  expiresAt: number;
  enter: (channel: number) => void;
}

// A public channel may only offer a host action. Remote policy never supplies a URL.
export function canEnterWorld(
  s: OcmePlayerState,
  portal: WorldPortal | null,
  now = Date.now(),
): portal is WorldPortal {
  const m = s.manifest;
  // The broadcaster changes mode without retuning its public HLS source.
  // During that handoff there is no activeChannel. Only its exact home
  // playlist paired with the matching public directory entry can qualify.
  const viaMaster =
    !s.activeChannel &&
    portal?.stationMaster === true &&
    m?.sources.length === 1 &&
    m.sources[0]?.url ===
      'https://www.musicvideochannel.ai/api/hls/channel/master.m3u8';
  const ch =
    s.activeChannel ??
    (viaMaster
      ? s.channels.find(
          (c) => c.channelNumber === 1 && c.hlsMasterUrl === m?.sources[0]?.url,
        )
      : null);
  const stop = s.config.killSwitch;
  if (
    !portal ||
    typeof portal.enter !== 'function' ||
    !Number.isFinite(portal.expiresAt) ||
    portal.expiresAt <= now ||
    portal.expiresAt > now + 60_000 ||
    !Number.isInteger(portal.channel) ||
    portal.channel < 1 ||
    portal.channel > 10 ||
    s.mode !== 'cinema' ||
    s.error ||
    s.isInPip ||
    s.remoteTargetKind !== 'none' ||
    s.castState === 'connecting' ||
    s.castState === 'connected' ||
    s.activeSponsorCue ||
    !ch ||
    !ch.id ||
    ch.id !== portal.channelId ||
    ch.channelNumber !== portal.channel ||
    ch.directoryVisibility !== 'public' ||
    !isPlayableChannel(ch) ||
    !m ||
    m.kind !== 'live-channel' ||
    m.authStrategy !== 'public' ||
    m.status !== 'live' ||
    (m.channelNumber !== ch.channelNumber &&
      !(viaMaster && m.channelNumber == null)) ||
    m.sources[0]?.url !== ch.hlsMasterUrl ||
    !m.sources.length ||
    m.sources.some((source) => /[?#]/.test(source.url)) ||
    stop.global
  )
    return false;
  if (
    [ch.id, ch.slug, ch.publicOrigin, String(ch.channelNumber)].some(
      (k) => k && stop.disabledChannels?.includes(k),
    )
  )
    return false;
  return (
    !isWorkDisabledByKillSwitch(
      m.provenance.contentDid ?? '',
      portal.disabledWorks,
    ) &&
    !isWorkDisabledByKillSwitch(
      m.provenance.contentDid ?? '',
      stop.disabledWorks,
    )
  );
}

// Optional subpath. No portal code or network traffic in the default player bundle.
export function attachWorldPortal(
  player: OcmePlayerElement,
  onAvailable: (available: boolean) => void,
) {
  const controller = player.playerController;
  const menu = player.shadowRoot?.querySelector<HTMLElement>('[part="menu"]');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.hidden = true;
  button.dataset.worldPortal = '';
  menu?.prepend(button);
  let grant: WorldPortal | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  function available() {
    return (
      !disposed &&
      !!controller &&
      player.isConnected &&
      player.playerController === controller &&
      canEnterWorld(controller.getState(), grant)
    );
  }
  function sync() {
    const next = available();
    const label =
      controller?.getState().locale === 'es'
        ? '✦ Entrar en OCME World'
        : '✦ Enter OCME World';
    if (button.textContent !== label) button.textContent = label;
    if (next === button.hidden) {
      button.hidden = !next;
      onAvailable(next);
    }
  }
  function enter(event: Event) {
    if (event.type !== 'click' || !event.isTrusted || !grant || !available())
      return false;
    grant.enter(grant.channel);
    return true;
  }
  function update(next: WorldPortal | null) {
    if (disposed) return;
    clearTimeout(timer);
    const ttl = next ? next.expiresAt - Date.now() : 0;
    grant = next && ttl > 0 && ttl <= 60_000 ? { ...next } : null;
    if (grant) timer = setTimeout(() => update(null), ttl);
    sync();
  }
  button.onclick = enter;
  const unsubscribe = controller?.subscribe(sync);
  return {
    enter,
    update,
    destroy() {
      disposed = true;
      grant = null;
      clearTimeout(timer);
      unsubscribe?.();
      button.remove();
      onAvailable(false);
    },
  };
}

const slot = 'ocme:world:trip:v1';
type LaunchSite = 'guide' | 'mvc' | 'mvs';
function launchCode(site: LaunchSite) {
  const base = location.origin;
  if (
    site === 'guide' &&
    base === 'https://ocmeco.org' &&
    location.pathname === '/tv-guide'
  )
    return 'guide';
  if (location.pathname !== '/') return null;
  if (site === 'mvc' && base === 'https://www.musicvideochannel.ai')
    return 'mvc';
  if (site === 'mvs' && base === 'https://musicvideoshow.ai') return 'mvs';
  if (site === 'mvs' && base === 'https://www.musicvideoshow.ai')
    return 'mvs-www';
  return null;
}
const world = 'https://world.ocmeregistry.com/#world=city&ch=1&from=';
const lifetime = 15 * 60_000;

export function allowsTrip(
  input: unknown,
  id: string,
  slug: string,
  origin: string,
): boolean {
  const policy = input as {
    schemaVersion?: number;
    worldPortal?: { schemaVersion?: number; channels?: unknown };
    killSwitch?: {
      global?: boolean;
      disabledChannels?: unknown;
      disabledWorks?: unknown;
    };
  };
  const stop = policy?.killSwitch;
  const list = policy?.worldPortal?.channels;
  if (
    policy?.schemaVersion !== 1 ||
    policy.worldPortal?.schemaVersion !== 1 ||
    !Array.isArray(list) ||
    list.length !== 1 ||
    list[0] !== 1 ||
    stop?.global !== false
  )
    return false;
  for (const items of [stop.disabledChannels, stop.disabledWorks]) {
    if (
      !Array.isArray(items) ||
      !items.every((item) => typeof item === 'string')
    )
      return false;
  }
  const disabled = stop.disabledChannels as string[];
  return ![id, slug, origin, '1'].some((key) => disabled.includes(key));
}

export function parseTrip(raw: string | null, now: number) {
  try {
    const record = JSON.parse(raw ?? 'null');
    if (
      record?.ch === 1 &&
      typeof record.paused === 'boolean' &&
      typeof record.muted === 'boolean' &&
      Number.isFinite(record.y) &&
      record.y >= 0 &&
      Number.isFinite(record.at) &&
      record.at <= now &&
      now - record.at < lifetime
    )
      return {
        y: Number(record.y),
        paused: Boolean(record.paused),
        muted: Boolean(record.muted),
      };
  } catch {
    return null;
  }
  return null;
}

// Returning via the fixed marker must be quiet even without session storage.
export function isWorldReturn() {
  return (
    typeof window !== 'undefined' &&
    (location.hash === '#world-return' || !!returningViewer())
  );
}

export function returningViewer(back = false) {
  try {
    if (
      location.hash !== '#world-return' &&
      !back &&
      (
        performance.getEntriesByType(
          'navigation',
        )[0] as PerformanceNavigationTiming
      )?.type !== 'back_forward'
    )
      return null;
    return parseTrip(sessionStorage.getItem(slot), Date.now());
  } catch {
    return null;
  }
}

export function mountWorldPortal(
  watch: (notify: (policy: unknown, expiresAt: number) => void) => () => void,
  site: LaunchSite,
  player: OcmePlayerElement,
  channel: { id: string; slug: string; origin: string },
  availability: (available: boolean) => void,
  clearMarker: () => void,
) {
  const code = launchCode(site);
  const portal = attachWorldPortal(player, availability);
  let unsubscribe: (() => void) | undefined;
  let frame = 0;
  let departed = false;

  function restore(event?: PageTransitionEvent) {
    const trip = returningViewer(event?.persisted);
    const marked = location.hash === '#world-return';
    if (!trip && !marked && !event?.persisted) return;
    if (marked || trip || departed) {
      player.setMuted(true);
      player.pause();
      departed = false;
    }
    if (marked) clearMarker();
    if (!trip) return;
    try {
      sessionStorage.removeItem(slot);
    } catch {
      /* Storage may have been disabled. */
    }
    frame = requestAnimationFrame(() => {
      player.shadowRoot
        ?.querySelector<HTMLElement>('summary')
        ?.focus({ preventScroll: true });
      window.scrollTo({ top: trip.y, behavior: 'instant' });
    });
  }

  function enter() {
    const state = player.getPlaybackState();
    if (!code || launchCode(site) !== code || document.hidden || !state) return;
    try {
      sessionStorage.setItem(
        slot,
        JSON.stringify({
          ch: 1,
          at: Date.now(),
          paused: !state.isPlaying,
          muted: state.muted,
          y: Math.max(0, window.scrollY),
        }),
      );
    } catch {
      /* The fixed return route still works without storage. */
    }
    departed = true;
    player.setMuted(true);
    player.pause();
    const link = document.createElement('a');
    link.rel = 'noreferrer';
    link.href = world + code;
    link.click();
  }

  function stop() {
    unsubscribe?.();
    unsubscribe = undefined;
    portal.update(null);
  }
  function refresh() {
    stop();
    if (
      document.hidden ||
      !code ||
      launchCode(site) !== code ||
      window.top !== window
    )
      return;
    unsubscribe = watch((policy, expiresAt) => {
      if (!allowsTrip(policy, channel.id, channel.slug, channel.origin)) {
        portal.update(null);
        return;
      }
      const { killSwitch } = policy as {
        killSwitch: { disabledWorks: string[] };
      };
      portal.update({
        stationMaster: site === 'mvc',
        disabledWorks: [...killSwitch.disabledWorks],
        channelId: channel.id,
        channel: 1,
        expiresAt,
        enter,
      });
    });
  }
  function resume(event: PageTransitionEvent) {
    if (event.persisted) {
      restore(event);
      void refresh();
    }
  }
  restore();
  void refresh();
  window.addEventListener('pageshow', resume);
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', refresh);
  return {
    enter: portal.enter,
    destroy() {
      window.removeEventListener('pageshow', resume);
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', refresh);
      cancelAnimationFrame(frame);
      stop();
      portal.destroy();
    },
  };
}
