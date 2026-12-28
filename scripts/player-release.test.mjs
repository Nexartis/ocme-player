// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collect, stage } from './player-release.mjs';

test('Repeated collection deduplicates, staging verifies reviewed pins and never overwrites', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'player-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'package'));
  writeFileSync(
    join(dir, 'package/package.json'),
    JSON.stringify({ name: '@ocme/player-web', version: '1.0.0' }),
  );
  const name = 'ocme-player-web-1.0.0.tgz',
    path = join(dir, name),
    objects = join(dir, 'store');
  execFileSync('tar', ['czf', name, 'package'], { cwd: dir });
  const pins = collect(objects, [path]);
  assert.deepEqual(collect(objects, [path]), pins);
  assert.throws(() => collect(objects, [path, path]));
  const out = join(dir, 'out');
  const vendor = stage(pins, objects, out);
  assert.deepEqual(readFileSync(join(vendor, name)), readFileSync(path));
  assert.throws(() => stage(pins, objects, out));
  const fresh = join(dir, 'bad');
  for (const bad of [
    {},
    { ['../' + name]: pins[name] },
    { [name]: 'nope' },
    { [name]: '0'.repeat(64) },
  ])
    assert.throws(() => stage(bad, objects, fresh));
  assert.throws(() =>
    stage({ 'ocme-player-core-1.0.0.tgz': pins[name] }, objects, fresh),
  );
  const broken = join(dir, 'damaged');
  mkdirSync(broken);
  writeFileSync(join(broken, pins[name]), 'changed');
  assert.throws(() => stage(pins, broken, fresh), /digest mismatch/);
  assert.throws(() => collect(broken, [path]), /Object conflict/);
  assert.equal(existsSync(fresh), false);
});
