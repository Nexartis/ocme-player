// SPDX-License-Identifier: MIT
import {
  DEFAULT_PLAYER_CONFIG_V1,
  isValidChannelSlug,
  normalizeHttpsOrigin
} from '@ocme/player-schemas/runtime';
import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
import { parseEmbedParentCommand } from '@ocme/player-schemas/embed-message';
import { OCME_PLAYER_VERSION, OcmePlayerElement, defineOcmePlayer } from '@ocme/player-web';

defineOcmePlayer();

function readMetaConfig(): {
  targetType: 'channel' | 'work';
  targetId: string;
  allowLocalDev: boolean;
  workerPath: string;
} {
  const el = document.querySelector('meta[name="ocme-embed-meta"]');
  return {
    targetType: el?.getAttribute('data-target-type') === 'work' ? 'work' : 'channel',
    targetId: el?.getAttribute('data-target-id') || 'mvc',
    allowLocalDev: el?.getAttribute('data-allow-local-dev') === '1',
    workerPath: el?.getAttribute('data-worker-path') || ''
  };
}

const meta = readMetaConfig();
const params = new URLSearchParams(location.search);
const mode = (params.get('mode') as PlayerSurfaceMode) || 'embed';
const skin = params.get('skin') || 'ocme-liquid-glass';
const dialParam = params.get('dial') === '1';

const player = document.createElement('ocme-player') as OcmePlayerElement;
player.setAttribute('mode', mode);
player.setAttribute('skin', skin);
player.setAttribute('bootstrap-url', `${location.origin}/api/v1/bootstrap`);
if (meta.workerPath) player.setAttribute('worker-path', meta.workerPath);
if (meta.allowLocalDev) player.setAttribute('allow-local-dev', 'true');
if (meta.targetType === 'channel') {
  player.setAttribute('channel', meta.targetId);
}
document.body.appendChild(player);

if (meta.targetType === 'work') {
  player.manifest = {
    schemaVersion: 1,
    kind: 'creator-work',
    authStrategy: 'public',
    status: 'offline',
    title: 'Work Manifest Requires Registry Bootstrap',
    subtitle: meta.targetId,
    sources: [],
    provenance: {
      c2paVerificationState: 'none',
      contentDid: meta.targetId,
      creators: [],
      splitState: 'unallocated'
    }
  };
  player.dispatchEvent(
    new CustomEvent('ocme-error', {
      detail: { code: 'ERR_WORK_BOOTSTRAP_UNAVAILABLE', fatal: true },
      bubbles: true
    })
  );
}

// Origin pinning for postMessage without document.referrer
let pinnedParentOrigin: string | null = null;
let pinnedInstanceId: string | null = null;

function isAncestorChainValid(allowedOrigins: string[], blockedOrigins: string[]): boolean {
  const ancestors = (location as unknown as { ancestorOrigins?: DOMStringList }).ancestorOrigins;
  if (!ancestors) return true;
  for (let i = 0; i < ancestors.length; i++) {
    const a = ancestors[i]!;
    if (a === 'null') return false;
    if (blockedOrigins.includes(a)) return false;
    if (allowedOrigins.length > 0 && !allowedOrigins.includes(a)) return false;
  }
  return true;
}

function sendToParent(type: string, payload: Record<string, unknown>): void {
  if (!pinnedParentOrigin || !pinnedInstanceId || window.parent === window) return;
  window.parent.postMessage(
    { ns: 'ocme-player', v: 1, instanceId: pinnedInstanceId, type, payload },
    pinnedParentOrigin
  );
}

window.addEventListener('message', (ev) => {
  if (window.parent === window || ev.source !== window.parent) return;
  if (!ev.origin || ev.origin === 'null') return;
  const safeOrigin = normalizeHttpsOrigin(ev.origin, meta.allowLocalDev);
  if (!safeOrigin) return;

  const cmd = parseEmbedParentCommand(ev.data);
  if (!cmd) return;

  const ctrl = player.playerController;
  const cfg = ctrl?.getState().config ?? DEFAULT_PLAYER_CONFIG_V1;
  if (cfg.killSwitch.blockedEmbedOrigins?.includes(safeOrigin)) return;
  if (cfg.allowedEmbedOrigins.length > 0 && !cfg.allowedEmbedOrigins.includes(safeOrigin)) return;
  if (!isAncestorChainValid(cfg.allowedEmbedOrigins, cfg.killSwitch.blockedEmbedOrigins ?? [])) return;

  if (cmd.type === 'ocme:hello') {
    if (!pinnedParentOrigin) {
      pinnedParentOrigin = safeOrigin;
      pinnedInstanceId = cmd.instanceId;
    } else if (pinnedParentOrigin !== safeOrigin || pinnedInstanceId !== cmd.instanceId) {
      return;
    }
    sendToParent('ocme:ready', {
      version: OCME_PLAYER_VERSION,
      kind: meta.targetType,
      canSwitchChannel: cfg.features.channelSwitcher && meta.targetType === 'channel'
    });
    return;
  }

  if (!pinnedParentOrigin || ev.origin !== pinnedParentOrigin || cmd.instanceId !== pinnedInstanceId) {
    return;
  }

  switch (cmd.type) {
    case 'play':
      player.play();
      break;
    case 'pause':
      player.pause();
      break;
    case 'seek':
      player.seek(cmd.payload.timeSec);
      break;
    case 'setMuted':
      player.setMuted(cmd.payload.muted);
      break;
    case 'setVolume':
      player.setVolume(cmd.payload.volume);
      break;
    case 'setCaptions':
      player.setCaptions(cmd.payload.enabled);
      break;
    case 'getState': {
      const s = player.getPlaybackState();
      if (s) {
        sendToParent('ocme:state', {
          isPlaying: s.isPlaying,
          muted: s.muted,
          volume: s.volume,
          currentTimeSec: s.currentTimeSec,
          durationSec: s.durationSec,
          isLive: s.isLive,
          captionsEnabled: s.captionsEnabled,
          channelSlug: s.activeChannel?.slug
        });
      }
      break;
    }
    case 'tuneChannelBySlug':
      // Strictly disabled on /w/:did single-work embeds
      if (cfg.features.channelSwitcher && meta.targetType === 'channel' && isValidChannelSlug(cmd.payload.slug)) {
        void player.tuneChannel(cmd.payload.slug);
      }
      break;
  }
});

// Lean first-party embed viewer telemetry (/api/telemetry/viewer, credentials:'omit', ephemeral sessionStorage UUID)
const EMBED_SESSION_KEY = 'ocme.viewer.session.v1';
let embedSessionId = '';
function getEmbedSessionId(): string {
  if (embedSessionId) return embedSessionId;
  try {
    const existing = sessionStorage.getItem(EMBED_SESSION_KEY);
    if (existing && /^[A-Za-z0-9._:-]{8,128}$/.test(existing)) {
      embedSessionId = existing;
      return existing;
    }
  } catch { /* ignore */ }
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    embedSessionId = crypto.randomUUID();
  } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    embedSessionId = `emb_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  } else {
    embedSessionId = `emb_${Date.now().toString(36)}_fallback`;
  }
  try { sessionStorage.setItem(EMBED_SESSION_KEY, embedSessionId); } catch { /* ignore */ }
  return embedSessionId;
}

let activeEmbedOrigin: string | null = null;
let embedStarted = false;
let embedPlaying = false;
let embedLastFlushMs = 0;

function postEmbedViewerEvent(
  origin: string,
  event: 'start' | 'heartbeat' | 'end',
  watchDeltaSec?: number
): void {
  const safeOrigin = normalizeHttpsOrigin(origin, meta.allowLocalDev);
  if (!safeOrigin || typeof fetch !== 'function') return;
  const body = JSON.stringify({
    schemaVersion: 1,
    sessionId: getEmbedSessionId(),
    event,
    surface: 'embed',
    mode: 'live',
    ...(watchDeltaSec !== undefined ? { watchDeltaSec: Math.max(0, Math.min(75, Math.round(watchDeltaSec))) } : {})
  });
  void fetch(`${safeOrigin}/api/telemetry/viewer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'omit',
    keepalive: true,
    body
  }).catch(() => {});
}

setInterval(() => {
  if (!activeEmbedOrigin || !embedStarted || !embedPlaying) return;
  if (document.visibilityState === 'hidden') return;
  const now = Date.now();
  const deltaSec = Math.round((now - embedLastFlushMs) / 1000);
  if (deltaSec >= 15) {
    embedLastFlushMs = now;
    postEmbedViewerEvent(activeEmbedOrigin, 'heartbeat', deltaSec);
  }
}, 60_000);

window.addEventListener('pagehide', () => {
  if (activeEmbedOrigin && embedStarted) {
    const deltaSec = embedPlaying ? Math.round((Date.now() - embedLastFlushMs) / 1000) : 0;
    postEmbedViewerEvent(activeEmbedOrigin, 'end', deltaSec);
    embedStarted = false;
    embedPlaying = false;
  }
});

player.addEventListener('ocme-state', (ev) => {
  const s = (ev as CustomEvent).detail;
  if (!s) return;
  const origin = typeof s.activeChannel?.publicOrigin === 'string' ? s.activeChannel.publicOrigin : null;
  if (origin && origin !== activeEmbedOrigin) {
    if (activeEmbedOrigin && embedStarted) {
      postEmbedViewerEvent(activeEmbedOrigin, 'end', embedPlaying ? Math.round((Date.now() - embedLastFlushMs) / 1000) : 0);
    }
    activeEmbedOrigin = origin;
    embedStarted = false;
    embedPlaying = false;
  }
  if (activeEmbedOrigin && s.isPlaying && !embedStarted) {
    embedStarted = true;
    embedPlaying = true;
    embedLastFlushMs = Date.now();
    postEmbedViewerEvent(activeEmbedOrigin, 'start');
  } else {
    embedPlaying = Boolean(s.isPlaying);
  }
  sendToParent('ocme:state', {
    isPlaying: s.isPlaying,
    muted: s.muted,
    volume: s.volume,
    currentTimeSec: s.currentTimeSec,
    durationSec: s.durationSec,
    isLive: s.isLive,
    captionsEnabled: s.captionsEnabled,
    channelSlug: s.activeChannel?.slug
  });
});

if (dialParam) {
  player.setAttribute('data-dial', '1');
}
