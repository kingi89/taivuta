/**
 * Canonical case suffix assembler for Finnish nominal paradigms.
 *
 * Assembles the 11 primary Finnish grammatical cases supported by the library
 * (nominative, genitive, partitive, inessive, elative, illative, adessive, ablative,
 * allative, essive, translative) as well as contextual spatial cases (local, localFrom, localTo)
 * by attaching harmonized suffixes to the canonical strong or weak vocalic stems.
 *
 * Note: While standard Finnish has 15 noun cases, marginal cases (abessive, comitative,
 * instructive) are intentionally omitted due to their negligible utility in proper noun inflection.
 *
 * @packageDocumentation
 */

import { asString, CASE_SUFFIXES, isRecord, isValidCaseName, MAX_INPUT_LENGTH, safeGet } from './guards.ts';
import { applyHarmony } from './vowels.ts';
import type { StemParadigm } from './paradigm.ts';
import type { CaseName, LocalCaseType, PlaceLocalCase } from '../cases/types.ts';

/**
 * Options controlling suffix assembly.
 */
export interface AssembleCaseOptions {
  /** Explicit override for contextual local case preference ('in' vs 'on') */
  readonly localCase?: LocalCaseType;
}

function isContextualCase(caseName: string): caseName is PlaceLocalCase {
  return caseName === 'local' || caseName === 'localFrom' || caseName === 'localTo';
}

function resolveContextualCase(
  targetCase: PlaceLocalCase,
  spatialCase: LocalCaseType
): CaseName {
  if (targetCase === 'local') {
    return spatialCase === 'on' ? 'adessive' : 'inessive';
  }
  if (targetCase === 'localFrom') {
    return spatialCase === 'on' ? 'ablative' : 'elative';
  }
  return spatialCase === 'on' ? 'allative' : 'illative';
}

function buildContextualCase(
  targetCase: PlaceLocalCase,
  paradigm: StemParadigm,
  options: AssembleCaseOptions
): string {
  const override = safeGet<unknown>(options, 'localCase');
  const defaultSpatial = safeGet<unknown>(paradigm, 'defaultSpatialCase') === 'on' ? 'on' : 'in';
  const pref: LocalCaseType =
    override === 'in' || override === 'on'
      ? override
      : defaultSpatial;
  const concreteCase = resolveContextualCase(targetCase, pref);
  return assembleCase(paradigm, concreteCase, options);
}

function buildStandardCase(
  paradigm: StemParadigm,
  targetCase: string
): string {
  const rawSuffix = safeGet<string>(CASE_SUFFIXES, targetCase);
  if (!rawSuffix) {
    return paradigm.nominative;
  }

  const suffix = safeGet<unknown>(paradigm, 'vowelHarmony') === 'front'
    ? applyHarmony(rawSuffix, 'front')
    : rawSuffix;
  const stem = safeGet<unknown>(paradigm, targetCase === 'essive' ? 'strongVocalicStem' : 'weakVocalicStem');
  if (typeof stem !== 'string') {
    return paradigm.nominative;
  }

  return `${stem}${suffix}`;
}

function resolveSpecialCase(paradigm: StemParadigm, targetCase: CaseName): string | null {
  const nom = paradigm.nominative;
  if (targetCase === 'genitive') {
    const weak = safeGet<unknown>(paradigm, 'weakVocalicStem');
    return asString(safeGet<unknown>(paradigm, 'genitive')) || (typeof weak === 'string' ? `${weak}n` : nom);
  }
  if (targetCase === 'partitive') {
    return asString(safeGet<unknown>(paradigm, 'partitive')) || nom;
  }
  if (targetCase === 'illative') {
    return asString(safeGet<unknown>(paradigm, 'illative')) || nom;
  }
  return null;
}

function getValidNominative(paradigm: unknown): string | null {
  if (!isRecord(paradigm)) {
    return null;
  }
  const nom = safeGet<unknown>(paradigm, 'nominative');
  return typeof nom === 'string' && nom.length > 0 ? nom : null;
}

/**
 * Assembles the requested grammatical or contextual local case for a given StemParadigm.
 *
 * @param paradigm - Canonical morphological paradigm of the proper noun.
 * @param targetCase - Requested grammatical or contextual case.
 * @param options - Configuration options such as local case preference overrides.
 * @returns Fully inflected word string.
 *
 * @example
 * ```ts
 * const p = createStemParadigm('Matti', { strong: 'Matti', weak: 'Mati', partitive: 'Mattia', illative: 'Mattiin' });
 * assembleCase(p, 'genitive'); // "Matin"
 * assembleCase(p, 'inessive'); // "Matissa"
 * assembleCase(p, 'essive');   // "Mattina"
 * ```
 */
export function assembleCase(
  paradigm: StemParadigm,
  targetCase: CaseName,
  options: AssembleCaseOptions = {}
): string {
  const nominative = getValidNominative(paradigm);
  if (!nominative) {
    return '';
  }
  if (nominative.length > MAX_INPUT_LENGTH || !isValidCaseName(targetCase) || targetCase === 'nominative') {
    return nominative;
  }

  const special = resolveSpecialCase(paradigm, targetCase);
  if (special) {
    return special;
  }

  const safeOptions: AssembleCaseOptions = isRecord(options) ? options : {};
  if (isContextualCase(targetCase)) {
    return buildContextualCase(targetCase, paradigm, safeOptions);
  }

  return buildStandardCase(paradigm, targetCase);
}
