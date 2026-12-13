// SPDX-License-Identifier: MIT
import type { WebMcpMode } from '@ocme/player-schemas/runtime';

const BIDI_AND_CONTROL_RE = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;

export function sanitizeUntrustedText(raw: unknown, maxLen = 160): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(BIDI_AND_CONTROL_RE, '').trim().slice(0, maxLen);
}

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
    openWorldHint?: boolean;
    destructiveHint?: boolean;
  };
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface NavigatorWithModelContext {
  modelContext?: {
    registerTool?: (tool: ModelContextTool) => void;
    unregisterTool?: (name: string) => void;
  };
}

export interface WebMcpControllerBridge {
  getStateSnapshot(): {
    isPlaying: boolean;
    currentTimeSec: number;
    durationSec: number;
    muted: boolean;
    captionsEnabled: boolean;
    isLive: boolean;
    title: string;
    channelSlug?: string;
    c2paVerificationState: string;
    creators: { name: string; role?: string }[];
    splits: { name: string; role: string; shareBps: number }[];
  };
  play(): void;
  pause(): void;
  seek(sec: number): void;
  setMuted(muted: boolean): void;
  setCaptions(enabled: boolean): void;
}

export class WebMcpManager {
  private registeredNames: string[] = [];

  sync(mode: WebMcpMode, bridge: WebMcpControllerBridge): void {
    this.unregisterAll();
    if (mode === 'off') return;
    if (typeof window === 'undefined' || window.top !== window) return;

    const nav = navigator as unknown as NavigatorWithModelContext;
    const mc = nav.modelContext;
    if (!mc || typeof mc.registerTool !== 'function') return;

    const register = (tool: ModelContextTool) => {
      mc.registerTool!(tool);
      this.registeredNames.push(tool.name);
    };

    register({
      name: 'ocme_player_get_playback_state',
      description: 'Read current playback transport state of the active OCME player.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      execute: () => {
        const s = bridge.getStateSnapshot();
        return {
          isPlaying: s.isPlaying,
          currentTimeSec: s.currentTimeSec,
          durationSec: s.durationSec,
          muted: s.muted,
          captionsEnabled: s.captionsEnabled,
          isLive: s.isLive
        };
      }
    });

    register({
      name: 'ocme_player_get_now_playing',
      description: 'Read sanitized untrusted metadata for the active OCME stream or work.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      execute: () => {
        const s = bridge.getStateSnapshot();
        return {
          trust: 'untrusted_external_media_metadata',
          title: sanitizeUntrustedText(s.title, 160),
          channelSlug: sanitizeUntrustedText(s.channelSlug, 64),
          c2paVerificationState: s.c2paVerificationState
        };
      }
    });

    register({
      name: 'ocme_player_get_attribution',
      description: 'Read public non-PII creator credits and 10,000-bps split sheet allocations.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      execute: () => {
        const s = bridge.getStateSnapshot();
        return {
          trust: 'untrusted_external_media_metadata',
          creators: s.creators.slice(0, 16).map((c) => ({
            name: sanitizeUntrustedText(c.name, 80),
            role: sanitizeUntrustedText(c.role, 40)
          })),
          splits: s.splits.slice(0, 24).map((sp) => ({
            name: sanitizeUntrustedText(sp.name, 80),
            role: sanitizeUntrustedText(sp.role, 40),
            shareBps: sp.shareBps
          }))
        };
      }
    });

    if (mode === 'transport') {
      register({
        name: 'ocme_player_control',
        description: 'Control playback transport (play, pause, seek, mute, captions).',
        inputSchema: {
          type: 'object',
          properties: {
            action: { type: 'string', enum: ['play', 'pause', 'seek', 'setMuted', 'setCaptions'] },
            value: { type: ['number', 'boolean'] }
          },
          required: ['action']
        },
        annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
        execute: ({ action, value }) => {
          if (action === 'play') bridge.play();
          else if (action === 'pause') bridge.pause();
          else if (action === 'seek' && typeof value === 'number') bridge.seek(value);
          else if (action === 'setMuted' && typeof value === 'boolean') bridge.setMuted(value);
          else if (action === 'setCaptions' && typeof value === 'boolean') bridge.setCaptions(value);
          return { ok: true };
        }
      });
    }
  }

  unregisterAll(): void {
    if (typeof navigator === 'undefined') {
      this.registeredNames = [];
      return;
    }
    const nav = navigator as unknown as NavigatorWithModelContext;
    const mc = nav.modelContext;
    if (mc && typeof mc.unregisterTool === 'function') {
      for (const name of this.registeredNames) {
        try {
          mc.unregisterTool(name);
        } catch {
          // ignore
        }
      }
    }
    this.registeredNames = [];
  }
}
