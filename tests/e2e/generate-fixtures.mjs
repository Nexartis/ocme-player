#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = resolve(ROOT, 'tests/fixtures/generated');
const MODEB = resolve(OUT, 'modeb');
const GOLIVE = resolve(OUT, 'golive');

mkdirSync(MODEB, { recursive: true });
mkdirSync(GOLIVE, { recursive: true });

if (!existsSync(resolve(OUT, 'vod.mp4'))) {
  // 1. Progressive VOD MP4 (6s, 640x360 H.264 + AAC)
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=30:duration=6',
      '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=44100:duration=6',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-g', '30',
      '-c:a', 'aac', '-b:a', '96k', '-ac', '2',
      '-movflags', '+faststart',
      resolve(OUT, 'vod.mp4')
    ],
    { stdio: 'ignore' }
  );

  // 2. Poster JPEG
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f', 'lavfi', '-i', 'testsrc2=size=1280x720:rate=1:duration=1',
      '-frames:v', '1',
      resolve(OUT, 'poster.jpg')
    ],
    { stdio: 'ignore' }
  );

  // 3. Sprite contact sheet (3x2 grid of 160x90)
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', resolve(OUT, 'vod.mp4'),
      '-vf', 'fps=1,scale=160:90,tile=3x2',
      '-frames:v', '1',
      resolve(OUT, 'sprites.jpg')
    ],
    { stdio: 'ignore' }
  );

  writeFileSync(
    resolve(OUT, 'sprites.vtt'),
    [
      'WEBVTT',
      '',
      '00:00:00.000 --> 00:00:02.000',
      'sprites.jpg#xywh=0,0,160,90',
      '',
      '00:00:02.000 --> 00:00:04.000',
      'sprites.jpg#xywh=160,0,160,90',
      '',
      '00:00:04.000 --> 00:00:06.000',
      'sprites.jpg#xywh=320,0,160,90'
    ].join('\n'),
    'utf8'
  );

  writeFileSync(
    resolve(OUT, 'captions.vtt'),
    [
      'WEBVTT',
      '',
      '00:00:00.000 --> 00:00:06.000',
      '[OCME Broadcast Test Audio] 440Hz Reference Tone'
    ].join('\n'),
    'utf8'
  );

  // 4. Mode B MPEG-TS HLS (6s, 2s segments, program-date-time)
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=30:duration=6',
      '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=44100:duration=6',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-g', '60', '-sc_threshold', '0',
      '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-ar', '44100',
      '-f', 'hls',
      '-hls_time', '2',
      '-hls_list_size', '0',
      '-hls_segment_type', 'mpegts',
      '-hls_flags', 'independent_segments+program_date_time',
      '-hls_segment_filename', resolve(MODEB, 'seg_%03d.ts'),
      resolve(MODEB, 'playlist.m3u8')
    ],
    { stdio: 'ignore' }
  );

  writeFileSync(
    resolve(MODEB, 'master.m3u8'),
    [
      '#EXTM3U',
      '#EXT-X-VERSION:6',
      '#EXT-X-INDEPENDENT-SEGMENTS',
      '#EXT-X-STREAM-INF:BANDWIDTH=2000000,RESOLUTION=640x360,FRAME-RATE=30,CODECS="avc1.64001f,mp4a.40.2"',
      'playlist.m3u8'
    ].join('\n'),
    'utf8'
  );

  // 5. Go-Live fMP4 HLS (4s, 2s segments, 48kHz audio to test TS<->fMP4 discontinuity splice)
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f', 'lavfi', '-i', 'smptebars=size=640x360:rate=30:duration=4',
      '-f', 'lavfi', '-i', 'sine=frequency=523:sample_rate=48000:duration=4',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-g', '60', '-sc_threshold', '0',
      '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-ar', '48000',
      '-f', 'hls',
      '-hls_time', '2',
      '-hls_list_size', '0',
      '-hls_segment_type', 'fmp4',
      '-hls_fmp4_init_filename', 'init.mp4',
      '-hls_flags', 'independent_segments',
      '-hls_segment_filename', resolve(GOLIVE, 'seg_%03d.m4s'),
      resolve(GOLIVE, 'playlist.m3u8')
    ],
    { stdio: 'ignore' }
  );

  console.log('Generated deterministic ffmpeg fixtures in tests/fixtures/generated/');
}
