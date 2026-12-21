// SPDX-License-Identifier: MIT
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const hlsInstances: MockHls[] = [];

class MockBaseLoader {
  stats = {};
  load() {}
}

class MockHls {
  static isSupported = vi.fn(() => true);
  static DefaultConfig = { loader: MockBaseLoader };
  static Events = {
    MANIFEST_PARSED: 'hlsManifestParsed',
    LEVEL_SWITCHED: 'hlsLevelSwitched',
    LEVEL_UPDATED: 'hlsLevelUpdated',
    FRAG_LOADED: 'hlsFragLoaded',
    MEDIA_ATTACHED: 'hlsMediaAttached',
    ERROR: 'hlsError'
  };
  static ErrorTypes = {
    NETWORK_ERROR: 'networkError',
    MEDIA_ERROR: 'mediaError',
    OTHER_ERROR: 'otherError'
  };

  handlers = new Map<string, Set<(...args: unknown[]) => void>>();
  levels: { height: number; width: number; bitrate: number }[] = [];
  currentLevel = -1;
  liveSyncPosition: number | null = null;
  playingDate: Date | null = null;

  attachMedia = vi.fn();
  loadSource = vi.fn();
  startLoad = vi.fn();
  destroy = vi.fn();

  constructor() {
    hlsInstances.push(this);
  }

  on(ev: string, fn: (...args: unknown[]) => void): void {
    if (!this.handlers.has(ev)) this.handlers.set(ev, new Set());
    this.handlers.get(ev)!.add(fn);
  }

  once(ev: string, fn: (...args: unknown[]) => void): void {
    this.on(ev, fn);
  }

  emit(ev: string, data?: unknown): void {
    for (const fn of [...(this.handlers.get(ev) ?? [])]) fn(ev, data);
  }
}

vi.mock('hls.js', () => ({
  default: MockHls
}));

import {
  OcmePlayerController,
  SPONSOR_DATERANGE_CLASS,
  SponsorAdTelemetryReporter,
  type SponsorDateRangeCue,
  findActiveSponsorCue,
  parseSponsorDateRangeMap
} from '../src/index.js';

const EXPECTED_TELEMETRY_KEYS = [
  'adCreativeId',
  'adOrderId',
  'contractVersion',
  'deliveryMode',
  'eventId',
  'eventType',
  'occurredAt',
  'placementId',
  'playheadMs',
  'schemaVersion',
  'targetChannelId',
  'viewerSessionHash',
  'writesToPlayRecords'
];

function makeDateRange(overrides: Record<string, unknown> = {}) {
  const attr: Record<string, unknown> = {
    ID: 'sp-001',
    CLASS: SPONSOR_DATERANGE_CLASS,
    'START-DATE': '2026-12-21T10:00:00.000Z',
    'END-DATE': '2026-12-21T10:00:30.000Z',
    'PLANNED-DURATION': '30',
    'X-OCME-PLACEMENT-ID': 'pl-midroll-1',
    'X-OCME-COMMERCIAL-CLASS': 'sponsor_spot',
    'X-OCME-SLOT-CODE': 'slot-a1',
    'X-OCME-CHANNEL-ID': 'ch-02',
    ...overrides
  };
  return {
    id: attr.ID,
    class: attr.CLASS,
    startDate: typeof attr['START-DATE'] === 'string' ? new Date(attr['START-DATE']) : undefined,
    endDate: typeof attr['END-DATE'] === 'string' ? new Date(attr['END-DATE']) : null,
    plannedDuration: attr['PLANNED-DURATION'] != null ? Number(attr['PLANNED-DURATION']) : null,
    attr
  };
}

function makeCue(overrides: Partial<SponsorDateRangeCue> = {}): SponsorDateRangeCue {
  return {
    id: 'sp-001',
    startDateMs: Date.parse('2026-12-21T10:00:00.000Z'),
    endDateMs: Date.parse('2026-12-21T10:00:30.000Z'),
    plannedDurationSec: 30,
    placementId: 'pl-midroll-1',
    commercialClass: 'sponsor_spot',
    slotCode: 'slot-a1',
    channelId: 'ch-02',
    adOrderId: 'ord-42',
    adCreativeId: 'cre-99',
    ...overrides
  };
}

function createMockVideo() {
  const listeners = new Map<string, Set<() => void>>();
  return {
    tagName: 'VIDEO',
    src: '',
    muted: true,
    volume: 1,
    paused: false,
    ended: false,
    currentTime: 0,
    duration: Number.POSITIVE_INFINITY,
    playbackRate: 1,
    videoWidth: 1920,
    videoHeight: 1080,
    disableRemotePlayback: false,
    error: null,
    buffered: { length: 0, start: () => 0, end: () => 0 },
    textTracks: { length: 0 },
    play: vi.fn(async () => {}),
    pause: vi.fn(),
    load: vi.fn(),
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    addEventListener: (ev: string, fn: () => void) => {
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev)!.add(fn);
    },
    removeEventListener: (ev: string, fn: () => void) => {
      listeners.get(ev)?.delete(fn);
    },
    dispatch: (ev: string) => {
      for (const fn of [...(listeners.get(ev) ?? [])]) fn();
    }
  };
}

describe('SGAI EXT-X-DATERANGE sponsor cues & ad telemetry', () => {
  const origFetch = globalThis.fetch;

  beforeEach(() => {
    hlsInstances.length = 0;
  });

  afterEach(() => {
    globalThis.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it('parses org.ocme.sponsor.cue.v1 entries (including optional ad order/creative IDs) from Record and Map and ignores other classes', () => {
    const dr1 = makeDateRange({
      ID: 'sp-2',
      'START-DATE': '2026-12-21T10:05:00.000Z',
      'END-DATE': '2026-12-21T10:05:15.000Z',
      'PLANNED-DURATION': '15',
      'X-OCME-AD-ORDER-ID': 'ord-77',
      'X-OCME-AD-CREATIVE-ID': 'cre-88'
    });
    const dr2 = makeDateRange({
      ID: 'sp-1',
      'START-DATE': '2026-12-21T10:00:00.000Z',
      'END-DATE': undefined,
      'PLANNED-DURATION': '30'
    });
    const otherClass = makeDateRange({ ID: 'apple-1', CLASS: 'com.apple.hls.interstitial' });
    const missingClass = makeDateRange({ ID: 'no-cls', CLASS: undefined });

    const fromRecord = parseSponsorDateRangeMap({
      'sp-2': dr1,
      'sp-1': dr2,
      'apple-1': otherClass,
      'no-cls': missingClass,
      empty: undefined
    });

    expect(fromRecord).toHaveLength(2);
    expect(fromRecord[0]).toEqual({
      id: 'sp-1',
      startDateMs: Date.parse('2026-12-21T10:00:00.000Z'),
      endDateMs: Date.parse('2026-12-21T10:00:30.000Z'),
      plannedDurationSec: 30,
      placementId: 'pl-midroll-1',
      commercialClass: 'sponsor_spot',
      slotCode: 'slot-a1',
      channelId: 'ch-02'
    });
    expect(fromRecord[1]).toMatchObject({
      id: 'sp-2',
      plannedDurationSec: 15,
      adOrderId: 'ord-77',
      adCreativeId: 'cre-88'
    });

    const fromMap = parseSponsorDateRangeMap(
      new Map<string, unknown>([
        ['sp-1', dr2],
        ['other', otherClass]
      ])
    );
    expect(fromMap).toHaveLength(1);
    expect(fromMap[0]?.id).toBe('sp-1');
  });

  it('rejects malformed dates, invalid durations, missing/oversized (>160)/control-char attributes, and bounds cue count', () => {
    const cues = parseSponsorDateRangeMap({
      badStart: makeDateRange({ ID: 'bad-start', 'START-DATE': 'not-a-date' }),
      badEnd: makeDateRange({ ID: 'bad-end', 'END-DATE': 'invalid-end' }),
      reversed: makeDateRange({
        ID: 'rev',
        'START-DATE': '2026-12-21T10:01:00.000Z',
        'END-DATE': '2026-12-21T10:00:30.000Z'
      }),
      zeroDur: makeDateRange({ ID: 'zero-dur', 'PLANNED-DURATION': '0' }),
      negDur: makeDateRange({ ID: 'neg-dur', 'PLANNED-DURATION': '-10' }),
      boolDur: makeDateRange({ ID: 'bool-dur', 'PLANNED-DURATION': true }),
      ctrlPlacement: makeDateRange({ ID: 'ctrl-1', 'X-OCME-PLACEMENT-ID': 'pl\ninjected' }),
      bidiSlot: makeDateRange({ ID: 'bidi-1', 'X-OCME-SLOT-CODE': 'slot\u202eevil' }),
      badOrder: makeDateRange({ ID: 'bad-ord', 'X-OCME-AD-ORDER-ID': 'ord\x00bad' }),
      badCreative: makeDateRange({ ID: 'bad-cre', 'X-OCME-AD-CREATIVE-ID': 'x'.repeat(161) }),
      oversized: makeDateRange({ ID: 'over-1', 'X-OCME-CHANNEL-ID': 'c'.repeat(161) }),
      missingPlacement: makeDateRange({ ID: 'miss-1', 'X-OCME-PLACEMENT-ID': '' }),
      exact160: makeDateRange({ ID: 'ok-160', 'X-OCME-CHANNEL-ID': 'c'.repeat(160) })
    });

    expect(cues.map((c) => c.id)).toEqual(['ok-160']);

    // Strictly bounded to 64 entries
    const many: Record<string, unknown> = {};
    for (let i = 0; i < 80; i++) {
      many[`k-${i}`] = makeDateRange({ ID: `cue-${String(i).padStart(3, '0')}` });
    }
    expect(parseSponsorDateRangeMap(many)).toHaveLength(64);
  });

  it('evaluates findActiveSponsorCue with exact [startDateMs, endDateMs) half-open bounds', () => {
    const cue = makeCue();
    expect(findActiveSponsorCue([cue], cue.startDateMs - 1)).toBeNull();
    expect(findActiveSponsorCue([cue], cue.startDateMs)?.id).toBe('sp-001');
    expect(findActiveSponsorCue([cue], cue.startDateMs + 15_000)?.id).toBe('sp-001');
    expect(findActiveSponsorCue([cue], cue.endDateMs - 1)?.id).toBe('sp-001');
    expect(findActiveSponsorCue([cue], cue.endDateMs)).toBeNull();
    expect(findActiveSponsorCue([cue], null)).toBeNull();
    expect(findActiveSponsorCue([cue], Number.NaN)).toBeNull();
  });

  it('fires ordered, deduplicated strict-key OcmeAdTelemetryV1 quartile beacons with writesToPlayRecords: false', () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const reporter = new SponsorAdTelemetryReporter('https://ads.example.com/v1/telemetry');
    const otherReporter = new SponsorAdTelemetryReporter('https://ads.example.com/v1/telemetry');
    expect(reporter.viewerSessionHash).toMatch(/^ocme_vsh_[0-9a-f]{32}$/);
    expect(reporter.viewerSessionHash).not.toBe(otherReporter.viewerSessionHash);

    const cue = makeCue();
    const start = cue.startDateMs;

    // Before cue start -> 0 calls
    reporter.trackPlayback(cue, start - 100);
    expect(fetchMock).not.toHaveBeenCalled();

    // 0% -> impression_start
    reporter.trackPlayback(cue, start);
    // Repeated at 10% -> deduplicated
    reporter.trackPlayback(cue, start + 3_000);
    // 25% -> quartile_25
    reporter.trackPlayback(cue, start + 7_500);
    // Jump directly to 76% -> fires quartile_50 then quartile_75 in strict order
    reporter.trackPlayback(cue, start + 22_800);
    // Seek backward to 30% -> zero duplicates
    reporter.trackPlayback(cue, start + 9_000);
    // 95% -> complete
    reporter.trackPlayback(cue, start + 28_500);
    // Repeated at 99% -> deduplicated
    reporter.trackPlayback(cue, start + 29_700);

    expect(fetchMock).toHaveBeenCalledTimes(5);
    const enc = new TextEncoder();
    const events = fetchMock.mock.calls.map(([url, init]) => {
      expect(url).toBe('https://ads.example.com/v1/telemetry');
      expect(init).toMatchObject({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        keepalive: true
      });
      const bodyStr = String((init as RequestInit).body);
      expect(enc.encode(bodyStr).byteLength).toBeLessThanOrEqual(2048);
      return JSON.parse(bodyStr) as Record<string, unknown>;
    });

    expect(events.map((e) => e.eventType)).toEqual([
      'impression_start',
      'quartile_25',
      'quartile_50',
      'quartile_75',
      'complete'
    ]);

    for (const ev of events) {
      expect(Object.keys(ev).sort()).toEqual(EXPECTED_TELEMETRY_KEYS);
      expect(ev.contractVersion).toBe('sponsor-commerce/v1');
      expect(ev.schemaVersion).toBe('ocme_ad_telemetry/v1');
      expect(ev.deliveryMode).toBe('sgai_daterange');
      expect(ev.writesToPlayRecords).toBe(false);
      expect(ev.placementId).toBe('pl-midroll-1');
      expect(ev.adOrderId).toBe('ord-42');
      expect(ev.adCreativeId).toBe('cre-99');
      expect(ev.targetChannelId).toBe('ch-02');
      expect(ev.viewerSessionHash).toBe(reporter.viewerSessionHash);
      expect(typeof ev.eventId).toBe('string');
      expect(typeof ev.occurredAt).toBe('string');
      expect(typeof ev.playheadMs).toBe('number');
      expect(ev).not.toHaveProperty('campaignId');
      expect(ev).not.toHaveProperty('channelId');
      expect(ev).not.toHaveProperty('emittedAt');
    }
    expect(events[0]?.playheadMs).toBe(0);
    expect(events[4]?.playheadMs).toBe(28_500);

    // Fallback adOrderId -> placementId and adCreativeId -> id when omitted on cue
    const fallbackCue = makeCue({ id: 'sp-fallback', adOrderId: undefined, adCreativeId: undefined });
    reporter.trackPlayback(fallbackCue, fallbackCue.startDateMs);
    expect(fetchMock).toHaveBeenCalledTimes(6);
    const fbPayload = JSON.parse(String((fetchMock.mock.calls[5]![1] as RequestInit).body)) as Record<
      string,
      unknown
    >;
    expect(fbPayload.adOrderId).toBe('pl-midroll-1');
    expect(fbPayload.adCreativeId).toBe('sp-fallback');
  });

  it('enforces <= 2048 UTF-8 byte cap (incl. multi-byte chars), rejects SSRF endpoints, emits zero calls when null, and fails silently', () => {
    const fetchMock = vi.fn(async () => Promise.reject(new Error('network down')));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const cue = makeCue();

    // Null endpoint -> zero calls
    const nullReporter = new SponsorAdTelemetryReporter(null);
    nullReporter.trackPlayback(cue, cue.startDateMs);
    expect(fetchMock).not.toHaveBeenCalled();

    // SSRF & non-HTTPS endpoints rejected
    for (const bad of [
      'http://ads.example.com/t',
      'javascript:alert(1)',
      'https://127.0.0.1/t',
      'https://localhost/t',
      'https://169.254.169.254/latest/meta-data/',
      'https://10.0.0.5/t',
      'https://ads.internal/t',
      'not-a-url'
    ]) {
      const r = new SponsorAdTelemetryReporter(bad);
      expect(r.endpoint).toBeNull();
      r.trackPlayback(cue, cue.startDateMs);
    }
    expect(fetchMock).not.toHaveBeenCalled();

    // Local dev allowed only when explicitly opted in
    const localReporter = new SponsorAdTelemetryReporter('http://127.0.0.1:8787/ad', true);
    expect(localReporter.endpoint).toBe('http://127.0.0.1:8787/ad');

    // Oversized ASCII body (> 2048 bytes) dropped before fetch
    const reporter = new SponsorAdTelemetryReporter('https://ads.example.com/v1/telemetry');
    const hugeCue = makeCue({ placementId: 'p'.repeat(2100) });
    reporter.trackPlayback(hugeCue, hugeCue.startDateMs);
    expect(fetchMock).not.toHaveBeenCalled();

    // Multi-byte UTF-8 body where JS .length <= 2048 but UTF-8 wire byteLength > 2048 is dropped
    // 700 x '€' = 700 UTF-16 code units, 2100 UTF-8 bytes
    const multiBytePlacement = '€'.repeat(700);
    const multiByteCue = makeCue({ id: 'sp-utf8', placementId: multiBytePlacement });
    expect(multiBytePlacement.length).toBeLessThan(1000);
    expect(new TextEncoder().encode(multiBytePlacement).byteLength).toBeGreaterThan(2048);
    reporter.trackPlayback(multiByteCue, multiByteCue.startDateMs);
    expect(fetchMock).not.toHaveBeenCalled();

    // Network rejection fails silently without throwing
    expect(() => reporter.trackPlayback(cue, cue.startDateMs)).not.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('wires LEVEL_UPDATED dateRanges through OcmeMediaEngine and OcmePlayerController with opt-in telemetry', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const changes: Array<string | null> = [];
    const ctrl = new OcmePlayerController({
      mode: 'cinema',
      onSponsorCueChange: (active) => changes.push(active?.id ?? null)
    });
    const video = createMockVideo();
    ctrl.attachMedia(video as unknown as HTMLMediaElement);
    await ctrl.loadDirectStream({
      hlsUrl: 'https://cdn.example.com/live/master.m3u8',
      channelName: 'Live Channel'
    });

    const hls = hlsInstances[0]!;
    const startMs = Date.parse('2026-12-21T10:00:00.000Z');
    hls.emit(MockHls.Events.LEVEL_UPDATED, {
      level: 0,
      details: {
        dateRanges: {
          'sp-001': makeDateRange()
        }
      }
    });

    // No active cue yet before cue start; endpoint is null by default -> zero fetch calls
    hls.playingDate = new Date(startMs - 1000);
    video.dispatch('timeupdate');
    expect(ctrl.activeSponsorCue).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();

    // Enter cue without configured endpoint -> activeSponsorCue updates, still zero fetch calls
    hls.playingDate = new Date(startMs);
    video.dispatch('timeupdate');
    expect(ctrl.activeSponsorCue?.id).toBe('sp-001');
    expect(changes).toEqual(['sp-001']);
    expect(fetchMock).not.toHaveBeenCalled();

    // Configure telemetry endpoint -> subsequent progress fires quartile beacons
    ctrl.setAdTelemetryEndpoint('https://ads.example.com/v1/telemetry');
    hls.playingDate = new Date(startMs + 15_000);
    video.dispatch('timeupdate');
    expect(fetchMock).toHaveBeenCalledTimes(3); // impression_start, quartile_25, quartile_50

    // Exit cue -> activeSponsorCue clears to null and notifies callback
    hls.playingDate = new Date(startMs + 30_000);
    video.dispatch('timeupdate');
    expect(ctrl.activeSponsorCue).toBeNull();
    expect(changes).toEqual(['sp-001', null]);

    ctrl.dispose();
  });
});
