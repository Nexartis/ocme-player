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
    skin = 'ocme-liquid-glass',
    channel,
    bootstrapUrl,
    locale = 'en',
    webmcp = 'off',
    shortcuts = 'on',
    poster,
    manifest,
    config,
    channels,
    allowLocalDev = false,
    onready,
    onstate,
    onchannelchange,
    onerror,
    children
  }: {
    mode?: PlayerSurfaceMode;
    skin?: string | OcmeSkinV2;
    channel?: string;
    bootstrapUrl?: string;
    locale?: 'en' | 'es';
    webmcp?: WebMcpMode;
    shortcuts?: 'on' | 'off';
    poster?: string;
    manifest?: OcmePlaybackManifestV1;
    config?: OcmePlayerConfigV1;
    channels?: OcmeChannelV2[];
    allowLocalDev?: boolean;
    onready?: (detail: { version: string }) => void;
    onstate?: (state: OcmePlayerState) => void;
    onchannelchange?: (detail: unknown) => void;
    onerror?: (detail: unknown) => void;
    children?: import('svelte').Snippet;
  } = $props();

  let el: OcmePlayerElement | undefined = $state();

  onMount(() => {
    defineOcmePlayer();
  });

  $effect(() => {
    if (!el) return;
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
  skin={typeof skin === 'string' ? skin : undefined}
  {channel}
  bootstrap-url={bootstrapUrl}
  {locale}
  {webmcp}
  {shortcuts}
  {poster}
  allow-local-dev={allowLocalDev ? 'true' : undefined}
  onocme-ready={(e: CustomEvent<{ version: string }>) => onready?.(e.detail)}
  onocme-state={(e: CustomEvent<OcmePlayerState>) => onstate?.(e.detail)}
  onocme-channel-change={(e: CustomEvent) => onchannelchange?.(e.detail)}
  onocme-error={(e: CustomEvent) => onerror?.(e.detail)}
>
  {@render children?.()}
</ocme-player>
