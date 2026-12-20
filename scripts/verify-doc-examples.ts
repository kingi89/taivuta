/**
 * Executable verification and TypeScript typechecking for documentation code examples.
 *
 * Extracts fenced code blocks from consumer Markdown guides (`README.md`, `docs/*.md`)
 * and generated API docs (`docs/api/*.md`), typechecks consumer TypeScript blocks against
 * compiled `dist/` declarations, executes blocks against the built package, and asserts
 * inline expected-output comments (`// "..."`, `// true`, `// false`, `// null`).
 *
 * @packageDocumentation
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { SUBPATH_SPECS } from './generate-api-docs.ts';

const CODE_LANGUAGES = new Set(['ts', 'typescript', 'js', 'javascript', 'mjs', 'cjs']);
const INLINE_EXPECT_REGEX = /^\/\/\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|true|false|null)(?:\s|$)/;

/**
 * Extracted fenced code block from a Markdown document.
 */
export interface CodeBlock {
  readonly relFile: string;
  readonly lang: string;
  readonly startLine: number;
  readonly code: string;
}

function isApiDeclarationFence(code: string): boolean {
  const trimmed = code.trim();
  if (/^(?:function|type)\s+/.test(trimmed) || /^const\s+[A-Z0-9_]+\s*:/.test(trimmed)) {
    return true;
  }
  return /^import\s+\{[^}]+\}\s+from\s+'taivuta[^']*';$/.test(trimmed);
}

/**
 * Extracts executable JS/TS fenced code blocks from a Markdown document.
 *
 * @param markdown - Raw Markdown content.
 * @param relFile - Repo-relative source path.
 * @returns Ordered list of extracted code blocks with 1-based line offsets.
 */
export function extractCodeBlocks(markdown: string, relFile: string): CodeBlock[] {
  const blocks: CodeBlock[] = [];
  const lines = markdown.split(/\r?\n/);
  let currentLang: string | null = null;
  let startLine = 0;
  let buffer: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const fence = /^```([^\s]*)(.*)$/.exec(line.trim());
    if (fence && currentLang === null) {
      const lang = (fence[1] ?? '').toLowerCase();
      const meta = (fence[2] ?? '').toLowerCase();
      if (CODE_LANGUAGES.has(lang) && !meta.includes('ignore')) {
        currentLang = lang;
        startLine = i + 2;
        buffer = [];
      }
      continue;
    }
    if (/^```\s*$/.test(line.trim()) && currentLang !== null) {
      const code = buffer.join('\n');
      if (!relFile.startsWith('docs/api/') || !isApiDeclarationFence(code)) {
        blocks.push({ relFile, lang: currentLang, startLine, code });
      }
      currentLang = null;
      buffer = [];
      continue;
    }
    if (currentLang !== null) {
      buffer.push(line);
    }
  }
  return blocks;
}

function extractInlineExpectation(code: string, stmtEnd: number): string | null {
  const ranges = ts.getTrailingCommentRanges(code, stmtEnd);
  if (!ranges || ranges.length === 0) {
    return null;
  }
  for (const range of ranges) {
    if (range.kind !== ts.SyntaxKind.SingleLineCommentTrivia) {
      continue;
    }
    if (/\r?\n\s*\r?\n/.test(code.slice(stmtEnd, range.pos))) {
      break;
    }
    const text = code.slice(range.pos, range.end);
    const match = INLINE_EXPECT_REGEX.exec(text);
    if (match?.[1]) {
      return match[1];
    }
  }
  return null;
}

/**
 * Rewrites top-level statements carrying inline literal expectation comments
 * (e.g. `// "Matin"`, `// true`, `// null`) into runtime `__assertEq(...)` checks.
 *
 * @param code - Source code of an example snippet.
 * @returns Transformed source code and count of injected assertions.
 */
export function transformInlineAssertions(code: string): { code: string; assertionCount: number } {
  const sf = ts.createSourceFile('example.ts', code, ts.ScriptTarget.ES2022, true);
  const replacements: { start: number; end: number; text: string }[] = [];

  for (const stmt of sf.statements) {
    const expected = extractInlineExpectation(code, stmt.end);
    if (!expected) {
      continue;
    }
    const lineNum = sf.getLineAndCharacterOfPosition(stmt.getStart(sf)).line + 1;
    if (ts.isExpressionStatement(stmt)) {
      const exprText = stmt.expression.getText(sf);
      if (/^console\.(?:log|warn|error)\s*\(/.test(exprText)) {
        continue;
      }
      replacements.push({
        start: stmt.getStart(sf),
        end: stmt.end,
        text: `__assertEq((${exprText}), ${expected}, ${lineNum});`
      });
    } else if (ts.isVariableStatement(stmt) && stmt.declarationList.declarations.length === 1) {
      const decl = stmt.declarationList.declarations[0];
      if (decl && ts.isIdentifier(decl.name)) {
        replacements.push({
          start: stmt.end,
          end: stmt.end,
          text: ` __assertEq(${decl.name.text}, ${expected}, ${lineNum});`
        });
      }
    }
  }

  let transformed = code;
  for (let i = replacements.length - 1; i >= 0; i -= 1) {
    const edit = replacements[i];
    if (edit) {
      transformed = transformed.slice(0, edit.start) + edit.text + transformed.slice(edit.end);
    }
  }
  return { code: transformed, assertionCount: replacements.length };
}

function loadCompilerOptions(rootDir: string): ts.CompilerOptions {
  const tsconfigPath = path.join(rootDir, 'tsconfig.json');
  const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (configFile.error) {
    throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'));
  }
  return ts.parseJsonConfigFileContent(configFile.config, ts.sys, rootDir).options;
}

interface IndexedBlock {
  readonly index: number;
  readonly block: CodeBlock;
}

function isConsumerTsBlock(block: CodeBlock): boolean {
  return (
    !block.relFile.startsWith('docs/api/') &&
    (block.lang === 'ts' || block.lang === 'typescript') &&
    /\bimport\b/.test(block.code)
  );
}

function typecheckConsumerTsBlocks(
  entries: readonly IndexedBlock[],
  rootDir: string,
  baseOptions: ts.CompilerOptions
): Map<number, string[]> {
  const errorsByIndex = new Map<number, string[]>();
  if (entries.length === 0) {
    return errorsByIndex;
  }

  const virtualFiles = new Map<string, IndexedBlock>();
  for (const entry of entries) {
    virtualFiles.set(path.resolve(rootDir, `__doc_example_${entry.index}__.ts`), entry);
  }

  const host = ts.createCompilerHost(baseOptions, true);
  const origGetSourceFile = host.getSourceFile.bind(host);
  const origFileExists = host.fileExists.bind(host);

  host.fileExists = (fileName): boolean =>
    virtualFiles.has(path.resolve(fileName)) || origFileExists(fileName);
  host.getSourceFile = (fileName, target, onError, shouldCreate): ts.SourceFile | undefined => {
    const entry = virtualFiles.get(path.resolve(fileName));
    if (entry) {
      return ts.createSourceFile(fileName, entry.block.code, target, true);
    }
    return origGetSourceFile(fileName, target, onError, shouldCreate);
  };

  const program = ts.createProgram([...virtualFiles.keys()], baseOptions, host);
  for (const [virtualPath, { index, block }] of virtualFiles.entries()) {
    const sf = program.getSourceFile(virtualPath);
    if (!sf) {
      continue;
    }
    const diags = [
      ...program.getSyntacticDiagnostics(sf),
      ...program.getSemanticDiagnostics(sf)
    ];
    if (diags.length > 0) {
      errorsByIndex.set(
        index,
        diags.map((diag) => {
          const line = diag.file && diag.start !== undefined
            ? diag.file.getLineAndCharacterOfPosition(diag.start).line
            : 0;
          return `${block.relFile}:${block.startLine + line} TS error: ${ts.flattenDiagnosticMessageText(diag.messageText, ' ')}`;
        })
      );
    }
  }
  return errorsByIndex;
}

function formatExpectError(relFile: string, absLine: number, actual: unknown, expected: unknown): string {
  return `${relFile}:${absLine} expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
}

function executeExampleBlock(
  block: CodeBlock,
  ambientApi: Readonly<Record<string, unknown>>,
  req: NodeRequire
): { errors: string[]; assertionCount: number } {
  const { code: instrumented, assertionCount } = transformInlineAssertions(block.code);
  const transpiled = ts.transpileModule(instrumented, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText;

  const errors: string[] = [];
  const assertEq = (actual: unknown, expected: unknown, relLine: number): void => {
    if (!Object.is(actual, expected)) {
      errors.push(formatExpectError(block.relFile, block.startLine + relLine - 1, actual, expected));
    }
  };
  const quietConsole = { log: (): void => {}, warn: (): void => {}, error: (): void => {} };
  const useAmbient = block.relFile.startsWith('docs/api/') && !/\bimport\b|\brequire\s*\(/.test(block.code);
  const ambientKeys = useAmbient ? Object.keys(ambientApi) : [];
  const ambientVals = useAmbient ? ambientKeys.map((k) => ambientApi[k]) : [];

  try {
    const runner = new Function('require', 'exports', 'console', '__assertEq', ...ambientKeys, transpiled);
    runner(req, {}, quietConsole, assertEq, ...ambientVals);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`${block.relFile}:${block.startLine} runtime error: ${msg}`);
  }
  return { errors, assertionCount };
}

/**
 * Typechecks and executes an explicit list of extracted code blocks.
 *
 * @param blocks - Extracted code blocks to typecheck and execute.
 * @param rootDir - Repository root directory.
 * @returns Errors found along with total executed blocks and inline assertions verified.
 */
export function verifyExampleBlocks(
  blocks: readonly CodeBlock[],
  rootDir: string
): {
  errors: string[];
  blockCount: number;
  assertionCount: number;
} {
  const req = createRequire(path.join(rootDir, 'package.json'));
  const ambientApi: Record<string, unknown> = {};
  for (const spec of SUBPATH_SPECS) {
    Object.assign(ambientApi, req(spec.specifier));
  }

  const consumerTsEntries: IndexedBlock[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (block && isConsumerTsBlock(block)) {
      consumerTsEntries.push({ index: i, block });
    }
  }

  const tsErrorsByIndex = consumerTsEntries.length > 0
    ? typecheckConsumerTsBlocks(consumerTsEntries, rootDir, loadCompilerOptions(rootDir))
    : new Map<number, string[]>();

  const errors: string[] = [];
  let assertionCount = 0;

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (!block) {
      continue;
    }
    const tsErrors = tsErrorsByIndex.get(i);
    if (tsErrors) {
      errors.push(...tsErrors);
    }
    const res = executeExampleBlock(block, ambientApi, req);
    errors.push(...res.errors);
    assertionCount += res.assertionCount;
  }

  return { errors, blockCount: blocks.length, assertionCount };
}

/**
 * Typechecks and executes code examples across consumer docs and generated `docs/api/*.md`.
 *
 * @param rootDir - Repository root directory.
 * @returns Errors found along with total executed blocks and inline assertions verified.
 */
export function verifyExecutableExamples(rootDir: string): {
  errors: string[];
  blockCount: number;
  assertionCount: number;
} {
  const targetFiles = [
    'README.md',
    'docs/getting-started.md',
    'docs/user-guide.md',
    'docs/integrations.md',
    'docs/preferences-guide.md',
    ...SUBPATH_SPECS.map((s) => `docs/api/${s.outputFile}`)
  ];

  const allBlocks: CodeBlock[] = [];
  for (const relFile of targetFiles) {
    const fullPath = path.join(rootDir, relFile);
    if (fs.existsSync(fullPath)) {
      allBlocks.push(...extractCodeBlocks(fs.readFileSync(fullPath, 'utf8'), relFile));
    }
  }

  return verifyExampleBlocks(allBlocks, rootDir);
}
