// SPDX-License-Identifier: MIT
// Only anonymous, explicitly listed viewing routes can offer the optional sender.
export function isCastPage(url: URL, signedIn: boolean): boolean {
  return !signedIn && !url.search && !url.hash && url.protocol === 'https:' &&
    /^\/(?:channel|tv-guide|gallery|showcase|posts|about-us|shows|watch|episodes|programs|live)?\/?$/.test(url.pathname);
}

// Vendor code lives for the document lifetime. Leave that document before
// entering login, administration or any page outside the public viewing set.
export function guardCastNavigation(n: {
  willUnload: boolean; to: { url: URL } | null; cancel(): void;
}) {
  const url = n.to?.url;
  if (n.willUnload || !url || url.origin !== location.origin || isCastPage(url, false) ||
      !document.documentElement.hasAttribute('data-ocme-sender')) return;
  n.cancel();
  location.assign(url.href);
}
