/**
 * Declension paradigms for Finnish surnames and toponyms derived from ancient nature nouns.
 *
 * Many Finnish surnames and place names originated directly from ancient nature nouns
 * (e.g. Niemi, Koski, Mäki, Saari, Salmi, Nurmi, Lahti, Järvi, Joki, Vesi).
 * Both surnames and toponyms share identical nominal stems, vowel changes, and gradation rules.
 *
 * Scope & Boundaries:
 * - In scope: Finnish family names (surnames) and toponymic place names ending in ancient nature nouns.
 * - Out of scope: Finnish given names (first names, e.g. Sari, Kari, Aki, Suvi, or Meri when used as
 *   a first name). First names follow modern vocalic nominal inflection and resist qualitative
 *   gradation in the person module (e.g. Sari -> Sarin, not *Saaren).
 *
 * @packageDocumentation
 */

import { asString, fallbackString, safeGet, sanitizeInput } from './guards.ts';
import { getVowelHarmony, type VowelHarmony } from './vowels.ts';
import { createStemParadigm, type StemParadigm } from './paradigm.ts';
import { assembleCase } from './assembler.ts';
import type { GrammaticalCase, LocalCaseType } from '../cases/types.ts';

/**
 * Descriptor rule for inflecting a nature noun suffix.
 *
 * @internal
 * @deprecated Since v0.5.0. Internal implementation detail; will be removed from `taivuta/morphology` exports in v0.6.0.
 */
export interface NatureNounRule {
  /** Suffix in lowercase (e.g. 'järvi', 'lahti', 'mäki') */
  readonly suffix: string;
  /** Weak stem suffix (e.g. 'järve', 'lahde', 'mäe') */
  readonly weak: string;
  /** Strong stem suffix (e.g. 'järve', 'lahte', 'mäke') */
  readonly strong: string;
  /** Complete partitive suffix (e.g. 'järveä', 'lahtea', 'mäkeä') */
  readonly partitive: string;
  /** Complete illative suffix (e.g. 'järveen', 'lahteen', 'mäkeen') */
  readonly illative: string;
  /** Vowel harmony class of the suffix */
  readonly harmony: VowelHarmony;
  /** Default spatial case preference ('in' vs 'on') */
  readonly defaultSpatialCase: LocalCaseType;
}

type RawNatureNounTuple = readonly [
  suffix: string,
  isExternal: 0 | 1,
  weak?: string,
  partitive?: string,
  strong?: string,
  illative?: string
];

/**
 * Compact tuple table expanded at module load into `NATURE_NOUN_RULES` to minimize bundle size.
 *
 * Positional fields: `[suffix, isExternal, weak?, partitive?, strong?, illative?]`
 * - `isExternal`: `1` = external spatial case (`'on'`, -lla/-llä), `0` = internal (`'in'`, -ssa/-ssä).
 *   Uses numeric flags (`0`/`1`) instead of repeated string/boolean literals to save minified bytes.
 * - Omitted trailing fields or `''` placeholders (used instead of sparse array holes) derive defaults:
 *   - `harmony`: derived via `getVowelHarmony(suffix)`
 *   - `strong`: `suffix` with trailing `-i` replaced by `-e` (otherwise `suffix` unchanged)
 *   - `weak`: defaults to `strong` (override only when consonant gradation applies)
 *   - `partitive`: `strong` + `'ä'`/`'a'` per vowel harmony (override for consonant-stem/irregular forms)
 *   - `illative`: `strong` + final vowel of `strong` + `'n'` (override for `-seen`/`-hon` stems)
 * - Override slots are ordered by frequency (`weak`, `partitive`, `strong`, `illative`) so most rows
 *   terminate after 2–4 elements without trailing placeholders.
 */
const RAW_NATURE_NOUN_RULES: readonly RawNatureNounTuple[] = [
  ['järvi', 1],
  ['joki', 1, 'joe'],
  ['mäki', 1, 'mäe'],
  ['vesi', 1, 'vede', 'vettä', 'vete'],
  ['saari', 1, '', 'saarta'],
  ['koski', 1],
  ['salmi', 1],
  ['niemi', 1],
  ['lahti', 0, 'lahde'],
  ['nurmi', 0],
  ['meri', 0, '', 'merta'],
  ['vuori', 1, '', 'vuorta'],
  ['laine', 0, 'lainee', 'lainetta', 'lainee', 'laineeseen'],
  ['rinne', 0, 'rintee', 'rinnettä', 'rintee', 'rinteeseen'],
  ['harju', 1],
  ['kangas', 1, 'kankaa', 'kangasta', 'kankaa', 'kankaaseen'],
  ['suo', 1, '', 'suota', '', 'suohon'],
  ['lampi', 1, 'lamme'],
  ['nummi', 1],
  ['ranta', 0, 'ranna'],
  ['tuuli', 0, '', 'tuulta'],
  ['pilvi', 0],
  ['lumi', 0, '', 'lunta'],
  ['helmi', 0],
  ['suvi', 0],
  ['sini', 0]
];

function expandNatureNounRule([
  suffix,
  isExternal,
  rawWeak,
  rawPartitive,
  rawStrong,
  rawIllative
]: RawNatureNounTuple): NatureNounRule {
  const harmony = getVowelHarmony(suffix);
  const strong = rawStrong || (suffix.endsWith('i') ? `${suffix.slice(0, -1)}e` : suffix);
  const weak = rawWeak || strong;
  const partitive = rawPartitive || `${strong}${harmony === 'front' ? 'ä' : 'a'}`;
  const illative = rawIllative || `${strong}${strong.slice(-1)}n`;
  return Object.freeze({
    suffix,
    weak,
    strong,
    partitive,
    illative,
    harmony,
    defaultSpatialCase: isExternal ? 'on' : 'in'
  });
}

/**
 * Universal registry of ancient Finnish nature nouns and landscape formatives.
 *
 * @internal
 * @deprecated Since v0.5.0. Internal implementation detail; use `matchNatureNoun()`, `matchNatureNounSurname()`, or `inflectNatureNounSurname()` instead. Will be removed from `taivuta/morphology` exports in v0.6.0.
 */
export const NATURE_NOUN_RULES: readonly NatureNounRule[] = Object.freeze(
  RAW_NATURE_NOUN_RULES.map(expandNatureNounRule)
);

function capitalizeForm(base: string, suffixForm: string, isCapitalized: boolean): string {
  if (!isCapitalized) {
    return `${base}${suffixForm}`;
  }
  const firstLetter = suffixForm[0]?.toUpperCase() ?? '';
  const restOfSuffix = suffixForm.slice(1);
  return `${base}${firstLetter}${restOfSuffix}`;
}

/**
 * Matches a proper noun (surname or place name) against ancient nature noun formatives.
 *
 * @param name - The proper noun token (e.g. "Lahti", "Kontiolahti", "Niemi", "Alajärvi").
 * @returns StemParadigm if matched, otherwise null.
 *
 * @example
 * ```ts
 * const p = matchNatureNoun("Kontiolahti");
 * p?.weakVocalicStem; // "Kontiolahde"
 * p?.defaultSpatialCase; // "in"
 * ```
 */
export function matchNatureNoun(name: string): StemParadigm | null {
  const trimmed = sanitizeInput(name);
  if (!trimmed) {
    return null;
  }
  const lower = trimmed.toLowerCase();

  for (const rule of NATURE_NOUN_RULES) {
    if (lower.endsWith(rule.suffix)) {
      const suffixIndex = trimmed.length - rule.suffix.length;
      const base = trimmed.slice(0, suffixIndex);
      const matchedSuffix = trimmed.slice(suffixIndex);
      const isCapitalized = matchedSuffix[0] !== matchedSuffix[0]?.toLowerCase();
      return createStemParadigm(
        trimmed,
        {
          strong: capitalizeForm(base, rule.strong, isCapitalized),
          weak: capitalizeForm(base, rule.weak, isCapitalized),
          partitive: capitalizeForm(base, rule.partitive, isCapitalized),
          illative: capitalizeForm(base, rule.illative, isCapitalized)
        },
        {
          defaultSpatialCase: rule.defaultSpatialCase,
          vowelHarmony: rule.harmony
        }
      );
    }
  }

  return null;
}

/**
 * Stem information for nature noun surnames (backward compatibility interface).
 */
export interface NatureNounStem {
  /** The strong vocalic stem (e.g. 'Nieme', 'Lahte', 'Mäke') */
  readonly strongStem: string;
  /** The weak vocalic stem (e.g. 'Nieme', 'Lahde', 'Mäe') */
  readonly weakStem: string;
  /** Complete partitive form */
  readonly partitive: string;
  /** Suffix to append to strongStem for illative (e.g. 'en', 'seen') */
  readonly illativeSuffix: string;
}

/**
 * Checks whether a proper noun matches an ancient nature noun surname stem.
 *
 * @param name - The surname token to inspect.
 * @returns NatureNounStem definition if matched, otherwise undefined.
 */
export function matchNatureNounSurname(name: string): NatureNounStem | undefined {
  const p = matchNatureNoun(name);
  if (!p) {
    return undefined;
  }
  return {
    strongStem: p.strongVocalicStem,
    weakStem: p.weakVocalicStem,
    partitive: p.partitive,
    illativeSuffix: p.illative.slice(p.strongVocalicStem.length)
  };
}

/**
 * Inflects a nature noun surname into the target grammatical case.
 *
 * @param name - The nominative surname (e.g. "Niemi", "Mäki", "Laine").
 * @param caseName - Target grammatical case.
 * @param stemDef - Matched nature noun stem definition.
 * @returns Inflected surname string.
 */
export function inflectNatureNounSurname(
  name: string,
  caseName: GrammaticalCase,
  stemDef: NatureNounStem
): string {
  const trimmed = sanitizeInput(name);
  if (!trimmed) {
    return fallbackString(name);
  }
  const p = matchNatureNoun(trimmed);
  if (p) {
    return assembleCase(p, caseName);
  }
  const strongStem = safeGet<unknown>(stemDef, 'strongStem');
  const illativeSuffix = safeGet<unknown>(stemDef, 'illativeSuffix');
  if (typeof strongStem !== 'string' || typeof illativeSuffix !== 'string') {
    return trimmed;
  }
  const fallbackParadigm = createStemParadigm(trimmed, {
    strong: strongStem,
    weak: asString(safeGet<unknown>(stemDef, 'weakStem'), trimmed),
    partitive: asString(safeGet<unknown>(stemDef, 'partitive'), trimmed),
    illative: `${strongStem}${illativeSuffix}`
  });
  return assembleCase(fallbackParadigm, caseName);
}
