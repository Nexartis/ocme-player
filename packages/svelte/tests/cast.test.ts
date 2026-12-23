// SPDX-License-Identifier: MIT
import { expect, it, vi } from 'vitest';
import { guardCastNavigation, isCastPage } from '../src/cast.js';

it('limits the sender to anonymous viewing pages', () => {
  const origin = 'https://station.example.org';
  for (const path of ['/', '/channel', '/posts', '/gallery/', '/tv-guide']) {
    const url = new URL(path, origin);
    expect(isCastPage(url, false)).toBe(true);
    expect(isCastPage(url, true)).toBe(false);
  }
  for (const path of ['/admin', '/channel?preview=1', '/studio', '/auth', '/posts#private', '/watch/private']) {
    expect(isCastPage(new URL(path, origin), false)).toBe(false);
  }
  const assign = vi.fn(), cancel = vi.fn();
  vi.stubGlobal('location', {origin, assign});
  vi.stubGlobal('document', {documentElement:{hasAttribute: () => true}});
  try {
    for (const url of [new URL('/channel', origin), new URL('https://other.example.org'), new URL('/studio', origin)]) {
      guardCastNavigation({willUnload:false, to:{url}, cancel});
    }
    expect(cancel).toHaveBeenCalledOnce();
    expect(assign).toHaveBeenCalledWith(origin + '/studio');
  } finally { vi.unstubAllGlobals(); }
});
