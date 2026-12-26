#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod/v4';
import { OcmeTelemetryV2Schema } from '../dist/telemetry-v2.js';
import {
  OcmeChannelV2Schema,
  OcmePlayerConfigV1Schema,
  OcmePlaybackManifestV1Schema,
  OcmeSkinV2Schema,
  OcmePublicTelemetryV1Schema
} from '../dist/zod-schemas.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = resolve(ROOT, 'schemas');
mkdirSync(OUT_DIR, { recursive: true });

const targets = [
  ['ocme-channel-v2.schema.json', OcmeChannelV2Schema],
  ['ocme-player-config-v1.schema.json', OcmePlayerConfigV1Schema],
  ['ocme-playback-manifest-v1.schema.json', OcmePlaybackManifestV1Schema],
  ['ocme-skin-v2.schema.json', OcmeSkinV2Schema],
  ['ocme-public-telemetry-v1.schema.json', OcmePublicTelemetryV1Schema],
  ['ocme-telemetry-v2.schema.json', OcmeTelemetryV2Schema]
];

for (const [filename, schema] of targets) {
  const jsonSchema = z.toJSONSchema(schema, {
    target: 'draft-2020-12',
    unrepresentable: 'any'
  });
  writeFileSync(resolve(OUT_DIR, filename), JSON.stringify(jsonSchema, null, 2) + '\n', 'utf8');
}

console.log(`Generated ${targets.length} JSON Schema Draft 2020-12 files in packages/schemas/schemas/`);
