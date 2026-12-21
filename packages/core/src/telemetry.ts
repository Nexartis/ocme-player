// SPDX-License-Identifier: MIT
import { normalizeHttpsUrl } from '@ocme/player-schemas/runtime';
import {
  type OcmePublicTelemetryV1,
  type PlayerSurfaceMode,
  type TelemetryErrorCategory,
  type TelemetryEventType,
  parseOcmePublicTelemetryV1
} from '@ocme/player-schemas/telemetry';

const utf8Enc = new TextEncoder();

export function postJsonBeacon(endpoint: string | null, body: string, maxLen: number): boolean {
  if (!endpoint || typeof fetch !== 'function' || utf8Enc.encode(body).byteLength > maxLen) return false;
  try {
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body,
      keepalive: true
    }).catch(() => {});
  } catch {
    // Non-critical telemetry fails silently
  }
  return true;
}

export class QoETelemetryReporter {
  #endpoint: string | null;
  #allowLocalDev: boolean;
  #lastEventAt = new Map<string, number>();

  constructor(endpoint: string | null, allowLocalDev = false) {
    this.#allowLocalDev = allowLocalDev;
    this.#endpoint = endpoint ? normalizeHttpsUrl(endpoint, { allowLocalDev }) : null;
  }

  setEndpoint(endpoint: string | null): void {
    this.#endpoint = endpoint ? normalizeHttpsUrl(endpoint, { allowLocalDev: this.#allowLocalDev }) : null;
  }

  report(params: {
    event: TelemetryEventType;
    surfaceMode: PlayerSurfaceMode;
    targetType: 'channel' | 'work';
    targetId: string;
    playerVersion: string;
    startupMs?: number;
    rebufferCount?: number;
    stalledMs?: number;
    bitrateKbps?: number;
    errorCategory?: TelemetryErrorCategory;
  }): void {
    if (!this.#endpoint || typeof fetch !== 'function') return;
    const now = Date.now();
    const cooldownKey = `${params.event}:${params.targetId}`;
    const prev = this.#lastEventAt.get(cooldownKey) ?? 0;
    if (params.event === 'stall' && now - prev < 60_000) return;
    if (params.event === 'heartbeat' && now - prev < 30_000) return;
    this.#lastEventAt.set(cooldownKey, now);

    const payload: OcmePublicTelemetryV1 | null = parseOcmePublicTelemetryV1({
      schemaVersion: 1,
      ...params
    });
    if (!payload) return;

    postJsonBeacon(this.#endpoint, JSON.stringify(payload), 4096);
  }
}
