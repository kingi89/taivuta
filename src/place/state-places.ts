/**
 * Morphological handlers for sovereign states, plural toponyms, and complex geopolitical entities.
 *
 * Models plural country stems (-maat, -vallat, plural island archipelagos),
 * state compound phrases (-tasavalta, -kunta), and multi-word geopolitical titles
 * via canonical StemParadigm definitions so all 11 grammatical cases assemble uniformly.
 *
 * @packageDocumentation
 */

import type { GrammaticalCase } from '../cases/types.ts';
import { assembleCase } from '../morphology/assembler.ts';
import { createStemParadigm, type StemParadigm } from '../morphology/paradigm.ts';
import { harmonize } from '../morphology/vowels.ts';

const YHDISTYNYT = createStemParadigm('Yhdistynyt', {
  strong: 'Yhdistynee',
  weak: 'Yhdistynee',
  partitive: 'Yhdistynyttä',
  illative: 'Yhdistyneeseen'
});

const KUNINGASKUNTA = createStemParadigm('kuningaskunta', {
  strong: 'kuningaskunta',
  weak: 'kuningaskunna',
  partitive: 'kuningaskuntaa',
  illative: 'kuningaskuntaan'
});

const YHDISTYNEET = createStemParadigm('Yhdistyneet', {
  strong: 'Yhdistynei',
  weak: 'Yhdistynei',
  genitive: 'Yhdistyneiden',
  partitive: 'Yhdistyneitä',
  illative: 'Yhdistyneisiin'
}, { isPlural: true });

const ARABIEMIRAATIT = createStemParadigm('arabiemiraatit', {
  strong: 'arabiemiraattei',
  weak: 'arabiemiraatei',
  genitive: 'arabiemiraattien',
  partitive: 'arabiemiraatteja',
  illative: 'arabiemiraatteihin'
}, { isPlural: true });

const ARABIEMIIRIKUNNAT = createStemParadigm('arabiemiirikunnat', {
  strong: 'arabiemiirikunti',
  weak: 'arabiemiirikunni',
  genitive: 'arabiemiirikuntien',
  partitive: 'arabiemiirikuntia',
  illative: 'arabiemiirikuntiin'
}, { isPlural: true });

const TASAVALTA = createStemParadigm('tasavalta', {
  strong: 'tasavalta',
  weak: 'tasavalla',
  partitive: 'tasavaltaa',
  illative: 'tasavaltaan'
});

const FIXED_STATE_PHRASES: ReadonlyMap<string, readonly StemParadigm[]> = new Map([
  ['Yhdistynyt kuningaskunta', [YHDISTYNYT, KUNINGASKUNTA]],
  ['Yhdistyneet arabiemiraatit', [YHDISTYNEET, ARABIEMIRAATIT]],
  ['Yhdistyneet arabiemiirikunnat', [YHDISTYNEET, ARABIEMIIRIKUNNAT]]
]);

const STANDALONE_EMIRATES: ReadonlyMap<string, StemParadigm> = new Map([
  ['Arabiemiraatit', ARABIEMIRAATIT],
  ['Arabiemiirikunnat', ARABIEMIIRIKUNNAT]
]);

function capitalizeFirst(word: string): string {
  return `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`;
}

function inflectPhrase(
  parts: readonly StemParadigm[],
  targetCase: GrammaticalCase
): string {
  return parts.map((part) => assembleCase(part, targetCase)).join(' ');
}

function inflectFixedState(place: string, targetCase: GrammaticalCase): string | null {
  const phrase = FIXED_STATE_PHRASES.get(place);
  if (phrase) {
    return inflectPhrase(phrase, targetCase);
  }
  const standalone = STANDALONE_EMIRATES.get(place);
  return standalone ? capitalizeFirst(assembleCase(standalone, targetCase)) : null;
}

function inflectRepublic(place: string, targetCase: GrammaticalCase): string | null {
  if (!place.endsWith(' tasavalta')) {
    return null;
  }
  const prefix = place.slice(0, -10).trim();
  const noun = assembleCase(TASAVALTA, targetCase);
  if (!prefix.endsWith('nen')) {
    return `${prefix} ${noun}`;
  }
  // Congruent adjective modifiers ending in -nen inflect on the -se- stem across all cases
  const adjBase = prefix.slice(0, -3);
  const adjStem = `${adjBase}se`;
  const adjParadigm = createStemParadigm(prefix, {
    strong: adjStem,
    weak: adjStem,
    partitive: `${adjBase}${harmonize('sta', prefix)}`,
    illative: `${adjStem}en`
  });
  return `${assembleCase(adjParadigm, targetCase)} ${noun}`;
}

function inflectPluralCountry(place: string, targetCase: GrammaticalCase): string | null {
  if (place.endsWith('maat')) {
    const base = place.slice(0, -4);
    const stem = `${base}mai`;
    return assembleCase(createStemParadigm(place, {
      strong: stem,
      weak: stem,
      genitive: `${base}maiden`,
      partitive: `${base}maita`,
      illative: `${base}maihin`
    }, { isPlural: true }), targetCase);
  }
  if (place.endsWith('vallat')) {
    const base = place.slice(0, -6);
    return assembleCase(createStemParadigm(place, {
      strong: `${base}valtoi`,
      weak: `${base}valloi`,
      genitive: `${base}valtojen`,
      partitive: `${base}valtoja`,
      illative: `${base}valtoihin`
    }, { isPlural: true }), targetCase);
  }
  return null;
}

function inflectPluralIslandArchipelago(
  place: string,
  targetCase: GrammaticalCase
): string | null {
  const match = place.match(/^(.*?)((?:[A-ZÀ-ÖØ-ß][a-zà-öø-ÿ]*)?(?:iinit|iivit|ellit|orit))$/u);
  if (!match) {
    return null;
  }
  const prefix = match[1] ?? '';
  const word = match[2] ?? '';
  const cutT = word.slice(0, -1);
  const root = cutT.slice(0, -1);
  const stem = `${root}ei`;

  // Plural island chains insert epenthetic -e- before -i- in oblique stems (-eilla, -eihin),
  // use intervocalic -j- in plural partitive (-eja/-ejä), and keep -ien in plural genitive.
  const paradigm = createStemParadigm(word, {
    strong: stem,
    weak: stem,
    genitive: `${cutT}en`,
    partitive: `${root}ej${harmonize('a', stem)}`,
    illative: `${stem}hin`
  }, { defaultSpatialCase: 'on', isPlural: true });

  return `${prefix}${assembleCase(paradigm, targetCase)}`;
}

/**
 * Inflects sovereign states, plural countries (-maat, -vallat, island archipelagos),
 * and multi-word geopolitical entities into the requested grammatical case.
 *
 * @param place - Geopolitical entity name (e.g. "Dominikaaninen tasavalta", "Filippiinit").
 * @param targetCase - Target grammatical case.
 * @returns Inflected place name across all 11 cases, or null if not matching a state pattern.
 *
 * @example
 * ```ts
 * inflectGeopoliticalState("Dominikaaninen tasavalta", "essive"); // "Dominikaanisena tasavaltana"
 * inflectGeopoliticalState("Filippiinit", "adessive");             // "Filippiineillä"
 * ```
 */
export function inflectGeopoliticalState(
  place: string,
  targetCase: GrammaticalCase
): string | null {
  return (
    inflectFixedState(place, targetCase) ??
    inflectRepublic(place, targetCase) ??
    inflectPluralCountry(place, targetCase) ??
    inflectPluralIslandArchipelago(place, targetCase)
  );
}
