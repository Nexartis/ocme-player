<script lang="ts">
  import { onMount } from 'svelte';
  import OcmePlayer from './OcmePlayer.svelte';
  import type { PlayerAudienceOptions } from './audience.js';
  import type { OcmePlayerState } from '@ocme/player-core';
  import type {
    OcmeChannelV2,
    OcmePlaybackManifestV1,
    OcmePlayerConfigV1,
    OcmeSkinV2
  } from '@ocme/player-schemas/runtime';

  let {
    bootstrapUrl,
    channel,
    collapsed = true,
    dismissable = false,
    dismissed = false,
    skin,
    managed = false,
    audience,
    pipContinuity,
    heroSentinelSelector,
    channels,
    config,
    manifest,
    workerPath,
    allowLocalDev = false,
    locale = 'en',
    onready,
    onstate,
    onchannelchange,
    onerror,
    onexpand,
    ondismiss,
    onrestore
  }: {
    bootstrapUrl?: string;
    channel?: string;
    collapsed?: boolean;
    dismissable?: boolean;
    dismissed?: boolean;
    skin?: string | OcmeSkinV2;
    managed?: boolean;
    audience?: PlayerAudienceOptions;
    pipContinuity?: boolean;
    heroSentinelSelector?: string;
    channels?: OcmeChannelV2[];
    config?: OcmePlayerConfigV1;
    manifest?: OcmePlaybackManifestV1;
    workerPath?: string;
    allowLocalDev?: boolean;
    locale?: 'en' | 'es';
    onready?: (detail: { version: string }) => void;
    onstate?: (state: OcmePlayerState) => void;
    onchannelchange?: (detail: unknown) => void;
    onerror?: (detail: unknown) => void;
    onexpand?: () => void;
    ondismiss?: () => void;
    onrestore?: () => void;
  } = $props();

  let wrapper: ReturnType<typeof OcmePlayer> | undefined = $state();

  onMount(() => {
    if (heroSentinelSelector) {
      wrapper?.getElement()?.observeHeroSentinel(heroSentinelSelector);
    }
  });

  export function getElement() {
    return wrapper?.getElement();
  }
</script>

<OcmePlayer
  bind:this={wrapper}
  mode="mini-dock"
  {collapsed}
  {dismissable}
  {dismissed}
  {bootstrapUrl}
  {channel}
  {managed}
  {audience}
  {pipContinuity}
  {skin}
  {channels}
  {config}
  {manifest}
  {workerPath}
  {allowLocalDev}
  {locale}
  {onready}
  {onstate}
  {onchannelchange}
  {onerror}
  {onexpand}
  {ondismiss}
  {onrestore}
/>
