import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  findMissingExportTargets,
  findVersionMismatches,
  type PackageJson
} from '../scripts/verify-bundle.ts';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('Bundle & Export Verification Helpers (scripts/verify-bundle.ts)', () => {
  it('validates version parity and reports mismatched or missing sources', () => {
    assert.deepEqual(
      findVersionMismatches('0.4.0', [
        { label: 'lock', version: '0.4.0' },
        { label: 'src', version: '0.4.0' }
      ]),
      []
    );

    const mismatches = findVersionMismatches('0.4.0', [
      { label: 'lock', version: '0.3.9' },
      { label: 'src', version: undefined }
    ]);
    assert.equal(mismatches.length, 2);
    assert.match(mismatches[0] ?? '', /lock \("0\.3\.9" !== "0\.4\.0"\)/);
    assert.match(mismatches[1] ?? '', /src \(undefined !== "0\.4\.0"\)/);
  });

  it('passes package.json export verification when dist artifacts are built', () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8')
    ) as PackageJson;
    assert.deepEqual(findMissingExportTargets(pkg, ROOT_DIR), []);
  });

  it('flags missing export files, missing required conditions, traversal paths, and empty exports', () => {
    const missingFiles = findMissingExportTargets(
      {
        main: './dist/index.cjs',
        module: './dist/index.mjs',
        types: './dist/missing-root.d.ts',
        exports: {
          '.': {
            types: './dist/index.d.ts',
            import: './dist/index.mjs',
            require: './dist/index.cjs'
          },
          './morphology': {
            import: './dist/morphology/index.mjs',
            require: './dist/morphology/missing.cjs'
          },
          './escape': {
            types: '../outside.d.ts',
            import: './dist',
            require: './dist/index.cjs'
          }
        }
      },
      ROOT_DIR
    );

    assert.ok(missingFiles.some((msg) => msg.includes('Missing export target for "types": ./dist/missing-root.d.ts')));
    assert.ok(missingFiles.some((msg) => msg.includes('Missing "types" export target for "./morphology"')));
    assert.ok(missingFiles.some((msg) => msg.includes('Missing export target for "./morphology" (require): ./dist/morphology/missing.cjs')));
    assert.ok(missingFiles.some((msg) => msg.includes('Export target escapes package root for "./escape" (types)')));
    assert.ok(missingFiles.some((msg) => msg.includes('Empty or non-file export target for "./escape" (import): ./dist')));

    assert.deepEqual(findMissingExportTargets({ exports: {} }, ROOT_DIR), [
      'Missing or empty "exports" map in package.json.'
    ]);
  });
});
