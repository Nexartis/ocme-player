// SPDX-License-Identifier: MIT
import type { OcmePlayerElement } from '@ocme/player-web';
import { followAudience as observe } from '@ocme/player-web/audience';

export interface PlayerAudienceOptions {
  /** Canonical HTTPS origins from trusted host configuration, independent of the guide. */
  stationOrigins: readonly string[];
  surface: 'hero_watch' | 'mini';
}

export function followAudience(player: OcmePlayerElement, options?: PlayerAudienceOptions): (() => void) | undefined {
  return observe(player, options);
}
