import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { inflectPerson } from '../src/person/index.ts';
import {
  detectNameDisambiguation,
  getNamePreferenceOptions,
  isAmbiguousName
} from '../src/preferences/index.ts';

describe('S-Stem & -as/-äs Personal Name Morphology (DVV Corpus)', () => {
  describe('Invariant -as/-äs & Non-Type-41 S-Stem Paradigms', () => {
    it('keeps nature-noun -kangas surnames on Kotus Type 41 nature paradigms', () => {
      const expected: readonly [string, string][] = [
        ['Kangas', 'Kankaan'],
        ['Koivukangas', 'Koivukankaan'],
        ['Peltokangas', 'Peltokankaan'],
        ['Isokangas', 'Isokankaan'],
        ['Vähäkangas', 'Vähäkankaan']
      ];
      for (const [name, genitive] of expected) {
        assert.equal(inflectPerson(name, 'genitive', { role: 'surname' }), genitive);
      }
    });

    it('keeps monosyllabic and short -as names vocalic and unambiguous', () => {
      assert.equal(inflectPerson('Kas', 'genitive'), 'Kasin');
      assert.equal(isAmbiguousName('Kas'), false);
      assert.equal(inflectPerson('Klas', 'genitive'), 'Klasin');
      assert.equal(inflectPerson('Clas', 'genitive'), 'Clasin');
    });

    it('keeps non-as/-äs s-stem names on 2-option disambiguation without vieras', () => {
      const names = [
        'Markus', 'Johannes', 'Aatos', 'Aulis', 'Eelis', 'Iiris',
        'Rasmus', 'Julius', 'Linus', 'Justus', 'Magnus'
      ];
      for (const name of names) {
        const optionIds = getNamePreferenceOptions(name).map((opt) => opt.id);
        assert.deepEqual(optionIds, ['s-stem', 'vocalic'], `${name} should never offer vieras`);
      }
      assert.equal(inflectPerson('Markus', 'genitive'), 'Markuksen');
      assert.equal(inflectPerson('Johannes', 'genitive'), 'Johanneksen');
      assert.equal(inflectPerson('Aatos', 'genitive'), 'Aatoksen');
      assert.equal(inflectPerson('Aulis', 'genitive'), 'Auliksen');
      assert.equal(inflectPerson('Eelis', 'genitive'), 'Eeliksen');
      assert.equal(inflectPerson('Iiris', 'genitive'), 'Iiriksen');
      assert.equal(inflectPerson('Rasmus', 'genitive'), 'Rasmuksen');
      assert.equal(inflectPerson('Julius', 'genitive'), 'Juliuksen');
      assert.equal(inflectPerson('Linus', 'genitive'), 'Linuksen');
      assert.equal(inflectPerson('Justus', 'genitive'), 'Justuksen');
      assert.equal(inflectPerson('Magnus', 'genitive'), 'Magnuksen');
    });

    it('preserves unconfigured -kse- defaults for traditional DVV -as given names', () => {
      const names = [
        'Tuomas', 'Matias', 'Elias', 'Joonas', 'Topias',
        'Andreas', 'Niklas', 'Luukas', 'Vilpas'
      ];
      for (const name of names) {
        assert.equal(inflectPerson(name, 'genitive'), `${name.slice(0, -1)}ksen`);
      }
    });

    it('preserves unconfigured vocalic defaults for foreign and non-listed DVV -as given names', () => {
      // Uljas and Valpas default to vocalic -i-; explicit Type 41 defaults apply only to Armas and Uuras.
      const names = [
        'Thomas', 'Lucas', 'Lukas', 'Tomas', 'Jonas', 'Mathias', 'Mattias',
        'Tobias', 'Nikolas', 'Nicolas', 'Nicholas', 'Niclas', 'Douglas',
        'Atlas', 'Abbas', 'Anas', 'Silas', 'Leonidas', 'Uljas', 'Valpas'
      ];
      for (const name of names) {
        assert.equal(inflectPerson(name, 'genitive'), `${name}in`);
      }
    });

    it('pins unconfigured DVV -as/-äs surname defaults and Teräs intentional limitation', () => {
      // Intentional limitation: inflectPerson() currently defaults unlisted Finnish -as/-äs names
      // (including Teräs, Kunnas, and these DVV surnames) to vocalic -i- while taivuta/preferences
      // defaults to -kse-. Default parity is tracked in [BUG-024].
      const names = [
        'Ahokas', 'Suokas', 'Ijäs', 'Oinas', 'Kunnas', 'Rastas', 'Vehmas',
        'Äikäs', 'Hyrkäs', 'Karsikas', 'Leikas', 'Pudas', 'Roivas', 'Kivekäs',
        'Airas', 'Teräs'
      ];
      for (const name of names) {
        assert.equal(inflectPerson(name, 'genitive'), `${name}in`);
      }
    });

    it('applies explicit sStemVariant kse/vocalic and honors precedence over deprecated sStem', () => {
      assert.equal(inflectPerson('Tuomas', 'genitive', { sStem: false, sStemVariant: 'kse' }), 'Tuomaksen');
      assert.equal(inflectPerson('Tuomas', 'genitive', { sStem: true, sStemVariant: 'vocalic' }), 'Tuomasin');
      assert.equal(inflectPerson('Teräs', 'genitive', { sStemVariant: 'kse' }), 'Teräksen');
      assert.equal(inflectPerson('Lucas', 'genitive', { sStemVariant: 'kse' }), 'Lucaksen');
      assert.equal(inflectPerson('Ahokas', 'genitive', { sStemVariant: 'kse' }), 'Ahokaksen');
      assert.equal(inflectPerson('Tuomas', 'genitive', { preference: [{ sStem: false }, 's-stem'] }), 'Tuomaksen');
      assert.equal(inflectPerson('Tuomas', 'genitive', { preference: ['s-stem', { sStem: false }] }), 'Tuomasin');
    });
  });

  describe('Kotus Type 41 (vieras) Candidates & -as/-äs Disambiguation', () => {
    it('inflects Armas and Uuras with their default declension', () => {
      assert.equal(inflectPerson('Armas', 'genitive'), 'Armasin');
      assert.equal(inflectPerson('Uuras', 'genitive'), 'Uurasin');
      assert.equal(detectNameDisambiguation('Armas')?.defaultOptionId, 's-stem');
    });

    it('applies explicit sStemVariant vieras across DVV -as/-äs names', () => {
      const expectedByName: readonly [string, string][] = [
        ['Tuomas', 'Tuomaksen'], ['Elias', 'Eliaksen'], ['Joonas', 'Joonaksen'],
        ['Luukas', 'Luukaksen'], ['Vilpas', 'Vilpaksen'],
        ['Armas', 'Armasin'], ['Uuras', 'Uurasin'], ['Uljas', 'Uljasin'],
        ['Valpas', 'Valpasin'], ['Kunnas', 'Kunnasin'], ['Ahokas', 'Ahokasin'],
        ['Suokas', 'Suokasin'], ['Ijäs', 'Ijäsin'], ['Oinas', 'Oinasin'],
        ['Rastas', 'Rastasin'], ['Vehmas', 'Vehmasin'], ['Äikäs', 'Äikäsin'],
        ['Hyrkäs', 'Hyrkäsin'], ['Pudas', 'Pudasin'], ['Kivekäs', 'Kivekäsin'],
        ['Teräs', 'Teräsin'], ['Hammas', 'Hammasin'], ['Allas', 'Allasin'],
        ['Porras', 'Porrasin'], ['Kinnas', 'Kinnasin'], ['Puhdas', 'Puhdasin'],
        ['Hidas', 'Hidasin'], ['Raskas', 'Raskasin'], ['Kustas', 'Kustasin'],
        ['Pakkas', 'Pakkasin']
      ];
      for (const [name, expected] of expectedByName) {
        assert.equal(inflectPerson(name, 'genitive', { sStemVariant: 'vieras' }), expected);
        assert.equal(inflectPerson(name, 'genitive', { preference: 'vieras' }), expected);
      }
    });

    it('exposes disambiguation choices for polysyllabic -as/-äs names', () => {
      const names = [
        'Tuomas', 'Armas', 'Luukas', 'Vilpas', 'Uljas', 'Valpas',
        'Kunnas', 'Lucas', 'Niklas', 'Ahokas', 'Teräs'
      ];
      for (const name of names) {
        const optionIds = getNamePreferenceOptions(name).map((opt) => opt.id);
        assert.deepEqual(optionIds, ['s-stem', 'vocalic'], `${name} options`);
      }
    });
  });
});
