import type { GrammaticalCase, PersonPreferenceParams } from '../cases/types.ts';
import { inflectColonWord, needsColon } from '../morphology/colon.ts';
import { weakenConsonants } from '../morphology/gradation.ts';
import { buildVierasStem } from '../morphology/vieras.ts';
import { harmonize } from '../morphology/vowels.ts';

/**
 * Five-case preview bundle generated for disambiguation option labels and examples.
 */
export interface InflectionExamples {
  readonly genitive: string;
  readonly allative: string;
  readonly illative: string;
  readonly adessive: string;
  readonly ablative: string;
}

interface HeadStems {
  readonly weak: string;
  readonly illative: string;
}

function buildColonExamples(name: string, harmony?: 'front' | 'back'): InflectionExamples {
  const opts = harmony ? { harmony } : undefined;
  const inflectCase = (targetCase: GrammaticalCase): string => inflectColonWord(name, targetCase, opts);
  return {
    genitive: inflectCase('genitive'),
    allative: inflectCase('allative'),
    illative: inflectCase('illative'),
    adessive: inflectCase('adessive'),
    ablative: inflectCase('ablative')
  };
}

function resolveExampleSStemVariant(
  params: PersonPreferenceParams
): 'kse' | 'vieras' | 'vocalic' | undefined {
  if (params.sStemVariant) {
    return params.sStemVariant;
  }
  if (typeof params.sStem === 'boolean') {
    return params.sStem ? 'kse' : 'vocalic';
  }
  return undefined;
}

function buildSStem(head: string, variant: 'kse' | 'vieras' | 'vocalic'): HeadStems {
  if (variant === 'vieras' && head.length > 3 && /[aä]s$/i.test(head)) {
    const stem = buildVierasStem(head);
    return { weak: stem, illative: `${stem}seen` };
  }
  if (variant === 'kse' && head.length > 3) {
    const stem = `${head.slice(0, -1)}kse`;
    return { weak: stem, illative: `${stem}en` };
  }
  const stem = `${head}i`;
  return { weak: stem, illative: `${stem}in` };
}

function buildTarStem(head: string, useTarStem: boolean): HeadStems {
  if (!useTarStem || head.length < 5) {
    const stem = `${head}i`;
    return { weak: stem, illative: `${stem}in` };
  }
  const match = head.match(/t([aä])r$/i);
  const stem = `${head.slice(0, -3)}tt${match?.[1] ?? 'a'}re`;
  return { weak: stem, illative: `${stem}en` };
}

function resolveHeadStems(head: string, params: PersonPreferenceParams): HeadStems {
  const sStemVariant = resolveExampleSStemVariant(params);
  if (sStemVariant && /[aeiouyäö]s$/i.test(head)) {
    return buildSStem(head, sStemVariant);
  }
  if (params.tarStem !== undefined && /t[aä]r$/i.test(head)) {
    return buildTarStem(head, params.tarStem);
  }
  if (params.vocalicStemVariant === 'inflected') {
    const stem = `${head.slice(0, -1)}e`;
    return { weak: stem, illative: `${stem}en` };
  }
  const weak =
    params.gradation === false
      ? head
      : weakenConsonants(head, {
          doubleOnly: params.gradation !== true,
          singleKLoss: params.gradation === true
        });
  return { weak, illative: `${head}${head.slice(-1)}n` };
}

/**
 * Generates lightweight five-case disambiguation examples without pulling in
 * the full person inflection engine or nature-noun tables.
 *
 * @param name - Proper noun or handle being disambiguated.
 * @param params - Preference parameters for the candidate option.
 * @returns Five grammatical case preview strings.
 */
export function buildPreferenceExamples(
  name: string,
  params: PersonPreferenceParams
): InflectionExamples {
  const lastHyphen = name.lastIndexOf('-');
  const prefix = lastHyphen >= 0 ? name.slice(0, lastHyphen + 1) : '';
  const head = lastHyphen >= 0 ? name.slice(lastHyphen + 1) : name;

  if (params.colon ?? needsColon(head)) {
    return buildColonExamples(name, params.harmony);
  }

  const { weak, illative } = resolveHeadStems(head, params);
  return {
    genitive: `${prefix}${weak}n`,
    allative: `${prefix}${weak}lle`,
    illative: `${prefix}${illative}`,
    adessive: `${prefix}${weak}${harmonize('lla', head)}`,
    ablative: `${prefix}${weak}${harmonize('lta', head)}`
  };
}
