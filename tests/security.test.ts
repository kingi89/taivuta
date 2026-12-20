import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  inflect,
  inflectPerson,
  inflectPlace,
  detectLocalCase,
  detectEntityRole,
  format,
  t,
  createTemplateEngine,
  assembleCase,
  createStemParadigm,
  analyzeStem,
  weakenConsonants,
  getVowelHarmony,
  harmonize,
  isBackSpokenLetter
} from '../src/index.ts';
import {
  matchNatureNoun,
  inflectNatureNounSurname,
  isFinnishTarName,
  decomposeCompound,
  needsColon,
  inflectColonWord,
  NATURE_NOUN_RULES
} from '../src/morphology/index.ts';
import { applyHarmony } from '../src/morphology/vowels.ts';
import { getPersonParadigm, resolvePersonPreference } from '../src/person/index.ts';
import { getPlaceParadigm } from '../src/place/stem-places.ts';
import { TOPONYM_SUFFIX_REGEX } from '../src/place/index.ts';
import {
  detectNameDisambiguation,
  isAmbiguousName,
  getNamePreferenceOptions,
  WORD_DERIVED_GIVEN_NAMES
} from '../src/preferences/index.ts';

function measureMinMs(fn: () => void, samples = 3): number {
  fn();
  let minMs = Number.POSITIVE_INFINITY;
  for (let i = 0; i < samples; i++) {
    const start = performance.now();
    fn();
    minMs = Math.min(minMs, performance.now() - start);
  }
  return minMs;
}

describe('Security & Consumer Trust Invariants', () => {
  it('blocks Object.prototype collisions and non-case metadata property leaks', () => {
    const prototypeKeys = ['toString', 'valueOf', 'constructor', '__proto__', 'hasOwnProperty'];
    const paradigm = createStemParadigm('Matti', {
      strong: 'Matti',
      weak: 'Mati',
      partitive: 'Mattia',
      illative: 'Mattiin'
    });

    for (const key of prototypeKeys) {
      assert.equal(inflect('Matti', key as never), 'Matti');
      assert.equal(inflectPerson('Matti', key as never), 'Matti');
      assert.equal(inflectPlace('Helsinki', key as never), 'Helsinki');
      assert.equal(inflectPlace('Tampere', key as never), 'Tampere');
      assert.equal(assembleCase(paradigm, key as never), 'Matti');
      assert.equal(inflectColonWord('HJK', key as never), 'HJK');
      assert.equal(inflectPerson('Satu', 'allative', { preference: key as never }), 'Sadulle');
      assert.deepEqual(resolvePersonPreference({ preference: key as never }), { preference: key as never });
    }

    // Non-case own property on irregular place overrides and state compound lookup safety
    assert.equal(inflectPlace('Tampere', 'localCaseType' as never), 'Tampere');
    assert.equal(inflectPlace('Alankomaat', 'toString' as never), 'Alankomaat');
    assert.equal(inflectPlace('Yhdysvallat', 'toString' as never), 'Yhdysvallat');
    assert.equal(inflectPlace('Filippiinit', 'toString' as never), 'Filippiinit');
    assert.equal(inflectPlace('Yhdistynyt kuningaskunta', 'toString' as never), 'Yhdistynyt kuningaskunta');
    assert.equal(inflectPlace('Yhdistyneet arabiemiirikunnat', 'toString' as never), 'Yhdistyneet arabiemiirikunnat');
    assert.equal(inflectPlace('Dominikaaninen tasavalta', 'toString' as never), 'Dominikaaninen tasavalta');
    assert.equal(inflectPlace('Brändö', 'toString' as never), 'Brändö');
    assert.equal(inflectPlace('Vårdö', 'localCaseType' as never), 'Vårdö');
    assert.equal(inflectPlace('Uusimaa', 'toString' as never), 'Uusimaa');
    assert.equal(inflectPlace('Varsinais-Suomi', 'toString' as never), 'Varsinais-Suomi');
    assert.equal(inflectPlace('Kanta-Häme', 'localCaseType' as never), 'Kanta-Häme');

    const algorithmicAndIrregularPlaces = [
      'Kauniainen',
      'Parainen',
      'Kannus',
      'Muhos',
      'Alavus',
      'Varkaus',
      'Rautalampi',
      'Virrat',
      'Pihtipudas',
      'Punkalaidun',
      'Loppi',
      'Suomi',
      'Kangasala',
      'Uusikaupunki',
      'Isokyrö',
      'Keuruu'
    ] as const;
    for (const place of algorithmicAndIrregularPlaces) {
      for (const key of ['toString', '__proto__', 'constructor', 'localCaseType']) {
        assert.equal(inflectPlace(place, key as never), place);
      }
    }

    for (const protoName of ['toString', '__proto__', 'constructor', 'Etelä-toString', 'Etelä-__proto__']) {
      assert.equal(detectLocalCase(protoName), 'in');
      assert.equal(typeof inflectPlace(protoName, 'local'), 'string');
      assert.equal(getPlaceParadigm(protoName).nominative, protoName);
    }

    assert.equal(decomposeCompound('Uusi-Seelanti', 'toString' as never)?.prefix, 'Uusi-');
    assert.equal(
      format('{$toString:genitive}{$constructor:genitive}{$__proto__:genitive}{$valueOf}', {}),
      ''
    );
    assert.equal(
      format('{$user:allative}', { user: 'Satu' }, { preferences: Object.create(null) as never }),
      'Sadulle'
    );
    assert.equal(format('{$toString:genitive}', { toString: 'Matti' } as never), 'Matin');
    assert.equal(inflect('Tampere', 'genitive', { preference: 'toString' as never }), 'Tampereen');

    const untrustedPref = {
      colon: 'false',
      role: 'surname',
      harmony: 'invalid',
      vocalicStemVariant: 'invalid',
      extra: 1
    };
    const resolvedPref = resolvePersonPreference({ preference: untrustedPref as never });
    assert.equal('role' in resolvedPref, false);
    assert.equal('extra' in resolvedPref, false);
    assert.equal(inflectPerson('Satu', 'allative', { preference: untrustedPref as never }), 'Sadulle');
  });

  it('handles malformed JS runtime inputs gracefully without throwing', () => {
    const boxedName = new String('Matti');
    const invalidInputs: readonly unknown[] = [null, undefined, 123, {}, Object.create(null), boxedName];

    for (const bad of invalidInputs) {
      assert.equal(inflect(bad as never, 'genitive'), '');
      assert.equal(inflectPerson(bad as never, 'genitive'), '');
      assert.equal(inflectPlace(bad as never, 'local'), '');
      assert.equal(detectLocalCase(bad as never), 'in');
      assert.equal(detectEntityRole(bad as never), 'person');
      assert.equal(detectNameDisambiguation(bad as never), null);
      assert.equal(isAmbiguousName(bad as never), false);
      assert.deepEqual(getNamePreferenceOptions(bad as never), []);
      assert.equal(weakenConsonants(bad as never), '');
      assert.equal(getVowelHarmony(bad as never), 'front');
      assert.equal(applyHarmony(bad as never, 'front'), '');
      assert.equal(harmonize(bad as never, 'Matti'), '');
      assert.equal(isBackSpokenLetter(bad as never), false);
      assert.equal(needsColon(bad as never), false);
      assert.equal(inflectColonWord(bad as never, 'genitive'), '');
      assert.equal(analyzeStem(bad as never).stem, '');
      assert.equal(isFinnishTarName(bad as never), false);
      assert.equal(matchNatureNoun(bad as never), null);
      assert.equal(inflectNatureNounSurname(bad as never, 'genitive', {} as never), '');
      assert.equal(decomposeCompound(bad as never), null);
      assert.equal(getPersonParadigm(bad as never).nominative, '');
      assert.equal(getPlaceParadigm(bad as never).nominative, '');
    }

    assert.equal(harmonize('ssa', null as never), 'ssa');
    assert.equal(inflect('Matti', 'genitive', null as never), 'Matin');
    assert.equal(inflect('Matti', 'genitive', { preference: { params: null } } as never), 'Matin');
    assert.equal(inflect('Matti', 'genitive', { localCase: 'invalid' } as never), 'Matin');
    assert.equal(inflectPlace('Helsinki', 'local', null as never), 'Helsingissä');
    assert.equal(inflectPlace('Helsinki', 'local', { localCase: 'invalid' } as never), 'Helsingissä');
    assert.equal(getPlaceParadigm('Helsinki', null as never).defaultSpatialCase, 'in');
    assert.equal(getPlaceParadigm('Helsinki', 'invalid' as never).defaultSpatialCase, 'in');
    assert.equal(inflectPerson('Satu', 'allative', null as never), 'Sadulle');
    assert.equal(inflectPerson('Satu', 'allative', { preference: { params: null } } as never), 'Sadulle');
    assert.deepEqual(resolvePersonPreference(null as never), {});
    assert.equal(inflectColonWord('HJK', 'inessive', null as never), 'HJK:ssa');
    assert.equal(inflectColonWord('HJK', 'inessive', { harmony: 'invalid' } as never), 'HJK:ssa');
    assert.equal(weakenConsonants('Matti', null as never), 'Mati');
    assert.equal(assembleCase(null as never, 'genitive'), '');
    assert.equal(assembleCase({} as never, 'genitive'), '');
    assert.equal(assembleCase(createStemParadigm('Matti', null as never, null as never), 'genitive'), 'Mattin');

    const emptyStemsParadigm = createStemParadigm('Matti', {} as never, {
      vowelHarmony: 'invalid',
      defaultSpatialCase: 'invalid'
    } as never);
    assert.equal(assembleCase(emptyStemsParadigm, 'genitive'), 'Mattin');
    assert.equal(assembleCase(emptyStemsParadigm, 'local'), 'Mattissa');

    const tampereOnParadigm = createStemParadigm('Tampere', {
      strong: 'Tampere',
      weak: 'Tamperee',
      partitive: 'Tamperetta',
      illative: 'Tampereeseen'
    }, { defaultSpatialCase: 'on' });
    assert.equal(assembleCase(tampereOnParadigm, 'local', { localCase: 'invalid' } as never), 'Tampereella');
    assert.equal(assembleCase(tampereOnParadigm, 'localFrom', { localCase: '' } as never), 'Tampereelta');
    assert.equal(assembleCase(tampereOnParadigm, 'localTo', Object.create({ localCase: 'in' }) as never), 'Tampereelle');

    const symbolStemsParadigm = createStemParadigm('Matti', {
      strong: Symbol('x'),
      weak: Object.create(null),
      partitive: 123,
      illative: null
    } as never);
    assert.equal(assembleCase(symbolStemsParadigm, 'genitive'), 'Mattin');

    const directMalformedParadigm = {
      nominative: 'Matti',
      weakVocalicStem: Symbol('x'),
      strongVocalicStem: Object.create(null),
      partitive: 123,
      illative: null
    } as never;
    assert.equal(assembleCase(directMalformedParadigm, 'genitive'), 'Matti');
    assert.equal(assembleCase(directMalformedParadigm, 'partitive'), 'Matti');
    assert.equal(assembleCase(directMalformedParadigm, 'illative'), 'Matti');
    assert.equal(assembleCase(directMalformedParadigm, 'inessive'), 'Matti');
    assert.equal(assembleCase(directMalformedParadigm, 'essive'), 'Matti');

    assert.equal(inflectNatureNounSurname('Xyz', 'genitive', null as never), 'Xyz');
    assert.equal(
      inflectNatureNounSurname('Xyz', 'genitive', { strongStem: 'Xyz', illativeSuffix: Symbol('x') } as never),
      'Xyz'
    );

    assert.equal(format(null as never, null as never, null as never), '');
    assert.equal(format('{$a:genitive}', null as never, null as never), '');
    assert.equal(t(null as never), '');
    assert.equal(t([null, ''] as never, 'ignored'), 'ignored');

    const throwingObj = {
      toString(): string {
        throw new Error('boom');
      }
    };
    const invalidTemplateValues: readonly unknown[] = [
      Object.create(null),
      throwingObj,
      Symbol('x'),
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      {},
      new String('Matti')
    ];
    for (const v of invalidTemplateValues) {
      assert.equal(format('{$v}', { v } as never), '');
      assert.equal(format('{$v:genitive}', { v } as never), '');
      assert.equal(t`${v as never}`, '');
      assert.equal(t`${[v, 'genitive'] as never}`, '');
    }

    // Intentional numeric interpolation remains supported in template engines
    assert.equal(format('{$n:genitive}', { n: 7 }), '7:n');
    assert.equal(t`${[7, 'genitive'] as never}`, '7:n');
    assert.equal(t`Numero ${7}`, 'Numero 7');
    const customEngine = createTemplateEngine(inflectPerson);
    assert.equal(customEngine.format(null as never, null as never), '');
    const nullInflectEngine = createTemplateEngine(null as never);
    assert.equal(nullInflectEngine.format('{$a:genitive}', { a: 'Matti' }), 'Matti');
    assert.equal(nullInflectEngine.t`${['Matti', 'genitive']}`, 'Matti');
  });

  it('preserves raw characters without escaping/unescaping and keeps templates single-pass', () => {
    assert.equal(inflect('<a>', 'inessive'), '<a>:ssa');
    assert.equal(inflect('&lt;a&gt;', 'inessive'), '&lt;a&gt;:ssa');
    assert.equal(inflect('<script>alert(1)</script>', 'genitive'), '<script>alert(1)</script>:n');
    assert.equal(inflect(':', 'inessive'), '::ssä');
    assert.equal(inflect(':ssa', 'inessive'), ':ssassa');
    assert.equal(
      format('{$a}', { a: '{$b:genitive}', b: 'Matti' }),
      '{$b:genitive}'
    );
  });

  it('uses Kotus typographic apostrophe (U+2019) and never synthesizes quote or tag metacharacters from clean inputs', () => {
    const nonNominativeCases = [
      'genitive',
      'partitive',
      'inessive',
      'elative',
      'illative',
      'adessive',
      'ablative',
      'allative',
      'essive',
      'translative'
    ] as const;
    const silentFinalNames = [
      'Kaj',
      'Maj',
      'Dumas',
      'Camus',
      'Descartes',
      'Monet',
      'Manet',
      'Degas',
      'Renoir',
      'Bordeaux',
      'Margaux',
      'Choux'
    ] as const;

    for (const name of silentFinalNames) {
      for (const targetCase of nonNominativeCases) {
        const unified = inflect(name, targetCase);
        const person = inflectPerson(name, targetCase);
        for (const result of [unified, person]) {
          assert.ok(result.includes('\u2019'), `Expected U+2019 in ${name}:${targetCase} -> ${result}`);
          assert.ok(!result.includes('\u0027'), `Unexpected ASCII apostrophe in ${name}:${targetCase} -> ${result}`);
        }
      }
    }

    assert.equal(format("<button title='{$name:genitive}'>", { name: 'Kaj' }), "<button title='Kaj\u2019n'>");

    const allCases = ['nominative', ...nonNominativeCases, 'local', 'localFrom', 'localTo'] as const;
    const cleanInputs = [
      'Matti',
      'Virtanen',
      'Tuomas',
      'Ilmatar',
      'Niemi',
      'John',
      'Kaj',
      'Bordeaux',
      'Helsinki',
      'Tampere',
      'Yhdysvallat',
      'HJK',
      'Kauniainen',
      'Kannus',
      'Alavus',
      'Brändö',
      'Virrat',
      'Kangasala',
      'Uusikaupunki',
      'Varsinais-Suomi',
      'Kanta-Häme',
      'Etelä-Pohjanmaa',
      'Dominikaaninen tasavalta',
      'Filippiinit',
      'Keuruu'
    ] as const;
    const forbiddenMetachars = /['"<>&\\]/;

    for (const input of cleanInputs) {
      for (const targetCase of allCases) {
        const result = inflect(input, targetCase);
        assert.ok(
          !forbiddenMetachars.test(result),
          `Synthesized metacharacter in ${input}:${targetCase} -> ${result}`
        );
      }
    }
  });

  it('trims proper-noun whitespace consistently while preserving outer template whitespace', () => {
    assert.equal(inflect('  Helsinki  ', 'local'), 'Helsingissä');
    assert.equal(inflect('  Matti  ', 'nominative'), 'Matti');
    assert.equal(inflect('   ', 'genitive'), '');
    assert.equal(inflectPlace('  Helsinki  ', 'local'), 'Helsingissä');
    assert.equal(inflectPlace('   ', 'local'), '');
    assert.equal(detectLocalCase('  Tampere  '), 'on');
    assert.equal(detectLocalCase('   '), 'in');
    assert.equal(detectEntityRole('  Tampere  '), 'place');
    assert.equal(inflectColonWord('  Agent007  ', 'genitive'), 'Agent007:n');
    assert.equal(detectNameDisambiguation('  Satu  ')?.name, 'Satu');
    assert.equal(weakenConsonants('  Matti  '), 'Mati');
    assert.equal(decomposeCompound('  Uusi-Seelanti  ', 'inessive')?.prefix, 'Uudessa-');
    assert.equal(isFinnishTarName('  Ilmatar  '), true);
    assert.equal(format('  Hei {$user:allative}!  ', { user: '  Matti  ' }), '  Hei Matille!  ');
  });

  it('bounds recursion, avoids ReDoS, and enforces the 1,000,000-char proper-noun ceiling', () => {
    const shortPrefixes = 'Uusi-'.repeat(1_000) + 'Seelanti';
    const repeatedPrefixes = 'Uusi-'.repeat(20_000) + 'Seelanti';
    assert.equal(detectLocalCase(repeatedPrefixes), 'in');
    assert.equal(detectLocalCase('Uusi-'.repeat(20_000) + 'Tampere'), 'on');
    assert.equal(detectLocalCase('Uusi-'), 'in');
    assert.equal(inflectPlace('Uusi-', 'inessive'), 'Uusi-:ssä');
    const inflectedPrefixes = inflectPlace(repeatedPrefixes, 'inessive');
    assert.ok(inflectedPrefixes.startsWith('Uudessa-Uudessa-'));
    assert.ok(inflectedPrefixes.endsWith('Uudessa-Seelannissa'));
    const baselinePrefixMs = measureMinMs(() => {
      for (let i = 0; i < 20; i++) {
        detectLocalCase(shortPrefixes);
        inflectPlace(shortPrefixes, 'inessive');
      }
    });
    const scaledPrefixMs = measureMinMs(() => {
      detectLocalCase(repeatedPrefixes);
      inflectPlace(repeatedPrefixes, 'inessive');
    });
    assert.ok(
      scaledPrefixMs <= Math.max(baselinePrefixMs, 1) * 10,
      `Expected linear prefix scaling (scaled=${scaledPrefixMs.toFixed(2)}ms, baseline=${baselinePrefixMs.toFixed(2)}ms)`
    );

    const shortDots = '.'.repeat(2_000) + 'a';
    const dotRedos = '.'.repeat(100_000) + 'a';
    assert.equal(needsColon(dotRedos), true);
    assert.equal(getVowelHarmony(dotRedos), 'back');
    assert.equal(inflectColonWord(dotRedos, 'genitive'), `${dotRedos}:n`);
    const baselineDotsMs = measureMinMs(() => {
      for (let i = 0; i < 50; i++) {
        needsColon(shortDots);
        getVowelHarmony(shortDots);
        inflectColonWord(shortDots, 'genitive');
      }
    });
    const scaledDotsMs = measureMinMs(() => {
      needsColon(dotRedos);
      getVowelHarmony(dotRedos);
      inflectColonWord(dotRedos, 'genitive');
    });
    assert.ok(
      scaledDotsMs <= Math.max(baselineDotsMs, 1) * 15,
      `Expected linear dot-stripping scaling (scaled=${scaledDotsMs.toFixed(2)}ms, baseline=${baselineDotsMs.toFixed(2)}ms)`
    );

    const oneMillion = 'a'.repeat(1_000_000);
    assert.equal(inflect(oneMillion, 'genitive'), `${oneMillion}n`);

    const overLimit = 'a'.repeat(1_000_001);
    assert.equal(inflect(overLimit, 'genitive'), overLimit);
    assert.equal(inflectPerson(overLimit, 'genitive'), overLimit);
    assert.equal(inflectPlace(overLimit, 'local'), overLimit);
    assert.equal(inflectColonWord(overLimit, 'genitive'), overLimit);
    assert.equal(weakenConsonants(overLimit), overLimit);
    assert.equal(harmonize('ssa', overLimit), 'ssa');
    assert.equal(applyHarmony(overLimit, 'front'), overLimit);
    assert.equal(detectLocalCase(overLimit), 'in');
    assert.equal(detectEntityRole(overLimit), 'person');
    assert.equal(detectNameDisambiguation(overLimit), null);
    assert.equal(needsColon(overLimit), false);
    assert.equal(isFinnishTarName(overLimit), false);
    assert.equal(isBackSpokenLetter(overLimit), false);
    assert.equal(getVowelHarmony(overLimit), 'front');
    assert.equal(getPlaceParadigm(overLimit).nominative, overLimit);
    assert.equal(getPlaceParadigm(overLimit).strongVocalicStem, overLimit);

    // Note: [OPT-004] tracks future zero-allocation splitting for very long multi-token inputs.
    const longMultiToken = 'a '.repeat(25_000) + 'Matti';
    assert.ok(inflectPerson(longMultiToken, 'genitive').endsWith('Matin'));

    // Verify O(N) regex scanning without backtracking in the Swedish -ö place heuristic
    // on inputs that force full-string scans (late match and non-match).
    const shortLateMatchO = `${'a'.repeat(2_500)}Bö`;
    const shortNonMatchO = `${'a'.repeat(2_500)}ö`;
    const longLateMatchO = `${'a'.repeat(50_000)}Bö`;
    const longNonMatchO = `${'a'.repeat(50_000)}ö`;
    assert.equal(inflectPlace(longLateMatchO, 'partitive'), `${longLateMatchO}tä`);
    assert.equal(inflectPlace(longLateMatchO, 'illative'), `${longLateMatchO}hön`);
    assert.equal(inflectPlace(longNonMatchO, 'partitive'), `${longNonMatchO}ä`);
    const baselineSwedishOMs = measureMinMs(() => {
      for (let i = 0; i < 20; i++) {
        inflectPlace(shortLateMatchO, 'partitive');
        inflectPlace(shortNonMatchO, 'partitive');
      }
    });
    const scaledSwedishOMs = measureMinMs(() => {
      inflectPlace(longLateMatchO, 'partitive');
      inflectPlace(longNonMatchO, 'partitive');
    });
    assert.ok(
      scaledSwedishOMs <= Math.max(baselineSwedishOMs, 1) * 10,
      `Expected linear Swedish -ö heuristic scaling (scaled=${scaledSwedishOMs.toFixed(2)}ms, baseline=${baselineSwedishOMs.toFixed(2)}ms)`
    );

    // Verify O(N) hyphenated head lookup for long regional prefix chains
    const shortRegionExternal = `${'Etelä-'.repeat(1_000)}Pohjanmaa`;
    const shortRegionSpecial = `${'Varsinais-'.repeat(1_000)}Suomi`;
    const longRegionExternal = `${'Etelä-'.repeat(20_000)}Pohjanmaa`;
    const longRegionSpecial = `${'Varsinais-'.repeat(20_000)}Suomi`;
    assert.equal(detectLocalCase(longRegionExternal), 'on');
    assert.ok(inflectPlace(longRegionExternal, 'local').endsWith('Etelä-Pohjanmaalla'));
    assert.ok(inflectPlace(longRegionSpecial, 'local').endsWith('Varsinais-Suomessa'));
    const baselineRegionMs = measureMinMs(() => {
      for (let i = 0; i < 20; i++) {
        detectLocalCase(shortRegionExternal);
        inflectPlace(shortRegionExternal, 'local');
        inflectPlace(shortRegionSpecial, 'local');
      }
    });
    const scaledRegionMs = measureMinMs(() => {
      detectLocalCase(longRegionExternal);
      inflectPlace(longRegionExternal, 'local');
      inflectPlace(longRegionSpecial, 'local');
    });
    assert.ok(
      scaledRegionMs <= Math.max(baselineRegionMs, 1) * 10,
      `Expected linear regional head scaling (scaled=${scaledRegionMs.toFixed(2)}ms, baseline=${baselineRegionMs.toFixed(2)}ms)`
    );

    // Verify O(N) scaling across state-places.ts resolvers (plural islands, republics, -maat countries)
    const shortIslandMatch = `A${'a'.repeat(2_000)}iinit`;
    const shortIslandNonMatch = `${'Aa'.repeat(1_000)}x`;
    const shortRepublic = `${'a'.repeat(2_000)}nen tasavalta`;
    const shortPluralCountry = `${'a'.repeat(2_000)}maat`;
    const longIslandMatch = `A${'a'.repeat(40_000)}iinit`;
    const longIslandNonMatch = `${'Aa'.repeat(20_000)}x`;
    const longRepublic = `${'a'.repeat(40_000)}nen tasavalta`;
    const longPluralCountry = `${'a'.repeat(40_000)}maat`;
    assert.ok(inflectPlace(longIslandMatch, 'local').endsWith('iineilla'));
    assert.ok(inflectPlace(longIslandNonMatch, 'local').endsWith('xissa'));
    assert.ok(inflectPlace(longRepublic, 'inessive').endsWith('sessa tasavallassa'));
    assert.ok(inflectPlace(longPluralCountry, 'inessive').endsWith('maissa'));
    const baselineStateMs = measureMinMs(() => {
      for (let i = 0; i < 20; i++) {
        inflectPlace(shortIslandMatch, 'local');
        inflectPlace(shortIslandNonMatch, 'local');
        inflectPlace(shortRepublic, 'inessive');
        inflectPlace(shortPluralCountry, 'inessive');
      }
    });
    const scaledStateMs = measureMinMs(() => {
      inflectPlace(longIslandMatch, 'local');
      inflectPlace(longIslandNonMatch, 'local');
      inflectPlace(longRepublic, 'inessive');
      inflectPlace(longPluralCountry, 'inessive');
    });
    assert.ok(
      scaledStateMs <= Math.max(baselineStateMs, 1) * 10,
      `Expected linear state-place scaling (scaled=${scaledStateMs.toFixed(2)}ms, baseline=${baselineStateMs.toFixed(2)}ms)`
    );

    const longTemplate = 'x'.repeat(1_000_050) + '{$user:genitive}';
    const formattedLong = format(longTemplate, { user: 'Matti' });
    assert.equal(formattedLong.length, 1_000_055);
    assert.ok(formattedLong.endsWith('Matin'));
  });

  it('freezes exported static registries against runtime mutation', () => {
    assert.equal(Object.isFrozen(NATURE_NOUN_RULES), true);
    for (const rule of NATURE_NOUN_RULES) {
      assert.equal(Object.isFrozen(rule), true);
    }
    assert.throws(() => {
      (NATURE_NOUN_RULES as unknown as unknown[]).push({ suffix: 'test' });
    }, TypeError);
    assert.throws(() => {
      (NATURE_NOUN_RULES as unknown as Record<number, unknown>)[0] = {};
    }, TypeError);
    assert.throws(() => {
      (NATURE_NOUN_RULES as unknown as { length: number }).length = 0;
    }, TypeError);
    const firstRule = NATURE_NOUN_RULES[0];
    assert.ok(firstRule);
    assert.throws(() => {
      (firstRule as unknown as { weak: string }).weak = 'hacked';
    }, TypeError);
    assert.equal(matchNatureNoun('Lahti')?.weakVocalicStem, 'Lahde');
    assert.equal(inflectPlace('Lahti', 'local'), 'Lahdessa');

    assert.equal(WORD_DERIVED_GIVEN_NAMES instanceof Set, true);
    assert.equal(Object.isFrozen(WORD_DERIVED_GIVEN_NAMES), true);
    assert.equal(WORD_DERIVED_GIVEN_NAMES.size, 7);
    assert.equal(WORD_DERIVED_GIVEN_NAMES.has('tuuli'), true);
    assert.deepEqual([...WORD_DERIVED_GIVEN_NAMES], [
      'tuuli',
      'meri',
      'pilvi',
      'helmi',
      'suvi',
      'lumi',
      'sini'
    ]);
    assert.throws(() => {
      (WORD_DERIVED_GIVEN_NAMES as unknown as Set<string>).add('matti');
    }, TypeError);
    assert.throws(() => {
      (WORD_DERIVED_GIVEN_NAMES as unknown as Set<string>).delete('tuuli');
    }, TypeError);
    assert.throws(() => {
      (WORD_DERIVED_GIVEN_NAMES as unknown as Set<string>).clear();
    }, TypeError);
    assert.throws(() => {
      (WORD_DERIVED_GIVEN_NAMES as unknown as { extra: boolean }).extra = true;
    }, TypeError);
    assert.throws(() => {
      Object.defineProperty(WORD_DERIVED_GIVEN_NAMES, 'clear', { value: () => undefined });
    }, TypeError);
    assert.equal(WORD_DERIVED_GIVEN_NAMES.size, 7);
    assert.equal(WORD_DERIVED_GIVEN_NAMES.has('tuuli'), true);
    assert.equal(detectNameDisambiguation('Tuuli')?.isAmbiguous, true);
    assert.equal(isAmbiguousName('Tuuli'), true);

    assert.equal(Object.isFrozen(TOPONYM_SUFFIX_REGEX), true);
    assert.equal(TOPONYM_SUFFIX_REGEX.test('Alajärvi'), true);
    assert.equal(TOPONYM_SUFFIX_REGEX.test('Helsinki'), false);
    assert.throws(() => {
      (TOPONYM_SUFFIX_REGEX as { lastIndex: number }).lastIndex = 5;
    }, TypeError);
    assert.throws(() => {
      (TOPONYM_SUFFIX_REGEX as unknown as { test: () => boolean }).test = () => false;
    }, TypeError);
    assert.throws(() => {
      (TOPONYM_SUFFIX_REGEX as unknown as { extra: boolean }).extra = true;
    }, TypeError);
    assert.throws(() => {
      (TOPONYM_SUFFIX_REGEX as unknown as { compile: (pattern: string) => void }).compile('x');
    }, TypeError);
    assert.equal(TOPONYM_SUFFIX_REGEX.test('Alajärvi'), true);
  });

  it('enforces strict boolean validation for colon, doubleOnly, and singleKLoss [SEC-006]', () => {
    assert.equal(inflectPerson('Matti', 'genitive', { colon: 'false' as never }), 'Matin');
    assert.equal(inflectPerson('Matti', 'genitive', { colon: 1 as never }), 'Matin');
    assert.equal(inflectPerson('Matti', 'genitive', Object.create({ colon: true }) as never), 'Matin');
    assert.equal(inflectPerson('HJK', 'inessive', { colon: '' as never }), 'HJK:ssa');
    assert.equal(inflectPerson('HJK', 'inessive', { colon: 0 as never }), 'HJK:ssa');

    assert.equal(weakenConsonants('Hanko', { doubleOnly: 'false' as never }), 'Hango');
    assert.equal(weakenConsonants('Hanko', Object.create({ doubleOnly: true }) as never), 'Hango');
    assert.equal(weakenConsonants('Taika', { singleKLoss: 'false' as never }), 'Taika');
    assert.equal(weakenConsonants('Taika', Object.create({ singleKLoss: true }) as never), 'Taika');
  });

  it('ignores prototype-inherited preference params and localCase fields [SEC-007]', () => {
    assert.equal(inflect('Tampere', 'local', Object.create({ localCase: 'in' }) as never), 'Tampereella');
    assert.equal(inflect('Tampere', 'local', { preference: Object.create({ localCase: 'in' }) } as never), 'Tampereella');
    assert.equal(inflect('Tampere', 'local', { preference: Object.create({ params: { localCase: 'in' } }) } as never), 'Tampereella');
    assert.equal(inflect('Tampere', 'local', { preference: { params: Object.create({ localCase: 'in' }) } } as never), 'Tampereella');
    assert.equal(inflect('Tampere', 'inessive', { preference: Object.create({ params: { gradation: false } }) } as never), 'Tampereessa');

    assert.equal(inflectPlace('Tampere', 'local', Object.create({ localCase: 'in' }) as never), 'Tampereella');
    assert.equal(inflectPerson('Satu', 'allative', { preference: Object.create({ params: { gradation: false } }) } as never), 'Sadulle');
    assert.equal(inflectPerson('Satu', 'allative', Object.create({ preference: 'no-gradation' }) as never), 'Sadulle');

    const resolvedInheritedParams = resolvePersonPreference({ preference: Object.create({ params: { gradation: false } }) } as never);
    assert.equal(resolvedInheritedParams.gradation, undefined);
    const resolvedInheritedPref = resolvePersonPreference(Object.create({ preference: 'no-gradation' }) as never);
    assert.equal(resolvedInheritedPref.gradation, undefined);
  });

  it('enforces MAX_INPUT_LENGTH ceiling in assembleCase() [SEC-008]', () => {
    const oneMillion = 'a'.repeat(1_000_000);
    assert.equal(assembleCase(getPersonParadigm(oneMillion), 'genitive'), `${oneMillion}n`);

    const overLimit = 'a'.repeat(1_000_001);
    const oversizedPerson = getPersonParadigm(overLimit);
    assert.equal(assembleCase(oversizedPerson, 'genitive'), overLimit);
    assert.equal(assembleCase(oversizedPerson, 'inessive'), overLimit);

    const oversizedPlace = getPlaceParadigm(overLimit);
    assert.equal(assembleCase(oversizedPlace, 'local'), overLimit);
    assert.equal(assembleCase(oversizedPlace, 'localFrom'), overLimit);

    const manualOversized = createStemParadigm(overLimit, {
      strong: overLimit,
      weak: overLimit,
      partitive: `${overLimit}a`,
      illative: `${overLimit}an`
    });
    assert.equal(assembleCase(manualOversized, 'partitive'), overLimit);
    assert.equal(assembleCase(manualOversized, 'illative'), overLimit);
    assert.equal(assembleCase(manualOversized, 'essive'), overLimit);
  });
});

describe('Prototype-Inherited Option & Record Isolation [SEC-009]', () => {
  it('ignores prototype-inherited options in root inflect() without bypassing SEC-006/SEC-007 guards', () => {
    assert.equal(inflect('Matti', 'genitive', Object.create({ colon: true }) as never), 'Matin');
    assert.equal(inflect('Satu', 'allative', Object.create({ preference: 'no-gradation' }) as never), 'Sadulle');
    assert.equal(inflect('Tampere', 'inessive', Object.create({ role: 'person' }) as never), 'Tampereessa');
    assert.equal(inflect('Kaj', 'genitive', Object.create({ role: 'place' }) as never), 'Kaj\u2019n');
    assert.equal(inflect('Satu', 'allative', Object.create({ gradation: false }) as never), 'Sadulle');
    assert.equal(inflect('Lucas', 'genitive', Object.create({ sStem: true }) as never), 'Lucasin');
    assert.equal(inflect('Petar', 'genitive', Object.create({ tarStem: true }) as never), 'Petarin');
    assert.equal(inflect('Tuuli', 'genitive', Object.create({ vocalicStemVariant: 'inflected' }) as never), 'Tuulin');
    assert.equal(inflect('Agent007', 'adessive', Object.create({ harmony: 'front' }) as never), 'Agent007:lla');
  });

  it('ignores prototype-inherited options in person and template APIs', () => {
    assert.equal(inflectPerson('Satu', 'allative', Object.create({ gradation: false }) as never), 'Sadulle');
    assert.equal(inflectPerson('Lucas', 'genitive', Object.create({ sStem: true }) as never), 'Lucasin');
    assert.equal(inflectPerson('Petar', 'genitive', Object.create({ tarStem: true }) as never), 'Petarin');
    assert.equal(inflectPerson('Tuuli', 'genitive', Object.create({ vocalicStemVariant: 'inflected' }) as never), 'Tuulin');
    assert.equal(inflectPerson('Tuuli', 'genitive', Object.create({ role: 'surname' }) as never), 'Tuulin');
    assert.equal(inflectPerson('Matti Tuuli', 'genitive', Object.create({ role: 'givenName' }) as never), 'Matti Tuulen');
    assert.equal(inflectPerson('Agent007', 'adessive', Object.create({ harmony: 'front' }) as never), 'Agent007:lla');
    assert.equal(resolvePersonPreference(Object.create({ gradation: false }) as never).gradation, undefined);
    assert.equal(
      format('{$user:allative}', { user: 'Satu' }, Object.create({ preferences: { user: 'no-gradation' } }) as never),
      'Sadulle'
    );
  });

  it('ignores prototype-inherited options in analyzeStem() and inflectColonWord()', () => {
    assert.equal(analyzeStem('Lucas', Object.create({ sStem: true }) as never).isSStem, false);
    assert.equal(analyzeStem('Petar', Object.create({ tarStem: true }) as never).isTarStem, false);
    assert.equal(inflectColonWord('Agent007', 'adessive', Object.create({ harmony: 'front' }) as never), 'Agent007:lla');
  });

  it('ignores prototype-inherited fields in createStemParadigm(), assembleCase(), and inflectNatureNounSurname()', () => {
    const inheritedParadigm = createStemParadigm(
      'Matti',
      Object.create({
        strong: 'Hacked',
        weak: 'Hacked',
        partitive: 'Hacked',
        illative: 'Hacked',
        genitive: 'Hacked'
      }) as never,
      Object.create({ vowelHarmony: 'front', defaultSpatialCase: 'on', isPlural: true }) as never
    );
    assert.equal(inheritedParadigm.strongVocalicStem, 'Matti');
    assert.equal(inheritedParadigm.weakVocalicStem, 'Matti');
    assert.equal(inheritedParadigm.partitive, 'Matti');
    assert.equal(inheritedParadigm.illative, 'Matti');
    assert.equal(inheritedParadigm.genitive, undefined);
    assert.equal(inheritedParadigm.vowelHarmony, 'back');
    assert.equal(inheritedParadigm.defaultSpatialCase, 'in');
    assert.equal(inheritedParadigm.isPlural, undefined);

    const directInherited = Object.assign(
      Object.create({
        strongVocalicStem: 'Hacked',
        weakVocalicStem: 'Hacked',
        partitive: 'Hacked',
        illative: 'Hacked',
        genitive: 'Hacked',
        vowelHarmony: 'front',
        defaultSpatialCase: 'on'
      }),
      { nominative: 'Matti' }
    );
    assert.equal(assembleCase(directInherited, 'genitive'), 'Matti');
    assert.equal(assembleCase(directInherited, 'partitive'), 'Matti');
    assert.equal(assembleCase(directInherited, 'illative'), 'Matti');
    assert.equal(assembleCase(directInherited, 'inessive'), 'Matti');
    assert.equal(assembleCase(directInherited, 'essive'), 'Matti');
    assert.equal(assembleCase(directInherited, 'local'), 'Matti');

    assert.equal(
      inflectNatureNounSurname(
        'Xyz',
        'genitive',
        Object.create({ strongStem: 'Hacked', weakStem: 'Hacked', partitive: 'Hacked', illativeSuffix: 'en' }) as never
      ),
      'Xyz'
    );
    const partialStemDef = Object.assign(
      Object.create({ weakStem: 'Hacked', partitive: 'Hacked' }),
      { strongStem: 'Xyze', illativeSuffix: 'en' }
    );
    assert.equal(inflectNatureNounSurname('Xyz', 'genitive', partialStemDef as never), 'Xyzn');
    assert.equal(inflectNatureNounSurname('Xyz', 'partitive', partialStemDef as never), 'Xyz');
  });
});
