/**
 * Canonical morphological stem paradigm generator for Finnish person names.
 *
 * Constructs StemParadigm models for given names, surnames, foreign names,
 * and traditional names.
 *
 * @packageDocumentation
 */

import { fallbackString, isRecord, safeGet, sanitizeInput } from '../morphology/guards.ts';
import { createStemParadigm, type StemParadigm } from '../morphology/paradigm.ts';
import { harmonize } from '../morphology/vowels.ts';
import { weakenConsonants } from '../morphology/gradation.ts';
import { matchNatureNoun } from '../morphology/nature-nouns.ts';
import { analyzeStem, type AnalyzedStem } from '../morphology/stem.ts';
import type { InflectPersonOptions } from '../cases/types.ts';

/**
 * Traditional Finnish given names that conventionally undergo qualitative gradation
 * (e.g. Sampo -> Sammon, Satu -> Sadun) according to Kotus guidelines.
 */
const TRADITIONAL_QUALITATIVE_GIVEN_NAMES: ReadonlySet<string> = new Set([
  'sampo',
  'satu'
]);

/**
 * Typographic apostrophe (U+2019), used instead of ASCII U+0027 for Finnish
 * inflectional apostrophes (standard orthography; also avoids synthesizing
 * ASCII single-quote delimiters into clean inputs).
 */
const TYPOGRAPHIC_APOSTROPHE = '\u2019';

function resolveSpecialAnalyzedParadigm(
  name: string,
  analyzed: AnalyzedStem
): StemParadigm | null {
  if (analyzed.isNen) {
    const base = analyzed.nominative.slice(0, -3);
    return createStemParadigm(name, {
      strong: analyzed.stem,
      weak: analyzed.stem,
      partitive: base + harmonize('sta', name),
      illative: analyzed.stem + 'en'
    });
  }

  if (analyzed.isSStem || analyzed.isTarStem || analyzed.isVierasStem) {
    const illative = analyzed.isVierasStem ? `${analyzed.stem}seen` : `${analyzed.stem}en`;
    return createStemParadigm(name, {
      strong: analyzed.stem,
      weak: analyzed.stem,
      partitive: analyzed.nominative + harmonize('ta', name),
      illative
    });
  }

  if (analyzed.linkingVowel) {
    if (analyzed.needsApostrophe) {
      const illativeSuffix = name.toLowerCase().endsWith('j')
        ? 'hin'
        : harmonize('hon', name);
      return createStemParadigm(name, {
        strong: `${name}${TYPOGRAPHIC_APOSTROPHE}`,
        weak: `${name}${TYPOGRAPHIC_APOSTROPHE}`,
        partitive: `${name}${TYPOGRAPHIC_APOSTROPHE}${harmonize('ta', name)}`,
        illative: `${name}${TYPOGRAPHIC_APOSTROPHE}${illativeSuffix}`
      });
    }

    const stem = `${analyzed.stem}${analyzed.linkingVowel}`;
    return createStemParadigm(name, {
      strong: stem,
      weak: stem,
      partitive: `${stem}${harmonize('a', name)}`,
      illative: `${stem}in`
    });
  }

  return null;
}

function resolveVocalicPartitiveSuffix(name: string): string {
  if (/(?:io|iö)$/i.test(name)) {
    return harmonize('ta', name);
  }
  return harmonize('a', name);
}

const STRING_PREFERENCE_OVERRIDES: Record<string, Partial<InflectPersonOptions>> = {
  'no-gradation': { gradation: false },
  gradation: { gradation: true },
  's-stem': { sStemVariant: 'kse' },
  vieras: { sStemVariant: 'vieras' },
  vocalic: { sStemVariant: 'vocalic', tarStem: false },
  'tar-stem': { tarStem: true },
  'tar-vocalic': { tarStem: false },
  nominative: { vocalicStemVariant: 'nominative' },
  inflected: { vocalicStemVariant: 'inflected' },
  acronym: { colon: true },
  word: { colon: false },
  'harmony-back': { harmony: 'back' },
  'harmony-front': { harmony: 'front' }
};

const BOOLEAN_PREF_KEYS = ['gradation', 'tarStem', 'colon'] as const;

/**
 * Checks whether a string identifier corresponds to a built-in person preference preset.
 *
 * @param id - Candidate preference identifier string.
 * @returns True if `id` is a recognized built-in person preference key; otherwise false.
 *
 * @example
 * ```ts
 * isKnownPersonPreferenceId('no-gradation'); // true
 * isKnownPersonPreferenceId('toString');     // false
 * ```
 */
export function isKnownPersonPreferenceId(id: string): boolean {
  return Object.hasOwn(STRING_PREFERENCE_OVERRIDES, id);
}

function extractSStemVariant(source: Record<string, unknown>): InflectPersonOptions['sStemVariant'] {
  const sStemVariant = safeGet<unknown>(source, 'sStemVariant');
  if (sStemVariant === 'kse' || sStemVariant === 'vieras' || sStemVariant === 'vocalic') {
    return sStemVariant;
  }
  const legacySStem = safeGet<unknown>(source, 'sStem');
  return typeof legacySStem === 'boolean' ? (legacySStem ? 'kse' : 'vocalic') : undefined;
}

function extractPersonPrefParams(source: Record<string, unknown>): Partial<InflectPersonOptions> {
  const result: { -readonly [K in keyof InflectPersonOptions]?: InflectPersonOptions[K] } = {};
  for (const key of BOOLEAN_PREF_KEYS) {
    const val = safeGet<unknown>(source, key);
    if (typeof val === 'boolean') {
      result[key] = val;
    }
  }
  const sStemVariant = extractSStemVariant(source);
  if (sStemVariant) {
    result.sStemVariant = sStemVariant;
  }
  const variant = safeGet<unknown>(source, 'vocalicStemVariant');
  if (variant === 'nominative' || variant === 'inflected') {
    result.vocalicStemVariant = variant;
  }
  const harmony = safeGet<unknown>(source, 'harmony');
  if (harmony === 'front' || harmony === 'back') {
    result.harmony = harmony;
  }
  return result;
}

function normalizeSinglePreference(item: unknown): Partial<InflectPersonOptions> {
  if (typeof item === 'string') {
    return safeGet(STRING_PREFERENCE_OVERRIDES, item) ?? {};
  }
  if (isRecord(item)) {
    const rawParams = safeGet<unknown>(item, 'params');
    const source = isRecord(rawParams) ? rawParams : item;
    return extractPersonPrefParams(source);
  }
  return {};
}

/**
 * Resolves preference option IDs, parameter objects, arrays of options, or PreferenceOption instances
 * into concrete InflectPersonOptions.
 *
 * Mutual exclusivity: When contradictory options are passed (e.g. `['gradation', 'no-gradation']`),
 * latter-wins precedence is applied deterministically.
 *
 * @param options - Input person inflection options containing an optional preference.
 * @returns Concrete InflectPersonOptions with normalized preference overrides.
 */
export function resolvePersonPreference(options: InflectPersonOptions = {}): InflectPersonOptions {
  if (!isRecord(options)) {
    return {};
  }
  const pref = safeGet<unknown>(options, 'preference');
  if (!pref) {
    return { ...options };
  }

  if (Array.isArray(pref)) {
    let merged = { ...options };
    for (const item of pref) {
      merged = { ...merged, ...normalizeSinglePreference(item) };
    }
    return merged;
  }

  return { ...options, ...normalizeSinglePreference(pref) };
}

function resolveWeakVocalicStem(name: string, options?: InflectPersonOptions): string {
  const gradation = safeGet<unknown>(options, 'gradation');
  if (gradation === false) {
    return name;
  }
  const role = safeGet<unknown>(options, 'role');
  // Kotus: Surnames ending in -la/-lä resist consonant gradation (Mattila -> Mattilan)
  if (role === 'surname' && /(?:la|lä)$/i.test(name)) {
    return name;
  }

  const isGiven = role !== 'surname';
  const allowsQualitative = gradation === true || TRADITIONAL_QUALITATIVE_GIVEN_NAMES.has(name.toLowerCase());
  return weakenConsonants(name, {
    doubleOnly: isGiven && !allowsQualitative,
    singleKLoss: allowsQualitative
  });
}

function resolveVocalicPersonParadigm(
  name: string,
  options?: InflectPersonOptions
): StemParadigm {
  const weakStem = resolveWeakVocalicStem(name, options);
  const partitiveSuffix = resolveVocalicPartitiveSuffix(name);
  const lastChar = name.slice(-1);

  return createStemParadigm(name, {
    strong: name,
    weak: weakStem,
    partitive: `${name}${partitiveSuffix}`,
    illative: `${name}${lastChar}n`
  });
}

const GIVEN_NAME_NATURE_SUFFIX_REGEX = /(?:tuuli|meri|pilvi|helmi|suvi|lumi|sini)$/i;

function shouldMatchNatureNoun(name: string, options: InflectPersonOptions): boolean {
  const variant = safeGet<unknown>(options, 'vocalicStemVariant');
  const role = safeGet<unknown>(options, 'role');
  if (variant === 'inflected' || role === 'surname') {
    return true;
  }
  if (variant === 'nominative' || role === 'givenName') {
    return false;
  }
  return !GIVEN_NAME_NATURE_SUFFIX_REGEX.test(name);
}

/**
 * Builds the canonical morphological StemParadigm for a Finnish person name.
 *
 * @param name - Nominative person name (given name, surname, or foreign name).
 * @param options - Optional configuration options controlling role, s-stem, or gradation.
 * @returns Fully constructed StemParadigm.
 *
 * @example
 * ```ts
 * const p = getPersonParadigm("Matti");
 * assembleCase(p, "genitive"); // "Matin"
 *
 * const virtanen = getPersonParadigm("Virtanen");
 * assembleCase(virtanen, "partitive"); // "Virtasta"
 * ```
 */
export function getPersonParadigm(
  name: string,
  options: InflectPersonOptions = {}
): StemParadigm {
  const trimmed = sanitizeInput(name);
  if (!trimmed) {
    const fb = fallbackString(name);
    return createStemParadigm(fb, { strong: fb, weak: fb, partitive: fb, illative: fb });
  }

  const effectiveOptions = resolvePersonPreference(options);

  if (shouldMatchNatureNoun(trimmed, effectiveOptions)) {
    const nature = matchNatureNoun(trimmed);
    if (nature) {
      return nature;
    }
  }

  const analyzed = analyzeStem(trimmed, effectiveOptions);
  return (
    resolveSpecialAnalyzedParadigm(trimmed, analyzed) ??
    resolveVocalicPersonParadigm(trimmed, effectiveOptions)
  );
}
