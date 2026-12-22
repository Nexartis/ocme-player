// SPDX-License-Identifier: MIT
import type HlsType from 'hls.js';
import { normalizeHttpsUrl } from '@ocme/player-schemas/runtime';
import type { LoadMediaOptions } from './media-engine.js';

/** HLS.js requests and redirects must pass validation before use. */
export function createHls(Hls: typeof HlsType, options: LoadMediaOptions): HlsType {
  const allowLocalDev = options.allowLocalDev === true;
  const BaseLoader = Hls.DefaultConfig.loader;
  class SsrfGuardedLoader extends BaseLoader {
    override load(
      context: Parameters<InstanceType<typeof BaseLoader>['load']>[0],
      config: Parameters<InstanceType<typeof BaseLoader>['load']>[1],
      callbacks: Parameters<InstanceType<typeof BaseLoader>['load']>[2]
    ) {
      if (!normalizeHttpsUrl(context.url, { allowLocalDev })) {
        callbacks.onError(
          { code: 403, text: 'Blocked unsafe HLS sub-resource URL' },
          context,
          null,
          this.stats
        );
        return;
      }
      const wrappedCallbacks: typeof callbacks = {
        ...callbacks,
        onSuccess: (response, stats, ctx, networkDetails) => {
          const finalUrl = response.url || ctx.url;
          if (finalUrl && !normalizeHttpsUrl(finalUrl, { allowLocalDev })) {
            callbacks.onError(
              { code: 403, text: 'Blocked unsafe redirected HLS URL' },
              ctx,
              networkDetails,
              stats
            );
            return;
          }
          callbacks.onSuccess(response, stats, ctx, networkDetails);
        }
      };
      super.load(context, config, wrappedCallbacks);
    }
  }

  // Only enable worker when same-origin workerPath is explicitly provided (zero blob: CSP error)
  const useWorker = Boolean(
    options.workerPath &&
      (options.workerPath.startsWith('/') ||
        normalizeHttpsUrl(options.workerPath, { allowLocalDev }))
  );

  const ov = options.hlsOverrides ?? {};
  return new Hls({
    autoStartLoad: false,
    enableWorker: useWorker,
    ...(useWorker && options.workerPath ? { workerPath: options.workerPath } : {}),
    lowLatencyMode: false,
    liveDurationInfinity: options.isLive,
    liveSyncDurationCount: ov.liveSyncDurationCount ?? 3,
    liveMaxLatencyDurationCount: ov.liveMaxLatencyDurationCount ?? 10,
    maxBufferLength: ov.maxBufferLength ?? 30,
    maxMaxBufferLength: ov.maxMaxBufferLength ?? 60,
    backBufferLength: ov.backBufferLength ?? 30,
    capLevelToPlayerSize: ov.capLevelToPlayerSize ?? true,
    abrEwmaDefaultEstimate: ov.abrEwmaDefaultEstimate ?? 2_500_000,
    startFragPrefetch: true,
    maxBufferHole: 0.5,
    highBufferWatchdogPeriod: 1,
    nudgeMaxRetry: 8,
    loader: SsrfGuardedLoader
  });
}
