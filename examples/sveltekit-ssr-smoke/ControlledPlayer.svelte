<script>
  import { OcmePlayer } from '@ocme/player-svelte';
  import { DEFAULT_PLAYER_CONFIG_V1 } from '@ocme/player-schemas/runtime';

  // A broadcaster carries the user's mute choice into the next program.
  let muted = $state(true);
  let program = $state(1);
  const config = $derived({
    ...DEFAULT_PLAYER_CONFIG_V1,
    autoplayPolicy: muted ? 'muted-autoplay' : 'audible-fallback-muted'
  });
  const manifest = $derived({
    schemaVersion: 1,
    kind: 'creator-work',
    authStrategy: 'public',
    status: 'vod',
    title: 'Local playback fixture',
    sources: [{ url: location.origin + '/fixtures/vod.mp4?program=' + program, type: 'mp4' }],
    provenance: { c2paVerificationState: 'none', creators: [], splitState: 'unallocated' }
  });
</script>

<OcmePlayer
  allowLocalDev
  {manifest}
  {config}
  onstate={(state) => {
    if (muted !== state.muted) muted = state.muted;
  }}
/>
<button onclick={() => program++}>Next program</button>
