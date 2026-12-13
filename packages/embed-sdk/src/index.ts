// SPDX-License-Identifier: MIT

export interface EmbedBuildOptions {
  origin?: string;
  targetType: 'channel' | 'work';
  targetId: string;
  skin?: string;
  mode?: 'embed' | 'cinema' | 'hero-ambient';
  autoplay?: boolean;
  muted?: boolean;
  dial?: boolean;
}

export interface EmbedClientOptions {
  allowLocalDev?: boolean;
  allowChannelSwitch?: boolean;
}

export interface EmbedClient {
  readonly instanceId: string;
  readonly targetOrigin: string;
  play(): void;
  pause(): void;
  seek(timeSec: number): void;
  setMuted(muted: boolean): void;
  setVolume(volume: number): void;
  setCaptions(enabled: boolean, srclang?: string): void;
  getState(): void;
  tuneChannelBySlug(slug: string): void;
  on(
    event: 'ready' | 'state' | 'channelchange' | 'nowplaying' | 'error',
    cb: (payload: Record<string, unknown>) => void
  ): () => void;
  destroy(): void;
}

function pinOrigin(rawUrl: string, allowLocalDev = false): string {
  const u = new URL(rawUrl);
  if (u.username || u.password) throw new Error('Embed URL must not contain credentials');
  const local =
    allowLocalDev &&
    (u.protocol === 'http:' || u.protocol === 'https:') &&
    (u.hostname === '127.0.0.1' || u.hostname === 'localhost');
  if (!local) {
    if (u.protocol !== 'https:' || (u.port !== '' && u.port !== '443')) {
      throw new Error('Embed URL must use https:// on default port');
    }
  }
  return u.origin;
}

export function buildEmbedUrl(opts: EmbedBuildOptions): string {
  const base = (opts.origin ?? 'https://embed.ocmeco.org').replace(/\/+$/, '');
  const path =
    opts.targetType === 'channel'
      ? `/ch/${encodeURIComponent(opts.targetId)}`
      : `/w/${encodeURIComponent(opts.targetId)}`;
  const u = new URL(path, base);
  if (opts.skin) u.searchParams.set('skin', opts.skin);
  if (opts.mode && opts.mode !== 'embed') u.searchParams.set('mode', opts.mode);
  if (opts.autoplay !== undefined) u.searchParams.set('autoplay', opts.autoplay ? '1' : '0');
  if (opts.muted !== undefined) u.searchParams.set('muted', opts.muted ? '1' : '0');
  if (opts.dial) u.searchParams.set('dial', '1');
  return u.toString();
}

export function buildIframeMarkup(opts: EmbedBuildOptions & { title?: string }): string {
  const src = buildEmbedUrl(opts).replace(/"/g, '&quot;');
  const title = (opts.title ?? 'OCME Portable Player').replace(/"/g, '&quot;');
  return `<iframe src="${src}" title="${title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:16px;" loading="lazy"></iframe>`;
}

export function createOcmeEmbedClient(
  iframe: HTMLIFrameElement,
  options: EmbedClientOptions = {}
): EmbedClient {
  const targetOrigin = pinOrigin(iframe.src, Boolean(options.allowLocalDev));
  const instanceId = `ocme_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
  const listeners = new Map<string, Set<(p: Record<string, unknown>) => void>>();
  let msgCount = 0;
  let windowStart = Date.now();
  let destroyed = false;

  const post = (type: string, payload: Record<string, unknown> = {}) => {
    if (destroyed || !iframe.contentWindow) return;
    const now = Date.now();
    if (now - windowStart >= 1000) {
      windowStart = now;
      msgCount = 0;
    }
    if (++msgCount > 30) return;
    const envelope = { ns: 'ocme-player', v: 1, instanceId, type, payload };
    if (JSON.stringify(envelope).length > 16_384) return;
    iframe.contentWindow.postMessage(envelope, targetOrigin);
  };

  const sendHello = () => {
    post('ocme:hello', { allowChannelSwitch: Boolean(options.allowChannelSwitch) });
  };

  const onMessage = (ev: MessageEvent) => {
    if (destroyed) return;
    if (ev.source !== iframe.contentWindow) return;
    if (ev.origin !== targetOrigin || ev.origin === 'null') return;
    const d = ev.data as Record<string, unknown> | null;
    if (!d || typeof d !== 'object') return;
    if (d.ns !== 'ocme-player' || d.v !== 1 || d.instanceId !== instanceId) return;
    if (typeof d.type !== 'string' || !d.type.startsWith('ocme:')) return;
    const key = d.type.slice(5);
    const set = listeners.get(key);
    if (set && d.payload && typeof d.payload === 'object') {
      for (const fn of set) fn(d.payload as Record<string, unknown>);
    }
  };

  iframe.addEventListener('load', sendHello);
  window.addEventListener('message', onMessage);
  if (iframe.contentDocument?.readyState === 'complete') {
    sendHello();
  }

  return {
    instanceId,
    targetOrigin,
    play: () => post('play'),
    pause: () => post('pause'),
    seek: (timeSec: number) => post('seek', { timeSec }),
    setMuted: (muted: boolean) => post('setMuted', { muted }),
    setVolume: (volume: number) => post('setVolume', { volume }),
    setCaptions: (enabled: boolean, srclang?: string) =>
      post('setCaptions', { enabled, ...(srclang ? { srclang } : {}) }),
    getState: () => post('getState'),
    tuneChannelBySlug: (slug: string) => post('tuneChannelBySlug', { slug }),
    on(event, cb) {
      let set = listeners.get(event);
      if (!set) {
        set = new Set();
        listeners.set(event, set);
      }
      set.add(cb);
      return () => set!.delete(cb);
    },
    destroy() {
      destroyed = true;
      iframe.removeEventListener('load', sendHello);
      window.removeEventListener('message', onMessage);
      listeners.clear();
    }
  };
}
