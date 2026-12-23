/**
 * Given names derived from Finnish nature/common words ending in -i.
 *
 * In Finnish morphology, words belonging to this historical noun class alternate
 * between the modern personal name vocalic stem (-in, -ille) and the ancient
 * nominal stem (-en, -elle / partitive -ta/-tä).
 */
const INTERNAL_WORD_DERIVED_GIVEN_NAMES: ReadonlySet<string> = new Set([
  'tuuli',
  'meri',
  'pilvi',
  'helmi',
  'suvi',
  'lumi',
  'sini'
]);

/**
 * Checks whether a lowercase given name belongs to the closed class of
 * word-derived Finnish `-i` names with alternating nominal stems.
 *
 * @internal
 */
export function isWordDerivedGivenName(lowerName: string): boolean {
  return INTERNAL_WORD_DERIVED_GIVEN_NAMES.has(lowerName);
}
