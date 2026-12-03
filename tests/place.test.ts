/**
 * Unit and linguistic accuracy benchmark tests for Finnish place name inflection
 * and local case detection (Milestone 4).
 *
 * @packageDocumentation
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MUNICIPALITY_TEST_CASES } from './fixtures/municipalities.fixture.ts';
import {
  FINNISH_REGION_TEST_CASES,
  HISTORICAL_REGION_TEST_CASES,
  type RegionTestCase
} from './fixtures/regions.fixture.ts';
import { detectLocalCase, inflectPlace } from '../src/place/inflect-place.ts';
import { inflect, inflectPerson, type GrammaticalCase } from '../src/index.ts';

describe('Official Finnish Municipalities Benchmark (Full Spatial Triad on 308 Municipalities)', () => {
  it('achieves high accuracy on local case selection (in vs. on) for all 308 municipalities', () => {
    let passed = 0;
    const unexpectedFailures: Array<{ name: string; expected: string; actual: string }> = [];

    for (const tc of MUNICIPALITY_TEST_CASES) {
      const actualType = detectLocalCase(tc.name);
      if (actualType === tc.localCaseType) {
        passed++;
      } else {
        unexpectedFailures.push({ name: tc.name, expected: tc.localCaseType, actual: actualType });
      }
    }

    assert.equal(
      unexpectedFailures.length,
      0,
      `Local case detection failed unexpectedly on ${unexpectedFailures.length} municipalities:\n` +
        unexpectedFailures.map((f) => `  ${f.name}: expected ${f.expected}, got ${f.actual}`).join('\n')
    );
    assert.equal(passed, 308);
  });

  it('correctly inflects all 308 municipalities into their primary local case form (missä)', () => {
    let passed = 0;
    const unexpectedFailures: Array<{ name: string; expected: string; actual: string }> = [];

    for (const tc of MUNICIPALITY_TEST_CASES) {
      const actual = inflectPlace(tc.name, 'local');
      if (actual === tc.localCase) {
        passed++;
      } else {
        unexpectedFailures.push({ name: tc.name, expected: tc.localCase, actual });
      }
    }

    assert.equal(
      unexpectedFailures.length,
      0,
      `Primary local case inflection failed unexpectedly on ${unexpectedFailures.length} municipalities:\n` +
        unexpectedFailures.map((f) => `  ${f.name}: expected ${f.expected}, got ${f.actual}`).join('\n')
    );
    assert.equal(passed, 308);
  });

  it('correctly inflects all 308 municipalities into genitive', () => {
    let passed = 0;
    const failures: Array<{ name: string; expected: string; actual: string }> = [];

    for (const tc of MUNICIPALITY_TEST_CASES) {
      const actual = inflectPlace(tc.name, 'genitive');
      if (actual === tc.genitive) {
        passed++;
      } else {
        failures.push({ name: tc.name, expected: tc.genitive, actual });
      }
    }

    assert.equal(
      failures.length,
      0,
      `Genitive inflection failed on ${failures.length} municipalities:\n` +
        failures.map((f) => `  ${f.name}: expected ${f.expected}, got ${f.actual}`).join('\n')
    );
    assert.equal(passed, 308);
  });

  it('correctly inflects all 308 municipalities into destination local case (mihin / localTo)', () => {
    let passed = 0;
    const unexpectedFailures: Array<{ name: string; expected: string; actual: string }> = [];

    for (const tc of MUNICIPALITY_TEST_CASES) {
      const actual = inflectPlace(tc.name, 'localTo');
      if (actual === tc.localTo) {
        passed++;
      } else {
        unexpectedFailures.push({ name: tc.name, expected: tc.localTo, actual });
      }
    }

    assert.equal(
      unexpectedFailures.length,
      0,
      `localTo inflection failed unexpectedly on ${unexpectedFailures.length} municipalities:\n` +
        unexpectedFailures.map((f) => `  ${f.name}: expected ${f.expected}, got ${f.actual}`).join('\n')
    );
    assert.equal(passed, 308);
  });

  it('correctly inflects all 308 municipalities into source local case (mistä / localFrom)', () => {
    let passed = 0;
    const unexpectedFailures: Array<{ name: string; expected: string; actual: string }> = [];

    for (const tc of MUNICIPALITY_TEST_CASES) {
      const actual = inflectPlace(tc.name, 'localFrom');
      if (actual === tc.localFrom) {
        passed++;
      } else {
        unexpectedFailures.push({ name: tc.name, expected: tc.localFrom, actual });
      }
    }

    assert.equal(
      unexpectedFailures.length,
      0,
      `localFrom inflection failed unexpectedly on ${unexpectedFailures.length} municipalities:\n` +
        unexpectedFailures.map((f) => `  ${f.name}: expected ${f.expected}, got ${f.actual}`).join('\n')
    );
    assert.equal(passed, 308);
  });

  it('correctly inflects compound place names with inflecting adjective prefixes [BUG-004]', () => {
    assert.equal(inflectPlace('Uusikaupunki', 'localFrom'), 'Uudestakaupungista');
    assert.equal(inflectPlace('Uusikaupunki', 'elative'), 'Uudestakaupungista');
    assert.equal(inflectPlace('Isokyrö', 'localFrom'), 'Isostakyröstä');
    assert.equal(inflectPlace('Isokyrö', 'elative'), 'Isostakyröstä');
    assert.equal(inflectPlace('Uusikaarlepyy', 'localFrom'), 'Uudestakaarlepyystä');
    assert.equal(inflectPlace('Uusikaarlepyy', 'elative'), 'Uudestakaarlepyystä');
  });

  it('correctly inflects all 11 internal-case plural -inen municipalities into plural external cases [BUG-007]', () => {
    const pluralInenCases: ReadonlyArray<readonly [string, string, string, string]> = [
      ['Huittinen', 'Huittisilla', 'Huittisilta', 'Huittisille'],
      ['Ikaalinen', 'Ikaalisilla', 'Ikaalisilta', 'Ikaalisille'],
      ['Jokioinen', 'Jokioisilla', 'Jokioisilta', 'Jokioisille'],
      ['Joroinen', 'Joroisilla', 'Joroisilta', 'Joroisille'],
      ['Kaskinen', 'Kaskisilla', 'Kaskisilta', 'Kaskisille'],
      ['Kauniainen', 'Kauniaisilla', 'Kauniaisilta', 'Kauniaisille'],
      ['Kuhmoinen', 'Kuhmoisilla', 'Kuhmoisilta', 'Kuhmoisille'],
      ['Nousiainen', 'Nousiaisilla', 'Nousiaisilta', 'Nousiaisille'],
      ['Oulainen', 'Oulaisilla', 'Oulaisilta', 'Oulaisille'],
      ['Pornainen', 'Pornaisilla', 'Pornaisilta', 'Pornaisille'],
      ['Siikainen', 'Siikaisilla', 'Siikaisilta', 'Siikaisille']
    ];

    for (const [name, adessive, ablative, allative] of pluralInenCases) {
      assert.equal(inflectPlace(name, 'adessive'), adessive);
      assert.equal(inflectPlace(name, 'ablative'), ablative);
      assert.equal(inflectPlace(name, 'allative'), allative);
    }

    assert.equal(inflect('Kauniainen', 'allative'), 'Kauniaisille');
    assert.equal(inflectPlace('Kauniainen', 'local', { localCase: 'on' }), 'Kauniaisilla');
  });

  it('inflects the sole singular -inen municipality outlier Kaustinen in singular [BUG-007]', () => {
    assert.equal(inflectPlace('Kaustinen', 'local'), 'Kaustisella');
    assert.equal(inflectPlace('Kaustinen', 'localFrom'), 'Kaustiselta');
    assert.equal(inflectPlace('Kaustinen', 'localTo'), 'Kaustiselle');
    assert.equal(inflectPlace('Kaustinen', 'adessive'), 'Kaustisella');
    assert.equal(inflectPlace('Kaustinen', 'ablative'), 'Kaustiselta');
    assert.equal(inflectPlace('Kaustinen', 'allative'), 'Kaustiselle');
    assert.equal(inflectPlace('Kaustinen', 'inessive'), 'Kaustisessa');
    assert.equal(inflectPlace('Kaustinen', 'elative'), 'Kaustisesta');
    assert.equal(inflectPlace('Kaustinen', 'illative'), 'Kaustiseen');
    assert.equal(inflectPlace('Kaustinen', 'genitive'), 'Kaustisen');
    assert.equal(inflectPlace('Kaustinen', 'partitive'), 'Kaustista');
  });

  it('correctly inflects irregular municipalities into explicit elative and ablative forms [BUG-003]', () => {
    assert.equal(inflectPlace('Kuortane', 'ablative'), 'Kuortaneelta');
    assert.equal(inflectPlace('Keitele', 'ablative'), 'Keiteleeltä');
    assert.equal(inflectPlace('Kempele', 'elative'), 'Kempeleestä');
    assert.equal(inflectPlace('Pälkäne', 'ablative'), 'Pälkäneeltä');
    assert.equal(inflectPlace('Savitaipale', 'ablative'), 'Savitaipaleelta');
    assert.equal(inflectPlace('Alavus', 'ablative'), 'Alavudelta');
    assert.equal(inflectPlace('Kannus', 'elative'), 'Kannuksesta');
    assert.equal(inflectPlace('Muhos', 'ablative'), 'Muhokselta');
    assert.equal(inflectPlace('Nurmes', 'elative'), 'Nurmeksesta');
    assert.equal(inflectPlace('Varkaus', 'elative'), 'Varkaudesta');
    assert.equal(inflectPlace('Kangasala', 'ablative'), 'Kangasalta');
    assert.equal(inflectPlace('Geta', 'elative'), 'Getasta');
    assert.equal(inflectPlace('Pihtipudas', 'ablative'), 'Pihtiputaalta');
    assert.equal(inflectPlace('Punkalaidun', 'ablative'), 'Punkalaitumelta');
    assert.equal(inflectPlace('Rautalampi', 'ablative'), 'Rautalammilta');
    assert.equal(inflectPlace('Toholampi', 'ablative'), 'Toholammilta');
    assert.equal(inflectPlace('Loppi', 'ablative'), 'Lopelta');
    assert.equal(inflectPlace('Enontekiö', 'ablative'), 'Enontekiöltä');
    assert.equal(inflectPlace('Korsnäs', 'elative'), 'Korsnäsistä');
    assert.equal(inflectPlace('Kirkkonummi', 'ablative'), 'Kirkkonummelta');
  });

  it('correctly resolves compound toponym vowel harmony and -pää/-pyy illatives [BUG-010]', () => {
    assert.equal(inflectPlace('Oripää', 'local'), 'Oripäässä');
    assert.equal(inflectPlace('Oripää', 'localFrom'), 'Oripäästä');
    assert.equal(inflectPlace('Oripää', 'localTo'), 'Oripäähän');
    assert.equal(inflectPlace('Oripää', 'partitive'), 'Oripäätä');
    assert.equal(inflectPlace('Oripää', 'illative'), 'Oripäähän');

    assert.equal(inflectPlace('Kankaanpää', 'local'), 'Kankaanpäässä');
    assert.equal(inflectPlace('Kankaanpää', 'localFrom'), 'Kankaanpäästä');
    assert.equal(inflectPlace('Kankaanpää', 'localTo'), 'Kankaanpäähän');
    assert.equal(inflectPlace('Kankaanpää', 'partitive'), 'Kankaanpäätä');
    assert.equal(inflectPlace('Kankaanpää', 'illative'), 'Kankaanpäähän');

    assert.equal(inflectPlace('Järvenpää', 'localTo'), 'Järvenpäähän');
    assert.equal(inflectPlace('Järvenpää', 'illative'), 'Järvenpäähän');

    assert.equal(inflectPlace('Sodankylä', 'local'), 'Sodankylässä');
    assert.equal(inflectPlace('Sodankylä', 'localFrom'), 'Sodankylästä');
    assert.equal(inflectPlace('Sodankylä', 'partitive'), 'Sodankylää');

    assert.equal(inflectPlace('Kruunupyy', 'local'), 'Kruunupyyssä');
    assert.equal(inflectPlace('Kruunupyy', 'localFrom'), 'Kruunupyystä');
    assert.equal(inflectPlace('Kruunupyy', 'localTo'), 'Kruunupyyhyn');
    assert.equal(inflectPlace('Kruunupyy', 'partitive'), 'Kruunupyytä');
    assert.equal(inflectPlace('Kruunupyy', 'illative'), 'Kruunupyyhyn');
  });

  it('correctly classifies and inflects Mustasaari (internal) and Merikarvia (external) [BUG-011]', () => {
    assert.equal(detectLocalCase('Mustasaari'), 'in');
    assert.equal(inflectPlace('Mustasaari', 'local'), 'Mustasaaressa');
    assert.equal(inflectPlace('Mustasaari', 'localFrom'), 'Mustasaaresta');
    assert.equal(inflectPlace('Mustasaari', 'localTo'), 'Mustasaareen');
    assert.equal(inflect('Mustasaari', 'local'), 'Mustasaaressa');

    assert.equal(detectLocalCase('Merikarvia'), 'on');
    assert.equal(inflectPlace('Merikarvia', 'local'), 'Merikarvialla');
    assert.equal(inflectPlace('Merikarvia', 'localFrom'), 'Merikarvialta');
    assert.equal(inflectPlace('Merikarvia', 'localTo'), 'Merikarvialle');
    assert.equal(inflect('Merikarvia', 'local'), 'Merikarvialla');
  });

  it('accurately handles specific morphological edge cases (partitive and illative)', () => {
    for (const tc of MUNICIPALITY_TEST_CASES) {
      if (tc.partitive) {
        const actualPartitive = inflectPlace(tc.name, 'partitive');
        assert.equal(actualPartitive, tc.partitive, `Partitive mismatch for ${tc.name}`);
      }
      if (tc.illative) {
        const actualIllative = inflectPlace(tc.name, 'illative');
        assert.equal(actualIllative, tc.illative, `Illative mismatch for ${tc.name}`);
      }
    }
  });
});

describe('Place Name Suffix Heuristics & Fallbacks', () => {
  it('detects external local case for arbitrary place names with nature suffixes', () => {
    assert.equal(detectLocalCase('Kyläjärvi'), 'on');
    assert.equal(detectLocalCase('Isojoki'), 'on');
    assert.equal(detectLocalCase('Mustamäki'), 'on');
    assert.equal(detectLocalCase('Syvävesi'), 'on');
    assert.equal(detectLocalCase('Myllykoski'), 'on');
    assert.equal(detectLocalCase('Kivisalmi'), 'on');
    assert.equal(detectLocalCase('Kuusisaari'), 'on');
    assert.equal(detectLocalCase('Kultaniemi'), 'on');
  });

  it('detects internal local case for arbitrary settlement and landscape suffixes', () => {
    assert.equal(detectLocalCase('Peltokylä'), 'in');
    assert.equal(detectLocalCase('Mäntylahti'), 'in');
    assert.equal(detectLocalCase('Uusilinna'), 'in');
    assert.equal(detectLocalCase('Heinävesi'), 'on'); // -vesi takes external
  });

  it('inflects places across all remaining nominal cases and edge inputs', () => {
    // Edge inputs
    assert.equal(detectLocalCase(''), 'in');
    assert.equal(inflectPlace('', 'genitive'), '');
    assert.equal(inflectPlace('Helsinki', 'nominative'), 'Helsinki');

    // General case forms
    assert.equal(inflectPlace('Helsinki', 'elative'), 'Helsingistä');
    assert.equal(inflectPlace('Helsinki', 'allative'), 'Helsingille');
    assert.equal(inflectPlace('Helsinki', 'essive'), 'Helsinkinä');
    assert.equal(inflectPlace('Helsinki', 'translative'), 'Helsingiksi');
    assert.equal(inflectPlace('Tampere', 'essive'), 'Tampereena');

    // Nature place forms
    assert.equal(inflectPlace('Alajärvi', 'elative'), 'Alajärvestä');
    assert.equal(inflectPlace('Alajärvi', 'ablative'), 'Alajärveltä');
    assert.equal(inflectPlace('Alajärvi', 'allative'), 'Alajärvelle');
    assert.equal(inflectPlace('Alajärvi', 'essive'), 'Alajärvenä');
    assert.equal(inflectPlace('Alajärvi', 'translative'), 'Alajärveksi');

    // Long vowel place forms
    assert.equal(inflectPlace('Espoo', 'elative'), 'Espoosta');
    assert.equal(inflectPlace('Espoo', 'allative'), 'Espoolle');
    assert.equal(inflectPlace('Espoo', 'essive'), 'Espoona');
    assert.equal(inflectPlace('Espoo', 'translative'), 'Espooksi');
    assert.equal(inflectPlace('Ii', 'illative'), 'Iihin');

    // Consonant place forms
    assert.equal(inflectPlace('Finström', 'elative'), 'Finströmistä');
    assert.equal(inflectPlace('Finström', 'allative'), 'Finströmille');
    assert.equal(inflectPlace('Finström', 'essive'), 'Finströminä');
    assert.equal(inflectPlace('Finström', 'translative'), 'Finströmiksi');
    // Contextual macro local cases (local, localFrom, localTo)
    assert.equal(inflectPlace('Helsinki', 'local'), 'Helsingissä');
    assert.equal(inflectPlace('Helsinki', 'localFrom'), 'Helsingistä');
    assert.equal(inflectPlace('Helsinki', 'localTo'), 'Helsinkiin');
    assert.equal(inflectPlace('Tampere', 'local'), 'Tampereella');
    assert.equal(inflectPlace('Tampere', 'localFrom'), 'Tampereelta');
    assert.equal(inflectPlace('Tampere', 'localTo'), 'Tampereelle');
    assert.equal(inflectPlace('Kirkkonummi', 'localTo'), 'Kirkkonummelle');
    assert.equal(inflectPlace('Kuortane', 'localTo'), 'Kuortaneelle');

    // Grammatical illative distinction for external-case place
    assert.equal(inflectPlace('Tampere', 'illative'), 'Tampereeseen');
    assert.equal(inflectPlace('Kuortane', 'illative'), 'Kuortaneeseen');

    // Explicit override via options
    assert.equal(inflectPlace('Helsinki', 'local', { localCase: 'on' }), 'Helsingillä');
    assert.equal(inflectPlace('Helsinki', 'localTo', { localCase: 'on' }), 'Helsingille');
    assert.equal(inflectPlace('Tampere', 'local', { localCase: 'in' }), 'Tampereessa');
    assert.equal(inflectPlace('Tampere', 'localTo', { localCase: 'in' }), 'Tampereeseen');
  });

  it('inflects specialized toponyms, exonyms, abbreviations, and foreign names accurately', () => {
    // 1. Surnames/places in -nen with local and grammatical cases
    assert.equal(inflectPlace('Virtanen', 'local'), 'Virtasessa');
    assert.equal(inflectPlace('Virtanen', 'localFrom'), 'Virtasesta');
    assert.equal(inflectPlace('Virtanen', 'localTo'), 'Virtaseen');
    assert.equal(inflectPlace('Virtanen', 'genitive'), 'Virtasen');
    assert.equal(inflectPlace('Virtanen', 'partitive'), 'Virtasta');
    assert.equal(inflectPlace('Virtanen', 'illative'), 'Virtaseen');
    assert.equal(inflectPlace('Virtanen', 'adessive'), 'Virtasella');
    assert.equal(inflectPlace('Virtanen', 'ablative'), 'Virtaselta');
    assert.equal(inflectPlace('Virtanen', 'allative'), 'Virtaselle');
    assert.equal(inflectPlace('Virtanen', 'essive'), 'Virtasena');
    assert.equal(inflectPlace('Virtanen', 'translative'), 'Virtaseksi');
    assert.equal(inflect('Virtanen', 'local'), 'Virtasessa');

    // 2. Plural -inen municipalities
    assert.equal(inflectPlace('Kauniainen', 'localFrom'), 'Kauniaisista');
    assert.equal(inflectPlace('Huittinen', 'localFrom'), 'Huittisista');
    assert.equal(inflectPlace('Parainen', 'localFrom'), 'Paraisilta');
    assert.equal(inflectPlace('Uurainen', 'localFrom'), 'Uuraisilta');

    // 3. Vowel-less abbreviations (Koski Tl, HJK) requiring colon separation
    assert.equal(inflectPlace('Koski Tl', 'local'), 'Koski Tl:llä');
    assert.equal(inflectPlace('Koski Tl', 'localFrom'), 'Koski Tl:ltä');
    assert.equal(inflectPlace('Koski Tl', 'localTo'), 'Koski Tl:lle');
    assert.equal(inflectPlace('Koski Tl', 'genitive'), 'Koski Tl:n');
    assert.equal(inflectPlace('Koski Tl', 'partitive'), 'Koski Tl:ää');
    assert.equal(inflectPlace('Koski Tl', 'illative'), 'Koski Tl:ään');
    assert.equal(inflectPlace('Koski Tl', 'inessive'), 'Koski Tl:ssä');
    assert.equal(inflectPlace('Koski Tl', 'elative'), 'Koski Tl:stä');
    assert.equal(inflectPlace('Koski Tl', 'essive'), 'Koski Tl:nä');
    assert.equal(inflectPlace('Koski Tl', 'translative'), 'Koski Tl:ksi');
    assert.equal(inflectPlace('HJK', 'local'), 'HJK:ssa');
    assert.equal(inflectPlace('VR', 'adessive'), 'VR:llä');
    assert.equal(inflectPlace('HZ', 'adessive'), 'HZ:lla');
    assert.equal(inflect('Koski Tl', 'localFrom'), 'Koski Tl:ltä');

    // 4. Non-alphanumeric and non-Latin endings
    assert.equal(inflectPlace('Studio_', 'local'), 'Studio_:ssa');
    assert.equal(inflectPlace('Agent007', 'allative'), 'Agent007:lle');
    assert.equal(inflectPlace('Agent007', 'localTo'), 'Agent007:iin');
    assert.equal(inflectPlace('朧', 'local'), '朧:ssä');
    assert.equal(inflectPerson('Agent007', 'genitive'), 'Agent007:n');
    assert.equal(inflectPerson('Agent007', 'partitive'), 'Agent007:a');
    assert.equal(inflectPerson('Agent007', 'illative'), 'Agent007:iin');
    assert.equal(inflectPerson('Agent007', 'adessive'), 'Agent007:lla');

    // 5. Exonyms and compound places
    assert.equal(inflectPlace('Uusi-Seelanti', 'local'), 'Uudessa-Seelannissa');
    assert.equal(inflectPlace('Uusi-Seelanti', 'localFrom'), 'Uudesta-Seelannista');
    assert.equal(inflectPlace('Uusi-Seelanti', 'localTo'), 'Uuteen-Seelantiin');
    assert.equal(inflectPlace('Iso-Britannia', 'local'), 'Isossa-Britanniassa');
    assert.equal(inflectPlace('Iso-Britannia', 'localFrom'), 'Isosta-Britanniasta');
    assert.equal(inflectPlace('Iso-Britannia', 'localTo'), 'Isoon-Britanniaan');
    assert.equal(inflectPlace('Thaimaa', 'local'), 'Thaimaassa');
    assert.equal(inflectPlace('Thaimaa', 'localTo'), 'Thaimaahan');
    assert.equal(inflectPlace('Kanariansaaret', 'local'), 'Kanariansaarilla');
    assert.equal(inflectPlace('Kanariansaaret', 'localFrom'), 'Kanariansaarilta');
    assert.equal(inflectPlace('Kanariansaaret', 'localTo'), 'Kanariansaarille');
    assert.equal(inflectPlace('Kanariansaaret', 'genitive'), 'Kanariansaarten');
    assert.equal(inflectPlace('Kanariansaaret', 'partitive'), 'Kanariansaaria');
    assert.equal(inflectPlace('Kanariansaaret', 'illative'), 'Kanariansaariin');
    assert.equal(inflectPlace('Kanariansaaret', 'inessive'), 'Kanariansaarissa');
    assert.equal(inflectPlace('Kanariansaaret', 'elative'), 'Kanariansaarista');
    assert.equal(inflectPlace('Kanariansaaret', 'essive'), 'Kanariansaarina');
    assert.equal(inflectPlace('Kanariansaaret', 'translative'), 'Kanariansaariksi');
    assert.equal(inflect('Uusi-Seelanti', 'local'), 'Uudessa-Seelannissa');
    assert.equal(inflect('Kanariansaaret', 'local'), 'Kanariansaarilla');

    // 6. Accented tail characters and macrons (Hokkaidō)
    assert.equal(inflectPlace('Hokkaidō', 'local'), 'Hokkaidōssa');
    assert.equal(inflectPlace('Hokkaidō', 'localFrom'), 'Hokkaidōsta');
    assert.equal(inflectPlace('Hokkaidō', 'localTo'), 'Hokkaidōhon');
    assert.equal(inflectPlace('Hokkaidō', 'partitive'), 'Hokkaidōta');
    assert.equal(inflectPlace('Hokkaidō', 'genitive'), 'Hokkaidōn');
    assert.equal(inflectPlace('Hokkaidō', 'adessive'), 'Hokkaidōlla');
    assert.equal(inflectPlace('Hokkaidō', 'ablative'), 'Hokkaidōlta');
    assert.equal(inflectPlace('Hokkaidō', 'allative'), 'Hokkaidōlle');
    assert.equal(inflectPlace('Hokkaidō', 'essive'), 'Hokkaidōna');
    assert.equal(inflectPlace('Hokkaidō', 'translative'), 'Hokkaidōksi');
    assert.equal(inflectPlace('Åland', 'local'), 'Ålandissa');
    assert.equal(inflect('Hokkaidō', 'local'), 'Hokkaidōssa');
    assert.equal(inflect('Hokkaidō', 'genitive'), 'Hokkaidōn');

    // 7. Long vowel partitives, nature suffixes, and island provinces
    assert.equal(inflectPlace('Lontoo', 'partitive'), 'Lontoota');
    assert.equal(inflectPlace('Lahti', 'local'), 'Lahdessa');
    assert.equal(inflectPlace('Lahti', 'localFrom'), 'Lahdesta');
    assert.equal(inflectPlace('Lahti', 'localTo'), 'Lahteen');
    assert.equal(inflectPlace('Lahti', 'genitive'), 'Lahden');
    assert.equal(inflectPlace('Lahti', 'partitive'), 'Lahtea');
    assert.equal(inflectPlace('Virrat', 'local'), 'Virroilla');
    assert.equal(inflectPlace('Virrat', 'localFrom'), 'Virroilta');
    assert.equal(inflectPlace('Virrat', 'localTo'), 'Virroille');
    assert.equal(inflectPlace('Ahvenanmaa', 'local'), 'Ahvenanmaalla');
    assert.equal(inflectPlace('Ahvenanmaa', 'localFrom'), 'Ahvenanmaalta');
    assert.equal(inflectPlace('Ahvenanmaa', 'localTo'), 'Ahvenanmaalle');
    assert.equal(inflectPlace('Ahvenanmaa', 'genitive'), 'Ahvenanmaan');
  });

  it('correctly inflects Mauritius into illative Mauritiukseen while preserving external localTo [BUG-008]', () => {
    assert.equal(inflectPlace('Mauritius', 'illative'), 'Mauritiukseen');
    assert.equal(inflectPlace('Mauritius', 'localTo'), 'Mauritiukselle');
    assert.equal(inflectPlace('Mauritius', 'local'), 'Mauritiuksella');
    assert.equal(inflectPlace('Mauritius', 'localFrom'), 'Mauritiukselta');
    assert.equal(inflectPlace('Mauritius', 'genitive'), 'Mauritiuksen');
    assert.equal(inflectPlace('Mauritius', 'partitive'), 'Mauritiusta');
  });

  it('correctly inflects Virrat into internal local cases alongside external local cases [BUG-009]', () => {
    assert.equal(inflectPlace('Virrat', 'inessive'), 'Virroissa');
    assert.equal(inflectPlace('Virrat', 'elative'), 'Virroista');
    assert.equal(inflectPlace('Virrat', 'illative'), 'Virtoihin');
    assert.equal(inflectPlace('Virrat', 'adessive'), 'Virroilla');
    assert.equal(inflectPlace('Virrat', 'ablative'), 'Virroilta');
    assert.equal(inflectPlace('Virrat', 'allative'), 'Virroille');
    assert.equal(inflectPlace('Virrat', 'local'), 'Virroilla');
    assert.equal(inflectPlace('Virrat', 'localFrom'), 'Virroilta');
    assert.equal(inflectPlace('Virrat', 'localTo'), 'Virroille');
    assert.equal(inflectPlace('Virrat', 'genitive'), 'Virtojen');
    assert.equal(inflectPlace('Virrat', 'partitive'), 'Virtoja');
  });

  it('maintains parity between unified inflect() PlacePreferenceParams and inflectPlace() [BUG-013]', () => {
    assert.equal(inflect('Tampere', 'local', { preference: { localCase: 'in' } }), inflectPlace('Tampere', 'local', { localCase: 'in' }));
    assert.equal(inflect('Helsinki', 'localTo', { preference: { localCase: 'on' } }), inflectPlace('Helsinki', 'localTo', { localCase: 'on' }));
  });

  it('generates full 11-case paradigms algorithmically for plural -inen municipalities', () => {
    assert.equal(inflectPlace('Kauniainen', 'genitive'), 'Kauniaisten');
    assert.equal(inflectPlace('Kauniainen', 'partitive'), 'Kauniaisia');
    assert.equal(inflectPlace('Kauniainen', 'inessive'), 'Kauniaisissa');
    assert.equal(inflectPlace('Kauniainen', 'elative'), 'Kauniaisista');
    assert.equal(inflectPlace('Kauniainen', 'illative'), 'Kauniaisiin');
    assert.equal(inflectPlace('Kauniainen', 'essive'), 'Kauniaisina');
    assert.equal(inflectPlace('Kauniainen', 'translative'), 'Kauniaisiksi');
    assert.equal(inflect('Kauniainen', 'genitive'), 'Kauniaisten');
    assert.equal(inflect('Kauniainen', 'essive'), 'Kauniaisina');

    assert.equal(inflectPlace('Parainen', 'genitive'), 'Paraisten');
    assert.equal(inflectPlace('Parainen', 'essive'), 'Paraisina');
    assert.equal(inflectPlace('Parainen', 'translative'), 'Paraisiksi');
    assert.equal(inflect('Parainen', 'essive'), 'Paraisina');
    assert.equal(inflectPlace('Uurainen', 'essive'), 'Uuraisina');
    assert.equal(inflectPlace('Uurainen', 'translative'), 'Uuraisiksi');
  });

  it('resolves gradation-resistant, multi-word, external -lahti, and Kotus type 8 -e municipalities algorithmically', () => {
    // Gradation-resistant loan/non-native stems (Geta keeps single -t- ungraded)
    assert.equal(inflectPlace('Geta', 'genitive'), 'Getan');
    assert.equal(inflectPlace('Geta', 'local'), 'Getassa');
    assert.equal(inflectPlace('Geta', 'localTo'), 'Getaan');
    assert.equal(inflectPlace('Geta', 'essive'), 'Getana');

    // Multi-word and hyphenated municipal names where only the head inflects
    assert.equal(inflectPlace('Pedersören kunta', 'genitive'), 'Pedersören kunnan');
    assert.equal(inflectPlace('Pedersören kunta', 'local'), 'Pedersören kunnassa');
    assert.equal(inflectPlace('Pedersören kunta', 'localTo'), 'Pedersören kuntaan');
    assert.equal(inflectPlace('Mänttä-Vilppula', 'local'), 'Mänttä-Vilppulassa');
    assert.equal(inflectPlace('Mänttä-Vilppula', 'genitive'), 'Mänttä-Vilppulan');

    // Nature-noun suffixes with external local case conventions and consonant stems
    assert.equal(inflectPlace('Lapinlahti', 'local'), 'Lapinlahdella');
    assert.equal(inflectPlace('Lapinlahti', 'localTo'), 'Lapinlahdelle');
    assert.equal(inflectPlace('Ruokolahti', 'local'), 'Ruokolahdella');
    assert.equal(inflectPlace('Kirkkonummi', 'local'), 'Kirkkonummella');
    assert.equal(inflectPlace('Korsnäs', 'local'), 'Korsnäsissä');

    // Kotus type 8 short-e stems (single e preserved in weak grade)
    assert.equal(inflectPlace('Muurame', 'genitive'), 'Muuramen');
    assert.equal(inflectPlace('Raahe', 'genitive'), 'Raahen');
    assert.equal(inflectPlace('Kumlinge', 'genitive'), 'Kumlingen');
  });

  it('generates full paradigms for Kotus type 48 (hame) lengthened -e places', () => {
    assert.equal(inflectPlace('Tampere', 'essive'), 'Tampereena');
    assert.equal(inflectPlace('Tampere', 'translative'), 'Tampereeksi');
    assert.equal(inflectPlace('Kempele', 'essive'), 'Kempeleenä');
    assert.equal(inflectPlace('Kempele', 'translative'), 'Kempeleeksi');
    assert.equal(inflectPlace('Keitele', 'translative'), 'Keiteleeksi');
  });

  it('generates full paradigms for Kotus type 39 (vastaus) -s places', () => {
    assert.equal(inflectPlace('Kannus', 'essive'), 'Kannuksena');
    assert.equal(inflectPlace('Kannus', 'translative'), 'Kannukseksi');
    assert.equal(inflectPlace('Kypros', 'essive'), 'Kyproksena');
    assert.equal(inflect('Kypros', 'inessive'), 'Kyproksessa');
    assert.equal(inflectPlace('Mauritius', 'translative'), 'Mauritiukseksi');
    assert.equal(inflect('Mauritius', 'local'), 'Mauritiuksella');
    assert.equal(inflectPlace('Muhos', 'essive'), 'Muhoksena');
    assert.equal(inflectPlace('Nurmes', 'translative'), 'Nurmekseksi');
  });

  it('generates full paradigms for Kotus type 40 (kalleus) -us places', () => {
    // Strong -te- appears in essive while weak -de- appears in closed-syllable cases
    assert.equal(inflectPlace('Alavus', 'essive'), 'Alavutena');
    assert.equal(inflectPlace('Alavus', 'translative'), 'Alavudeksi');
    assert.equal(inflectPlace('Varkaus', 'essive'), 'Varkautena');
    assert.equal(inflectPlace('Varkaus', 'translative'), 'Varkaudeksi');
    assert.equal(inflect('Varkaus', 'genitive'), 'Varkauden');
  });

  it('inflects solid congruent Uusi/Iso compounds while keeping invariant prefixes intact', () => {
    assert.equal(inflectPlace('Uusikaupunki', 'essive'), 'Uutenakaupunkina');
    assert.equal(inflectPlace('Uusikaupunki', 'translative'), 'Uudeksikaupungiksi');
    assert.equal(inflect('Uusikaupunki', 'local'), 'Uudessakaupungissa');
    assert.equal(inflectPlace('Uusikaarlepyy', 'essive'), 'Uutenakaarlepyynä');
    assert.equal(inflectPlace('Isokyrö', 'translative'), 'Isoksikyröksi');
    assert.equal(inflectPlace('Isojoki', 'local'), 'Isojoella');
    assert.equal(inflectPlace('Uusilinna', 'local'), 'Uusilinnassa');
  });

  it('inflects traditional -lampi municipalities with regular i-stem gradation', () => {
    assert.equal(inflectPlace('Rautalampi', 'essive'), 'Rautalampina');
    assert.equal(inflectPlace('Rautalampi', 'translative'), 'Rautalammiksi');
    assert.equal(inflectPlace('Toholampi', 'translative'), 'Toholammiksi');
  });

  it('assembles full 11-case paradigms for lexically irregular toponyms via StemParadigm', () => {
    assert.equal(inflectPlace('Suomi', 'essive'), 'Suomena');
    assert.equal(inflectPlace('Suomi', 'translative'), 'Suomeksi');
    assert.equal(inflect('Suomi', 'genitive'), 'Suomen');

    assert.equal(inflectPlace('Loppi', 'essive'), 'Loppena');
    assert.equal(inflectPlace('Loppi', 'translative'), 'Lopeksi');
    assert.equal(inflectPlace('Loppi', 'illative'), 'Loppeen');

    assert.equal(inflectPlace('Pihtipudas', 'essive'), 'Pihtiputaana');
    assert.equal(inflectPlace('Pihtipudas', 'translative'), 'Pihtiputaaksi');
    assert.equal(inflectPlace('Pihtipudas', 'illative'), 'Pihtiputaaseen');

    assert.equal(inflectPlace('Punkalaidun', 'essive'), 'Punkalaitumena');
    assert.equal(inflectPlace('Punkalaidun', 'translative'), 'Punkalaitumeksi');
    assert.equal(inflectPlace('Punkalaidun', 'illative'), 'Punkalaitumeen');

    assert.equal(inflectPlace('Virrat', 'essive'), 'Virtoina');
    assert.equal(inflectPlace('Virrat', 'translative'), 'Virroiksi');
    assert.equal(inflectPlace('Brändö', 'essive'), 'Brändönä');
    assert.equal(inflectPlace('Brändö', 'illative'), 'Brändöhön');
    assert.equal(inflectPlace('Föglö', 'translative'), 'Föglöksi');
    assert.equal(inflectPlace('Föglö', 'illative'), 'Föglöhön');
  });

  it('applies external-case haplology to Kangasala while keeping full stem in other cases', () => {
    assert.equal(inflectPlace('Kangasala', 'adessive'), 'Kangasalla');
    assert.equal(inflectPlace('Kangasala', 'ablative'), 'Kangasalta');
    assert.equal(inflectPlace('Kangasala', 'allative'), 'Kangasalle');
    assert.equal(inflectPlace('Kangasala', 'genitive'), 'Kangasalan');
    assert.equal(inflectPlace('Kangasala', 'partitive'), 'Kangasalaa');
    assert.equal(inflectPlace('Kangasala', 'inessive'), 'Kangasalassa');
    assert.equal(inflectPlace('Kangasala', 'elative'), 'Kangasalasta');
    assert.equal(inflectPlace('Kangasala', 'illative'), 'Kangasalaan');
    assert.equal(inflectPlace('Kangasala', 'essive'), 'Kangasalana');
    assert.equal(inflectPlace('Kangasala', 'translative'), 'Kangasalaksi');
  });
});

describe('11-Case Paradigm Verification for Irregular, Algorithmic, and State Toponyms [TEST-003]', () => {
  const ALL_GRAMMATICAL_CASES: readonly GrammaticalCase[] = [
    'nominative',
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
  ];

  type FullParadigmTuple = readonly [
    nominative: string,
    genitive: string,
    partitive: string,
    inessive: string,
    elative: string,
    illative: string,
    adessive: string,
    ablative: string,
    allative: string,
    essive: string,
    translative: string
  ];

  function assertFullParadigms(
    entries: readonly FullParadigmTuple[],
    checkAutoClassify = true
  ): void {
    for (const forms of entries) {
      const nominative = forms[0];
      for (let i = 0; i < ALL_GRAMMATICAL_CASES.length; i++) {
        const grammaticalCase = ALL_GRAMMATICAL_CASES[i]!;
        const expected = forms[i]!;
        assert.equal(
          inflectPlace(nominative, grammaticalCase),
          expected,
          `inflectPlace(${nominative}, ${grammaticalCase})`
        );
        assert.equal(
          inflect(nominative, grammaticalCase, { role: 'place' }),
          expected,
          `inflect(${nominative}, ${grammaticalCase}, { role: 'place' })`
        );
        if (checkAutoClassify) {
          assert.equal(
            inflect(nominative, grammaticalCase),
            expected,
            `inflect(${nominative}, ${grammaticalCase})`
          );
        }
      }
    }
  }

  it('verifies all 11 grammatical cases for lexically irregular StemParadigm toponyms and Kangasala external haplology', () => {
    const irregularParadigms: readonly FullParadigmTuple[] = [
      // IRREGULAR_PLACE_PARADIGMS: i -> e stem shift combined with pp -> p gradation
      [
        'Loppi', 'Lopen', 'Loppea',
        'Lopessa', 'Lopesta', 'Loppeen',
        'Lopella', 'Lopelta', 'Lopelle',
        'Loppena', 'Lopeksi'
      ],
      // IRREGULAR_PLACE_PARADIGMS: Kotus type 41 (*vieras*) inverse gradation d -> t with lengthened -aa-
      [
        'Pihtipudas', 'Pihtiputaan', 'Pihtipudasta',
        'Pihtiputaassa', 'Pihtiputaasta', 'Pihtiputaaseen',
        'Pihtiputaalla', 'Pihtiputaalta', 'Pihtiputaalle',
        'Pihtiputaana', 'Pihtiputaaksi'
      ],
      // IRREGULAR_PLACE_PARADIGMS: Kotus type 33 (*kytkin*) inverse gradation d -> t with -un -> -ume-
      [
        'Punkalaidun', 'Punkalaitumen', 'Punkalaidunta',
        'Punkalaitumessa', 'Punkalaitumesta', 'Punkalaitumeen',
        'Punkalaitumella', 'Punkalaitumelta', 'Punkalaitumelle',
        'Punkalaitumena', 'Punkalaitumeksi'
      ],
      // IRREGULAR_PLACE_PARADIGMS: Kotus type 7 (*ovi*) i -> e stem alternation
      [
        'Suomi', 'Suomen', 'Suomea',
        'Suomessa', 'Suomesta', 'Suomeen',
        'Suomella', 'Suomelta', 'Suomelle',
        'Suomena', 'Suomeksi'
      ],
      // IRREGULAR_PLACE_PARADIGMS: pluralia tantum with rt -> rr gradation (strong Virtoi- vs weak Virroi-)
      [
        'Virrat', 'Virtojen', 'Virtoja',
        'Virroissa', 'Virroista', 'Virtoihin',
        'Virroilla', 'Virroilta', 'Virroille',
        'Virtoina', 'Virroiksi'
      ],
      // KANGASALA_EXTERNAL_CASES: -la- haplology in external cases while keeping full Kangasala- stem elsewhere
      [
        'Kangasala', 'Kangasalan', 'Kangasalaa',
        'Kangasalassa', 'Kangasalasta', 'Kangasalaan',
        'Kangasalla', 'Kangasalta', 'Kangasalle',
        'Kangasalana', 'Kangasalaksi'
      ]
    ];

    assertFullParadigms(irregularParadigms);
  });

  it('verifies all 11 grammatical cases for algorithmic place classes, congruent Uusi/Iso compounds, and gradation-resistant stems', () => {
    const autoClassifiedAlgorithmicParadigms: readonly FullParadigmTuple[] = [
      // PLURAL_INEN_PLACES: pluralia tantum -inen -> -isi- stem with -isten genitive
      [
        'Kauniainen', 'Kauniaisten', 'Kauniaisia',
        'Kauniaisissa', 'Kauniaisista', 'Kauniaisiin',
        'Kauniaisilla', 'Kauniaisilta', 'Kauniaisille',
        'Kauniaisina', 'Kauniaisiksi'
      ],
      // TYPE_48_E_PLACES (back harmony): Kotus type 48 (*hame*) lengthened -ee-, -tta partitive, -seen illative
      [
        'Tampere', 'Tampereen', 'Tamperetta',
        'Tampereessa', 'Tampereesta', 'Tampereeseen',
        'Tampereella', 'Tampereelta', 'Tampereelle',
        'Tampereena', 'Tampereeksi'
      ],
      // TYPE_48_E_PLACES (front harmony): Kotus type 48 (*hame*) with front-harmonized suffixes (-ttä, -essä, -enä)
      [
        'Kempele', 'Kempeleen', 'Kempelettä',
        'Kempeleessä', 'Kempeleestä', 'Kempeleeseen',
        'Kempeleellä', 'Kempeleeltä', 'Kempeleelle',
        'Kempeleenä', 'Kempeleeksi'
      ],
      // TYPE_39_S_PLACES: Kotus type 39 (*vastaus*) -s -> -kse- with external default vs grammatical -ukseen illative
      [
        'Mauritius', 'Mauritiuksen', 'Mauritiusta',
        'Mauritiuksessa', 'Mauritiuksesta', 'Mauritiukseen',
        'Mauritiuksella', 'Mauritiukselta', 'Mauritiukselle',
        'Mauritiuksena', 'Mauritiukseksi'
      ],
      // TYPE_40_US_PLACES: Kotus type 40 (*kalleus*) strong -te- in essive/illative vs weak -de- in closed syllables
      [
        'Alavus', 'Alavuden', 'Alavutta',
        'Alavudessa', 'Alavudesta', 'Alavuteen',
        'Alavudella', 'Alavudelta', 'Alavudelle',
        'Alavutena', 'Alavudeksi'
      ],
      // UNHYPHENATED_INFLECTING_PREFIX_PLACES: solid congruent Uusi- prefix with back-harmony graded head (-kaupunki)
      [
        'Uusikaupunki', 'Uudenkaupungin', 'Uuttakaupunkia',
        'Uudessakaupungissa', 'Uudestakaupungista', 'Uuteenkaupunkiin',
        'Uudellakaupungilla', 'Uudeltakaupungilta', 'Uudellekaupungille',
        'Uutenakaupunkina', 'Uudeksikaupungiksi'
      ],
      // UNHYPHENATED_INFLECTING_PREFIX_PLACES: solid congruent Uusi- prefix with front long-vowel -pyy head (-hyn illative)
      [
        'Uusikaarlepyy', 'Uudenkaarlepyyn', 'Uuttakaarlepyytä',
        'Uudessakaarlepyyssä', 'Uudestakaarlepyystä', 'Uuteenkaarlepyyhyn',
        'Uudellakaarlepyyllä', 'Uudeltakaarlepyyltä', 'Uudellekaarlepyylle',
        'Uutenakaarlepyynä', 'Uudeksikaarlepyyksi'
      ],
      // UNHYPHENATED_INFLECTING_PREFIX_PLACES: solid congruent Iso- prefix with front-harmony head (-kyrö)
      [
        'Isokyrö', 'Isonkyrön', 'Isoakyröä',
        'Isossakyrössä', 'Isostakyröstä', 'Isoonkyröön',
        'Isollakyröllä', 'Isoltakyröltä', 'Isollekyrölle',
        'Isonakyrönä', 'Isoksikyröksi'
      ],
      // Hyphenated congruent Uusi- prefix combined with nt -> nn consonant gradation in head (-Seelanti)
      [
        'Uusi-Seelanti', 'Uuden-Seelannin', 'Uutta-Seelantia',
        'Uudessa-Seelannissa', 'Uudesta-Seelannista', 'Uuteen-Seelantiin',
        'Uudella-Seelannilla', 'Uudelta-Seelannilta', 'Uudelle-Seelannille',
        'Uutena-Seelantina', 'Uudeksi-Seelanniksi'
      ],
      // Hyphenated congruent Iso- prefix combined with ungraded vowel-final head (-Britannia)
      [
        'Iso-Britannia', 'Ison-Britannian', 'Isoa-Britanniaa',
        'Isossa-Britanniassa', 'Isosta-Britanniasta', 'Isoon-Britanniaan',
        'Isolla-Britannialla', 'Isolta-Britannialta', 'Isolle-Britannialle',
        'Isona-Britanniana', 'Isoksi-Britanniaksi'
      ],
      // NATURE_NOUN_BYPASS_PLACES: regular i-stem mp -> mm gradation (-lammin) instead of dialectal -lammen
      [
        'Rautalampi', 'Rautalammin', 'Rautalampia',
        'Rautalammissa', 'Rautalammista', 'Rautalampiin',
        'Rautalammilla', 'Rautalammilta', 'Rautalammille',
        'Rautalampina', 'Rautalammiksi'
      ]
    ];

    // GRADATION_RESISTANT_PLACES: single -t- resists gradation across all weak-stem cases
    // (explicit role: 'place' checked because single-word internal-case names without place suffixes default to 'person')
    const explicitRoleAlgorithmicParadigms: readonly FullParadigmTuple[] = [
      [
        'Geta', 'Getan', 'Getaa',
        'Getassa', 'Getasta', 'Getaan',
        'Getalla', 'Getalta', 'Getalle',
        'Getana', 'Getaksi'
      ]
    ];

    assertFullParadigms(autoClassifiedAlgorithmicParadigms, true);
    assertFullParadigms(explicitRoleAlgorithmicParadigms, false);
  });

  it('verifies all 11 grammatical cases for geopolitical state compounds, plural countries, and island archipelagos', () => {
    const stateCompoundParadigms: readonly FullParadigmTuple[] = [
      // FIXED_STATE_PHRASES: singular congruent participle (Yhdistynyt) + graded head (kuningaskunta)
      [
        'Yhdistynyt kuningaskunta', 'Yhdistyneen kuningaskunnan', 'Yhdistynyttä kuningaskuntaa',
        'Yhdistyneessä kuningaskunnassa', 'Yhdistyneestä kuningaskunnasta', 'Yhdistyneeseen kuningaskuntaan',
        'Yhdistyneellä kuningaskunnalla', 'Yhdistyneeltä kuningaskunnalta', 'Yhdistyneelle kuningaskunnalle',
        'Yhdistyneenä kuningaskuntana', 'Yhdistyneeksi kuningaskunnaksi'
      ],
      // FIXED_STATE_PHRASES: plural congruent participle (Yhdistyneet) + graded plural head (arabiemiraatit)
      [
        'Yhdistyneet arabiemiraatit', 'Yhdistyneiden arabiemiraattien', 'Yhdistyneitä arabiemiraatteja',
        'Yhdistyneissä arabiemiraateissa', 'Yhdistyneistä arabiemiraateista', 'Yhdistyneisiin arabiemiraatteihin',
        'Yhdistyneillä arabiemiraateilla', 'Yhdistyneiltä arabiemiraateilta', 'Yhdistyneille arabiemiraateille',
        'Yhdistyneinä arabiemiraatteina', 'Yhdistyneiksi arabiemiraateiksi'
      ],
      // FIXED_STATE_PHRASES: plural congruent participle (Yhdistyneet) + nt -> nn plural head (arabiemiirikunnat)
      [
        'Yhdistyneet arabiemiirikunnat', 'Yhdistyneiden arabiemiirikuntien', 'Yhdistyneitä arabiemiirikuntia',
        'Yhdistyneissä arabiemiirikunnissa', 'Yhdistyneistä arabiemiirikunnista', 'Yhdistyneisiin arabiemiirikuntiin',
        'Yhdistyneillä arabiemiirikunnilla', 'Yhdistyneiltä arabiemiirikunnilta', 'Yhdistyneille arabiemiirikunnille',
        'Yhdistyneinä arabiemiirikuntina', 'Yhdistyneiksi arabiemiirikunniksi'
      ],
      // STANDALONE_EMIRATES: capitalized standalone plural paradigm assembly
      [
        'Arabiemiraatit', 'Arabiemiraattien', 'Arabiemiraatteja',
        'Arabiemiraateissa', 'Arabiemiraateista', 'Arabiemiraatteihin',
        'Arabiemiraateilla', 'Arabiemiraateilta', 'Arabiemiraateille',
        'Arabiemiraatteina', 'Arabiemiraateiksi'
      ],
      // inflectRepublic: congruent -nen -> -se- adjective modifier paired with graded tasavalta
      [
        'Dominikaaninen tasavalta', 'Dominikaanisen tasavallan', 'Dominikaanista tasavaltaa',
        'Dominikaanisessa tasavallassa', 'Dominikaanisesta tasavallasta', 'Dominikaaniseen tasavaltaan',
        'Dominikaanisella tasavallalla', 'Dominikaaniselta tasavallalta', 'Dominikaaniselle tasavallalle',
        'Dominikaanisena tasavaltana', 'Dominikaaniseksi tasavallaksi'
      ],
      // inflectRepublic: invariant genitive modifier (Kongon) paired with graded tasavalta
      [
        'Kongon tasavalta', 'Kongon tasavallan', 'Kongon tasavaltaa',
        'Kongon tasavallassa', 'Kongon tasavallasta', 'Kongon tasavaltaan',
        'Kongon tasavallalla', 'Kongon tasavallalta', 'Kongon tasavallalle',
        'Kongon tasavaltana', 'Kongon tasavallaksi'
      ],
      // inflectPluralCountry: plural -maat stem (-mai-, -maiden, -maita, -maihin)
      [
        'Alankomaat', 'Alankomaiden', 'Alankomaita',
        'Alankomaissa', 'Alankomaista', 'Alankomaihin',
        'Alankomailla', 'Alankomailta', 'Alankomaille',
        'Alankomaina', 'Alankomaiksi'
      ],
      // inflectPluralCountry: plural -vallat stem with strong -valtoi- vs weak -valloi- gradation
      [
        'Yhdysvallat', 'Yhdysvaltojen', 'Yhdysvaltoja',
        'Yhdysvalloissa', 'Yhdysvalloista', 'Yhdysvaltoihin',
        'Yhdysvalloilla', 'Yhdysvalloilta', 'Yhdysvalloille',
        'Yhdysvaltoina', 'Yhdysvalloiksi'
      ],
      // inflectPluralIslandArchipelago (front harmony): epenthetic -ei- stem with -ejä partitive and -eihin illative
      [
        'Filippiinit', 'Filippiinien', 'Filippiinejä',
        'Filippiineissä', 'Filippiineistä', 'Filippiineihin',
        'Filippiineillä', 'Filippiineiltä', 'Filippiineille',
        'Filippiineinä', 'Filippiineiksi'
      ],
      // inflectPluralIslandArchipelago (back harmony): epenthetic -ei- stem with back-harmonized -eja, -eilla, -eina
      [
        'Malediivit', 'Malediivien', 'Malediiveja',
        'Malediiveissa', 'Malediiveista', 'Malediiveihin',
        'Malediiveilla', 'Malediiveilta', 'Malediiveille',
        'Malediiveina', 'Malediiveiksi'
      ]
    ];

    assertFullParadigms(stateCompoundParadigms);
  });

  it('verifies all 11 grammatical cases for Kotus type 20 Swedish-origin -ö municipalities and guarded heuristic fallback [BUG-021]', () => {
    const swedishLongOPlaces: readonly FullParadigmTuple[] = [
      // TYPE_20_O_PLACES: Åland -ö municipalities pronounced with long /øː/ (Kotus type 20 *filee*: -tä partitive, -hön illative)
      [
        'Brändö', 'Brändön', 'Brändötä',
        'Brändössä', 'Brändöstä', 'Brändöhön',
        'Brändöllä', 'Brändöltä', 'Brändölle',
        'Brändönä', 'Brändöksi'
      ],
      [
        'Eckerö', 'Eckerön', 'Eckerötä',
        'Eckerössä', 'Eckeröstä', 'Eckeröhön',
        'Eckeröllä', 'Eckeröltä', 'Eckerölle',
        'Eckerönä', 'Eckeröksi'
      ],
      [
        'Föglö', 'Föglön', 'Föglötä',
        'Föglössä', 'Föglöstä', 'Föglöhön',
        'Föglöllä', 'Föglöltä', 'Föglölle',
        'Föglönä', 'Föglöksi'
      ],
      [
        'Vårdö', 'Vårdön', 'Vårdötä',
        'Vårdössä', 'Vårdöstä', 'Vårdöhön',
        'Vårdöllä', 'Vårdöltä', 'Vårdölle',
        'Vårdönä', 'Vårdöksi'
      ]
    ];

    assertFullParadigms(swedishLongOPlaces, true);

    // Guarded [bcfqwxzå] + -ö heuristic fallback for unlisted Swedish archipelago toponyms
    assert.equal(inflectPlace('Bergö', 'genitive'), 'Bergön');
    assert.equal(inflectPlace('Bergö', 'partitive'), 'Bergötä');
    assert.equal(inflectPlace('Bergö', 'illative'), 'Bergöhön');
    assert.equal(inflectPlace('Fårö', 'partitive'), 'Fårötä');
    assert.equal(inflectPlace('Fårö', 'illative'), 'Fåröhön');
    assert.equal(inflectPlace('Vaxö', 'partitive'), 'Vaxötä');
    assert.equal(inflectPlace('Vaxö', 'illative'), 'Vaxöhön');
    assert.equal(inflectPlace('Västra-Bergö', 'partitive'), 'Västra-Bergötä');
    assert.equal(inflectPlace('Västra-Bergö', 'illative'), 'Västra-Bergöhön');

    // Non-regression: native Finnish -ö places, loan-modifier + native -ö compounds, and personal name Wäinö
    assert.equal(inflectPlace('Hämeenkyrö', 'partitive'), 'Hämeenkyröä');
    assert.equal(inflectPlace('Hämeenkyrö', 'illative'), 'Hämeenkyröön');
    assert.equal(inflectPlace('Kihniö', 'partitive'), 'Kihniötä');
    assert.equal(inflectPlace('Kihniö', 'illative'), 'Kihniöön');
    assert.equal(inflectPlace('Fysiikkayksikkö', 'partitive'), 'Fysiikkayksikköä');
    assert.equal(inflectPlace('Fysiikkayksikkö', 'illative'), 'Fysiikkayksikköön');
    assert.equal(inflectPlace('Bambumetsikkö', 'partitive'), 'Bambumetsikköä');
    assert.equal(inflectPlace('Bambumetsikkö', 'illative'), 'Bambumetsikköön');
    assert.equal(inflectPlace('Bensasäiliö', 'partitive'), 'Bensasäiliötä');
    assert.equal(inflectPlace('Bensasäiliö', 'illative'), 'Bensasäiliöön');
    assert.equal(inflectPlace('Fazer-Kyrö', 'partitive'), 'Fazer-Kyröä');
    assert.equal(inflectPlace('Fazer-Kyrö', 'illative'), 'Fazer-Kyröön');
    assert.equal(inflect('Wäinö', 'partitive'), 'Wäinöä');
    assert.equal(inflect('Wäinö', 'illative'), 'Wäinöön');
  });

  it('inflects Keuruu with external local cases while preserving grammatical illative [BUG-022]', () => {
    assert.equal(detectLocalCase('Keuruu'), 'on');

    // Contextual spatial triad (external local cases)
    assert.equal(inflectPlace('Keuruu', 'local'), 'Keuruulla');
    assert.equal(inflectPlace('Keuruu', 'localFrom'), 'Keuruulta');
    assert.equal(inflectPlace('Keuruu', 'localTo'), 'Keuruulle');
    assert.equal(inflect('Keuruu', 'local'), 'Keuruulla');
    assert.equal(inflect('Keuruu', 'localFrom'), 'Keuruulta');
    assert.equal(inflect('Keuruu', 'localTo'), 'Keuruulle');

    // Explicit internal localCase override still resolves to internal triad
    assert.equal(inflectPlace('Keuruu', 'local', { localCase: 'in' }), 'Keuruussa');
    assert.equal(inflectPlace('Keuruu', 'localFrom', { localCase: 'in' }), 'Keuruusta');
    assert.equal(inflectPlace('Keuruu', 'localTo', { localCase: 'in' }), 'Keuruuseen');

    // Full 11-case paradigm including double-vowel partitive (-ta) and grammatical illative (-seen)
    assertFullParadigms([
      [
        'Keuruu', 'Keuruun', 'Keuruuta',
        'Keuruussa', 'Keuruusta', 'Keuruuseen',
        'Keuruulla', 'Keuruulta', 'Keuruulle',
        'Keuruuna', 'Keuruuksi'
      ]
    ], true);
  });
});

describe('Official Finnish Regions & Historical Provinces Benchmark [TASK-004]', () => {
  const REGION_OBLIQUE_CASES = [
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

  function assertRegionBenchmark(regions: readonly RegionTestCase[]): void {
    for (const region of regions) {
      assert.equal(
        detectLocalCase(region.name),
        region.localCaseType,
        `detectLocalCase(${region.name})`
      );

      assert.equal(inflectPlace(region.name, 'local'), region.localCase, `inflectPlace(${region.name}, local)`);
      assert.equal(inflectPlace(region.name, 'localFrom'), region.localFrom, `inflectPlace(${region.name}, localFrom)`);
      assert.equal(inflectPlace(region.name, 'localTo'), region.localTo, `inflectPlace(${region.name}, localTo)`);
      assert.equal(inflect(region.name, 'local'), region.localCase, `inflect(${region.name}, local)`);
      assert.equal(inflect(region.name, 'localFrom'), region.localFrom, `inflect(${region.name}, localFrom)`);
      assert.equal(inflect(region.name, 'localTo'), region.localTo, `inflect(${region.name}, localTo)`);

      assert.equal(inflectPlace(region.name, 'nominative'), region.name);
      assert.equal(inflect(region.name, 'nominative', { role: 'place' }), region.name);
      assert.equal(inflect(region.name, 'nominative'), region.name);

      for (const targetCase of REGION_OBLIQUE_CASES) {
        const expected = region[targetCase];
        assert.equal(inflectPlace(region.name, targetCase), expected, `inflectPlace(${region.name}, ${targetCase})`);
        assert.equal(inflect(region.name, targetCase, { role: 'place' }), expected, `inflect(${region.name}, ${targetCase}, { role: 'place' })`);
        assert.equal(inflect(region.name, targetCase), expected, `inflect(${region.name}, ${targetCase})`);
      }
    }
  }

  it('achieves 100% spatial and 11-case accuracy across all 19 official Finnish administrative regions', () => {
    assert.equal(FINNISH_REGION_TEST_CASES.length, 19);
    assertRegionBenchmark(FINNISH_REGION_TEST_CASES);
  });

  it('achieves 100% spatial and 11-case accuracy across standalone and former historical Finnish regions', () => {
    assert.equal(HISTORICAL_REGION_TEST_CASES.length, 4);
    assertRegionBenchmark(HISTORICAL_REGION_TEST_CASES);
  });

  it('inflects derived sub-region compounds via hyphenated head delegation', () => {
    assert.equal(detectLocalCase('Länsi-Uusimaa'), 'on');
    assert.equal(inflectPlace('Länsi-Uusimaa', 'local'), 'Länsi-Uudellamaalla');
    assert.equal(inflectPlace('Länsi-Uusimaa', 'genitive'), 'Länsi-Uudenmaan');
    assert.equal(inflectPlace('Länsi-Uusimaa', 'illative'), 'Länsi-Uuteenmaahan');

    assert.equal(detectLocalCase('Etelä-Suomi'), 'in');
    assert.equal(inflectPlace('Etelä-Suomi', 'local'), 'Etelä-Suomessa');
    assert.equal(inflectPlace('Etelä-Suomi', 'genitive'), 'Etelä-Suomen');
    assert.equal(inflectPlace('Etelä-Suomi', 'partitive'), 'Etelä-Suomea');

    assert.equal(detectLocalCase('Etelä-Häme'), 'in');
    assert.equal(inflectPlace('Etelä-Häme', 'local'), 'Etelä-Hämeessä');
    assert.equal(inflectPlace('Etelä-Häme', 'partitive'), 'Etelä-Hämettä');
    assert.equal(inflectPlace('Etelä-Häme', 'illative'), 'Etelä-Hämeeseen');
  });
});
