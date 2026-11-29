import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { inflect, inflectPlace, detectLocalCase } from '../src/index.ts';
import {
  UN_COUNTRY_TEST_CASES,
  COUNTRY_VARIANT_TEST_CASES
} from './fixtures/un-countries.fixture.ts';

describe('UN Member States & Country Toponyms Benchmark', () => {
  it('achieves >= 90% accuracy (100% actual) across all official UN member states in local cases and genitive', () => {
    let successCount = 0;
    const failures: Array<{ country: string; field: string; got: string; want: string }> = [];

    for (const country of UN_COUNTRY_TEST_CASES) {
      const local = inflectPlace(country.name, 'local');
      const localFrom = inflectPlace(country.name, 'localFrom');
      const localTo = inflectPlace(country.name, 'localTo');
      const genitive = inflectPlace(country.name, 'genitive');

      let matches = true;
      if (local !== country.localCase) {
        failures.push({ country: country.name, field: 'local', got: local, want: country.localCase });
        matches = false;
      }
      if (localFrom !== country.localFrom) {
        failures.push({ country: country.name, field: 'localFrom', got: localFrom, want: country.localFrom });
        matches = false;
      }
      if (localTo !== country.localTo) {
        failures.push({ country: country.name, field: 'localTo', got: localTo, want: country.localTo });
        matches = false;
      }
      if (genitive !== country.genitive) {
        failures.push({ country: country.name, field: 'genitive', got: genitive, want: country.genitive });
        matches = false;
      }

      if (matches) {
        successCount++;
      }
    }

    const accuracy = successCount / UN_COUNTRY_TEST_CASES.length;
    assert.ok(
      accuracy >= 0.9,
      `Expected >= 90% accuracy on UN countries, got ${(accuracy * 100).toFixed(1)}%. Failures: ${JSON.stringify(failures)}`
    );
    assert.strictEqual(failures.length, 0, `Expected 0 failures on UN countries benchmark, got ${failures.length}`);
  });

  it('correctly detects local case type (in vs on) for island nations and mainland states', () => {
    for (const country of UN_COUNTRY_TEST_CASES) {
      const detected = detectLocalCase(country.name);
      assert.strictEqual(
        detected,
        country.localCaseType,
        `Mismatch in detectLocalCase for ${country.name}: got "${detected}", want "${country.localCaseType}"`
      );
    }
  });

  it('inflects commonly used alternative country names accurately', () => {
    for (const variant of COUNTRY_VARIANT_TEST_CASES) {
      assert.strictEqual(
        inflectPlace(variant.name, 'local'),
        variant.localCase,
        `Local mismatch for variant ${variant.name}`
      );
      assert.strictEqual(
        inflectPlace(variant.name, 'localFrom'),
        variant.localFrom,
        `LocalFrom mismatch for variant ${variant.name}`
      );
      assert.strictEqual(
        inflectPlace(variant.name, 'localTo'),
        variant.localTo,
        `LocalTo mismatch for variant ${variant.name}`
      );
      assert.strictEqual(
        inflectPlace(variant.name, 'genitive'),
        variant.genitive,
        `Genitive mismatch for variant ${variant.name}`
      );
    }
  });

  it('accurately handles complex multi-word compound states and kingdoms', () => {
    assert.strictEqual(
      inflectPlace('Dominikaaninen tasavalta', 'local'),
      'Dominikaanisessa tasavallassa'
    );
    assert.strictEqual(
      inflectPlace('Kongon demokraattinen tasavalta', 'localTo'),
      'Kongon demokraattiseen tasavaltaan'
    );
    assert.strictEqual(
      inflectPlace('Yhdistynyt kuningaskunta', 'local'),
      'Yhdistyneessä kuningaskunnassa'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiirikunnat', 'local'),
      'Yhdistyneissä arabiemiirikunnissa'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiirikunnat', 'localTo'),
      'Yhdistyneisiin arabiemiirikuntiin'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiirikunnat', 'localFrom'),
      'Yhdistyneistä arabiemiirikunnista'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiirikunnat', 'genitive'),
      'Yhdistyneiden arabiemiirikuntien'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiraatit', 'local'),
      'Yhdistyneissä arabiemiraateissa'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiraatit', 'localTo'),
      'Yhdistyneisiin arabiemiraatteihin'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiraatit', 'localFrom'),
      'Yhdistyneistä arabiemiraateista'
    );
    assert.strictEqual(
      inflectPlace('Yhdistyneet arabiemiraatit', 'genitive'),
      'Yhdistyneiden arabiemiraattien'
    );
    assert.strictEqual(
      inflectPlace('Arabiemiraatit', 'local'),
      'Arabiemiraateissa'
    );
    assert.strictEqual(
      inflectPlace('Arabiemiraatit', 'localTo'),
      'Arabiemiraatteihin'
    );
    assert.strictEqual(
      inflectPlace('Arabiemiraatit', 'localFrom'),
      'Arabiemiraateista'
    );
    assert.strictEqual(
      inflectPlace('Arabiemiraatit', 'genitive'),
      'Arabiemiraattien'
    );
    assert.strictEqual(
      inflectPlace('Taiwan', 'local'),
      'Taiwanissa'
    );
    assert.strictEqual(
      inflectPlace('Taiwan', 'localTo'),
      'Taiwaniin'
    );
    assert.strictEqual(
      inflectPlace('Taiwan', 'localFrom'),
      'Taiwanista'
    );
    assert.strictEqual(
      inflectPlace('Taiwan', 'genitive'),
      'Taiwanin'
    );
    assert.strictEqual(
      inflectPlace('Etelä-Korea', 'local'),
      'Etelä-Koreassa'
    );
    assert.strictEqual(
      inflectPlace('Etelä-Korea', 'localTo'),
      'Etelä-Koreaan'
    );
    assert.strictEqual(
      inflectPlace('Etelä-Korea', 'localFrom'),
      'Etelä-Koreasta'
    );
    assert.strictEqual(
      inflectPlace('Etelä-Korea', 'genitive'),
      'Etelä-Korean'
    );
    assert.strictEqual(
      inflectPlace('Papua-Uusi-Guinea', 'local'),
      'Papua-Uudessa-Guineassa'
    );
    assert.strictEqual(
      inflectPlace('Papua-Uusi-Guinea', 'localTo'),
      'Papua-Uuteen-Guineaan'
    );
  });

  it('normalizes foreign diacritics while preserving phonemic Finnish vowels for local case detection', () => {
    assert.strictEqual(detectLocalCase('Fidži'), 'on');
    assert.strictEqual(detectLocalCase('Fidzi'), 'on');
    assert.strictEqual(detectLocalCase('São Tomé ja Príncipe'), 'on');
    assert.strictEqual(detectLocalCase('Sao Tome ja Principe'), 'on');
    assert.strictEqual(detectLocalCase('Venäjä'), 'on');
    assert.strictEqual(detectLocalCase('Valko-Venäjä'), 'on');
  });

  it('accurately inflects plural country nouns and island archipelagos', () => {
    assert.strictEqual(inflectPlace('Yhdysvallat', 'local'), 'Yhdysvalloissa');
    assert.strictEqual(inflectPlace('Yhdysvallat', 'localTo'), 'Yhdysvaltoihin');
    assert.strictEqual(inflectPlace('Yhdysvallat', 'genitive'), 'Yhdysvaltojen');

    assert.strictEqual(inflectPlace('Alankomaat', 'local'), 'Alankomaissa');
    assert.strictEqual(inflectPlace('Alankomaat', 'localTo'), 'Alankomaihin');
    assert.strictEqual(inflectPlace('Alankomaat', 'genitive'), 'Alankomaiden');

    assert.strictEqual(inflectPlace('Filippiinit', 'local'), 'Filippiineillä');
    assert.strictEqual(inflectPlace('Malediivit', 'localTo'), 'Malediiveille');
    assert.strictEqual(inflectPlace('Seychellit', 'genitive'), 'Seychellien');
    assert.strictEqual(inflectPlace('Saint Vincent ja Grenadiinit', 'local'), 'Saint Vincent ja Grenadiineilla');
  });

  it('inflects multi-word geopolitical state compounds across secondary cases', () => {
    assert.strictEqual(inflectPlace('Dominikaaninen tasavalta', 'essive'), 'Dominikaanisena tasavaltana');
    assert.strictEqual(inflectPlace('Dominikaaninen tasavalta', 'translative'), 'Dominikaaniseksi tasavallaksi');
    assert.strictEqual(inflectPlace('Dominikaaninen tasavalta', 'adessive'), 'Dominikaanisella tasavallalla');
    assert.strictEqual(inflectPlace('Dominikaaninen tasavalta', 'ablative'), 'Dominikaaniselta tasavallalta');
    assert.strictEqual(inflectPlace('Dominikaaninen tasavalta', 'allative'), 'Dominikaaniselle tasavallalle');
    assert.strictEqual(inflectPlace('Kongon demokraattinen tasavalta', 'essive'), 'Kongon demokraattisena tasavaltana');
    assert.strictEqual(inflectPlace('Kongon demokraattinen tasavalta', 'translative'), 'Kongon demokraattiseksi tasavallaksi');
    assert.strictEqual(inflectPlace('Kongon tasavalta', 'essive'), 'Kongon tasavaltana');
    assert.strictEqual(inflectPlace('Kongon tasavalta', 'translative'), 'Kongon tasavallaksi');

    assert.strictEqual(inflectPlace('Yhdistynyt kuningaskunta', 'essive'), 'Yhdistyneenä kuningaskuntana');
    assert.strictEqual(inflectPlace('Yhdistynyt kuningaskunta', 'translative'), 'Yhdistyneeksi kuningaskunnaksi');
    assert.strictEqual(inflectPlace('Yhdistynyt kuningaskunta', 'adessive'), 'Yhdistyneellä kuningaskunnalla');
    assert.strictEqual(inflectPlace('Yhdistynyt kuningaskunta', 'ablative'), 'Yhdistyneeltä kuningaskunnalta');
    assert.strictEqual(inflectPlace('Yhdistynyt kuningaskunta', 'allative'), 'Yhdistyneelle kuningaskunnalle');

    assert.strictEqual(inflectPlace('Yhdistyneet arabiemiraatit', 'essive'), 'Yhdistyneinä arabiemiraatteina');
    assert.strictEqual(inflectPlace('Yhdistyneet arabiemiraatit', 'translative'), 'Yhdistyneiksi arabiemiraateiksi');
    assert.strictEqual(inflectPlace('Yhdistyneet arabiemiraatit', 'adessive'), 'Yhdistyneillä arabiemiraateilla');
    assert.strictEqual(inflectPlace('Yhdistyneet arabiemiirikunnat', 'essive'), 'Yhdistyneinä arabiemiirikuntina');
    assert.strictEqual(inflectPlace('Yhdistyneet arabiemiirikunnat', 'translative'), 'Yhdistyneiksi arabiemiirikunniksi');
    assert.strictEqual(inflectPlace('Yhdistyneet arabiemiirikunnat', 'ablative'), 'Yhdistyneiltä arabiemiirikunnilta');

    assert.strictEqual(inflectPlace('Arabiemiraatit', 'essive'), 'Arabiemiraatteina');
    assert.strictEqual(inflectPlace('Arabiemiraatit', 'translative'), 'Arabiemiraateiksi');
    assert.strictEqual(inflectPlace('Arabiemiirikunnat', 'partitive'), 'Arabiemiirikuntia');
    assert.strictEqual(inflectPlace('Arabiemiirikunnat', 'illative'), 'Arabiemiirikuntiin');
    assert.strictEqual(inflect('Dominikaaninen tasavalta', 'essive'), 'Dominikaanisena tasavaltana');
    assert.strictEqual(inflect('Yhdistynyt kuningaskunta', 'translative'), 'Yhdistyneeksi kuningaskunnaksi');
  });

  it('inflects plural island archipelagos across secondary cases, partitive, and explicit illative', () => {
    assert.strictEqual(inflectPlace('Filippiinit', 'essive'), 'Filippiineinä');
    assert.strictEqual(inflectPlace('Filippiinit', 'translative'), 'Filippiineiksi');
    assert.strictEqual(inflectPlace('Filippiinit', 'partitive'), 'Filippiinejä');
    assert.strictEqual(inflectPlace('Filippiinit', 'illative'), 'Filippiineihin');
    assert.strictEqual(inflectPlace('Filippiinit', 'localTo'), 'Filippiineille');
    assert.strictEqual(inflectPlace('Filippiinit', 'inessive'), 'Filippiineissä');
    assert.strictEqual(inflectPlace('Filippiinit', 'elative'), 'Filippiineistä');

    assert.strictEqual(inflectPlace('Malediivit', 'essive'), 'Malediiveina');
    assert.strictEqual(inflectPlace('Malediivit', 'translative'), 'Malediiveiksi');
    assert.strictEqual(inflectPlace('Malediivit', 'partitive'), 'Malediiveja');
    assert.strictEqual(inflectPlace('Malediivit', 'illative'), 'Malediiveihin');
    assert.strictEqual(inflectPlace('Seychellit', 'essive'), 'Seychelleinä');
    assert.strictEqual(inflectPlace('Seychellit', 'partitive'), 'Seychellejä');
    assert.strictEqual(inflectPlace('Komorit', 'translative'), 'Komoreiksi');
    assert.strictEqual(inflectPlace('Saint Vincent ja Grenadiinit', 'essive'), 'Saint Vincent ja Grenadiineina');
    assert.strictEqual(inflect('Filippiinit', 'translative'), 'Filippiineiksi');
  });

  it('inflects plural -maat and -vallat countries across secondary cases', () => {
    assert.strictEqual(inflectPlace('Alankomaat', 'essive'), 'Alankomaina');
    assert.strictEqual(inflectPlace('Alankomaat', 'translative'), 'Alankomaiksi');
    assert.strictEqual(inflectPlace('Alankomaat', 'adessive'), 'Alankomailla');
    assert.strictEqual(inflectPlace('Alankomaat', 'ablative'), 'Alankomailta');
    assert.strictEqual(inflectPlace('Alankomaat', 'allative'), 'Alankomaille');

    assert.strictEqual(inflectPlace('Yhdysvallat', 'essive'), 'Yhdysvaltoina');
    assert.strictEqual(inflectPlace('Yhdysvallat', 'translative'), 'Yhdysvalloiksi');
    assert.strictEqual(inflectPlace('Yhdysvallat', 'adessive'), 'Yhdysvalloilla');
    assert.strictEqual(inflectPlace('Yhdysvallat', 'ablative'), 'Yhdysvalloilta');
    assert.strictEqual(inflectPlace('Yhdysvallat', 'allative'), 'Yhdysvalloille');
  });
});
