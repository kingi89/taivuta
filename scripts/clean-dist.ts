/**
 * Synchronous pre-build cleanup for the compiled `dist/` directory.
 *
 * `tsup.config.ts` runs multiple build configurations in parallel (ESM/CJS/DTS
 * plus browser IIFE bundles). Cleaning `dist/` once before invoking `tsup`
 * (with `clean: false` on every `tsup` config) eliminates concurrent deletion
 * races that can wipe freshly emitted `.d.ts` or bundle artifacts under load.
 *
 * @packageDocumentation
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultProjectRoot = path.resolve(__dirname, '..');

/**
 * Synchronously removes the `dist/` output directory under `rootDir` if present.
 *
 * @param rootDir - Repository root directory whose `dist/` folder should be cleared.
 * @returns Nothing (`void`).
 * @example
 * ```ts
 * cleanDist();
 * ```
 */
export function cleanDist(rootDir: string = defaultProjectRoot): void {
  fs.rmSync(path.join(rootDir, 'dist'), { recursive: true, force: true });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  cleanDist();
}
