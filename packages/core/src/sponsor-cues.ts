// SPDX-License-Identifier: MIT
import { normalizeHttpsUrl } from '@ocme/player-schemas/runtime';
import { postJsonBeacon } from './telemetry.js';

export const SPONSOR_DATERANGE_CLASS = 'org.ocme.sponsor.cue.v1';

export type SponsorAdEventType =
  | 'ad_impression'
  | 'ad_q25'
  | 'ad_q50'
  | 'ad_q75'
  | 'ad_q100';

export interface SponsorDateRangeCue {
  id: string;
  startDateMs: number;
  endDateMs: number;
  plannedDurationSec: number;
  placementId: string;
  commercialClass: string;
  slotCode: string;
  channelId: string;
  campaignId?: string;
  adCreativeId?: string;
}

export interface OcmeAdTelemetryV1 {
  contractVersion: 'sponsor-commerce/v1';
  eventId: string;
  eventType: SponsorAdEventType;
  placementId: string;
  campaignId: string;
  adCreativeId: string;
  channelId: string;
  viewerSessionHash: string;
  playheadMs: number;
  deliveryMode: 'sgai_daterange';
  writesToPlayRecords: false;
  emittedAt: string;
}

const CTRL = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/;
const Q: readonly [SponsorAdEventType, number][] = [
  ['ad_impression', 0],
  ['ad_q25', 0.25],
  ['ad_q50', 0.5],
  ['ad_q75', 0.75],
  ['ad_q100', 0.95]
];

const clean = (v: unknown, max = 128): string => {
  if (typeof v !== 'string' || CTRL.test(v)) return '';
  const s = v.trim();
  return s.length <= max ? s : '';
};

const toMs = (raw: unknown, fb?: unknown): number =>
  raw !== undefined ? Date.parse(clean(raw, 64)) : fb instanceof Date ? fb.getTime() : NaN;

const hex = (n: number): string => {
  const b = new Uint8Array(n);
  if (typeof globalThis.crypto?.getRandomValues === 'function') globalThis.crypto.getRandomValues(b);
  else for (let i = 0; i < n; i++) b[i] = (Math.random() * 256) | 0;
  return Array.from(b, (x) => (x + 256).toString(16).slice(1)).join('');
};

export function parseSponsorDateRangeMap(
  dateRanges: Record<string, unknown> | Map<string, unknown> | null | undefined
): SponsorDateRangeCue[] {
  if (!dateRanges || typeof dateRanges !== 'object') return [];
  const cues: SponsorDateRangeCue[] = [];
  const seen = new Set<string>();
  const iter = dateRanges instanceof Map ? dateRanges.values() : Object.values(dateRanges);

  for (const raw of iter) {
    if (cues.length >= 64) break;
    if (!raw || typeof raw !== 'object') continue;
    const e = raw as Record<string, unknown>;
    const a = (e.attr && typeof e.attr === 'object' ? e.attr : e) as Record<string, unknown>;
    if ((a.CLASS ?? e.class) !== SPONSOR_DATERANGE_CLASS) continue;

    const id = clean(a.ID ?? e.id);
    const placementId = clean(a['X-OCME-PLACEMENT-ID']);
    const commercialClass = clean(a['X-OCME-COMMERCIAL-CLASS']);
    const slotCode = clean(a['X-OCME-SLOT-CODE']);
    const channelId = clean(a['X-OCME-CHANNEL-ID']);
    if (!id || !placementId || !commercialClass || !slotCode || !channelId || seen.has(id)) continue;

    const startDateMs = toMs(a['START-DATE'], e.startDate);
    if (!Number.isFinite(startDateMs)) continue;

    const rawDur = a['PLANNED-DURATION'] ?? a.DURATION ?? e.plannedDuration ?? e.duration;
    let plannedDurationSec = NaN;
    if (rawDur != null) {
      if (typeof rawDur !== 'number' && (typeof rawDur !== 'string' || !clean(rawDur, 32))) continue;
      plannedDurationSec = Number(rawDur);
      if (!Number.isFinite(plannedDurationSec) || plannedDurationSec <= 0 || plannedDurationSec > 86400) {
        continue;
      }
    }

    const endDateMs =
      a['END-DATE'] !== undefined || e.endDate instanceof Date
        ? toMs(a['END-DATE'], e.endDate)
        : startDateMs + Math.round(plannedDurationSec * 1e3);
    if (!Number.isFinite(endDateMs) || endDateMs <= startDateMs || endDateMs - startDateMs > 86_400_000) {
      continue;
    }

    seen.add(id);
    cues.push({
      id,
      startDateMs,
      endDateMs,
      plannedDurationSec: Number.isFinite(plannedDurationSec)
        ? plannedDurationSec
        : (endDateMs - startDateMs) / 1e3,
      placementId,
      commercialClass,
      slotCode,
      channelId
    });
  }

  return cues.sort((a, b) => a.startDateMs - b.startDateMs || (a.id < b.id ? -1 : 1));
}

export function findActiveSponsorCue(
  cues: readonly SponsorDateRangeCue[],
  playingDateMs: number | null | undefined
): SponsorDateRangeCue | null {
  return typeof playingDateMs === 'number' && Number.isFinite(playingDateMs)
    ? (cues.find((c) => playingDateMs >= c.startDateMs && playingDateMs < c.endDateMs) ?? null)
    : null;
}

export class SponsorAdTelemetryReporter {
  endpoint: string | null;
  readonly viewerSessionHash = `ocme_vsh_${hex(16)}`;
  #allowLocalDev: boolean;
  #emitted = new Set<string>();

  constructor(endpoint: string | null = null, allowLocalDev = false) {
    this.#allowLocalDev = allowLocalDev;
    this.endpoint = endpoint ? normalizeHttpsUrl(endpoint, { allowLocalDev }) : null;
  }

  setEndpoint(endpoint: string | null): void {
    this.endpoint = endpoint ? normalizeHttpsUrl(endpoint, { allowLocalDev: this.#allowLocalDev }) : null;
  }

  trackPlayback(cue: SponsorDateRangeCue | null | undefined, playingDateMs: number): void {
    if (!this.endpoint || !cue || !Number.isFinite(playingDateMs)) return;
    const dur = cue.endDateMs - cue.startDateMs;
    const off = playingDateMs - cue.startDateMs;
    if (!Number.isFinite(dur) || dur <= 0 || off < 0 || off > dur) return;
    const ratio = off / dur;

    for (const [eventType, min] of Q) {
      if (ratio < min) break;
      const key = `${cue.id}:${eventType}`;
      if (this.#emitted.has(key)) continue;
      const body = JSON.stringify({
        contractVersion: 'sponsor-commerce/v1',
        eventId: `ocme_ad_${hex(12)}`,
        eventType,
        placementId: cue.placementId,
        campaignId: cue.campaignId ?? cue.placementId,
        adCreativeId: cue.adCreativeId ?? cue.id,
        channelId: cue.channelId,
        viewerSessionHash: this.viewerSessionHash,
        playheadMs: Math.round(off),
        deliveryMode: 'sgai_daterange',
        writesToPlayRecords: false,
        emittedAt: new Date().toISOString()
      } satisfies OcmeAdTelemetryV1);
      if (postJsonBeacon(this.endpoint, body, 2048)) {
        if (this.#emitted.size >= 512) this.#emitted.delete(this.#emitted.values().next().value!);
        this.#emitted.add(key);
      }
    }
  }
}
