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

  it('renders interface extends metadata, inherited properties, complete param docs, and UI intent hints', () => {
    const docs = sharedDocs;
    const rootDoc = docs.get('root.md') ?? '';
    const personDoc = docs.get('person.md') ?? '';
    const placeDoc = docs.get('place.md') ?? '';

    for (const [filename, content] of docs.entries()) {
      assert.equal(
        /\| {2}\|/.test(content),
        false,
        `${filename} contains a blank table description cell`
      );
      assert.equal(content.includes('Kelalle'), false, `${filename} contains outdated Kelalle casing`);
    }

    assert.match(
      personDoc,
      /### `InflectPersonOptions`[\s\S]*?\*\*Extends:\*\* `PersonPreferenceParams`[\s\S]*?\| `gradation` \|[\s\S]*?\| `sStem` \|[\s\S]*?\| `sStemVariant` \|[\s\S]*?\| `tarStem` \|[\s\S]*?\| `vocalicStemVariant` \|[\s\S]*?\| `colon` \|[\s\S]*?\| `harmony` \|/
    );
    assert.match(
      rootDoc,
      /### `InflectPersonOptions`[\s\S]*?\*\*Extends:\*\* `PersonPreferenceParams`/
    );
    assert.match(
      rootDoc,
      /### `InflectOptions`[\s\S]*?\*\*Extends:\*\* `PersonPreferenceParams`, `PlacePreferenceParams`[\s\S]*?\| `localCase` \|[\s\S]*?\| `gradation` \|[\s\S]*?\| `sStem` \|[\s\S]*?\| `sStemVariant` \|[\s\S]*?\| `tarStem` \|[\s\S]*?\| `vocalicStemVariant` \|[\s\S]*?\| `colon` \|[\s\S]*?\| `harmony` \|/
    );
    assert.match(personDoc, /\| `sStem` \| `boolean \\\| undefined` \| Yes \| \*\*Deprecated:\*\* Since v0\.6\.0\./);
    assert.match(rootDoc, /\| `sStem` \| `boolean \\\| undefined` \| Yes \| \*\*Deprecated:\*\* Since v0\.6\.0\./);
    assert.match(personDoc, /KELAlle/);
    assert.match(rootDoc, /KELAlle/);
    assert.match(rootDoc, /possessive/);
    assert.match(placeDoc, /in \/ at a place/);
  });

  it('orders root core API functions ahead of advanced morphology primitives and metadata', () => {
    const rootDoc = sharedDocs.get('root.md') ?? '';
    const readmeDoc = sharedDocs.get('README.md') ?? '';

    const quickJumpIdx = rootDoc.indexOf('## Quick Jump');
    const coreIdx = rootDoc.indexOf('## Core Functions');
    const advancedIdx = rootDoc.indexOf('## Advanced Morphology Primitives & Metadata');
    assert.ok(quickJumpIdx !== -1 && coreIdx !== -1 && advancedIdx !== -1);
    assert.ok(quickJumpIdx < coreIdx && coreIdx < advancedIdx);

    for (const anchor of [
      '#inflect',
      '#format',
      '#t',
      '#inflectperson',
      '#inflectplace',
      '#detectlocalcase',
      '#detectentityrole',
      '#createtemplateengine',
      '#advanced-morphology-primitives--metadata'
    ]) {
      assert.ok(rootDoc.includes(`(${anchor})`), `root.md Quick Jump missing anchor ${anchor}`);
    }

    const orderedHeadings = [
      '### `inflect()`',
      '### `format()`',
      '### `t()`',
      '### `inflectPerson()`',
      '### `inflectPlace()`',
      '### `detectLocalCase()`',
      '### `detectEntityRole()`',
      '### `createTemplateEngine()`',
      '### `getVowelHarmony()`',
      '### `getStatus()`'
    ];
    for (let i = 0; i < orderedHeadings.length - 1; i += 1) {
      const currentHeading = orderedHeadings[i] ?? '';
      const nextHeading = orderedHeadings[i + 1] ?? '';
      const current = rootDoc.indexOf(currentHeading);
      const next = rootDoc.indexOf(nextHeading);
      assert.ok(current !== -1 && next !== -1 && current < next, `Expected ${currentHeading} before ${nextHeading}`);
    }

    assert.ok(
      rootDoc.includes(
        'import { inflect, format, t, inflectPerson, inflectPlace, detectLocalCase, detectEntityRole, createTemplateEngine,'
      )
    );

    const rootRow = readmeDoc.split('\n').find((line) => line.startsWith('| `taivuta` |')) ?? '';
    const coreList = '`inflect`, `format`, `t`, `inflectPerson`, `inflectPlace`, `detectLocalCase`, `detectEntityRole`, `createTemplateEngine`';
    const coreRowIdx = rootRow.indexOf(coreList);
    assert.ok(coreRowIdx !== -1, 'README.md taivuta row must lead with core API exports');
    assert.ok(coreRowIdx < rootRow.indexOf('`getVowelHarmony`'));
    assert.ok(coreRowIdx < rootRow.indexOf('`getStatus`'));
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
