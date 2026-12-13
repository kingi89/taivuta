/**
 * Given names derived from Finnish nature/common words ending in -i.
 */
const WORD_DERIVED_GIVEN_NAME_LIST = [
  'tuuli',
  'meri',
  'pilvi',
  'helmi',
  'suvi',
  'lumi',
  'sini'
] as const;

const INTERNAL_WORD_DERIVED_GIVEN_NAMES: ReadonlySet<string> = new Set(
  WORD_DERIVED_GIVEN_NAME_LIST
);

/**
 * Checks whether a lowercase given name belongs to the closed class of
 * word-derived Finnish `-i` names with alternating nominal stems.
 *
 * @internal
 */
export function isWordDerivedGivenName(lowerName: string): boolean {
  return INTERNAL_WORD_DERIVED_GIVEN_NAMES.has(lowerName);
}

function rejectSetMutation(): never {
  throw new TypeError('WORD_DERIVED_GIVEN_NAMES is read-only');
}

function createReadOnlySet(values: readonly string[]): ReadonlySet<string> {
  const set = new Set(values);
  Object.defineProperties(set, {
    add: { value: rejectSetMutation },
    delete: { value: rejectSetMutation },
    clear: { value: rejectSetMutation }
  });
  return Object.freeze(set);
}

/**
 * Special dataset of given names derived from Finnish nature/common words ending in -i.
 *
 * In Finnish morphology, words belonging to this historical noun class alternate
 * between the modern personal name vocalic stem (-in, -ille) and the ancient
 * nominal stem (-en, -elle / partitive -ta/-tä).
 *
 * Examples:
 * - Tuuli -> Tuulin vs. Tuulen (partitive Tuulia vs. Tuulta)
 * - Meri -> Merin vs. Meren (partitive Meriä vs. Merta)
 * - Pilvi -> Pilvin vs. Pilven
 * - Helmi -> Helmin vs. Helmen
 * - Suvi -> Suvin vs. Suven
 * - Lumi -> Lumin vs. Lumen (partitive Lumia vs. Lunta)
 * - Sini -> Sinin vs. Sinen
 *
 * @internal
 * @deprecated Since v0.5.0. Internal implementation detail; will be removed from `taivuta/preferences` exports in v0.6.0.
 */
export const WORD_DERIVED_GIVEN_NAMES: ReadonlySet<string> = createReadOnlySet(
  WORD_DERIVED_GIVEN_NAME_LIST
);
