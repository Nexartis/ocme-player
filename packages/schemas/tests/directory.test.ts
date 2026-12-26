// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import {
  applyChannelOrder,
  createChannelTargetResolver,
  formatChannelNumber,
  parseChannelNumber,
  parseOcmeChannelV2 as parseChannel,
  sortOcmeChannels,
  OcmeChannelV2Schema,
  OcmePlaybackManifestV1Schema,
  parseEmbedParentCommand,
  parseOcmePlaybackManifestV1
} from '../src/index.js';

function directoryRow(id: string, slug = id) {
  return parseChannel({
    id, name: 'Channel', slug, publicOrigin: 'https://station.example.com',
    directoryVisibility: 'public', status: 'active', sortOrder: 100
  })!;
}

describe('public channel directory', () => {
  it('keeps valid rank keys, normalizes malformed metadata and excludes unknown visibility', () => {
    const original = directoryRow('valid');
    const normalized = parseChannel({
      ...original, directoryVisibility: 'unrecognized', sortOrder: -4, isFeatured: 'false',
      featuredRank: 2, branding: { isFeatured: false }
    });
    expect(normalized).toMatchObject({
      directoryVisibility: 'hidden', sortOrder: 100, isFeatured: false, featuredRank: 2
    });
    expect(parseChannel({ ...original, sortOrder: 1_000_001 })?.sortOrder).toBe(1_000_001);
  });

  it('uses owner tie keys for equal order and unnumbered rows', () => {
    const rows = [
      { ...directoryRow('z'), createdAtMs: 12 },
      { ...directoryRow('b'), createdAtMs: 12 },
      { ...directoryRow('older'), name: 'Zulu', createdAtMs: 11 },
      { ...directoryRow('alpha'), name: 'Alpha', createdAtMs: 12 },
      { ...directoryRow('missing'), name: 'A' },
      { ...directoryRow('featured'), isFeatured: true, featuredRank: null },
      { ...directoryRow('second'), isFeatured: true, featuredRank: 2 },
      { ...directoryRow('first'), isFeatured: true, featuredRank: 1 },
      { ...directoryRow('thousand'), channelNumber: 1000 },
      { ...directoryRow('eleven'), channelNumber: 11 },
      { ...directoryRow('priority'), sortOrder: 1 }
    ];
    const expected = [
      'priority', 'eleven', 'thousand', 'first', 'second', 'featured',
      'older', 'alpha', 'b', 'z', 'missing'
    ];
    expect(sortOcmeChannels(rows).map((ch) => ch.id)).toEqual(expected);
    expect(sortOcmeChannels([...rows].reverse()).map((ch) => ch.id)).toEqual(expected);
    expect(rows[0]?.id).toBe('z');
  });

  it('honors one complete owner order per revision and visibility, even across renames', () => {
    const scope = { sourceRevision: 'r2', includeComingSoon: false };
    const rows = Array.from({ length: 1000 }, (_, index) => ({
      id: 'id-' + (index + 1), name: 'Renamed', channelNumber: index + 1,
      directoryVisibility: 'public'
    }));
    const orderedIds = rows.map((ch) => ch.id).reverse();
    const owner = { ...scope, orderedIds };
    expect(applyChannelOrder(rows, owner, scope)?.map((ch) => ch.id)).toEqual(orderedIds);
    expect(rows[0]?.channelNumber).toBe(1);
    expect(applyChannelOrder(rows, owner, { ...scope, sourceRevision: 'r3' })).toBeNull();
    expect(applyChannelOrder(rows.slice(1), owner, scope)).toBeNull();
    expect(applyChannelOrder(rows, { ...owner, orderedIds: orderedIds.map(() => 'id-1') }, scope)).toBeNull();
    expect(applyChannelOrder([rows[1]!, ...rows.slice(1)], owner, scope)).toBeNull();
    const withUpcoming = { ...scope, includeComingSoon: true };
    const reservation = { id: 'reservation-ch-11', directoryVisibility: 'coming_soon' };
    const entries = [rows[0]!, reservation];
    const upcomingIds = ['reservation-ch-11', 'id-1'];
    const upcoming = { ...withUpcoming, orderedIds: upcomingIds };
    expect(applyChannelOrder(entries, upcoming, withUpcoming)).toEqual([reservation, rows[0]]);
    expect(applyChannelOrder(entries, upcoming, scope)).toBeNull();
    expect(applyChannelOrder(entries, { ...scope, orderedIds: upcomingIds }, scope)).toBeNull();
    for (const directoryVisibility of ['hidden', 'unlisted', 'unknown']) {
      expect(applyChannelOrder([rows[0]!, { ...reservation, directoryVisibility }], upcoming, withUpcoming)).toBeNull();
    }
  });

  it('keeps numeric targets exact with no first-row, alias or retired-slug fallback', () => {
    const renamed = { id: 'a', slug: 'new-name', channelNumber: 11 };
    const thousand = { id: 'b', slug: 'station', channelNumber: 1000 };
    const numeric = { id: 'c', slug: '1000', channelNumber: 12 };
    const byTarget = createChannelTargetResolver([renamed, thousand]);
    for (const token of ['CH11', 'ch-011', 'channel_11', 'CH 11', '11', 11]) {
      expect(byTarget(token)).toBe(renamed);
      expect(parseChannelNumber(token)).toBe(11);
    }
    expect(byTarget('CH1000')).toBe(thousand);
    expect(byTarget('1000')).toBe(thousand);
    expect(byTarget('new-name')).toBe(renamed);
    expect(byTarget('old-name')).toBeNull();
    expect(byTarget({ slug: 'old-name' })).toBeNull();
    expect(byTarget('https://former.example.com')).toBeNull();
    for (const rows of [[thousand, numeric], [numeric, thousand], [numeric]]) {
      const lookup = createChannelTargetResolver(rows);
      expect(lookup('1000')).toBeNull();
      expect(lookup({ slug: '1000' })).toBe(numeric);
      expect(lookup(1000)).toBe(rows.includes(thousand) ? thousand : null);
    }
    const duplicate = createChannelTargetResolver([thousand, { ...thousand, id: 'copy' }]);
    expect(duplicate('station')).toBeNull();
    expect(duplicate(1000)).toBeNull();
    expect(byTarget({ slug: '1000' })).toBeNull();
    for (const token of ['ch0', '0', '1000000', '11-part', '1e1', '1\n1', '11.0', 11.5, -1, NaN]) {
      expect(byTarget(token)).toBeNull();
      expect(parseChannelNumber(token)).toBeNull();
    }
    for (const value of [-1, 0, 1.5, 1_000_000, NaN]) expect(formatChannelNumber(value)).toBe('');
    expect(parseChannelNumber('999999')).toBe(999999);
  });

  it('retains a Registry slug that would otherwise become a different numeric target', () => {
    const eleven = parseChannel({ ...directoryRow('eleven'), channelNumber: 11 })!;
    const twelve = parseChannel({ ...directoryRow('twelve', 'ch--11'), channelNumber: 12 })!;
    expect(twelve.slug).toBe('ch--11');
    for (const rows of [[eleven, twelve], [twelve, eleven]]) {
      const resolve = createChannelTargetResolver(rows);
      expect(resolve('ch--11')).toBeNull();
      expect(resolve({ slug: 'ch--11' })).toBe(twelve);
      expect(resolve('CH11')).toBe(eleven);
      expect(resolve('CH12')).toBe(twelve);
    }
  });

  it.each(['foo--bar', '-prefix', 'suffix-', '--'])('round-trips Registry slug %s', (slug) => {
    const row = directoryRow('legacy', slug);
    expect(row.slug).toBe(slug);
    const resolve = createChannelTargetResolver([row]);
    expect(resolve({ slug })).toBe(row);
    expect(resolve(slug)).toBe(row);
    expect(OcmeChannelV2Schema.safeParse(row).success).toBe(true);
    expect(OcmePlaybackManifestV1Schema.shape.slug.safeParse(slug).success).toBe(true);
    expect(parseOcmePlaybackManifestV1({ title: 'Station', slug })?.slug).toBe(slug);
    expect(parseEmbedParentCommand({
      ns: 'ocme-player', v: 1, instanceId: 'inst_12345678', type: 'tuneChannelBySlug',
      payload: { slug }
    })).not.toBeNull();
  });

  it.each([63, 64, 80])('round-trips a %i-character slug without aliasing', (n) => {
    const slug = 's'.repeat(n);
    const row = directoryRow('channel', slug);
    expect(row.slug).toBe(slug);
    expect(createChannelTargetResolver([row])(slug)).toBe(row);
    expect(OcmeChannelV2Schema.safeParse(row).success).toBe(true);
    expect(parseOcmePlaybackManifestV1({ title: 'Station', slug })?.slug).toBe(slug);
    expect(parseEmbedParentCommand({
      ns: 'ocme-player', v: 1, instanceId: 'inst_12345678', type: 'tuneChannelBySlug',
      payload: { slug }
    })).not.toBeNull();
  });

  it('keeps the unnumbered sentinel out of manifests and rejects invalid numbers', () => {
    const title = 'Station';
    expect(parseOcmePlaybackManifestV1({ title, channelNumber: 0 })?.channelNumber).toBeUndefined();
    expect(parseOcmePlaybackManifestV1({ title, channelNumber: 1000 })?.channelNumber).toBe(1000);
    expect(parseOcmePlaybackManifestV1({ title, channelNumber: -1 })).toBeNull();
    expect(parseOcmePlaybackManifestV1({ title, channelNumber: 1_000_000 })).toBeNull();
    expect(parseOcmePlaybackManifestV1({ title, channelNumber: '11' })).toBeNull();
    expect(parseOcmePlaybackManifestV1({ title, channelNumber: 11.2 })).toBeNull();
  });

  it('does not truncate a malformed or oversized slug to a valid target', () => {
    const row = directoryRow('valid', 's'.repeat(80));
    const byTarget = createChannelTargetResolver([row]);
    for (const slug of ['s'.repeat(81), 's\ns', 's/x']) {
      expect(byTarget(slug)).toBeNull();
      expect(parseChannel({ ...row, slug })).toBeNull();
      expect(OcmeChannelV2Schema.safeParse({ ...row, slug }).success).toBe(false);
      expect(OcmePlaybackManifestV1Schema.shape.slug.safeParse(slug).success).toBe(false);
      expect(parseOcmePlaybackManifestV1({ title: 'Station', slug })).toBeNull();
    }
  });
});
