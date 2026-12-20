/**
 * Automated bundle size, modular subpath isolation, and release version parity verification script.
 *
 * Verifies that:
 * 1. `package.json`, `package-lock.json` (root and `packages['']`), and `src/index.ts` (`VERSION`) share the same version.
 * 2. Each compiled subpath in `dist/` remains strictly within its size footprint budget.
 * 3. Each subpath contains zero upward or unintended dataset dependency leaks.
 *
 * @packageDocumentation
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { VERSION } from '../src/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

/**
 * Canonical footprint budget and isolation rule for a published subpath bundle.
 */
export interface BundleSpec {
  readonly specifier: string;
  readonly name: string;
  readonly file: string;
  readonly maxMinifiedKb: number;
  readonly forbiddenStrings?: readonly string[];
}

const REQUIRED_EXPORT_CONDITIONS = ['types', 'import', 'require'] as const;

/**
 * Subset of `package.json` fields validated by bundle and export verification.
 */
export interface PackageJson {
  readonly version?: unknown;
  readonly main?: unknown;
  readonly module?: unknown;
  readonly types?: unknown;
  readonly exports?: unknown;
}

interface PackageLockJson {
  readonly version?: unknown;
  readonly packages?: Readonly<Record<string, PackageJson | undefined>>;
}

/**
 * Named version source compared against the canonical package manifest version.
 */
export interface VersionSource {
  readonly label: string;
  readonly version: unknown;
}

/**
 * Canonical minified bundle size ceilings and dataset isolation rules for all six subpaths.
 */
export const BUNDLE_SPECS: readonly BundleSpec[] = [
  {
    specifier: 'taivuta',
    name: 'taivuta (root)',
    file: 'dist/index.mjs',
    maxMinifiedKb: 32.0
  },
  {
    specifier: 'taivuta/person',
    name: 'taivuta/person',
    file: 'dist/person/index.mjs',
    maxMinifiedKb: 12.0,
    forbiddenStrings: ['EXTERNAL_CASE_MUNICIPALITIES', 'Punkalaidun']
  },
  {
    specifier: 'taivuta/place',
    name: 'taivuta/place',
    file: 'dist/place/index.mjs',
    maxMinifiedKb: 25.0
  },
  {
    specifier: 'taivuta/morphology',
    name: 'taivuta/morphology',
    file: 'dist/morphology/index.mjs',
    maxMinifiedKb: 12.0,
    forbiddenStrings: ['EXTERNAL_CASE_MUNICIPALITIES', 'Punkalaidun']
  },
  {
    specifier: 'taivuta/template',
    name: 'taivuta/template',
    file: 'dist/template/index.mjs',
    maxMinifiedKb: 2.0,
    forbiddenStrings: [
      'EXTERNAL_CASE_MUNICIPALITIES',
      'Punkalaidun',
      'inflectPerson',
      'inflectPlace'
    ]
  },
  {
    specifier: 'taivuta/preferences',
    name: 'taivuta/preferences',
    file: 'dist/preferences/index.mjs',
    maxMinifiedKb: 10.0,
    forbiddenStrings: [
      'EXTERNAL_CASE_MUNICIPALITIES',
      'Punkalaidun',
      'inflectPerson',
      'matchNatureNoun',
      'analyzeStem'
    ]
  }
];

function readJsonFile<T>(relativePath: string): T | null {
  const fullPath = path.join(projectRoot, relativePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Missing manifest file: ${relativePath}`);
    return null;
  }

  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

/**
 * Compares candidate version sources against the canonical package version.
 *
 * @param expectedVersion - Canonical semantic version string from `package.json`.
 * @param sources - List of manifest and module version values to inspect.
 * @returns Human-readable mismatch descriptions (empty when all sources match).
 */
export function findVersionMismatches(
  expectedVersion: string,
  sources: readonly VersionSource[]
): string[] {
  const mismatches: string[] = [];

  for (const source of sources) {
    if (source.version !== expectedVersion) {
      const actual = typeof source.version === 'string' && source.version.length > 0
        ? `"${source.version}"`
        : String(source.version);
      mismatches.push(`${source.label} (${actual} !== "${expectedVersion}")`);
    }
  }

  return mismatches;
}

function verifyVersionParity(): boolean {
  const pkg = readJsonFile<PackageJson>('package.json');
  const lock = readJsonFile<PackageLockJson>('package-lock.json');
  if (!pkg || !lock) {
    return false;
  }

  if (typeof pkg.version !== 'string' || pkg.version.trim().length === 0) {
    console.error('❌ Invalid or missing "version" field in package.json.');
    return false;
  }

  const rootLockEntry = lock.packages?.[''];
  const mismatches = findVersionMismatches(pkg.version, [
    { label: 'package-lock.json version', version: lock.version },
    { label: 'package-lock.json packages[""].version', version: rootLockEntry?.version },
    { label: 'src/index.ts VERSION', version: VERSION }
  ]);

  if (mismatches.length > 0) {
    for (const mismatch of mismatches) {
      console.error(`❌ Version mismatch in ${mismatch}`);
    }
    return false;
  }

  console.log(`\n✅ Version parity verified: ${pkg.version} (package.json, package-lock.json, src/index.ts)`);
  return true;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkTargetFile(label: string, target: string, rootDir: string): string | null {
  const resolvedRoot = path.resolve(rootDir);
  const fullPath = path.resolve(resolvedRoot, target);
  if (fullPath !== resolvedRoot && !fullPath.startsWith(`${resolvedRoot}${path.sep}`)) {
    return `Export target escapes package root for ${label}: ${target}`;
  }
  if (!fs.existsSync(fullPath)) {
    return `Missing export target for ${label}: ${target}`;
  }
  const stat = fs.statSync(fullPath);
  if (!stat.isFile() || stat.size === 0) {
    return `Empty or non-file export target for ${label}: ${target}`;
  }
  return null;
}

/**
 * Validates that top-level entry points (`main`, `module`, `types`) and every
 * subpath condition (`types`, `import`, `require`) in `package.json` exist on disk.
 *
 * @param pkg - Parsed `package.json` manifest object.
 * @param rootDir - Package root directory used to resolve target paths.
 * @returns List of human-readable export errors (empty when all targets exist).
 * @example
 * ```ts
 * findMissingExportTargets({
 *   exports: { '.': { types: './dist/index.d.ts', import: './dist/index.mjs', require: './dist/index.cjs' } }
 * });
 * ```
 */
export function findMissingExportTargets(
  pkg: PackageJson,
  rootDir: string = projectRoot
): string[] {
  const errors: string[] = [];

  for (const field of ['main', 'module', 'types'] as const) {
    const value = pkg[field];
    if (value === undefined) {
      continue;
    }
    if (typeof value !== 'string' || value.trim().length === 0) {
      errors.push(`Invalid "${field}" entry path in package.json.`);
      continue;
    }
    const issue = checkTargetFile(`"${field}"`, value, rootDir);
    if (issue) {
      errors.push(issue);
    }
  }

  if (!isPlainRecord(pkg.exports) || Object.keys(pkg.exports).length === 0) {
    errors.push('Missing or empty "exports" map in package.json.');
    return errors;
  }

  for (const [subpath, entry] of Object.entries(pkg.exports)) {
    if (!isPlainRecord(entry)) {
      errors.push(`Invalid export map entry for "${subpath}" in package.json.`);
      continue;
    }

    for (const cond of REQUIRED_EXPORT_CONDITIONS) {
      const condValue = Object.hasOwn(entry, cond) ? entry[cond] : undefined;
      if (typeof condValue !== 'string' || condValue.trim().length === 0) {
        errors.push(`Missing "${cond}" export target for "${subpath}" in package.json.`);
      }
    }

    for (const [cond, target] of Object.entries(entry)) {
      if (typeof target !== 'string' || target.trim().length === 0) {
        continue;
      }
      const issue = checkTargetFile(`"${subpath}" (${cond})`, target, rootDir);
      if (issue) {
        errors.push(issue);
      }
    }
  }

  return errors;
}

function verifyPackageExports(): boolean {
  const pkg = readJsonFile<PackageJson>('package.json');
  if (!pkg) {
    return false;
  }

  const missing = findMissingExportTargets(pkg, projectRoot);
  if (missing.length > 0) {
    for (const issue of missing) {
      console.error(`❌ ${issue}`);
    }
    return false;
  }

  console.log('✅ Package exports verified (all main/module/types and subpath exports exist on disk)');
  return true;
}

function findForbiddenSymbols(
  content: string,
  forbiddenStrings?: readonly string[]
): string[] {
  if (!forbiddenStrings) {
    return [];
  }
  return forbiddenStrings.filter((forbidden) => content.includes(forbidden));
}

function verifySingleBundle(spec: BundleSpec): boolean {
  const fullPath = path.join(projectRoot, spec.file);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Missing bundle file: ${spec.file}. Did you run "npm run build"?`);
    return false;
  }

  const content = fs.readFileSync(fullPath, 'utf8');
  const leaks = findForbiddenSymbols(content, spec.forbiddenStrings);
  for (const forbidden of leaks) {
    console.error(`❌ Dependency leak detected in ${spec.name}: found forbidden symbol "${forbidden}"`);
  }

  const rawKb = content.length / 1024;
  const minified = esbuild.transformSync(content, { minify: true }).code;
  const minifiedKb = minified.length / 1024;
  const gzipKb = zlib.gzipSync(minified).length / 1024;

  const overBudget = minifiedKb > spec.maxMinifiedKb;
  if (overBudget) {
    console.error(`❌ Size budget exceeded for ${spec.name}: ${minifiedKb.toFixed(2)} kB > ${spec.maxMinifiedKb} kB`);
  }

  const passed = leaks.length === 0 && !overBudget;
  const status = passed ? 'PASS' : 'FAILED';
  console.log(
    spec.name.padEnd(22) +
    `${rawKb.toFixed(2)} kB`.padStart(10) +
    `${minifiedKb.toFixed(2)} kB`.padStart(12) +
    `${gzipKb.toFixed(2)} kB`.padStart(10) +
    `< ${spec.maxMinifiedKb} kB`.padStart(10) +
    status.padStart(10)
  );

  return passed;
}

function verifyBundles(): boolean {
  let allPassed = true;

  console.log('\n📦 Verifying compiled bundle footprints and isolation budgets:\n');
  console.log(
    'Subpath'.padEnd(22) +
    'Raw'.padStart(10) +
    'Minified'.padStart(12) +
    'Gzip'.padStart(10) +
    'Budget'.padStart(10) +
    'Status'.padStart(10)
  );
  console.log('-'.repeat(74));

  for (const spec of BUNDLE_SPECS) {
    if (!verifySingleBundle(spec)) {
      allPassed = false;
    }
  }

  console.log('-'.repeat(74));
  return allPassed;
}

function main(): void {
  const versionOk = verifyVersionParity();
  const exportsOk = verifyPackageExports();
  const bundlesOk = verifyBundles();

  if (!versionOk || !exportsOk || !bundlesOk) {
    console.error('\n❌ Verification failed.\n');
    process.exit(1);
  }

  console.log('\n✅ All bundles and version manifests strictly satisfied verification.\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
