// SPDX-License-Identifier: MIT

export interface MediaSessionPayload {
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  artwork?: MediaImage[];
  isLive?: boolean;
  isPlaying: boolean;
  currentTimeSec?: number;
  durationSec?: number;
  playbackRate?: number;
  onPlay: () => void;
  onPause: () => void;
  onStop?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeekTo?: (timeSec: number) => void;
  onSeekBy?: (deltaSec: number) => void;
}

export interface AudioLockParticipant {
  id: string;
  pauseFromCoordinator(): void;
  getMediaSessionPayload(): MediaSessionPayload;
}

const ARTWORK_SIZES = ['96x96', '128x128', '192x192', '256x256', '384x384', '512x512'] as const;

function inferArtworkMime(url: string): string | undefined {
  const clean = url.split(/[?#]/)[0]?.toLowerCase() ?? '';
  if (clean.endsWith('.webp')) return 'image/webp';
  if (clean.endsWith('.png')) return 'image/png';
  if (clean.endsWith('.jpg') || clean.endsWith('.jpeg')) return 'image/jpeg';
  if (clean.endsWith('.avif')) return 'image/avif';
  // Omit type when URL lacks explicit image extension so CarPlay/Android Auto inspect response header
  return undefined;
}

export function buildMediaSessionArtwork(
  artworkUrl?: string,
  explicit?: MediaImage[]
): MediaImage[] {
  if (explicit && explicit.length > 0) return explicit.slice(0, 12);
  if (!artworkUrl) return [];
  const mime = inferArtworkMime(artworkUrl);
  return ARTWORK_SIZES.map((sizes) => ({
    src: artworkUrl,
    sizes,
    ...(mime ? { type: mime } : {})
  }));
}

class GlobalMediaCoordinator {
  private active: AudioLockParticipant | null = null;
  private participants = new Map<string, AudioLockParticipant>();
  private lastPosSyncMs = 0;

  register(p: AudioLockParticipant): void {
    this.participants.set(p.id, p);
  }

  unregister(id: string): void {
    this.participants.delete(id);
    if (this.active?.id === id) {
      this.active = null;
      this.clearMediaSession();
    }
  }

  claimActive(id: string): void {
    const next = this.participants.get(id);
    if (!next) return;
    if (this.active && this.active.id !== id) {
      this.active.pauseFromCoordinator();
    }
    this.active = next;
    this.syncMediaSession(next, true);
  }

  updateMetadata(id: string): void {
    if (this.active?.id === id) {
      this.syncMediaSession(this.active, true);
    }
  }

  updatePosition(id: string, force = false): void {
    if (this.active?.id !== id) return;
    const now = Date.now();
    if (!force && now - this.lastPosSyncMs < 2000) return;
    this.lastPosSyncMs = now;
    this.syncPositionState(this.active.getMediaSessionPayload());
  }

  private syncPositionState(meta: MediaSessionPayload): void {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav || !('mediaSession' in nav)) return;
    const ms = nav.mediaSession as MediaSession & {
      setPositionState?: (state?: MediaPositionState) => void;
    };
    try {
      ms.playbackState = meta.isPlaying ? 'playing' : 'paused';
      if (!ms.setPositionState) return;
      if (meta.isLive) {
        // Clear VOD scrub duration so CarPlay & iOS Lock Screen show native LIVE indicator
        ms.setPositionState();
        return;
      }
      const dur = meta.durationSec ?? 0;
      const pos = meta.currentTimeSec ?? 0;
      if (Number.isFinite(dur) && dur > 0 && Number.isFinite(pos) && pos >= 0) {
        ms.setPositionState({
          duration: dur,
          playbackRate: meta.playbackRate && meta.playbackRate > 0 ? meta.playbackRate : 1,
          position: Math.min(pos, dur)
        });
      }
    } catch {
      // ignore unsupported browsers
    }
  }

  private syncMediaSession(p: AudioLockParticipant, forcePosition: boolean): void {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav || !('mediaSession' in nav)) return;
    const ms = nav.mediaSession;
    const meta = p.getMediaSessionPayload();
    if (typeof MediaMetadata !== 'undefined') {
      ms.metadata = new MediaMetadata({
        title: meta.title,
        artist: meta.artist,
        album: meta.album ?? 'OCME Broadcast Network',
        artwork: buildMediaSessionArtwork(meta.artworkUrl, meta.artwork)
      });
    }
    try {
      ms.setActionHandler('play', meta.onPlay);
      ms.setActionHandler('pause', meta.onPause);
      ms.setActionHandler('stop', meta.onStop ?? meta.onPause);
      ms.setActionHandler('previoustrack', meta.onPrev ?? null);
      ms.setActionHandler('nexttrack', meta.onNext ?? null);
      ms.setActionHandler(
        'seekto',
        !meta.isLive && meta.onSeekTo
          ? (d) => {
              if (typeof d.seekTime === 'number' && Number.isFinite(d.seekTime)) {
                meta.onSeekTo!(d.seekTime);
              }
            }
          : null
      );
      ms.setActionHandler(
        'seekbackward',
        !meta.isLive && meta.onSeekBy
          ? (d) => meta.onSeekBy!(-(d.seekOffset && d.seekOffset > 0 ? d.seekOffset : 10))
          : null
      );
      ms.setActionHandler(
        'seekforward',
        !meta.isLive && meta.onSeekBy
          ? (d) => meta.onSeekBy!(d.seekOffset && d.seekOffset > 0 ? d.seekOffset : 10)
          : null
      );
    } catch {
      // Some browsers reject specific MediaSession handlers
    }
    if (forcePosition) {
      this.lastPosSyncMs = Date.now();
      this.syncPositionState(meta);
    }
  }

  private clearMediaSession(): void {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav || !('mediaSession' in nav)) return;
    const ms = nav.mediaSession;
    try {
      ms.metadata = null;
      ms.playbackState = 'none';
      for (const act of [
        'play',
        'pause',
        'stop',
        'previoustrack',
        'nexttrack',
        'seekto',
        'seekbackward',
        'seekforward'
      ] as const) {
        try {
          ms.setActionHandler(act, null);
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }
  }
}

export class WakeLockManager {
  private sentinel: { release: () => Promise<void> } | null = null;
  private requesting = false;

  async sync(shouldHold: boolean): Promise<void> {
    if (!shouldHold) {
      await this.release();
      return;
    }
    if (this.sentinel || this.requesting) return;
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    }) : undefined;
    if (!nav?.wakeLock) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    this.requesting = true;
    try {
      this.sentinel = await nav.wakeLock.request('screen');
    } catch {
      // Ignore battery-saver or unsupported denials
    } finally {
      this.requesting = false;
    }
  }

  async release(): Promise<void> {
    const s = this.sentinel;
    this.sentinel = null;
    if (s) {
      try {
        await s.release();
      } catch {
        // ignore
      }
    }
  }
}

export const mediaCoordinator = new GlobalMediaCoordinator();
