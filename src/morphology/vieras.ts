/**
 * Internal helpers for Kotus Type 41 (*vieras*) `-as/-äs` personal names.
 *
 * Kept outside `src/morphology/index.ts` so `taivuta/preferences` can share
 * Type 41 defaults and reverse consonant gradation without pulling in `analyzeStem`.
 *
 * @packageDocumentation
 */

import { safeGet } from './guards.ts';

const VIERAS_DEFAULT_REGEX = /^(?:armas|uuras)$/i;

const QUALITATIVE_REVERSE_CLUSTERS: Readonly<Record<string, string>> = {
  ng: 'nk',
  mm: 'mp',
  ll: 'lt',
  rr: 'rt',
  nn: 'nt',
  hd: 'ht'
};

/**
 * Applies Kotus Type 41 reverse consonant gradation (weak -> strong grade)
 * to the stem prefix preceding `-as/-äs` (e.g. `Luuk` -> `Luukk`, `Puhd` -> `Puht`).
 */
function strengthenType41Prefix(prefix: string): string {
  const clusterMatch = /([aeiouyäö])(ng|mm|ll|rr|nn|hd)$/i.exec(prefix);
  if (clusterMatch) {
    const vowel = clusterMatch[1] ?? '';
    const cluster = clusterMatch[2] ?? '';
    const strong = safeGet<string>(QUALITATIVE_REVERSE_CLUSTERS, cluster.toLowerCase()) ?? cluster;
    return `${prefix.slice(0, clusterMatch.index)}${vowel}${strong}`;
  }

  const dMatch = /([aeiouyäö])d$/i.exec(prefix);
  if (dMatch) {
    return `${prefix.slice(0, dMatch.index)}${dMatch[1] ?? ''}t`;
  }

  // Quantitative reverse gradation for single stops after vowels or liquids/nasals
  // (protects sk, st, tk, hk, and existing geminates kk/pp/tt).
  const stopMatch = /([aeiouyäölnrm])([kpt])$/i.exec(prefix);
  if (stopMatch) {
    const lead = stopMatch[1] ?? '';
    const stop = stopMatch[2] ?? '';
    return `${prefix.slice(0, stopMatch.index)}${lead}${stop}${stop.toLowerCase()}`;
  }

  return prefix;
}

/**
 * Checks whether a personal name defaults to Kotus Type 41 (*vieras*) declension.
 *
 * @internal
 */
export function isVierasDefaultName(name: string): boolean {
  return VIERAS_DEFAULT_REGEX.test(name);
}

/**
 * Builds the strong long-vowel Kotus Type 41 stem for an `-as/-äs` name
 * (e.g. `Tuomas` -> `Tuomaa`, `Luukas` -> `Luukkaa`, `Armas` -> `Armaa`).
 *
 * @internal
 */
export function buildVierasStem(name: string): string {
  if (!/[aä]s$/i.test(name)) {
    return name;
  }
  const prefix = name.slice(0, -2);
  const vowel = name.slice(-2, -1);
  return `${strengthenType41Prefix(prefix)}${vowel}${vowel.toLowerCase()}`;
}
