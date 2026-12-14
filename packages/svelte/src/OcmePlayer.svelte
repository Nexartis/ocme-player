<script lang="ts">
  import { onMount } from 'svelte';
  import type { OcmePlayerState } from '@ocme/player-core';
  import type {
    OcmeChannelV2,
    OcmePlaybackManifestV1,
    OcmePlayerConfigV1,
    OcmeSkinV2,
    WebMcpMode
  } from '@ocme/player-schemas/runtime';
  import type { PlayerSurfaceMode } from '@ocme/player-schemas/telemetry';
  import { defineOcmePlayer, type OcmePlayerElement } from '@ocme/player-web';

  let {
    mode = 'cinema',
    collapsed = false,
    skin = 'ocme-liquid-glass',
    channel,
    bootstrapUrl,
    locale = 'en',
    webmcp = 'off',
    shortcuts = 'on',
    dismissable = false,
    dismissed = false,
    workerPath,
    poster,
    manifest,
    config,
    channels,
    allowLocalDev = false,
    onready,
    onstate,
    ontimeupdate,
    onchannelchange,
    onerror,
    onexpand,
    ondismiss,
    onrestore,
    children
  }: {
    mode?: PlayerSurfaceMode;
    collapsed?: boolean;
    skin?: string | OcmeSkinV2;
    channel?: string;
    bootstrapUrl?: string;
    locale?: 'en' | 'es';
    webmcp?: WebMcpMode;
    shortcuts?: 'on' | 'off';
    dismissable?: boolean;
    dismissed?: boolean;
    workerPath?: string;
    poster?: string;
    manifest?: OcmePlaybackManifestV1;
    config?: OcmePlayerConfigV1;
    channels?: OcmeChannelV2[];
    allowLocalDev?: boolean;
    onready?: (detail: { version: string }) => void;
    onstate?: (state: OcmePlayerState) => void;
    ontimeupdate?: (detail: { currentTimeSec: number; durationSec: number }) => void;
    onchannelchange?: (detail: unknown) => void;
    onerror?: (detail: unknown) => void;
    onexpand?: () => void;
    ondismiss?: () => void;
    onrestore?: () => void;
    children?: import('svelte').Snippet;
  } = $props();

  let el: OcmePlayerElement | undefined = $state();

  onMount(() => {
    defineOcmePlayer();
  });

  $effect(() => {
    if (!el) return;
    el.collapsed = collapsed;
    el.dismissable = dismissable;
    el.dismissed = dismissed;
    if (manifest !== undefined) el.manifest = manifest;
    if (config !== undefined) el.config = config;
    if (channels !== undefined) el.channels = channels;
    if (typeof skin !== 'string') el.skin = skin;
  });

  export function getElement(): OcmePlayerElement | undefined {
    return el;
  }
</script>

<ocme-player
  bind:this={el}
  {mode}
  collapsed={collapsed ? 'true' : 'false'}
  dismissable={dismissable ? 'true' : 'false'}
  dismissed={dismissed ? 'true' : 'false'}
  skin={typeof skin === 'string' ? skin : undefined}
  {channel}
  bootstrap-url={bootstrapUrl}
  {locale}
  {webmcp}
  {shortcuts}
  worker-path={workerPath}
  {poster}
  allow-local-dev={allowLocalDev ? 'true' : undefined}
  onocme-ready={(e: CustomEvent<{ version: string }>) => onready?.(e.detail)}
  onocme-state={(e: CustomEvent<OcmePlayerState>) => onstate?.(e.detail)}
  onocme-timeupdate={(e: CustomEvent<{ currentTimeSec: number; durationSec: number }>) =>
    ontimeupdate?.(e.detail)}
  onocme-channel-change={(e: CustomEvent) => onchannelchange?.(e.detail)}
  onocme-error={(e: CustomEvent) => onerror?.(e.detail)}
  onocme-expand={() => onexpand?.()}
  onocme-dismiss={() => ondismiss?.()}
  onocme-restore={() => onrestore?.()}
>
  {@render children?.()}
</ocme-player>
