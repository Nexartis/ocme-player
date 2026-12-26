// SPDX-License-Identifier: MIT
// Only presentation and playback restrictions may cross the oEmbed boundary.
// Neither an embed URL nor a parent command establishes user intent.
export function playbackOptions(params: URLSearchParams) {
  const mode = params.get('mode') ?? 'embed';
  const autoplay = params.get('autoplay');
  const muted = params.get('muted');
  const preview = params.get('preview');
  if (
    (mode !== 'embed' && mode !== 'cinema' && mode !== 'hero-ambient') ||
    (autoplay !== null && autoplay !== '0' && autoplay !== '1') ||
    (muted !== null && muted !== '0' && muted !== '1') ||
    (preview !== null && preview !== '0' && preview !== '1') ||
    ['mode', 'autoplay', 'muted', 'preview'].some(key => params.getAll(key).length > 1)
  ) return null;
  return { mode, autoplay, muted, preview: preview === '1' };
}

export function playbackQuery(options: NonNullable<ReturnType<typeof playbackOptions>>) {
  const params = new URLSearchParams();
  if (options.mode !== 'embed') params.set('mode', options.mode);
  if (options.autoplay !== null) params.set('autoplay', options.autoplay);
  if (options.muted !== null) params.set('muted', options.muted);
  if (options.preview) params.set('preview', '1');
  const query = params.toString();
  return query ? '?' + query : '';
}
