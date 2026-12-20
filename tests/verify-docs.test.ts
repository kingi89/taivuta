import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkDemoPreferencesBudget,
  checkLinksInContent,
  checkMarkdownBudgetTable,
  findInternalLeaks,
  slugifyHeading
} from '../scripts/verify-docs.ts';
import { BUNDLE_SPECS } from '../scripts/verify-bundle.ts';
import {
  extractCodeBlocks,
  transformInlineAssertions,
  verifyExampleBlocks
} from '../scripts/verify-doc-examples.ts';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('Documentation Structural Verifier (scripts/verify-docs.ts)', () => {
  it('slugifies GFM headings including ampersands, inline code, and Finnish letters', () => {
    assert.equal(
      slugifyHeading('3. API Evolution & Deprecation Policy'),
      '3-api-evolution--deprecation-policy'
    );
    assert.equal(slugifyHeading('Template Engine (`format`, `t`)'), 'template-engine-format-t');
    assert.equal(slugifyHeading('1. Install and Import'), '1-install-and-import');
    assert.equal(slugifyHeading('Öljy ja Ääkköset'), 'öljy-ja-ääkköset');
  });

  it('detects leaked internal implementation symbols cleanly', () => {
    const internal = new Set(['classifyProperNoun', 'WORD_DERIVED_GIVEN_NAMES', 'sanitizeInput']);
    assert.deepEqual(findInternalLeaks('Use inflect() cleanly.', internal), []);
    assert.deepEqual(
      findInternalLeaks('Calls classifyProperNoun() and WORD_DERIVED_GIVEN_NAMES.', internal),
      ['classifyProperNoun', 'WORD_DERIVED_GIVEN_NAMES']
    );
  });

  it('flags broken relative file links and missing heading anchors', () => {
    const errors = checkLinksInContent(
      'README.md',
      [
        'Valid link: [Security](SECURITY.md)',
        'Broken file: [Missing](docs/does-not-exist.md)',
        'Broken anchor: [Bad](CONTRIBUTING.md#non-existent-heading)'
      ].join('\n')
    );

    assert.equal(errors.length, 2);
    assert.match(errors[0] ?? '', /broken link target "docs\/does-not-exist\.md"/);
    assert.match(errors[1] ?? '', /missing anchor "#non-existent-heading"/);
  });

  it('validates Markdown subpath bundle budget tables and ignores fenced or non-budget rows', () => {
    const validTable = [
      '```markdown',
      '| `taivuta` | Example | < 99 kB |',
      '```',
      '| `taivuta` | [root.md](docs/api/root.md) | No budget here |',
      ...BUNDLE_SPECS.map((s) => `| \`${s.specifier}\` | Desc | < ${s.maxMinifiedKb} kB |`)
    ].join('\n');
    assert.deepEqual(checkMarkdownBudgetTable('README.md', validTable, BUNDLE_SPECS), []);

    const driftedTable = [
      '| `taivuta` | Root | < 30 kB |',
      '| `taivuta/person` | Person | < 12 kB |',
      '| `taivuta/place` | Place | < 25 kB |',
      '| `taivuta/morphology` | Morph | < 12 kB |',
      '| `taivuta/template` | Template | < 2 kB |',
      '| `taivuta/extra` | Extra | < 5 kB |'
    ].join('\n');
    const errors = checkMarkdownBudgetTable('README.md', driftedTable, BUNDLE_SPECS);
    assert.equal(errors.length, 3);
    assert.match(errors[0] ?? '', /README\.md:1 bundle budget mismatch for "taivuta": documented "< 30 kB", expected "< 32 kB"/);
    assert.match(errors[1] ?? '', /README\.md:6 unknown subpath "taivuta\/extra"/);
    assert.match(errors[2] ?? '', /README\.md missing bundle budget row for "taivuta\/preferences"/);
  });

  it('validates demo/index.html preferences bundle budget callout against BUNDLE_SPECS', () => {
    const prefsSpec = BUNDLE_SPECS.find((s) => s.specifier === 'taivuta/preferences');
    assert.ok(prefsSpec);
    assert.deepEqual(
      checkDemoPreferencesBudget(`<code>taivuta/preferences</code> subpath (&lt; ${prefsSpec.maxMinifiedKb} kB).`, BUNDLE_SPECS),
      []
    );
    assert.deepEqual(
      checkDemoPreferencesBudget(`<code>taivuta/preferences</code> subpath (< ${prefsSpec.maxMinifiedKb} kB).`, BUNDLE_SPECS),
      []
    );

    const drifted = checkDemoPreferencesBudget('<code>taivuta/preferences</code> subpath (&lt; 15 kB).', BUNDLE_SPECS);
    assert.equal(drifted.length, 1);
    assert.match(drifted[0] ?? '', /bundle budget mismatch for "taivuta\/preferences": documented "< 15 kB"/);

    const missing = checkDemoPreferencesBudget('<p>No callout here</p>', BUNDLE_SPECS);
    assert.equal(missing.length, 1);
    assert.match(missing[0] ?? '', /missing "taivuta\/preferences" bundle budget callout/);
  });
});

describe('Documentation Example Verifier (scripts/verify-doc-examples.ts)', () => {
  it('extracts executable JS/TS blocks and skips non-code, ignored, and API signature fences', () => {
    const md = [
      '```bash',
      'npm install taivuta',
      '```',
      '```ts ignore',
      'broken()',
      '```',
      '```ts',
      'inflect("Turku", "inessive"); // "Turussa"',
      '```'
    ].join('\n');

    const guideBlocks = extractCodeBlocks(md, 'docs/user-guide.md');
    assert.equal(guideBlocks.length, 1);
    assert.equal(guideBlocks[0]?.startLine, 8);
    assert.equal(guideBlocks[0]?.lang, 'ts');

    const apiMd = [
      '```ts',
      "import { inflect } from 'taivuta';",
      '```',
      '```ts',
      'function inflect(word: string): string',
      '```',
      '```ts',
      'inflect("Turku", "inessive"); // "Turussa"',
      '```'
    ].join('\n');
    const apiBlocks = extractCodeBlocks(apiMd, 'docs/api/root.md');
    assert.equal(apiBlocks.length, 1);
    assert.equal(apiBlocks[0]?.startLine, 8);
  });

  it('instruments literal inline expectations while skipping console logs and prose comments', () => {
    const snippet = [
      'const a = inflect("Erkki", "genitive"); // "Erkin"',
      'inflect(',
      '  "Turku",',
      '  "inessive"',
      '); // "Turussa"',
      'isReady(); // true',
      'getNull(); // null',
      'console.log(a); // prints "Erkin"',
      'noop(); // ordinary prose note'
    ].join('\n');

    const { code, assertionCount } = transformInlineAssertions(snippet);
    assert.equal(assertionCount, 4);
    assert.match(code, /__assertEq\(a, "Erkin", 1\);/);
    assert.match(code, /__assertEq\(\(inflect\(/);
    assert.match(code, /__assertEq\(\(isReady\(\)\), true, 6\);/);
    assert.match(code, /__assertEq\(\(getNull\(\)\), null, 7\);/);
    assert.doesNotMatch(code, /console\.log.*__assertEq/);
  });

  it('isolates batched consumer TS blocks and attributes mismatched assertions and TS errors per block', () => {
    const result = verifyExampleBlocks(
      [
        {
          relFile: 'docs/valid.md',
          lang: 'ts',
          startLine: 1,
          code: "import { inflect } from 'taivuta';\nconst word = 'Erkki';\ninflect(word, 'genitive'); // \"Erkin\""
        },
        {
          relFile: 'docs/fake.md',
          lang: 'ts',
          startLine: 10,
          code: "import { inflect } from 'taivuta';\nconst word = 'Erkki';\ninflect(word, 'genitive'); // \"Wrong\"\ninflect(word, 'not-a-case');"
        }
      ],
      ROOT_DIR
    );

    assert.equal(result.blockCount, 2);
    assert.equal(result.assertionCount, 2);
    assert.equal(result.errors.length, 2);
    assert.match(result.errors[0] ?? '', /^docs\/fake\.md:13 TS error:/);
    assert.match(result.errors[1] ?? '', /^docs\/fake\.md:12 expected "Wrong", got "Erkin"$/);
  });
});
