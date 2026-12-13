#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const errors = [];

function listRepoFiles() {
  try {
    const raw = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
    const tracked = raw.split('\0').filter(Boolean);
    if (tracked.length > 0) return tracked;
  } catch {
    // Fallback if run before first git add
  }
  return [];
}

const forbiddenPkgPrefixes = ['@nexartis/'];
const forbiddenRegistryHosts = ['npm.pkg.github.com'];
const forbiddenLicensePatterns = [
  /LicenseRef-Nexartis-Proprietary/i,
  /\bAGPL-/i,
  /\bGPL-[23]\.0/i,
  /\bSSPL-/i,
  /\bBUSL-/i,
  /\bUNLICENSED\b/
];
const forbiddenInternalPatterns = [
  ['THE', 'RIC'].join('_'),
  ['SENTINEL', 'API'].join('_'),
  ['theric', 'link'].join('.'),
  ['ric', 'db', 'prod'].join('-'),
  ['.system', 'internal'].join('.'),
  ['/home', 'tony'].join('/'),
  ['PROJECTION', 'RECEIVER', 'TOKEN'].join('_')
];

// 1. Check .npmrc absence / contents
for (const npmrc of ['.npmrc', 'apps/embed-edge/.npmrc']) {
  const full = resolve(ROOT, npmrc);
  if (existsSync(full)) {
    const content = readFileSync(full, 'utf8');
    for (const host of forbiddenRegistryHosts) {
      if (content.includes(host)) {
        errors.push(`Forbidden registry host ${host} in ${npmrc}`);
      }
    }
  }
}

// 2. Check package.json manifests across workspace
const pkgPaths = [
  'package.json',
  'packages/schemas/package.json',
  'packages/core/package.json',
  'packages/web/package.json',
  'packages/svelte/package.json',
  'packages/embed-sdk/package.json',
  'apps/embed-edge/package.json',
  'examples/sveltekit-ssr-smoke/package.json'
];

for (const rel of pkgPaths) {
  const full = resolve(ROOT, rel);
  if (!existsSync(full)) continue;
  const pkg = JSON.parse(readFileSync(full, 'utf8'));
  if (pkg.license !== 'MIT') {
    errors.push(`${rel}: expected license "MIT", found ${JSON.stringify(pkg.license)}`);
  }
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    const deps = pkg[field] ?? {};
    for (const name of Object.keys(deps)) {
      if (forbiddenPkgPrefixes.some((p) => name.startsWith(p))) {
        errors.push(`${rel}: forbidden proprietary dependency "${name}" in ${field}`);
      }
    }
  }
}

// 3. Check pnpm-lock.yaml if present
const lockPath = resolve(ROOT, 'pnpm-lock.yaml');
if (existsSync(lockPath)) {
  const lockText = readFileSync(lockPath, 'utf8');
  for (const host of forbiddenRegistryHosts) {
    if (lockText.includes(host)) {
      errors.push(`pnpm-lock.yaml references forbidden registry ${host}`);
    }
  }
  for (const prefix of forbiddenPkgPrefixes) {
    if (lockText.includes(prefix)) {
      errors.push(`pnpm-lock.yaml references forbidden scope ${prefix}`);
    }
  }
}

// 4. Scan tracked source files (excluding docs/migrations which legitimately reference downstream repo files as PR targets)
const files = listRepoFiles();
for (const rel of files) {
  if (rel === 'scripts/check-mit-firewall.mjs') continue;
  if (rel.startsWith('docs/')) continue;
  if (/\.(png|jpg|jpeg|webp|woff2|mp4|ts|m4s)$/i.test(rel)) continue;
  const full = resolve(ROOT, rel);
  if (!existsSync(full)) continue;
  const text = readFileSync(full, 'utf8');
  for (const pat of forbiddenLicensePatterns) {
    if (pat.test(text)) {
      errors.push(`${rel}: matched forbidden license pattern ${pat}`);
    }
  }
  for (const host of forbiddenRegistryHosts) {
    if (text.includes(host)) {
      errors.push(`${rel}: references forbidden registry ${host}`);
    }
  }
  for (const prefix of forbiddenPkgPrefixes) {
    if (text.includes(prefix)) {
      errors.push(`${rel}: references forbidden package prefix ${prefix}`);
    }
  }
  for (const internal of forbiddenInternalPatterns) {
    if (text.includes(internal)) {
      errors.push(`${rel}: contains forbidden internal string "${internal}"`);
    }
  }
}

if (errors.length > 0) {
  console.error('MIT Firewall Check FAILED:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`MIT Firewall Check PASSED (${files.length} tracked files scanned).`);
