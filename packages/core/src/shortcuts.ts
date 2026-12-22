// SPDX-License-Identifier: MIT

export interface ShortcutHandlers {
  togglePlay(): void;
  toggleMute(): void;
  toggleFullscreen(): void;
  toggleCaptions(): void;
  toggleStats?(): void;
  toggleGuide(): void;
  togglePalette(): void;
  seekBy(deltaSec: number): void;
  adjustVolume(delta: number): void;
  dialChannel(num: number): void;
  prevChannel(): void;
  nextChannel(): void;
  escape(): void;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof Element === 'undefined') return false;
  const el = target as Element;
  const tag = el.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if ((el as HTMLElement).isContentEditable) return true;
  return false;
}

export function handlePlayerKeydown(
  ev: KeyboardEvent,
  options: { enabled: boolean; isCinemaMode: boolean },
  handlers: ShortcutHandlers
): boolean {
  if (!options.enabled) return false;
  if (ev.metaKey || ev.altKey) return false;

  if (ev.key === 'Escape') {
    handlers.escape();
    return true;
  }

  if (isEditableTarget(ev.target)) return false;

  if (ev.ctrlKey && ev.key.toLowerCase() === 'k') {
    if (!options.isCinemaMode) return false;
    ev.preventDefault();
    handlers.togglePalette();
    return true;
  }

  if (ev.ctrlKey) return false;

  const key = ev.key.toLowerCase();
  if (key === ' ' || key === 'k') {
    ev.preventDefault();
    handlers.togglePlay();
    return true;
  }
  if (key === 'm') {
    ev.preventDefault();
    handlers.toggleMute();
    return true;
  }
  if (key === 'f') {
    ev.preventDefault();
    handlers.toggleFullscreen();
    return true;
  }
  if (key === 'c') {
    ev.preventDefault();
    handlers.toggleCaptions();
    return true;
  }
  if (key === 'i' && handlers.toggleStats) {
    ev.preventDefault();
    handlers.toggleStats();
    return true;
  }
  if (key === 'g') {
    ev.preventDefault();
    handlers.toggleGuide();
    return true;
  }
  if (ev.key === 'ArrowLeft') {
    ev.preventDefault();
    handlers.seekBy(-10);
    return true;
  }
  if (ev.key === 'ArrowRight') {
    ev.preventDefault();
    handlers.seekBy(10);
    return true;
  }
  if (ev.key === 'ArrowUp') {
    ev.preventDefault();
    handlers.adjustVolume(0.1);
    return true;
  }
  if (ev.key === 'ArrowDown') {
    ev.preventDefault();
    handlers.adjustVolume(-0.1);
    return true;
  }
  if (ev.key === 'PageUp') {
    ev.preventDefault();
    handlers.nextChannel();
    return true;
  }
  if (ev.key === 'PageDown') {
    ev.preventDefault();
    handlers.prevChannel();
    return true;
  }
  if (/^[1-9]$/.test(key)) {
    ev.preventDefault();
    handlers.dialChannel(Number(key));
    return true;
  }
  return false;
}
