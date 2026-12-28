// SPDX-License-Identifier: MIT
// Prepare pinned OCME SDK archives for an isolated install using Node's built-in modules.
// Supply the reviewed manifest separately from the directory of immutable objects.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, lstatSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { strict as assert } from 'node:assert';

const archive =
  /^ocme-player-(web|svelte|schemas|core|embed-sdk)-\d+\.\d+\.\d+(?:-rc\.\d+)?\.tgz$/;
export function stage(manifest, objects, fresh) {
  const pins = Object.entries(manifest);
  assert(
    pins.length >= 1 && pins.length <= 5,
    'Unexpected number of Player packages',
  );
  const roles = new Set();
  const files = pins.map(([file, hash]) => {
    const match = archive.exec(file);
    assert(
      match && file === basename(file) && !roles.has(match[1]),
      'Unexpected package file',
    );
    roles.add(match[1]);
    assert(
      typeof hash === 'string' && /^[0-9a-f]{64}$/.test(hash),
      'Unexpected package ID',
    );
    const path = join(objects, hash);
    assert(lstatSync(path).isFile(), 'Expected a regular file');
    const content = readFileSync(path);
    assert.equal(
      createHash('sha256').update(content).digest('hex'),
      hash,
      'Player package digest mismatch',
    );
    verifyArchive(file, match, content);
    return [file, content];
  });
  // Never merge into an existing checkout or reuse a partial install.
  mkdirSync(fresh, { mode: 0o700 });
  const vendor = join(fresh, 'vendor', 'ocme');
  mkdirSync(vendor, { recursive: true });
  for (const [name, data] of files)
    writeFileSync(join(vendor, name), data, { flag: 'wx', mode: 0o600 });
  return vendor;
}

// Collect only explicitly selected build outputs. Existing immutable objects are
// verified on every reuse. Keep the resulting pins under separate review.
export function collect(objects, inputs) {
  assert(inputs.length > 0 && inputs.length <= 5);
  const roles = new Set();
  const pins = {};
  mkdirSync(objects, { recursive: true, mode: 0o700 });
  for (const path of [...inputs].sort()) {
    const file = basename(path);
    const match = archive.exec(file);
    assert(match && !roles.has(match[1]), 'Invalid or duplicate package');
    roles.add(match[1]);
    assert(lstatSync(path).isFile(), 'Expected a regular file');
    const bytes = readFileSync(path);
    verifyArchive(file, match, bytes);
    const hash = createHash('sha256').update(bytes).digest('hex');
    const dst = join(objects, hash);
    try {
      writeFileSync(dst, bytes, { flag: 'wx', mode: 0o400 });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      assert(
        lstatSync(dst).isFile() && readFileSync(dst).equals(bytes),
        'Object conflict',
      );
    }
    pins[file] = hash;
  }
  return pins;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const [action, objects, path, ...rest] = process.argv.slice(2);
  assert(
    objects && path,
    'Use collect <objects> <package.tgz>... or stage <objects> <reviewed-pins.json> <fresh-directory>',
  );
  if (action === 'collect')
    console.log(JSON.stringify(collect(objects, [path, ...rest]), null, 2));
  else {
    assert(action === 'stage' && rest.length === 1);
    console.log(
      stage(JSON.parse(readFileSync(path, 'utf8')), objects, rest[0]),
    );
  }
}

function verifyArchive(file, match, bytes) {
  const pkg = JSON.parse(
    execFileSync('tar', ['-xzOf', '-', 'package/package.json'], {
      input: bytes,
      encoding: 'utf8',
      maxBuffer: 256 * 1024,
    }),
  );
  assert.equal(pkg.name, '@ocme/player-' + match[1]);
  assert.equal(file, 'ocme-player-' + match[1] + '-' + pkg.version + '.tgz');
}
