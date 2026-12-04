/**
 * Tests for the unified nature nouns morphology module and toponymic formatives.
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';

import {
  matchNatureNoun,
  matchNatureNounSurname,
  inflectNatureNounSurname,
  NATURE_NOUN_RULES,
  assembleCase
} from '../src/morphology/index.ts';
import { inflectPerson } from '../src/person/index.ts';
import { inflectPlace, detectLocalCase } from '../src/place/index.ts';

describe('Unified Nature Noun Registry & Toponymic Formatives', () => {
  it('exposes a valid NATURE_NOUN_RULES registry', () => {
    assert.ok(NATURE_NOUN_RULES.length >= 15);
    for (const rule of NATURE_NOUN_RULES) {
      assert.ok(rule.suffix.length > 0);
      assert.ok(rule.weak.length > 0);
      assert.ok(rule.strong.length > 0);
      assert.ok(rule.partitive.length > 0);
      assert.ok(rule.illative.length > 0);
      assert.ok(rule.harmony === 'front' || rule.harmony === 'back');
      assert.ok(rule.defaultSpatialCase === 'in' || rule.defaultSpatialCase === 'on');
    }
  });

  it('matches and inflects standalone nature nouns with correct capitalization', () => {
    const lahti = matchNatureNoun('Lahti');
    assert.ok(lahti);
    assert.equal(lahti.weakVocalicStem, 'Lahde');
    assert.equal(lahti.strongVocalicStem, 'Lahte');
    assert.equal(lahti.partitive, 'Lahtea');
    assert.equal(lahti.illative, 'Lahteen');
    assert.equal(lahti.defaultSpatialCase, 'in');

    assert.equal(assembleCase(lahti, 'genitive'), 'Lahden');
    assert.equal(assembleCase(lahti, 'inessive'), 'Lahdessa');
    assert.equal(assembleCase(lahti, 'elative'), 'Lahdesta');
    assert.equal(assembleCase(lahti, 'illative'), 'Lahteen');
    assert.equal(assembleCase(lahti, 'partitive'), 'Lahtea');
  });

  it('matches and inflects compound place names ending in nature suffixes', () => {
    const kontiolahti = matchNatureNoun('Kontiolahti');
    assert.ok(kontiolahti);
    assert.equal(assembleCase(kontiolahti, 'local'), 'Kontiolahdessa');
    assert.equal(assembleCase(kontiolahti, 'localFrom'), 'Kontiolahdesta');
    assert.equal(assembleCase(kontiolahti, 'localTo'), 'Kontiolahteen');
    assert.equal(assembleCase(kontiolahti, 'genitive'), 'Kontiolahden');

    const alajarvi = matchNatureNoun('Alajärvi');
    assert.ok(alajarvi);
    assert.equal(alajarvi.defaultSpatialCase, 'on');
    assert.equal(assembleCase(alajarvi, 'local'), 'Alajärvellä');
    assert.equal(assembleCase(alajarvi, 'localFrom'), 'Alajärveltä');
    assert.equal(assembleCase(alajarvi, 'localTo'), 'Alajärvelle');
    assert.equal(assembleCase(alajarvi, 'genitive'), 'Alajärven');
  });

  it('correctly handles external vs internal spatial cases for various nature formatives', () => {
    assert.equal(detectLocalCase('Alajärvi'), 'on');
    assert.equal(detectLocalCase('Siikajoki'), 'on');
    assert.equal(detectLocalCase('Puijonmäki'), 'on');
    assert.equal(detectLocalCase('Kuusankoski'), 'on');
    assert.equal(detectLocalCase('Viitasaari'), 'on');
    assert.equal(detectLocalCase('Mustasaari'), 'in');
    assert.equal(detectLocalCase('Otaniemi'), 'on');
    assert.equal(detectLocalCase('Kontiolahti'), 'in');
    assert.equal(detectLocalCase('Rautasalmi'), 'on');
  });

  it('inflects surnames ending in nature nouns through inflectPerson()', () => {
    assert.equal(inflectPerson('Mäki', 'genitive', { role: 'surname' }), 'Mäen');
    assert.equal(inflectPerson('Koski', 'genitive', { role: 'surname' }), 'Kosken');
    assert.equal(inflectPerson('Niemi', 'genitive', { role: 'surname' }), 'Niemen');
    assert.equal(inflectPerson('Lahti', 'genitive', { role: 'surname' }), 'Lahden');
    assert.equal(inflectPerson('Saari', 'partitive', { role: 'surname' }), 'Saarta');
    assert.equal(inflectPerson('Meri', 'partitive', { role: 'surname' }), 'Merta');
    assert.equal(inflectPerson('Laine', 'genitive', { role: 'surname' }), 'Laineen');
    assert.equal(inflectPerson('Rinne', 'genitive', { role: 'surname' }), 'Rinteen');
  });

  it('inflects place names ending in nature nouns through inflectPlace()', () => {
    assert.equal(inflectPlace('Lahti', 'local'), 'Lahdessa');
    assert.equal(inflectPlace('Kontiolahti', 'local'), 'Kontiolahdessa');
    assert.equal(inflectPlace('Alajärvi', 'local'), 'Alajärvellä');
    assert.equal(inflectPlace('Viitasaari', 'local'), 'Viitasaarella');
    assert.equal(inflectPlace('Mustasaari', 'local'), 'Mustasaaressa');
    assert.equal(inflectPlace('Kuusankoski', 'local'), 'Kuusankoskella');
  });

  it('preserves backward compatibility with matchNatureNounSurname and inflectNatureNounSurname', () => {
    const stem = matchNatureNounSurname('Niemi');
    assert.ok(stem);
    assert.equal(stem.strongStem, 'Nieme');
    assert.equal(stem.weakStem, 'Nieme');
    assert.equal(inflectNatureNounSurname('Niemi', 'genitive', stem), 'Niemen');
    assert.equal(inflectNatureNounSurname('Niemi', 'partitive', stem), 'Niemeä');
    assert.equal(inflectNatureNounSurname('Niemi', 'illative', stem), 'Niemeen');
    assert.equal(inflectNatureNounSurname('Niemi', 'adessive', stem), 'Niemellä');
  });

  it('preserves suffix capitalization for multi-word, hyphenated, and lowercase tokens', () => {
    const mattiNiemi = matchNatureNoun('Matti Niemi');
    assert.ok(mattiNiemi);
    assert.equal(mattiNiemi.weakVocalicStem, 'Matti Nieme');
    assert.equal(mattiNiemi.partitive, 'Matti Niemeä');
    assert.equal(mattiNiemi.illative, 'Matti Niemeen');
    assert.equal(assembleCase(mattiNiemi, 'genitive'), 'Matti Niemen');

    const virtanenNiemi = matchNatureNoun('Virtanen-Niemi');
    assert.ok(virtanenNiemi);
    assert.equal(virtanenNiemi.weakVocalicStem, 'Virtanen-Nieme');
    assert.equal(assembleCase(virtanenNiemi, 'genitive'), 'Virtanen-Niemen');

    const isoJarvi = matchNatureNoun('Iso-Järvi');
    assert.ok(isoJarvi);
    assert.equal(isoJarvi.weakVocalicStem, 'Iso-Järve');
    assert.equal(assembleCase(isoJarvi, 'local'), 'Iso-Järvellä');

    const lowerNiemi = matchNatureNoun('niemi');
    assert.ok(lowerNiemi);
    assert.equal(lowerNiemi.weakVocalicStem, 'nieme');
  });

  it('returns null safely for empty or non-matching inputs', () => {
    assert.equal(matchNatureNoun(''), null);
    assert.equal(matchNatureNoun('Helsinki'), null);
    assert.equal(matchNatureNoun('Tampere'), null);
  });

  it('expands compact NATURE_NOUN_RULES tuples to the exact canonical 26 rules [OPT-005]', () => {
    const expected = [
      ['järvi', 'järve', 'järve', 'järveä', 'järveen', 'front', 'on'],
      ['joki', 'joe', 'joke', 'jokea', 'jokeen', 'back', 'on'],
      ['mäki', 'mäe', 'mäke', 'mäkeä', 'mäkeen', 'front', 'on'],
      ['vesi', 'vede', 'vete', 'vettä', 'veteen', 'front', 'on'],
      ['saari', 'saare', 'saare', 'saarta', 'saareen', 'back', 'on'],
      ['koski', 'koske', 'koske', 'koskea', 'koskeen', 'back', 'on'],
      ['salmi', 'salme', 'salme', 'salmea', 'salmeen', 'back', 'on'],
      ['niemi', 'nieme', 'nieme', 'niemeä', 'niemeen', 'front', 'on'],
      ['lahti', 'lahde', 'lahte', 'lahtea', 'lahteen', 'back', 'in'],
      ['nurmi', 'nurme', 'nurme', 'nurmea', 'nurmeen', 'back', 'in'],
      ['meri', 'mere', 'mere', 'merta', 'mereen', 'front', 'in'],
      ['vuori', 'vuore', 'vuore', 'vuorta', 'vuoreen', 'back', 'on'],
      ['laine', 'lainee', 'lainee', 'lainetta', 'laineeseen', 'back', 'in'],
      ['rinne', 'rintee', 'rintee', 'rinnettä', 'rinteeseen', 'front', 'in'],
      ['harju', 'harju', 'harju', 'harjua', 'harjuun', 'back', 'on'],
      ['kangas', 'kankaa', 'kankaa', 'kangasta', 'kankaaseen', 'back', 'on'],
      ['suo', 'suo', 'suo', 'suota', 'suohon', 'back', 'on'],
      ['lampi', 'lamme', 'lampe', 'lampea', 'lampeen', 'back', 'on'],
      ['nummi', 'numme', 'numme', 'nummea', 'nummeen', 'back', 'on'],
      ['ranta', 'ranna', 'ranta', 'rantaa', 'rantaan', 'back', 'in'],
      ['tuuli', 'tuule', 'tuule', 'tuulta', 'tuuleen', 'back', 'in'],
      ['pilvi', 'pilve', 'pilve', 'pilveä', 'pilveen', 'front', 'in'],
      ['lumi', 'lume', 'lume', 'lunta', 'lumeen', 'back', 'in'],
      ['helmi', 'helme', 'helme', 'helmeä', 'helmeen', 'front', 'in'],
      ['suvi', 'suve', 'suve', 'suvea', 'suveen', 'back', 'in'],
      ['sini', 'sine', 'sine', 'sineä', 'sineen', 'front', 'in']
    ].map(([suffix, weak, strong, partitive, illative, harmony, defaultSpatialCase]) => ({
      suffix,
      weak,
      strong,
      partitive,
      illative,
      harmony,
      defaultSpatialCase
    }));
    assert.deepEqual(NATURE_NOUN_RULES, expected);
  });
});
