import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkLinksInContent,
  findInternalLeaks,
  slugifyHeading,
  verifyApiDocsFreshness,
  verifyApiSurfaceAndLeaks,
  verifyMarkdownLinks
} from '../scripts/verify-docs.ts';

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
