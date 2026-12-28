// SPDX-License-Identifier: MIT
import { parseOcmePlayerConfigV1, type OcmePlayerConfigV1 } from '@ocme/player-schemas/runtime';

type Listener = (policy: OcmePlayerConfigV1 | undefined) => void;
const watchers = new Set<Listener>();
let request: AbortController | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let previous: OcmePlayerConfigV1 | undefined;

// World listens to the managed player poll. Never renew an old grant on a
// new subscription or carry a stale grant through a failed refresh.
type WorldListener = (policy: unknown, expiresAt: number) => void;
const worldListeners = new Set<WorldListener>();
let invitation: { policy: unknown; expiresAt: number } | undefined;

function notifyWorld(listener: WorldListener) {
  try { listener(invitation?.policy, invitation?.expiresAt ?? 0); }
  catch { /* A host action must never affect the playback policy. */ }
}

export function watchWorldPolicy(listener: WorldListener) {
  worldListeners.add(listener);
  notifyWorld(listener);
  return () => { worldListeners.delete(listener); };
}

async function refresh() {
  if (request || !watchers.size) return;
  let nextInvitation: typeof invitation;
  const current = request = new AbortController();
  const timeout = setTimeout(() => current.abort(), 4000);
  try {
    const response = await fetch('/api/public/player-policy.json', {
      credentials: 'omit', redirect: 'error', signal: current.signal
    });
    if (!response.ok) return;
    const data = await response.json();
    if (current.signal.aborted || data?.schemaVersion !== 1 ||
        typeof data.killSwitch?.global !== 'boolean') return;
    // An incomplete or malformed stop list must not silently release a known stop.
    const parsed = parseOcmePlayerConfigV1(data);
    for (const key of ['disabledChannels', 'disabledWorks'] as const) {
      const list: unknown = data.killSwitch[key];
      if (list === undefined && !previous?.killSwitch[key]?.length && !previous?.killSwitch.global) continue;
      if (!Array.isArray(list) || list.length !== parsed.killSwitch[key]?.length ||
          list.some((value, index) => value !== parsed.killSwitch[key]?.[index])) return;
    }
    if (previous) {
      for (const feature of ['channelSwitcher', 'pip', 'airplay', 'cast', 'provenanceDrawer', 'statsHud', 'commandPalette'] as const) {
        if (!previous.features[feature] && typeof data.features?.[feature] !== 'boolean') return;
      }
    }
    if (data.worldPortal?.schemaVersion === 1 && Array.isArray(data.worldPortal.channels) &&
        data.worldPortal.channels.length === 1 && data.worldPortal.channels[0] === 1 &&
        Array.isArray(data.killSwitch.disabledChannels) && Array.isArray(data.killSwitch.disabledWorks) &&
        !parsed.killSwitch.global) {
      nextInvitation = {
        policy: { schemaVersion: 1, worldPortal: { schemaVersion: 1, channels: [1] },
          killSwitch: { ...parsed.killSwitch, disabledChannels: [...(parsed.killSwitch.disabledChannels ?? [])],
            disabledWorks: [...(parsed.killSwitch.disabledWorks ?? [])] } },
        expiresAt: Date.now() + 40_000
      };
    }
    previous = parsed;
    for (const notify of watchers) notify(previous);
  } catch {
    // Preserve a known stop during a policy outage.
  } finally {
    // A failed first request releases startup under existing tenant rules.
    // A later outage never releases an already-observed stop.
    if (!previous && request === current) for (const notify of watchers) notify(undefined);
    clearTimeout(timeout);
    if (request === current) {
      request = undefined;
      invitation = nextInvitation;
      for (const listener of worldListeners) notifyWorld(listener);
    }
  }
}

export function watchPolicy(notify: Listener) {
  watchers.add(notify);
  // An existing poller with no pending request has already settled startup,
  // even when the initial response was unavailable. New surfaces can use
  // local defaults immediately without waiting for the next 30-second poll.
  if (previous || (timer && !request)) notify(previous);
  if (!timer) {
    void refresh();
    timer = setInterval(refresh, 30_000);
  }
  return () => {
    watchers.delete(notify);
    if (watchers.size === 0) {
      invitation = undefined;
      for (const listener of worldListeners) notifyWorld(listener);
      clearInterval(timer);
      timer = undefined;
      request?.abort();
      request = undefined;
    }
  };
}

// Tenant restrictions, telemetry destinations and embed trust stay local.
export function applyPolicy(local: OcmePlayerConfigV1, remote: OcmePlayerConfigV1): OcmePlayerConfigV1 {
  const features = { ...local.features };
  for (const key of ['channelSwitcher', 'pip', 'airplay', 'cast', 'provenanceDrawer', 'statsHud', 'commandPalette'] as const) {
    features[key] = features[key] && remote.features[key];
  }
  const stop = local.killSwitch;
  const fleet = remote.killSwitch;
  const disabledChannels = [...new Set([...(stop.disabledChannels ?? []), ...(fleet.disabledChannels ?? [])])];
  const disabledWorks = [...new Set([...(stop.disabledWorks ?? []), ...(fleet.disabledWorks ?? [])])];
  const autoplayPolicy = [local.autoplayPolicy, remote.autoplayPolicy];
  return {
    ...local, features,
    autoplayPolicy: autoplayPolicy.includes('user-gesture') ? 'user-gesture' :
      autoplayPolicy.includes('muted-autoplay') ? 'muted-autoplay' : 'audible-fallback-muted',
    defaultSkinId: remote.defaultSkinId,
    killSwitch: {
      ...stop,
      global: stop.global || fleet.global || disabledChannels.length > 1000 || disabledWorks.length > 256,
      reason: stop.reason || fleet.reason,
      disabledChannels,
      disabledWorks
    }
  };
}
