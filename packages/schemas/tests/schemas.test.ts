// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  clampAccentForDarkSurface,
  contrastRatio,
  isPublicHostname,
  isSafeRasterUrl,
  isValidOcmeDid,
  mapOriginC2paStatus,
  normalizeAndValidateSplits,
  normalizeHttpsOrigin,
  normalizeHttpsUrl,
  normalizeMimeType,
  parseOcmeChannelV2,
  parseOcmePlaybackManifestV1,
  parseOcmePlayerConfigV1,
  sortOcmeChannels
} from '../src/runtime.js';
import {
  OcmeSkinV2Schema,
  BUILT_IN_SKINS,
  migrateSkinV1ToV2,
  parseEmbedParentCommand,
  parseOcmePublicTelemetryV1,
  parseOcmeSkinV2
} from '../src/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));

describe('@ocme/player-schemas', () => {
  it('blocks shorthand/octal/hex IPv4, IPv6, punycode, and bare wildcard SSRF hosts', () => {
    expect(isPublicHostname('www.musicvideochannel.ai')).toBe(true);
    expect(isPublicHostname('127.0.0.1')).toBe(false);
    expect(isPublicHostname('127.1')).toBe(false);
    expect(isPublicHostname('0177.0.0.1')).toBe(false);
    expect(isPublicHostname('0x7f.1')).toBe(false);
    expect(isPublicHostname('2130706433')).toBe(false);
    expect(isPublicHostname('[::1]')).toBe(false);
    expect(isPublicHostname('xn--bcher-kva.example')).toBe(false);
    expect(isPublicHostname('xip.io')).toBe(false);
    expect(isPublicHostname('foo.lvh.me')).toBe(false);
    expect(isPublicHostname('evil.localh.st')).toBe(false);
    expect(isPublicHostname('metadata.google.internal')).toBe(false);
    expect(normalizeHttpsOrigin('https://user:pass@embed.ocmeco.org')).toBeNull();
    expect(normalizeHttpsOrigin('https://embed.ocmeco.org:8443')).toBeNull();
    expect(normalizeHttpsUrl('https://prod.ocmeregistry.com/service-binding/content/1')).toBeNull();
    expect(isSafeRasterUrl('https://cdn.example.com/logo.svg')).toBe(false);
    expect(isSafeRasterUrl('https://cdn.example.com/logo.webp')).toBe(true);
    expect(isValidOcmeDid('did:webvh:prod.ocmeregistry.com:content:123')).toBe(true);
    expect(isValidOcmeDid('did:ocme:..%2fadmin')).toBe(false);
  });

  it('clamps adversarial #000000 and #ffffff accent colors for WCAG AA contrast', () => {
    const blackClamped = clampAccentForDarkSurface('#000000', '#090a10', 4.5);
    expect(contrastRatio(blackClamped, '#090a10')).toBeGreaterThanOrEqual(4.5);
    const whiteClamped = clampAccentForDarkSurface('#ffffff', '#090a10', 4.5);
    expect(contrastRatio(whiteClamped, '#090a10')).toBeGreaterThanOrEqual(4.5);
  });

  it('enforces 4-tier C2PA Honesty mapping and never promotes Creator verified to cryptographic', () => {
    expect(mapOriginC2paStatus('verified', 'registry')).toBe('registry_attested');
    expect(mapOriginC2paStatus('verified_cryptographic', 'creator-self-reported')).toBe(
      'self_asserted_unverified'
    );
    expect(mapOriginC2paStatus('verified_cryptographic', 'cryptographic-player')).toBe(
      'verified_cryptographic'
    );
    expect(mapOriginC2paStatus('detected', 'registry')).toBe('self_asserted_unverified');
    expect(mapOriginC2paStatus('failed', 'cryptographic-player')).toBe('failed');
    expect(mapOriginC2paStatus(undefined, 'registry')).toBe('none');
  });

  it('validates 10,000 bps per rightsSide pool, normalizes 100-scale, and strips PII', () => {
    const res = normalizeAndValidateSplits(
      [
        {
          name: 'Artist A',
          role: 'primary',
          rightsSide: 'master',
          shares: 60,
          creatorEmail: 'secret@example.com'
        },
        {
          name: 'Artist B',
          role: 'collaborator',
          rightsSide: 'master',
          shares: 40,
          walletAddress: '0x1234'
        },
        {
          name: 'Writer A',
          role: 'composer',
          rightsSide: 'composition',
          shares: 100
        }
      ],
      { splitState: 'complete', shareScale: 100 }
    );
    expect(res.valid).toBe(true);
    expect(res.splits).toHaveLength(3);
    expect(res.splits[0]?.shareBps).toBe(6000);
    expect(JSON.stringify(res.splits)).not.toContain('secret@example.com');
    expect(JSON.stringify(res.splits)).not.toContain('0x1234');

    const bad = normalizeAndValidateSplits(
      [{ name: 'Only Half', role: 'primary', rightsSide: 'master', shareBps: 5000 }],
      { splitState: 'complete' }
    );
    expect(bad.valid).toBe(false);
    expect(bad.splitState).toBe('unallocated');
  });

  it('migrates all 3 real omarchy-rocks v1 skin.json fixtures to valid OcmeSkinV2', () => {
    for (const file of [
      'omarchy-skin-v1-aimvc-lunar.json',
      'omarchy-skin-v1-musicvideoshow.json',
      'omarchy-skin-v1-solunaria.json'
    ]) {
      const v1 = JSON.parse(readFileSync(resolve(HERE, '../fixtures/valid', file), 'utf8'));
      const v2 = migrateSkinV1ToV2(v1);
      expect(v2).not.toBeNull();
      expect(v2?.schemaVersion).toBe(2);
      expect(v2?.sourceKind).toBe('local-package');
      expect(v2?.extensions?.omarchyDesktop?.typography?.heroHeadline).toBeTruthy();
      expect(contrastRatio(v2!.core.palette.inkMeta, v2!.core.palette.panelBg)).toBeGreaterThanOrEqual(4.5);
      expect(() => OcmeSkinV2Schema.parse(v2)).not.toThrow();
    }
  });

  it('strips extensions.omarchyDesktop from remote-https skins and rejects raw CSS/SVG', () => {
    const remoteAttempt = parseOcmeSkinV2(
      {
        schemaVersion: 2,
        sourceKind: 'remote-https',
        id: 'custom-remote',
        name: 'Custom Remote',
        core: {
          ...BUILT_IN_SKINS['ocme-liquid-glass']!.core,
          logoUrl: 'https://cdn.musicvideochannel.ai/logo.svg'
        },
        extensions: {
          omarchyDesktop: { stage: { backdrop: 'backdrop.jpg' } }
        }
      },
      { enforceSourceKind: 'remote-https' }
    );
    expect(remoteAttempt).not.toBeNull();
    expect(remoteAttempt?.extensions).toBeUndefined();
    expect(remoteAttempt?.core.logoUrl).toBeUndefined();
  });

  it('parses OcmeChannelV2, OcmePlayerConfigV1 (without cmcd), manifest, telemetry, and postMessage commands', () => {
    const ch = parseOcmeChannelV2({
      id: 'ch-1',
      name: 'The AI Music and Video Channel',
      slug: 'mvc',
      channelNumber: 1,
      directoryVisibility: 'public',
      publicOrigin: 'https://www.musicvideochannel.ai',
      branding: { accentColor: '#818cf8' }
    });
    expect(ch?.hlsMasterUrl).toBe('https://www.musicvideochannel.ai/api/hls/channel/master.m3u8');

    const cfg = parseOcmePlayerConfigV1({
      schemaVersion: 1,
      killSwitch: { global: false, disabledWorks: ['did:ocme:123'] },
      hlsOverrides: { maxBufferLength: 999, cmcd: true } as Record<string, unknown>
    });
    expect(cfg.hlsOverrides.maxBufferLength).toBe(60);
    expect('cmcd' in cfg.hlsOverrides).toBe(false);
    expect(cfg.killSwitch.disabledWorks).toEqual(['did:ocme:123']);

    expect(normalizeMimeType('video/quicktime')).toBe('video/mp4');
    const manifest = parseOcmePlaybackManifestV1({
      schemaVersion: 1,
      kind: 'creator-work',
      authStrategy: 'public',
      status: 'vod',
      title: 'Test Work',
      sources: [{ url: 'https://www.musicvideochannel.ai/media/test.mov', type: 'mp4', mimeType: 'video/quicktime' }],
      telemetryFormat: 'ocme-telemetry/v1',
      provenance: { c2paVerificationState: 'registry_attested', creators: [], splitState: 'unallocated' }
    });
    expect(manifest?.sources[0]?.mimeType).toBe('video/mp4');
    expect(manifest?.telemetryFormat).toBe('ocme-telemetry/v1');

    expect(
      parseOcmePublicTelemetryV1({
        schemaVersion: 1,
        event: 'startup',
        surfaceMode: 'embed',
        targetType: 'channel',
        targetId: 'mvc',
        playerVersion: '0.1.0-beta.1',
        startupMs: 420
      })
    ).not.toBeNull();
    expect(
      parseOcmePublicTelemetryV1({
        schemaVersion: 1,
        event: 'startup',
        surfaceMode: 'embed',
        targetType: 'channel',
        targetId: 'mvc',
        playerVersion: '0.1.0',
        extraBadField: 'drop-me'
      })
    ).toBeNull();

    expect(
      parseEmbedParentCommand({
        ns: 'ocme-player',
        v: 1,
        instanceId: 'inst_12345678',
        type: 'tuneChannelBySlug',
        payload: { slug: 'dirt-surf-snow' }
      })
    ).not.toBeNull();
    expect(
      parseEmbedParentCommand({
        ns: 'ocme-player',
        v: 1,
        instanceId: 'inst_12345678',
        type: 'tuneChannelBySlug',
        payload: { slug: 'https://evil.com' }
      })
    ).toBeNull();
  });

  it('parses and sorts CH 10 (channel-10, eacctv.com, #39ff88) alongside CH 01–CH 09', () => {
    const ch10 = parseOcmeChannelV2({
      id: 'channel-a5de8e9b-5b39-45c5-b694-0de597c815d9',
      name: 'Channel 10',
      shortName: 'CH 10',
      slug: 'channel-10',
      channelNumber: 10,
      sortOrder: 10,
      directoryVisibility: 'public',
      status: 'active',
      publicOrigin: 'https://eacctv.com',
      branding: { accentColor: '#39FF88' }
    });
    const ch1 = parseOcmeChannelV2({
      id: 'channel-45b16b46-d3ae-4622-9700-9c54d85189d8',
      name: 'The AI Music and Video Channel',
      slug: 'mvc',
      channelNumber: 1,
      sortOrder: 1,
      directoryVisibility: 'public',
      status: 'active',
      publicOrigin: 'https://www.musicvideochannel.ai',
      branding: { accentColor: '#818CF8' }
    });
    expect(ch10).not.toBeNull();
    expect(ch10?.displayNumber).toBe('CH 10');
    expect(ch10?.hlsMasterUrl).toBe('https://eacctv.com/api/hls/channel/master.m3u8');
    expect(ch10?.branding.accentColor).toBe('#39ff88');
    expect(contrastRatio(ch10!.branding.accentColor!, '#090a10')).toBeGreaterThanOrEqual(4.5);
    const sorted = sortOcmeChannels([ch10!, ch1!]);
    expect(sorted.map((c) => c.slug)).toEqual(['mvc', 'channel-10']);
  });
});
