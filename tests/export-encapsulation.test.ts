/**
 * Verifies that removed/internal static registries stay encapsulated and are not
 * exposed through public subpath barrels or the root entry point.
 *
 * NOTE: Namespace (`import * as`) imports are used intentionally in this file
 * solely to inspect the complete runtime export surface of each public barrel
 * via `Object.hasOwn()`. Prefer named imports in all other test files.
 */

import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';

import * as rootExports from '../src/index.ts';
import * as morphologyExports from '../src/morphology/index.ts';
import * as placeExports from '../src/place/index.ts';
import * as preferencesExports from '../src/preferences/index.ts';

describe('Public Subpath Export Encapsulation', () => {
  it('omits removed v0.5.0 deprecated internal exports from subpath and root barrels', () => {
    assert.equal(Object.hasOwn(morphologyExports, 'NATURE_NOUN_RULES'), false);
    assert.equal(Object.hasOwn(rootExports, 'NATURE_NOUN_RULES'), false);

    assert.equal(Object.hasOwn(placeExports, 'TOPONYM_SUFFIX_REGEX'), false);
    assert.equal(Object.hasOwn(rootExports, 'TOPONYM_SUFFIX_REGEX'), false);

    assert.equal(Object.hasOwn(preferencesExports, 'WORD_DERIVED_GIVEN_NAMES'), false);
    assert.equal(Object.hasOwn(rootExports, 'WORD_DERIVED_GIVEN_NAMES'), false);
  });

  it('preserves public API behavior backed by encapsulated internal registries', () => {
    assert.equal(morphologyExports.matchNatureNoun('Lahti')?.weakVocalicStem, 'Lahde');
    assert.equal(placeExports.inflectPlace('Lahti', 'local'), 'Lahdessa');
    assert.equal(placeExports.detectLocalCase('Alajärvi'), 'on');
    assert.equal(preferencesExports.detectNameDisambiguation('Tuuli')?.isAmbiguous, true);
    assert.equal(preferencesExports.isAmbiguousName('Tuuli'), true);
  });
});
