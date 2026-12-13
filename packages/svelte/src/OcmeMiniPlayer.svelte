<script lang="ts">
  import { onMount } from 'svelte';
  import OcmePlayer from './OcmePlayer.svelte';
  import type { OcmeChannelV2, OcmePlayerConfigV1, OcmeSkinV2 } from '@ocme/player-schemas/runtime';

  let {
    bootstrapUrl,
    channel,
    skin = 'ocme-liquid-glass',
    heroSentinelSelector,
    channels,
    config,
    locale = 'en'
  }: {
    bootstrapUrl?: string;
    channel?: string;
    skin?: string | OcmeSkinV2;
    heroSentinelSelector?: string;
    channels?: OcmeChannelV2[];
    config?: OcmePlayerConfigV1;
    locale?: 'en' | 'es';
  } = $props();

  let wrapper: ReturnType<typeof OcmePlayer> | undefined = $state();

  onMount(() => {
    if (heroSentinelSelector) {
      wrapper?.getElement()?.observeHeroSentinel(heroSentinelSelector);
    }
  });
</script>

<OcmePlayer
  bind:this={wrapper}
  mode="mini-dock"
  {bootstrapUrl}
  {channel}
  {skin}
  {channels}
  {config}
  {locale}
/>
