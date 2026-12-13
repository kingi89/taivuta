/**
 * Consonant gradation (astevaihtelu) for Finnish proper nouns.
 *
 * Consonant gradation is a phonological process where stop consonants (k, p, t)
 * alternate between a strong grade (typically in open syllables) and a weak grade
 * (in closed syllables formed by case endings like genitive -n, inessive -ssa, etc.).
 *
 * Kotus Guideline:
 * - Quantitative gradation (kk -> k, pp -> p, tt -> t) applies almost universally
 *   to both native names and assimilated place names (e.g. Matti -> Matin, Pekka -> Pekan).
 * - Qualitative gradation (e.g. t -> d, nk -> ng, k -> loss) applies regularly to
 *   place names and traditional nouns (Turku -> Turun, Hanko -> Hangossa, Lieto -> Liedossa),
 *   but modern Finnish given names generally resist single k/p gradation (Aki -> Akin,
 *   Riku -> Rikun, Niko -> Nikon, Mika -> Mikan).
 *
 * @packageDocumentation
 */

import { fallbackString, isRecord, safeGet, sanitizeInput } from './guards.ts';

/**
 * Options controlling how consonant gradation is applied.
 */
export interface GradationOptions {
  /**
   * If true, only quantitative gradation (kk->k, pp->p, tt->t) is applied.
   * Qualitative gradation (t->d, nk->ng, etc.) will be skipped.
   */
  readonly doubleOnly?: boolean;
  /**
   * If true, Kotus type 9 intervocalic single-k loss (k -> Ø) across diphthongs
   * (e.g. Taika -> Taian) is applied. Modern given names and place names resist single k-loss.
   */
  readonly singleKLoss?: boolean;
}

/**
 * Applies quantitative gradation to shorten geminate stops at the syllable boundary.
 *
 * Kotus Guideline:
 * Trisyllabic names ending in -tteri, -pperi, -kkeri (e.g. Valtteri, Petteri)
 * resist consonant gradation (Valtteri -> Valtterin, Petteri -> Petterin).
 *
 * @param stem - The noun stem ending in a vowel.
 * @returns The stem with geminate consonants weakened.
 */
function weakenGeminates(stem: string): string {
  if (/(?:tteri|pperi|kkeri)$/i.test(stem)) {
    return stem;
  }

  // Shorten final-syllable geminate stops (kk->k, pp->p, tt->t, gg->g, bb->b) and weaken ht->hd
  // (e.g. Ahti -> Ahdin, Lehto -> Lehdon).
  return stem
    .replace(/([kptgb])\1([aeiouyäö])$/i, '$1$2')
    .replace(/([aeiouyäö])ht([aeiouyäö])$/i, '$1hd$2');
}

const CLUSTER_GRADATION: Readonly<Record<string, string>> = {
  nk: 'ng',
  mp: 'mm',
  lt: 'll',
  rt: 'rr',
  nt: 'nn'
};

/**
 * Applies qualitative gradation to nasal/liquid clusters and single stops at the stem-final syllable boundary.
 *
 * Kotus: Qualitative gradation occurs in place names and certain traditional stems
 * (e.g. Hanko -> Hangon, Sampo -> Sammon, Lieto -> Liedon, Turku -> Turun).
 * Note: Consonant gradation strictly applies to the onset of the final syllable of the stem.
 * Earlier syllables in polysyllabic words (e.g. Tampere, Lempäälä, Helsinki) never grade across intervening syllables.
 * Single stop weakening (t -> d, k -> loss) only applies to original single stops,
 * never to single stops resulting from geminate reduction (tt -> t, kk -> k).
 *
 * @param stem - The noun stem ending in a vowel.
 * @param original - The original word before geminate weakening.
 * @returns The stem with qualitative consonant clusters weakened.
 */
function weakenQualitative(stem: string, original: string, singleKLoss = false): string {
  let result = stem;

  // Clusters with geminate stops (nkk, mpp, ltt, rtt, ntt) only weaken to single stop
  // (e.g. Antti -> Antin, Kerttu -> Kertun, Pankki -> Pankin). Qualitative gradation
  // applies only when the cluster was originally a single stop (Hanko -> Hangon, Parta -> Parran).
  if (!/(?:nkk|mpp|ltt|rtt|ntt)[aeiouyäö]$/i.test(original)) {
    result = result.replace(
      /([aeiouyäö])(nk|mp|lt|rt|nt)(?=[aeiouyäö]$)/i,
      (_, precedingVowel: string, cluster: string) =>
        `${precedingVowel}${safeGet<string>(CLUSTER_GRADATION, cluster.toLowerCase()) ?? cluster}`
    );
  }

  // Single t -> d between vowels only if the original did not have a stem-final geminate tt
  if (!/tt[aeiouyäö]$/i.test(original)) {
    result = result.replace(/([aeiouyäö])t([aeiouyäö])$/i, '$1d$2');
  }

  // Single k after vowel and liquid only if the original did not have a stem-final geminate kk.
  // Kotus type 9 intervocalic single k-loss (k -> Ø) across diphthongs ending in -a/-ä (e.g. Taika -> Taian)
  // applies when singleKLoss is explicitly enabled (word-derived given names). Place names (Jamaika)
  // and modern given names ending in single vowels (Aki, Mika, Riku, Reko, Jouko) resist k-loss.
  if (!/kk[aeiouyäö]$/i.test(original)) {
    result = result.replace(/([aeiouyäö][rl])k([aeiouyäö])$/i, '$1$2');
    if (singleKLoss) {
      result = result.replace(/(ai|ei|au|eu|ui|yi|äi|öi|ou|ey|iy|äy|öy)k([aä])$/i, '$1$2');
    }
  }

  return result;
}

/**
 * Weakens the consonants of a stem according to Finnish consonant gradation rules.
 *
 * @param word - The word or stem in its strong grade (e.g. "Pekka", "Turku", "Matti").
 * @param options - Configuration options controlling whether qualitative gradation applies.
 * @returns The weakened stem.
 *
 * @example
 * ```ts
 * weakenConsonants("Pekka"); // "Peka"
 * weakenConsonants("Matti"); // "Mati"
 * weakenConsonants("Hanko"); // "Hango"
 * weakenConsonants("Aki", { doubleOnly: true }); // "Aki" (resists gradation)
 * ```
 */
export function weakenConsonants(word: string, options: GradationOptions = {}): string {
  const trimmed = sanitizeInput(word);
  if (!trimmed) {
    return fallbackString(word);
  }
  if (trimmed.length < 2) {
    return trimmed;
  }

  const safeOptions: GradationOptions = isRecord(options) ? options : {};
  // Always apply quantitative gradation (geminate stops)
  let result = weakenGeminates(trimmed);

  // Apply qualitative gradation unless caller requested doubleOnly
  const doubleOnly = safeGet<unknown>(safeOptions, 'doubleOnly') === true;
  const singleKLoss = safeGet<unknown>(safeOptions, 'singleKLoss') === true;
  if (!doubleOnly) {
    result = weakenQualitative(result, trimmed, singleKLoss);
  }

  return result;
}
