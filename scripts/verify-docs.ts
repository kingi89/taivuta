/**
 * Automated documentation verification runner (structural gates).
 *
 * Verifies that:
 * 1. Generated API docs (`docs/api/*.md`) match `scripts/generate-api-docs.ts` byte-for-byte.
 * 2. All supported grammatical/spatial cases and public option keys are documented in `docs/`.
 * 3. Zero internal-only `src/` symbols leak into consumer documentation or `docs/api/`.
 * 4. Every relative Markdown link and `#heading-anchor` across `README.md`, `llms.txt`, and `docs/` resolves.
 *
 * @packageDocumentation
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { generateApiDocsMap, SUBPATH_SPECS } from './generate-api-docs.ts';
import { BUNDLE_SPECS, type BundleSpec } from './verify-bundle.ts';
import { verifyExecutableExamples } from './verify-doc-examples.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const defaultProjectRoot = path.resolve(__dirname, '..');

const CONSUMER_DOC_FILES = [
  'README.md',
  'llms.txt',
  'docs/getting-started.md',
  'docs/user-guide.md',
  'docs/integrations.md',
  'docs/preferences-guide.md'
] as const;

const OPTION_INTERFACE_NAMES = [
  'InflectOptions',
  'InflectPersonOptions',
  'InflectPlaceOptions',
  'PersonPreferenceParams',
  'PlacePreferenceParams',
  'FormatOptions'
] as const;

const CASE_TYPE_NAMES = ['GrammaticalCase', 'PlaceLocalCase'] as const;

/**
 * Converts a Markdown heading string into its GitHub-Flavored Markdown anchor slug.
 *
 * @param headingText - Raw heading text (without leading `#` markers).
 * @returns Normalized anchor slug matching GitHub heading IDs.
 */
export function slugifyHeading(headingText: string): string {
  return headingText
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/ /g, '-');
}

function collectHeadingSlugs(markdownContent: string): Set<string> {
  const slugs = new Set<string>();
  const counts = new Map<string, number>();
  let inFence = false;

  for (const line of markdownContent.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const match = /^\s*#{1,6}\s+(.+?)\s*#*$/.exec(line);
    if (!match?.[1]) {
      continue;
    }
    const base = slugifyHeading(match[1]);
    if (!base) {
      continue;
    }
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    slugs.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return slugs;
}

/**
 * Checks whether generated files in `docs/api/` match `generateApiDocsMap()` byte-for-byte.
 *
 * @param rootDir - Repository root directory.
 * @returns List of human-readable drift errors (empty when fresh).
 */
export function verifyApiDocsFreshness(rootDir: string = defaultProjectRoot): string[] {
  const errors: string[] = [];
  const expected = generateApiDocsMap(rootDir);
  const apiDir = path.join(rootDir, 'docs', 'api');

  if (!fs.existsSync(apiDir)) {
    return ['Missing docs/api directory. Run: npm run docs:api'];
  }

  for (const actualFile of fs.readdirSync(apiDir)) {
    if (actualFile.endsWith('.md') && !expected.has(actualFile)) {
      errors.push(`Stale generated file docs/api/${actualFile}. Run: npm run docs:api`);
    }
  }

  for (const [filename, expectedContent] of expected.entries()) {
    const filePath = path.join(apiDir, filename);
    if (!fs.existsSync(filePath)) {
      errors.push(`Missing generated API doc docs/api/${filename}. Run: npm run docs:api`);
      continue;
    }
    const actualContent = fs.readFileSync(filePath, 'utf8');
    if (actualContent !== expectedContent) {
      errors.push(`Out-of-date generated API doc docs/api/${filename}. Run: npm run docs:api`);
    }
  }

  return errors;
}

function stripCodeBlocksAndSpans(content: string): string[] {
  const lines: string[] = [];
  let inFence = false;
  for (const rawLine of content.split(/\r?\n/)) {
    if (/^\s*```/.test(rawLine)) {
      inFence = !inFence;
      lines.push('');
      continue;
    }
    lines.push(inFence ? '' : rawLine.replace(/`[^`]*`/g, ''));
  }
  return lines;
}

/**
 * Validates relative file links and `#heading` anchors inside a single Markdown string.
 *
 * @param relFile - Repo-relative source path of the document.
 * @param content - Markdown text of the document.
 * @param rootDir - Repository root directory.
 * @returns List of broken link or missing anchor error messages.
 */
export function checkLinksInContent(
  relFile: string,
  content: string,
  rootDir: string = defaultProjectRoot
): string[] {
  const errors: string[] = [];
  const sourceDir = path.dirname(path.join(rootDir, relFile));
  const cleanedLines = stripCodeBlocksAndSpans(content);
  const linkRegex = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

  for (let idx = 0; idx < cleanedLines.length; idx += 1) {
    const line = cleanedLines[idx] ?? '';
    for (const match of line.matchAll(linkRegex)) {
      const target = match[1] ?? '';
      if (/^(?:https?:|mailto:|tel:)/i.test(target)) {
        continue;
      }
      const hashIdx = target.indexOf('#');
      const filePart = hashIdx === -1 ? target : target.slice(0, hashIdx);
      const anchorPart = hashIdx === -1 ? '' : target.slice(hashIdx + 1);
      const targetPath = filePart ? path.resolve(sourceDir, filePart) : path.join(rootDir, relFile);

      if (!targetPath.startsWith(rootDir) || !fs.existsSync(targetPath)) {
        errors.push(`${relFile}:${idx + 1} broken link target "${target}"`);
        continue;
      }
      if (anchorPart) {
        const targetContent = fs.readFileSync(targetPath, 'utf8');
        const headings = collectHeadingSlugs(targetContent);
        if (!headings.has(anchorPart)) {
          errors.push(`${relFile}:${idx + 1} missing anchor "#${anchorPart}" in "${filePart || relFile}"`);
        }
      }
    }
  }
  return errors;
}

/**
 * Verifies all relative links and heading anchors across consumer and API documentation.
 *
 * @param rootDir - Repository root directory.
 * @returns List of broken link diagnostics (empty when all links resolve).
 */
export function verifyMarkdownLinks(rootDir: string = defaultProjectRoot): string[] {
  const relFiles: string[] = [...CONSUMER_DOC_FILES, 'docs/api/README.md', ...SUBPATH_SPECS.map((s) => `docs/api/${s.outputFile}`)];
  const errors: string[] = [];

  for (const relFile of relFiles) {
    const fullPath = path.join(rootDir, relFile);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing expected documentation file: ${relFile}`);
      continue;
    }
    errors.push(...checkLinksInContent(relFile, fs.readFileSync(fullPath, 'utf8'), rootDir));
  }
  return errors;
}

function collectSrcProgram(rootDir: string): ts.Program {
  const tsconfigPath = path.join(rootDir, 'tsconfig.json');
  const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (configFile.error) {
    throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'));
  }
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, rootDir);
  const srcPrefix = `${path.join(rootDir, 'src')}${path.sep}`;
  const srcFiles = parsed.fileNames.filter((file) => path.resolve(file).startsWith(srcPrefix));
  return ts.createProgram({ rootNames: srcFiles, options: parsed.options });
}

function extractTypesAndOptions(
  typesFile: ts.SourceFile,
  formatFile: ts.SourceFile,
  checker: ts.TypeChecker
): { caseNames: string[]; optionKeys: string[] } {
  const caseNames = new Set<string>();
  const optionKeys = new Set<string>();

  for (const sf of [typesFile, formatFile]) {
    const modSym = checker.getSymbolAtLocation(sf);
    if (!modSym) {
      continue;
    }
    for (const sym of checker.getExportsOfModule(modSym)) {
      const name = sym.getName();
      if ((CASE_TYPE_NAMES as readonly string[]).includes(name)) {
        const type = checker.getDeclaredTypeOfSymbol(sym);
        if (type.isUnion()) {
          for (const member of type.types) {
            if (member.isStringLiteral()) {
              caseNames.add(member.value);
            }
          }
        }
      }
      if ((OPTION_INTERFACE_NAMES as readonly string[]).includes(name)) {
        const type = checker.getDeclaredTypeOfSymbol(sym);
        for (const prop of type.getProperties()) {
          optionKeys.add(prop.getName());
        }
      }
    }
  }
  return { caseNames: [...caseNames], optionKeys: [...optionKeys] };
}

/**
 * Finds occurrences of internal-only symbol names inside documentation text.
 *
 * @param content - Document Markdown content.
 * @param internalSymbols - Set of unexported or `@internal`-marked symbol names.
 * @returns Matched internal symbol names found outside word boundaries.
 */
export function findInternalLeaks(content: string, internalSymbols: ReadonlySet<string>): string[] {
  const leaks: string[] = [];
  for (const symbol of internalSymbols) {
    if (new RegExp(`\\b${symbol}\\b`).test(content)) {
      leaks.push(symbol);
    }
  }
  return leaks;
}

/**
 * Verifies 100% documentation coverage of supported cases/options and zero internal symbol leaks.
 *
 * @param rootDir - Repository root directory.
 * @returns List of coverage gap or internal-leak diagnostics.
 */
export function verifyApiSurfaceAndLeaks(rootDir: string = defaultProjectRoot): string[] {
  const errors: string[] = [];
  const program = collectSrcProgram(rootDir);
  const checker = program.getTypeChecker();
  const publicSymbols = new Set<string>();
  const internalSymbols = new Set<string>();

  for (const spec of SUBPATH_SPECS) {
    const sf = program.getSourceFile(path.join(rootDir, spec.entryFile));
    const modSym = sf ? checker.getSymbolAtLocation(sf) : undefined;
    if (!modSym) {
      continue;
    }
    for (const sym of checker.getExportsOfModule(modSym)) {
      const target = (sym.flags & ts.SymbolFlags.Alias) !== 0 ? checker.getAliasedSymbol(sym) : sym;
      if (!target.getJsDocTags(checker).some((tag) => tag.name === 'internal')) {
        publicSymbols.add(sym.getName());
      }
    }
  }

  for (const sf of program.getSourceFiles()) {
    const rel = path.relative(rootDir, sf.fileName).replace(/\\/g, '/');
    if (!rel.startsWith('src/') || rel.endsWith('.d.ts')) {
      continue;
    }
    const modSym = checker.getSymbolAtLocation(sf);
    if (!modSym) {
      continue;
    }
    for (const sym of checker.getExportsOfModule(modSym)) {
      const name = sym.getName();
      if (!publicSymbols.has(name)) {
        internalSymbols.add(name);
      }
    }
  }

  const typesFile = program.getSourceFile(path.join(rootDir, 'src/cases/types.ts'));
  const formatFile = program.getSourceFile(path.join(rootDir, 'src/template/format.ts'));
  if (!typesFile || !formatFile) {
    return ['Missing src/cases/types.ts or src/template/format.ts'];
  }

  const { caseNames, optionKeys } = extractTypesAndOptions(typesFile, formatFile, checker);
  const guideCorpus = ['docs/user-guide.md', 'docs/preferences-guide.md']
    .map((rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8'))
    .join('\n');

  for (const caseName of caseNames) {
    if (!guideCorpus.includes(`\`'${caseName}'\``) && !guideCorpus.includes(`\`${caseName}\``)) {
      errors.push(`Undocumented case "${caseName}" in docs/user-guide.md`);
    }
  }
  for (const optKey of optionKeys) {
    if (!guideCorpus.includes(`\`${optKey}\``)) {
      errors.push(`Undocumented option "${optKey}" in docs/user-guide.md or docs/preferences-guide.md`);
    }
  }

  const scanTargets = [...CONSUMER_DOC_FILES, 'docs/api/README.md', ...SUBPATH_SPECS.map((s) => `docs/api/${s.outputFile}`)];
  for (const relFile of scanTargets) {
    const content = fs.readFileSync(path.join(rootDir, relFile), 'utf8');
    for (const leaked of findInternalLeaks(content, internalSymbols)) {
      errors.push(`Internal symbol "${leaked}" leaked in ${relFile}`);
    }
  }

  return errors;
}

/**
 * Validates that subpath budget rows in a Markdown table match `BUNDLE_SPECS`.
 *
 * Ignores fenced code blocks and table rows that do not include a `< N kB` budget cell.
 *
 * @param relFile - Repo-relative Markdown path used in error diagnostics.
 * @param content - Raw Markdown content to inspect.
 * @param specs - Canonical bundle budget specifications (defaults to `BUNDLE_SPECS`).
 * @returns List of parity, missing-row, or unknown-subpath diagnostics.
 */
export function checkMarkdownBudgetTable(
  relFile: string,
  content: string,
  specs: readonly BundleSpec[] = BUNDLE_SPECS
): string[] {
  const errors: string[] = [];
  const expectedBySpecifier = new Map(specs.map((spec) => [spec.specifier, spec.maxMinifiedKb]));
  const seenSpecifiers = new Set<string>();
  const lines = content.split(/\r?\n/);
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const rowMatch = /^\|\s*`(taivuta(?:\/[a-z]+)?)`\s*\|(.+)$/.exec(line);
    if (!rowMatch?.[1] || !rowMatch[2]) {
      continue;
    }
    const budgetMatch = /\|\s*<\s*(\d+(?:\.\d+)?)\s*kB\s*\|/.exec(`|${rowMatch[2]}`);
    if (!budgetMatch?.[1]) {
      continue;
    }

    const specifier = rowMatch[1];
    const documentedKb = Number(budgetMatch[1]);
    const expectedKb = expectedBySpecifier.get(specifier);
    if (expectedKb === undefined) {
      errors.push(`${relFile}:${i + 1} unknown subpath "${specifier}" in bundle budget table`);
      continue;
    }

    seenSpecifiers.add(specifier);
    if (documentedKb !== expectedKb) {
      errors.push(
        `${relFile}:${i + 1} bundle budget mismatch for "${specifier}": documented "< ${budgetMatch[1]} kB", expected "< ${expectedKb} kB" (from scripts/verify-bundle.ts)`
      );
    }
  }

  for (const spec of specs) {
    if (!seenSpecifiers.has(spec.specifier)) {
      errors.push(
        `${relFile} missing bundle budget row for "${spec.specifier}" (expected "< ${spec.maxMinifiedKb} kB")`
      );
    }
  }
  return errors;
}

/**
 * Validates that the `taivuta/preferences` budget callout in `demo/index.html` matches `BUNDLE_SPECS`.
 *
 * @param content - Raw HTML content of `demo/index.html`.
 * @param specs - Canonical bundle budget specifications (defaults to `BUNDLE_SPECS`).
 * @returns List of missing-callout or mismatch diagnostics.
 */
export function checkDemoPreferencesBudget(
  content: string,
  specs: readonly BundleSpec[] = BUNDLE_SPECS
): string[] {
  const prefSpec = specs.find((spec) => spec.specifier === 'taivuta/preferences');
  if (!prefSpec) {
    return ['Missing "taivuta/preferences" entry in bundle budget specs'];
  }
  const match = /<code>taivuta\/preferences<\/code>[^<\n]*\((?:&lt;|<)\s*(\d+(?:\.\d+)?)\s*kB\)/.exec(content);
  if (!match?.[1]) {
    return [
      `demo/index.html missing "taivuta/preferences" bundle budget callout (expected "< ${prefSpec.maxMinifiedKb} kB")`
    ];
  }
  if (Number(match[1]) !== prefSpec.maxMinifiedKb) {
    return [
      `demo/index.html bundle budget mismatch for "taivuta/preferences": documented "< ${match[1]} kB", expected "< ${prefSpec.maxMinifiedKb} kB" (from scripts/verify-bundle.ts)`
    ];
  }
  return [];
}

/**
 * Verifies documented subpath bundle budgets across `README.md`, `ARCHITECTURE.md`, and `demo/index.html`.
 *
 * @param rootDir - Repository root directory.
 * @param specs - Canonical bundle budget specifications (defaults to `BUNDLE_SPECS`).
 * @returns List of parity errors (empty when all docs match `BUNDLE_SPECS`).
 */
export function verifyBundleBudgetDocs(
  rootDir: string = defaultProjectRoot,
  specs: readonly BundleSpec[] = BUNDLE_SPECS
): string[] {
  const errors: string[] = [];

  for (const relFile of ['README.md', 'ARCHITECTURE.md'] as const) {
    const fullPath = path.join(rootDir, relFile);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing documentation file for bundle budget parity: ${relFile}`);
      continue;
    }
    errors.push(...checkMarkdownBudgetTable(relFile, fs.readFileSync(fullPath, 'utf8'), specs));
  }

  const demoPath = path.join(rootDir, 'demo', 'index.html');
  if (!fs.existsSync(demoPath)) {
    errors.push('Missing demo file for bundle budget parity: demo/index.html');
  } else {
    errors.push(...checkDemoPreferencesBudget(fs.readFileSync(demoPath, 'utf8'), specs));
  }

  return errors;
}

function main(): void {
  const exampleResult = verifyExecutableExamples(defaultProjectRoot);
  const errors = [
    ...verifyApiDocsFreshness(defaultProjectRoot),
    ...verifyApiSurfaceAndLeaks(defaultProjectRoot),
    ...verifyMarkdownLinks(defaultProjectRoot),
    ...verifyBundleBudgetDocs(defaultProjectRoot),
    ...exampleResult.errors
  ];

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`❌ ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `✅ Verified API doc freshness, public surface coverage, zero internal leaks, Markdown links, bundle budget parity, and ${exampleResult.blockCount} executable code blocks (${exampleResult.assertionCount} assertions).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
