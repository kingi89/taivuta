import { before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateApiDocsMap, SUBPATH_SPECS } from '../scripts/generate-api-docs.ts';

const EXPECTED_FILES = ['README.md', ...SUBPATH_SPECS.map((s) => s.outputFile)];

const INTERNAL_ONLY_SYMBOLS = [
  'classifyProperNoun',
  'sanitizeInput',
  'getPlaceParadigm',
  'inflectGeopoliticalState',
  'isKnownPersonPreferenceId',
  'EXTERNAL_CASE_MUNICIPALITIES',
  'resolveStandardPlace',
  'fallbackString',
  'TOPONYM_SUFFIX_REGEX',
  'WORD_DERIVED_GIVEN_NAMES',
  'NATURE_NOUN_RULES',
  'NatureNounRule'
];

describe('API Markdown Documentation Generator', () => {
  let sharedDocs: Map<string, string>;

  before(() => {
    sharedDocs = generateApiDocsMap();
  });

  it('generates README.md and one file per published subpath deterministically', () => {
    const first = sharedDocs;
    const second = generateApiDocsMap();

    assert.deepEqual([...first.keys()].sort(), [...EXPECTED_FILES].sort());
    for (const file of EXPECTED_FILES) {
      assert.equal(first.get(file), second.get(file), `Output for ${file} must be deterministic`);
      assert.ok((first.get(file)?.length ?? 0) > 100, `Output for ${file} should be non-empty`);
    }
  });

  it('documents public entry exports including callable consts and detectLocalCase TSDoc', () => {
    const docs = sharedDocs;
    const rootDoc = docs.get('root.md') ?? '';
    const placeDoc = docs.get('place.md') ?? '';
    const prefsDoc = docs.get('preferences.md') ?? '';

    assert.match(rootDoc, /### `inflect\(\)`/);
    assert.match(rootDoc, /### `format\(\)`/);
    assert.match(rootDoc, /### `t\(\)`/);
    assert.match(rootDoc, /### `VERSION`/);

    assert.match(placeDoc, /### `detectLocalCase\(\)`/);
    assert.match(placeDoc, /sisäpaikallissijat/);
    assert.match(placeDoc, /detectLocalCase\("Helsinki"\)/);

    assert.match(prefsDoc, /### `detectNameDisambiguation\(\)`/);
    assert.match(prefsDoc, /Proper noun or handle to inspect\./);
    assert.match(docs.get('person.md') ?? '', /\| 'translative'; \/\/ -ksi/);
  });

  it('excludes internal implementation helpers and absolute local paths', () => {
    const docs = sharedDocs;

    for (const [filename, content] of docs.entries()) {
      for (const internalSymbol of INTERNAL_ONLY_SYMBOLS) {
        assert.equal(
          content.includes(internalSymbol),
          false,
          `${filename} leaked internal symbol ${internalSymbol}`
        );
      }
      assert.equal(/\/home\/|\/Users\/|[A-Z]:\\\\/.test(content), false, `${filename} contains local system path`);
    }
  });
});
