// SPDX-License-Identifier: MIT
import { isValidChannelSlug } from './url-safety.js';

export const OCME_EMBED_NS = 'ocme-player' as const;
export const OCME_EMBED_VERSION = 1 as const;
export const MAX_EMBED_MESSAGE_BYTES = 16 * 1024;

export type EmbedParentCommand =
  | { type: 'ocme:hello'; payload: { allowChannelSwitch?: boolean } }
  | { type: 'play'; payload?: Record<string, never> }
  | { type: 'pause'; payload?: Record<string, never> }
  | { type: 'seek'; payload: { timeSec: number } }
  | { type: 'setMuted'; payload: { muted: boolean } }
  | { type: 'setVolume'; payload: { volume: number } }
  | { type: 'setCaptions'; payload: { enabled: boolean; srclang?: string } }
  | { type: 'getState'; payload?: Record<string, never> }
  | { type: 'tuneChannelBySlug'; payload: { slug: string } };

export type EmbedIframeEvent =
  | {
      type: 'ocme:ready';
      payload: { version: string; kind: string; canSwitchChannel: boolean };
    }
  | {
      type: 'ocme:state';
      payload: {
        isPlaying: boolean;
        muted: boolean;
        volume: number;
        currentTimeSec: number;
        durationSec: number;
        isLive: boolean;
        captionsEnabled: boolean;
        channelSlug?: string;
      };
    }
  | { type: 'ocme:channelchange'; payload: { slug: string; channelNumber?: number; title: string } }
  | { type: 'ocme:nowplaying'; payload: { title: string; creator?: string; show?: string } }
  | { type: 'ocme:error'; payload: { code: string; message: string; fatal: boolean } }
  | { type: 'ocme:ack'; payload: { ok: boolean; error?: string } };

export type OcmeEmbedMessageV1 = {
  ns: typeof OCME_EMBED_NS;
  v: typeof OCME_EMBED_VERSION;
  instanceId: string;
  id?: string;
} & (EmbedParentCommand | EmbedIframeEvent);

const INSTANCE_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

const PARENT_COMMAND_TYPES = new Set([
  'ocme:hello',
  'play',
  'pause',
  'seek',
  'setMuted',
  'setVolume',
  'setCaptions',
  'getState',
  'tuneChannelBySlug'
]);

const IFRAME_EVENT_TYPES = new Set([
  'ocme:ready',
  'ocme:state',
  'ocme:channelchange',
  'ocme:nowplaying',
  'ocme:error',
  'ocme:ack'
]);

export function parseEmbedParentCommand(raw: unknown): (OcmeEmbedMessageV1 & EmbedParentCommand) | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  try {
    if (JSON.stringify(raw).length > MAX_EMBED_MESSAGE_BYTES) return null;
  } catch {
    return null;
  }

  const r = raw as Record<string, unknown>;
  if (r.ns !== OCME_EMBED_NS || r.v !== OCME_EMBED_VERSION) return null;
  if (typeof r.instanceId !== 'string' || !INSTANCE_ID_RE.test(r.instanceId)) return null;
  if (r.id !== undefined && (typeof r.id !== 'string' || r.id.length > 64)) return null;
  if (typeof r.type !== 'string' || !PARENT_COMMAND_TYPES.has(r.type)) return null;

  const payload =
    r.payload && typeof r.payload === 'object' ? (r.payload as Record<string, unknown>) : {};

  switch (r.type) {
    case 'ocme:hello':
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: 'ocme:hello',
        payload: { allowChannelSwitch: Boolean(payload.allowChannelSwitch) }
      };
    case 'play':
    case 'pause':
    case 'getState':
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: r.type,
        payload: {}
      };
    case 'seek':
      if (typeof payload.timeSec !== 'number' || !Number.isFinite(payload.timeSec) || payload.timeSec < 0) {
        return null;
      }
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: 'seek',
        payload: { timeSec: payload.timeSec }
      };
    case 'setMuted':
      if (typeof payload.muted !== 'boolean') return null;
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: 'setMuted',
        payload: { muted: payload.muted }
      };
    case 'setVolume':
      if (typeof payload.volume !== 'number' || !Number.isFinite(payload.volume)) return null;
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: 'setVolume',
        payload: { volume: Math.max(0, Math.min(1, payload.volume)) }
      };
    case 'setCaptions':
      if (typeof payload.enabled !== 'boolean') return null;
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: 'setCaptions',
        payload: {
          enabled: payload.enabled,
          ...(typeof payload.srclang === 'string' && /^[a-zA-Z-]{2,16}$/.test(payload.srclang)
            ? { srclang: payload.srclang }
            : {})
        }
      };
    case 'tuneChannelBySlug':
      if (!isValidChannelSlug(payload.slug)) return null;
      return {
        ns: OCME_EMBED_NS,
        v: OCME_EMBED_VERSION,
        instanceId: r.instanceId,
        ...(r.id ? { id: r.id } : {}),
        type: 'tuneChannelBySlug',
        payload: { slug: payload.slug }
      };
    default:
      return null;
  }
}

export function parseEmbedIframeEvent(raw: unknown): (OcmeEmbedMessageV1 & EmbedIframeEvent) | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  try {
    if (JSON.stringify(raw).length > MAX_EMBED_MESSAGE_BYTES) return null;
  } catch {
    return null;
  }
  const r = raw as Record<string, unknown>;
  if (r.ns !== OCME_EMBED_NS || r.v !== OCME_EMBED_VERSION) return null;
  if (typeof r.instanceId !== 'string' || !INSTANCE_ID_RE.test(r.instanceId)) return null;
  if (typeof r.type !== 'string' || !IFRAME_EVENT_TYPES.has(r.type)) return null;
  if (!r.payload || typeof r.payload !== 'object') return null;
  return r as unknown as OcmeEmbedMessageV1 & EmbedIframeEvent;
}
