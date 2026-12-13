// SPDX-License-Identifier: MIT

export interface AudioLockParticipant {
  id: string;
  pauseFromCoordinator(): void;
  getMediaSessionPayload(): {
    title: string;
    artist: string;
    album?: string;
    artworkUrl?: string;
    isLive?: boolean;
    onPlay: () => void;
    onPause: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    onSeekBy?: (deltaSec: number) => void;
  };
}

class GlobalMediaCoordinator {
  private active: AudioLockParticipant | null = null;
  private participants = new Map<string, AudioLockParticipant>();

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
    this.syncMediaSession(next);
  }

  updateMetadata(id: string): void {
    if (this.active?.id === id) {
      this.syncMediaSession(this.active);
    }
  }

  private syncMediaSession(p: AudioLockParticipant): void {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav || !('mediaSession' in nav)) return;
    const ms = nav.mediaSession;
    const meta = p.getMediaSessionPayload();
    if (typeof MediaMetadata !== 'undefined') {
      ms.metadata = new MediaMetadata({
        title: meta.title,
        artist: meta.artist,
        album: meta.album ?? 'OCME Broadcast Network',
        artwork: meta.artworkUrl ? [{ src: meta.artworkUrl, sizes: '512x512', type: 'image/webp' }] : []
      });
    }
    try {
      ms.setActionHandler('play', meta.onPlay);
      ms.setActionHandler('pause', meta.onPause);
      ms.setActionHandler('previoustrack', meta.onPrev ?? null);
      ms.setActionHandler('nexttrack', meta.onNext ?? null);
      ms.setActionHandler(
        'seekbackward',
        !meta.isLive && meta.onSeekBy ? () => meta.onSeekBy!(-10) : null
      );
      ms.setActionHandler(
        'seekforward',
        !meta.isLive && meta.onSeekBy ? () => meta.onSeekBy!(10) : null
      );
    } catch {
      // Some browsers reject specific MediaSession handlers
    }
  }

  private clearMediaSession(): void {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav || !('mediaSession' in nav)) return;
    try {
      nav.mediaSession.metadata = null;
    } catch {
      // ignore
    }
  }
}

export const mediaCoordinator = new GlobalMediaCoordinator();
