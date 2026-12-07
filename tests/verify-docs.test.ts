import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkLinksInContent,
  findInternalLeaks,
  slugifyHeading,
  verifyApiDocsFreshness,
  verifyApiSurfaceAndLeaks,
  verifyMarkdownLinks
} from '../scripts/verify-docs.ts';
import {
  extractCodeBlocks,
  transformInlineAssertions,
  verifyExampleBlocks,
  verifyExecutableExamples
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

  it('passes API freshness parity across docs/api/*.md', () => {
    assert.deepEqual(verifyApiDocsFreshness(), []);
  });

  it('covers 100% of cases and public options without internal symbol leaks', () => {
    assert.deepEqual(verifyApiSurfaceAndLeaks(), []);
  });

  it('detects leaked internal implementation symbols cleanly', () => {
    const internal = new Set(['classifyProperNoun', 'WORD_DERIVED_GIVEN_NAMES', 'sanitizeInput']);
    assert.deepEqual(findInternalLeaks('Use inflect() cleanly.', internal), []);
    assert.deepEqual(
      findInternalLeaks('Calls classifyProperNoun() and WORD_DERIVED_GIVEN_NAMES.', internal),
      ['classifyProperNoun', 'WORD_DERIVED_GIVEN_NAMES']
    );
  });

  it('resolves all relative links and heading anchors across consumer and API docs', () => {
    assert.deepEqual(verifyMarkdownLinks(), []);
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

  it('typechecks and executes all repository documentation code examples cleanly', () => {
    const result = verifyExecutableExamples(ROOT_DIR);
    assert.deepEqual(result.errors, []);
    assert.ok(result.blockCount > 0);
    assert.ok(result.assertionCount > 0);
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
