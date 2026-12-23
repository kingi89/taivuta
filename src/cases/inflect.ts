/**
 * Unified inflection entry point for Finnish proper nouns (persons, places, and nominals).
 *
 * @packageDocumentation
 */

import type {
  CaseName,
  GeneralPreference,
  GeneralPreferenceInput,
  GrammaticalCase,
  InflectOptions,
  InflectPersonOptions,
  LocalCaseType,
  PersonPreference,
  PlaceLocalCase
} from './types.ts';
import { inflectPerson } from '../person/inflect-person.ts';
import { isKnownPersonPreferenceId } from '../person/stem-person.ts';
import { inflectPlace, detectLocalCase, type InflectPlaceOptions } from '../place/inflect-place.ts';
import { fallbackString, isRecord, isValidCaseName, safeGet, sanitizeInput } from '../morphology/guards.ts';
import { classifyProperNoun } from './classify.ts';

/**
 * Option layers in `inflect()`:
 * - options (`InflectOptions` / `InflectPersonOptions`): full call-site configuration (`role`, `preference`, plus flattened params)
 * - preference (`GeneralPreference` / `PersonPreference`): `options.preference` input (preset ID, params object, `PreferenceOption`, or array)
 * - preference params (`PersonPreferenceParams`): the 6 concrete person flags (`gradation`, `sStem`, `tarStem`, `vocalicStemVariant`, `colon`, `harmony`), accepted flat on `options` or inside `options.preference`
 */
const BOOLEAN_PERSON_PARAM_KEYS = ['gradation', 'sStem', 'tarStem', 'colon'] as const;

function hasPersonPreferenceParams(record: object): boolean {
  if (BOOLEAN_PERSON_PARAM_KEYS.some((key) => typeof safeGet<unknown>(record, key) === 'boolean')) {
    return true;
  }
  const sStemVariant = safeGet<unknown>(record, 'sStemVariant');
  if (sStemVariant === 'kse' || sStemVariant === 'vieras' || sStemVariant === 'vocalic') {
    return true;
  }
  const variant = safeGet<unknown>(record, 'vocalicStemVariant');
  if (variant === 'nominative' || variant === 'inflected') {
    return true;
  }
  const harmony = safeGet<unknown>(record, 'harmony');
  return harmony === 'front' || harmony === 'back';
}

const PERSON_EXTERNAL_CASES: Readonly<Record<PlaceLocalCase, GrammaticalCase>> = {
  local: 'adessive',
  localFrom: 'ablative',
  localTo: 'allative'
};

const PERSON_INTERNAL_CASES: Readonly<Record<PlaceLocalCase, GrammaticalCase>> = {
  local: 'inessive',
  localFrom: 'elative',
  localTo: 'illative'
};

function isContextualLocalCase(targetCase: CaseName): targetCase is PlaceLocalCase {
  return targetCase === 'local' || targetCase === 'localFrom' || targetCase === 'localTo';
}

function mapLocalCaseForPerson(
  targetCase: PlaceLocalCase,
  localCase?: LocalCaseType
): GrammaticalCase {
  return localCase === 'in'
    ? PERSON_INTERNAL_CASES[targetCase]
    : PERSON_EXTERNAL_CASES[targetCase];
}

function shouldRouteLocalCaseToPerson(options: InflectOptions): boolean {
  const role = safeGet<unknown>(options, 'role');
  if (role === 'place') {
    return false;
  }
  if (role === 'person' || role === 'givenName' || role === 'surname') {
    return true;
  }
  return hasPersonOptions(options);
}

function toPreferenceItems(preference: GeneralPreference): readonly GeneralPreferenceInput[] {
  return Array.isArray(preference)
    ? preference
    : [preference as GeneralPreferenceInput];
}

/**
 * Extracts an explicit `localCase` override from a single preference entry.
 * Returns `null` when the entry does not specify a place local case.
 */
function extractLocalCaseFromItem(item: GeneralPreferenceInput): LocalCaseType | null {
  if (!isRecord(item)) {
    return null;
  }
  const directLocalCase = safeGet<unknown>(item, 'localCase');
  if (directLocalCase === 'in' || directLocalCase === 'on') {
    return directLocalCase;
  }
  const rawParams = safeGet<unknown>(item, 'params');
  if (isRecord(rawParams)) {
    const localCase = safeGet<unknown>(rawParams, 'localCase');
    if (localCase === 'in' || localCase === 'on') {
      return localCase;
    }
  }
  return null;
}

/**
 * Resolves the last-specified `localCase` across a single or array `GeneralPreference`.
 * Returns `null` when no place preference is present.
 */
function resolvePreferenceLocalCase(preference: GeneralPreference): LocalCaseType | null {
  let resolved: LocalCaseType | null = null;
  for (const item of toPreferenceItems(preference)) {
    const candidate = extractLocalCaseFromItem(item);
    if (candidate !== null) {
      resolved = candidate;
    }
  }
  return resolved;
}

function buildPlaceOptions(options: InflectOptions): InflectPlaceOptions {
  const localCaseOpt = safeGet<unknown>(options, 'localCase');
  if (localCaseOpt === 'in' || localCaseOpt === 'on') {
    return { localCase: localCaseOpt };
  }
  const pref = safeGet<GeneralPreference>(options, 'preference');
  if (pref !== undefined) {
    const localCase = resolvePreferenceLocalCase(pref);
    if (localCase !== null) {
      return { localCase };
    }
  }
  return {};
}

function isPersonPreferenceItem(item: GeneralPreferenceInput): boolean {
  if (typeof item === 'string') {
    return isKnownPersonPreferenceId(item);
  }
  if (!isRecord(item)) {
    return false;
  }
  const params = Object.hasOwn(item, 'params') ? item.params : item;
  if (!isRecord(params)) {
    return false;
  }
  return hasPersonPreferenceParams(params);
}

function hasPersonPreference(preference: GeneralPreference): boolean {
  return toPreferenceItems(preference).some(isPersonPreferenceItem);
}

function buildPersonOptions(options: InflectOptions): InflectPersonOptions {
  const base: InflectPersonOptions = {
    sStem: safeGet<InflectPersonOptions['sStem']>(options, 'sStem'),
    sStemVariant: safeGet<InflectPersonOptions['sStemVariant']>(options, 'sStemVariant'),
    tarStem: safeGet<InflectPersonOptions['tarStem']>(options, 'tarStem'),
    gradation: safeGet<InflectPersonOptions['gradation']>(options, 'gradation'),
    vocalicStemVariant: safeGet<InflectPersonOptions['vocalicStemVariant']>(options, 'vocalicStemVariant'),
    colon: safeGet<InflectPersonOptions['colon']>(options, 'colon'),
    harmony: safeGet<InflectPersonOptions['harmony']>(options, 'harmony'),
    preference: safeGet<PersonPreference>(options, 'preference')
  };
  const role = safeGet<unknown>(options, 'role');
  if (role === 'givenName' || role === 'surname' || role === 'auto') {
    return { ...base, role };
  }
  return base;
}

/**
 * Heuristically determines whether a proper noun represents a place or a person.
 *
 * Note: This is an educated heuristic based on structural markers, prefixes, nature formatives,
 * and local case conventions. It is not an absolute classifier; ambiguous names (such as surnames
 * with toponymic origins like "Karhuvaara" or "Ylä-Anttila") should specify an explicit role.
 *
 * @param name - The proper noun to inspect.
 * @returns The detected entity role ('place' or 'person').
 */
export function detectEntityRole(name: string): 'person' | 'place' {
  const trimmed = sanitizeInput(name);
  if (!trimmed) {
    return 'person';
  }
  return classifyProperNoun(trimmed, detectLocalCase(trimmed));
}

function hasPersonOptions(options: InflectOptions): boolean {
  const pref = safeGet<GeneralPreference>(options, 'preference');
  return (pref !== undefined && hasPersonPreference(pref)) || hasPersonPreferenceParams(options);
}

function hasPlaceOptions(options: InflectOptions): boolean {
  const localCaseOpt = safeGet<unknown>(options, 'localCase');
  if (localCaseOpt === 'in' || localCaseOpt === 'on') {
    return true;
  }
  const pref = safeGet<GeneralPreference>(options, 'preference');
  return pref !== undefined && resolvePreferenceLocalCase(pref) !== null;
}

function resolveEntityRole(name: string, options: InflectOptions): 'person' | 'place' {
  const role = safeGet<unknown>(options, 'role');
  if (role === 'place') {
    return 'place';
  }
  if (role === 'person' || role === 'givenName' || role === 'surname') {
    return 'person';
  }
  if (hasPersonOptions(options)) {
    return 'person';
  }
  if (hasPlaceOptions(options)) {
    return 'place';
  }
  return detectEntityRole(name);
}

/**
 * Inflects any Finnish proper noun (person or place) into the specified grammatical or local case.
 *
 * Unannotated `'local'`/`'localFrom'`/`'localTo'` calls apply place rules. When combined with an
 * explicit person `role` (`'person'`, `'givenName'`, `'surname'`) or person-specific options or
 * preferences, they route to `inflectPerson()` using external cases (`'adessive'`, `'ablative'`,
 * `'allative'`), or internal cases when `{ localCase: 'in' }` is also passed.
 *
 * @param name - The proper noun to inflect (e.g. "Matti", "Virtanen", "Helsinki", "Tampere").
 * @param targetCase - The target case name (e.g. "genitive", "partitive", "local", "localTo").
 * @param options - Configuration options controlling role, local case, or morphological parameters.
 * @returns The inflected name string.
 *
 * @example
 * ```ts
 * inflect("Matti", "genitive");         // "Matin"
 * inflect("Virtanen", "partitive");     // "Virtasta"
 * inflect("Tampere", "local");          // "Tampereella"
 * inflect("Helsinki", "localTo");       // "Helsinkiin"
 * ```
 */
export function inflect(
  name: string,
  targetCase: CaseName,
  options: InflectOptions = {}
): string {
  const trimmed = sanitizeInput(name);
  if (!trimmed) {
    return fallbackString(name);
  }
  if (!isValidCaseName(targetCase) || targetCase === 'nominative') {
    return trimmed;
  }

  const safeOptions: InflectOptions = isRecord(options) ? options : {};
  const placeOptions = buildPlaceOptions(safeOptions);
  if (isContextualLocalCase(targetCase)) {
    if (shouldRouteLocalCaseToPerson(safeOptions)) {
      const personCase = mapLocalCaseForPerson(targetCase, placeOptions.localCase);
      return inflectPerson(trimmed, personCase, buildPersonOptions(safeOptions));
    }
    return inflectPlace(trimmed, targetCase, placeOptions);
  }

  const role = resolveEntityRole(trimmed, safeOptions);
  if (role === 'place') {
    return inflectPlace(trimmed, targetCase, placeOptions);
  }

  return inflectPerson(trimmed, targetCase as GrammaticalCase, buildPersonOptions(safeOptions));
}
