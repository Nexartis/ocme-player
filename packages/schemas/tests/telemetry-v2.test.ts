// SPDX-License-Identifier: MIT
import contract from '../schemas/ocme-telemetry-v2.schema.json';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod/v4';
import {
  adaptTelemetryV1Quality,
  admitTelemetryV2,
  OcmeTelemetryV2Schema,
  parseOcmePublicTelemetryV1,
  reconcileTelemetryWindowV2,
  type OcmeTelemetryV2,
  type TelemetryScopeV2
} from '../src/index.js';

const start = '2026-12-24T00:00:00.000Z';
const at = (s: number) => new Date(Date.parse(start) + s * 1000).toISOString();
const id = (n: number) => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const channelId = 'channel-' + id(1);
const workDid =
  'did:webvh:QmTYQU8KrJJxM5LcgFdCqE4a9jJi46WYRq6jLPBRrSjLuS:dev.ocmeregistry.com:content:demo';
const channel = { kind: 'channel', id: channelId } as const;
const dimensions = {
  environment: 'dev',
  stream: 'test',
  siteId: 'site-a',
  deploymentId: 'app-a'
} as const;
function scope(owner: TelemetryScopeV2['owner']): TelemetryScopeV2 {
  return {
    ...dimensions,
    owner,
    consent: owner === 'registry' ? 'service' : 'granted',
    verifies: (row) => row.sourceRevision === 'r1'
  };
}
const playback = {
  route: 'channel',
  surface: 'mini-dock',
  playerBuild: '0.4.2',
  mode: 'live',
  intent: 'deliberate',
  target: channel,
  attemptId: id(7)
} as const;
const host = {
  owner: 'host',
  route: 'guide',
  surface: 'guide',
  navigationId: id(8),
  action: { type: 'page-view' }
} as const;
const player = {
  owner: 'player',
  ...playback,
  action: { type: 'first-frame', startupMs: 230 }
} as const;
const station = { owner: 'station', ...playback, channelId, creditedMs: 10_000 } as const;
const registry = {
  owner: 'registry',
  channelId,
  workDid,
  broadcastId: 'bc1',
  slotId: 's1',
  occurrenceId: 'oc1',
  evidence: 'verified'
} as const;

function event(measurement: OcmeTelemetryV2['measurement'], n = 1): OcmeTelemetryV2 {
  return {
    ...dimensions,
    schemaVersion: 2,
    appBuild: 'app-1',
    eventId: id(n),
    consent: measurement.owner === 'registry' ? 'service' : 'granted',
    sourceRevision: 'r1',
    revision: 1,
    occurredAt: at(20),
    receivedAt: at(360),
    measurement
  };
}

function project(owner: TelemetryScopeV2['owner'], rows: unknown[], expectedEvents = rows.length) {
  return reconcileTelemetryWindowV2(
    scope(owner),
    start,
    { state: 'measured', expectedEvents },
    rows
  );
}

describe('collector authority and privacy', () => {
  it('ships the structural schema without relaxing V1', () => {
    const expected = z.toJSONSchema(OcmeTelemetryV2Schema, {
      target: 'draft-2020-12',
      unrepresentable: 'any'
    });
    expect(contract).toEqual(expected);
    expect(parseOcmePublicTelemetryV1(event(player))).toBeNull();
  });

  it.each([
    '00000000-0000-0000-0000-000000000000',
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    '11111111-1111-1111-1111-111111111111',
    '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
  ])('rejects non-v4 event and ephemeral correlation IDs (%s)', (bad) => {
    expect(admitTelemetryV2({ ...event(player), eventId: bad }, scope('player'))).toBeNull();
    expect(admitTelemetryV2(event({ ...host, navigationId: bad }), scope('host'))).toBeNull();
    const action = { type: 'tune', intent: 'deliberate', target: channel, attemptId: bad } as const;
    expect(admitTelemetryV2(event({ ...host, action }), scope('host'))).toBeNull();
    expect(admitTelemetryV2(event({ ...player, attemptId: bad }), scope('player'))).toBeNull();
    expect(admitTelemetryV2(event({ ...station, attemptId: bad }), scope('station'))).toBeNull();
  });

  it('requires separate verified authority even for a structurally valid event', () => {
    const verify = vi.fn(() => true);
    for (const consent of ['declined', 'unknown'] as const) {
      expect(
        admitTelemetryV2(event(player), { ...scope('player'), consent, verifies: verify })
      ).toBeNull();
      expect(
        reconcileTelemetryWindowV2(
          { ...scope('player'), consent },
          start,
          { state: 'measured', expectedEvents: 0 },
          []
        )
      ).toEqual({ state: 'blocked', totals: null });
    }
    expect(verify).not.toHaveBeenCalled();
    const e = event(player);
    for (const diff of [
      { environment: 'prod' },
      { stream: 'audience' },
      { siteId: 'site-b' },
      { deploymentId: 'other' },
      { sourceRevision: 'stale' },
      { consent: 'service' }
    ])
      expect(admitTelemetryV2({ ...e, ...diff }, scope('player'))).toBeNull();
    expect(admitTelemetryV2(e, scope('station'))).toBeNull();
    expect(admitTelemetryV2(e, { ...scope('player'), verifies: () => false })).toBeNull();
  });

  it('rejects raw paths, identity fields, free text, wrong units and inaccurate clocks', () => {
    for (const extra of [
      { route: '/show/private?name=test' },
      { target: { ...channel, email: 'redacted' } },
      { viewerId: 'redacted' },
      { action: { type: 'first-frame', startupMs: 0.25 } },
      { action: { type: 'heartbeat', elapsedMs: 60_001 } },
      { action: { type: 'transition', from: 'mini-dock' } },
      { action: { type: 'milestone', percent: 100, durationMs: 1000 } },
      { mode: 'vod', action: { type: 'milestone', percent: 100 } },
      { surface: 'hero-ambient' },
      { surface: 'audio-card' },
      { route: 'preview' }
    ])
      expect(
        admitTelemetryV2(
          { ...event(player), measurement: { ...player, ...extra } },
          scope('player')
        )
      ).toBeNull();
    for (const extra of [
      { query: 'redacted' },
      { revision: 0 },
      { schemaVersion: 1 },
      { occurredAt: at(361) },
      { occurredAt: start.replace('Z', '+00:00') },
      { receivedAt: 'not-a-time' }
    ])
      expect(admitTelemetryV2({ ...event(player), ...extra }, scope('player'))).toBeNull();
  });

  it('rejects aliases, mismatched targets, noncanonical IDs and unverified airplay', () => {
    for (const channelId of ['ch01', '1', 'mvc', 'channel-' + id(2)]) {
      expect(admitTelemetryV2(event({ ...station, channelId }), scope('station'))).toBeNull();
    }
    for (const bad of [
      'did:webvh:dev.ocmeregistry.com:content:demo',
      workDid.replace('dev.', 'did.'),
      workDid.replace('content:', 'member:'),
      workDid.replace(/Qm[^:]+/, 'Qm' + '1'.repeat(44)),
      workDid + ':site:site'
    ])
      expect(admitTelemetryV2(event({ ...registry, workDid: bad }), scope('registry'))).toBeNull();
    expect(
      admitTelemetryV2(
        { ...event(registry), measurement: { ...registry, evidence: 'reported' } },
        scope('registry')
      )
    ).toBeNull();
    expect(
      admitTelemetryV2({ ...event(registry), consent: 'granted' }, scope('registry'))
    ).toBeNull();
  });
});

describe('reconcile one receipt per owner and source', () => {
  it('keeps route, tune, start, credit and airplay independent, including listener duplication', () => {
    const tune = event(
      {
        ...host,
        action: {
          type: 'tune',
          intent: 'deliberate',
          target: channel,
          attemptId: playback.attemptId
        }
      },
      2
    );
    expect(
      project('host', [event(host), event(host, 3), tune, { ...tune, eventId: id(4) }]).totals
    ).toEqual({ owner: 'host', pageViews: 1, deliberateTunes: 1 });
    const full = event({ ...player, surface: 'cinema' }, 2);
    const transition = event(
      { ...player, surface: 'cinema', action: { type: 'transition', from: 'mini-dock' } },
      3
    );
    const heartbeat = event({ ...player, action: { type: 'heartbeat', elapsedMs: 1000 } }, 4);
    expect(project('player', [event(player), full, transition, heartbeat]).totals).toEqual({
      owner: 'player',
      deliberateVideoStarts: 1,
      previewStarts: 0,
      audioStarts: 0,
      ambientStarts: 0
    });
    expect(project('station', [event(station)]).totals).toEqual({
      owner: 'station',
      creditedMs: 10_000
    });
    expect(project('registry', [event(registry), event(registry, 2)]).totals).toEqual({
      owner: 'registry',
      verifiedOccurrences: 1
    });
    expect(project('player', [event(station)]).totals).toBeNull();
    expect(
      project('registry', [event(registry), event({ ...registry, slotId: 'other' }, 2)]).totals
    ).toBeNull();
  });

  it('isolates ambient, audio and preview exposure from deliberate video', () => {
    const audio = event({ ...player, attemptId: id(1), surface: 'audio-card', mode: 'audio' }, 1);
    const ambient = event(
      { ...player, attemptId: id(2), surface: 'hero-ambient', intent: 'ambient' },
      2
    );
    const preview = event({ ...player, attemptId: id(3), route: 'preview', intent: 'preview' }, 3);
    expect(project('player', [audio, ambient, preview]).totals).toEqual({
      owner: 'player',
      deliberateVideoStarts: 0,
      audioStarts: 1,
      ambientStarts: 1,
      previewStarts: 1
    });
    expect(project('station', [event({ ...station, intent: 'preview' })]).totals).toBeNull();
    expect(project('station', [event({ ...station, mode: 'audio' })]).totals).toBeNull();
  });

  it('resolves retry, conflict and out-of-order correction deterministically', () => {
    const first = event(player);
    const newer = { ...event({ ...player, intent: 'preview' }), revision: 2 };
    const corrected = project('player', [newer, first, { ...newer, receivedAt: at(361) }], 1);
    expect(corrected.totals).toMatchObject({ deliberateVideoStarts: 0, previewStarts: 1 });
    expect(project('player', [first, newer], 1)).toEqual(corrected);
    expect(project('player', [first, { ...newer, revision: 1 }], 1).totals).toBeNull();
    expect(project('player', [first, { ...newer, eventId: id(3) }]).totals).toBeNull();
  });

  it('refuses overlapping or cross-window station credit and preserves touching intervals', () => {
    const first = event(station);
    const next = event(station, 2);
    expect(project('station', [first, { ...next, occurredAt: at(30) }]).totals).toMatchObject({
      creditedMs: 20_000
    });
    expect(project('station', [first, { ...next, occurredAt: at(29) }]).totals).toBeNull();
    expect(project('station', [{ ...first, occurredAt: at(9) }]).totals).toBeNull();
    expect(project('station', [{ ...first, occurredAt: at(300) }]).totals).toMatchObject({
      creditedMs: 10_000
    });
    expect(project('player', [{ ...event(player), occurredAt: at(300) }]).totals).toBeNull();
  });

  it('requires a fresh attempt when changing the station or target', () => {
    const nextChannelId = 'channel-' + id(11);
    const nextTarget = { ...channel, id: nextChannelId };
    const nextStation = { ...station, target: nextTarget, channelId: nextChannelId };
    const first = event(station);
    const invalid = { ...event(nextStation, 2), occurredAt: at(30) };
    const valid = { ...event({ ...nextStation, attemptId: id(8) }, 2), occurredAt: at(30) };
    expect(project('station', [first, invalid]).totals).toBeNull();
    expect(project('station', [first, valid]).totals).toMatchObject({ creditedMs: 20_000 });
    const firstTune = {
      type: 'tune',
      intent: 'deliberate',
      target: channel,
      attemptId: id(7)
    } as const;
    expect(
      project('host', [
        event({ ...host, action: firstTune }),
        event({ ...host, action: { ...firstTune, target: nextTarget } }, 2)
      ]).totals
    ).toBeNull();
    expect(
      project('host', [event(host), event({ ...host, route: 'explore' }, 2)]).totals
    ).toBeNull();
  });

  it('checks every tune even when the intent is excluded from the count', () => {
    const action = {
      type: 'tune',
      intent: 'deliberate',
      target: channel,
      attemptId: id(7)
    } as const;
    const deliberate = event({ ...host, action });
    const preview = event({ ...host, action: { ...action, intent: 'preview' } }, 2);
    const changed = event(
      {
        ...host,
        action: { ...action, intent: 'preview', target: { ...channel, id: 'channel-' + id(2) } }
      },
      3
    );
    expect(project('host', [preview]).totals).toMatchObject({ deliberateTunes: 0 });
    for (const pair of [
      [deliberate, changed],
      [preview, deliberate],
      [preview, changed]
    ]) {
      expect(project('host', pair)).toEqual({ state: 'unresolved', totals: null });
      expect(project('host', pair.reverse())).toEqual({ state: 'unresolved', totals: null });
    }
  });

  it('checks every player action without letting an earlier heartbeat consume a start', () => {
    const heartbeat = { ...player, action: { type: 'heartbeat', elapsedMs: 1000 } } as const;
    const frame = event(player, 2);
    const prior = event(heartbeat);
    expect(project('player', [prior]).totals).toMatchObject({ deliberateVideoStarts: 0 });
    expect(project('player', [prior, frame, event(player, 3)]).totals).toMatchObject({
      deliberateVideoStarts: 1
    });
    for (const change of [
      { target: { ...channel, id: 'channel-' + id(2) } },
      { intent: 'preview' },
      { mode: 'vod' }
    ] as const) {
      const mismatch = event({ ...heartbeat, ...change });
      expect(project('player', [frame, mismatch]).totals).toBeNull();
      expect(project('player', [mismatch, frame]).totals).toBeNull();
      expect(project('player', [mismatch, { ...prior, eventId: id(3) }]).totals).toBeNull();
    }
  });

  it('never infers zero from missing evidence or a failed sink', () => {
    expect(project('host', []).totals).toMatchObject({ pageViews: 0 });
    expect(project('host', [], 1).totals).toBeNull();
    expect(project('host', new Array(10_001)).totals).toBeNull();
    for (const state of [
      'missing',
      'stale',
      'blocked',
      'suppressed',
      'unsupported',
      'skipped'
    ] as const) {
      expect(reconcileTelemetryWindowV2(scope('host'), start, { state }, [event(host)])).toEqual({
        state,
        totals: null
      });
    }
  });
});

describe('legacy migration', () => {
  const old = {
    schemaVersion: 1,
    event: 'startup',
    surfaceMode: 'embed',
    targetType: 'channel',
    targetId: channelId,
    playerVersion: '0.4.2',
    startupMs: 12
  };
  const context = {
    consent: 'granted',
    environment: 'dev',
    receivedAt: at(20),
    verifiedTarget: channel
  } as const;

  it('preserves strict V1 quality without fabricating occurrence time or unique starts', () => {
    const quality = adaptTelemetryV1Quality(old, context);
    expect(quality).toEqual({
      kind: 'legacy-quality',
      environment: 'dev',
      occurredAt: null,
      receivedAt: at(20),
      observation: old
    });
    expect(project('player', [quality]).totals).toBeNull();
    expect(parseOcmePublicTelemetryV1({ ...old, consent: 'granted' })).toBeNull();
  });

  it('drops consent gaps, aliases, malformed v1 fields and wrong targets before conversion', () => {
    for (const extra of [
      { startupMs: -1 },
      { startupMs: 1.5 },
      { channel: 'alias' },
      { targetId: 'mvc' },
      { targetId: 'channel-' + id(2) },
      { event: 'play' }
    ]) {
      expect(adaptTelemetryV1Quality({ ...old, ...extra }, context)).toBeNull();
    }
    expect(adaptTelemetryV1Quality(old, { ...context, consent: 'declined' })).toBeNull();
  });
});
