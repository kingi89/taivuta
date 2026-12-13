# taivuta Development Backlog

This backlog tracks prioritized technical, linguistic, and architectural tasks for the `taivuta` project. For completed release history, see [`CHANGELOG.md`](CHANGELOG.md) and [`ROADMAP.md`](ROADMAP.md).

---

## Prioritization Model (P0–P3)

- **P0: Critical Hotfix**: Security vulnerability, broken build/CI, bundle budget breach, or benchmark regression. Handled immediately.
- **P1: Milestone Essential**: Committed deliverable for the active milestone in [`ROADMAP.md`](ROADMAP.md). Blocks milestone release.
- **P2: Strategic Enhancement**: High-value feature or linguistic edge case scheduled for an upcoming milestone.
- **P3: Icebox**: Exploratory thoughts, experimental features, or non-urgent optimizations.

---

## 1. Milestone Queues

### Active Queue — Milestone v0.5.0: Comprehensive User Documentation & Verification

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[DOC-001]` | Synchronize `ARCHITECTURE.md` with Current Engine Implementation | P1 | ✅ Completed (rewrote `ARCHITECTURE.md` for contributors with accurate 6-subpath DAG, `StemParadigm` contract, 11+3 case inventory, regex-anchored gradation, layered person/place/preferences/template architecture, and quick-navigation guide). |
| `[DOC-002]` | Author Comprehensive User & Preferences Guides (`docs/`) | P1 | ✅ Completed (refined `README.md` pitch, added `docs/getting-started.md`, `docs/user-guide.md`, `docs/preferences-guide.md`, root `llms.txt`, and `scripts/generate-api-docs.ts` generating deterministic `docs/api/*.md` across all 6 subpaths). |
| `[TEST-004]` | Automated Documentation Example Verification (`scripts/verify-docs.ts`) | P1 | ✅ Completed (added zero-dependency `scripts/verify-docs.ts` and `scripts/verify-doc-examples.ts` wired as Gate 8 of `npm run check`, verifying `docs/api/*.md` freshness, public case/option coverage, zero internal symbol leaks, Markdown links/anchors, and executable/typechecked code examples, plus documentation sync triggers in `CONTRIBUTING.md`). |
| `[DOC-004]` | Sharpen `README.md` & `package.json` First Impression ("Lightweight & Dead-Simple") | P1 | ✅ Completed (reframed `README.md` and `package.json` tagline around Finnish person/place name inflection, added prominent live demo CTA, documented CI-verified place benchmarks and proper-noun vs. full-text NLP scope without overclaiming, condensed lower sections while retaining hard subpath bundle ceilings, removed npmjs-incompatible LaTeX in `README.md`, and expanded `package.json` keywords). |
| `[SEC-005]` | Freeze Exported Static Registries Against Runtime Mutation | P2 | ✅ Completed (deep-froze and deprecated `NATURE_NOUN_RULES`/`NatureNounRule`, decoupled internal preference lookup from `WORD_DERIVED_GIVEN_NAMES` while freezing its exported `Set` with throwing mutators, froze deprecated `TOPONYM_SUFFIX_REGEX`, regenerated API docs, and added runtime immutability tests in `tests/security.test.ts` and `tests/generate-api-docs.test.ts`). |
| `[BUG-018]` | Include `tarStem`, `colon`, and `harmony` in `hasPersonOptions()` | P2 | ✅ Completed (added strict `hasPersonPreferenceParams()` value validation across all 6 person preference params — `tarStem`, `colon`, `harmony`, `gradation`, `sStem`, `vocalicStemVariant` — in `hasPersonOptions()` and `isPersonPreferenceItem()` inside `src/cases/inflect.ts`, normalized explicit `role: 'auto'` on multi-word full names in `src/person/inflect-person.ts`, and added regression tests in `tests/template.test.ts` and `tests/person.test.ts`). |
| `[BUG-019]` | Anchor `tt`/`kk` Geminate Exclusion Regexes in `weakenQualitative()` | P2 | Add trailing `$` anchors to the `tt` and `kk` checks in `src/morphology/gradation.ts` so earlier-syllable geminates do not suppress final-syllable qualitative gradation in compounds. |
| `[BUG-020]` | Validate `options.localCase` Override in `assembleCase()` | P2 | Check `options.localCase === 'in' \|\| options.localCase === 'on'` in `src/morphology/assembler.ts` so invalid strings fall back to `paradigm.defaultSpatialCase` instead of coercing to `'in'`. |
| `[DOC-003]` | Interactive Demo Improvements & Stale Budget Copy (`demo/index.html`) | P2 | Update the `taivuta/preferences` budget callout (`< 15 kB` → `< 10 kB`), add a manual entity-role selector (`auto` / `person` / `place`) in the Inflection Explorer clarifying that heuristic misclassification does not necessarily break inflection (e.g. `local*` cases on *"Papua-Uusi-Guinea"*), and add a visible notice (e.g. footer) stating the demo runs on the bleeding-edge (`main`) build rather than necessarily the latest npm release. |
| `[SEC-006]` | Strict Boolean Validation for Top-Level `colon`, `doubleOnly`, and `singleKLoss` Options | P2 | Validate `typeof options.colon === 'boolean'` in `src/person/inflect-person.ts` and `=== true` for `doubleOnly`/`singleKLoss` in `src/morphology/gradation.ts` so truthy non-boolean values (e.g. `{ colon: 'false' }`) cannot synthesize `:` on clean inputs or alter gradation, with coupled tests in `tests/security.test.ts`. |
| `[SEC-007]` | Enforce `Object.hasOwn()` on Preference `params` and `localCase` Property Checks | P2 | Replace prototype-walking `'localCase' in item` and `'params' in item` checks with `Object.hasOwn()`/`safeGet()` in `src/cases/inflect.ts` and `src/person/stem-person.ts` so custom prototypes cannot inject preference fields, with regression coverage in `tests/security.test.ts`. |
| `[SEC-008]` | Enforce `MAX_INPUT_LENGTH` Ceiling in `assembleCase()` | P2 | Return `paradigm.nominative` unchanged in `src/morphology/assembler.ts` when `paradigm.nominative.length > MAX_INPUT_LENGTH` so oversized fallback paradigms from `getPersonParadigm()`/`getPlaceParadigm()` remain strictly uninflected, with coverage in `tests/security.test.ts`. |
| `[DOC-005]` | Fix Markdown Portability (`→` on npmjs.com) & Guide Linguistic/Copy Polish | P2 | ✅ Completed (replaced LaTeX math with plain Unicode `→` and `O(N)` across `docs/*.md` and `SECURITY.md`, fixed the `'partitive'` row and `'Isomäki'` override examples in `docs/user-guide.md`, and trimmed leftover phrasing and inline bundle sizes in `docs/getting-started.md` and `docs/user-guide.md`). |
| `[DOC-006]` | Surface Core Functions First in `docs/api/root.md` & Fix TSDoc Gaps (Agentic-First) | P2 | Update `scripts/generate-api-docs.ts` so `docs/api/root.md` and `docs/api/README.md` lead with core functions (`inflect`, `format`, `t`, `inflectPerson`, `inflectPlace`, `detectLocalCase`, `detectEntityRole`, `createTemplateEngine`) above advanced morphology primitives, enrich `GrammaticalCase`/`PlaceLocalCase` TSDoc comments with plain-English UI intents for `.d.ts`/AI-agent discovery (single canonical `CaseName` union, no duplicate aliases), have `InflectPersonOptions` extend `PersonPreferenceParams` and `InflectOptions` extend `PersonPreferenceParams, PlacePreferenceParams` in `src/cases/types.ts` (verifying API doc rendering), fix missing/mismatched `@param` tags on `inflectPerson`/`format` and `KELA` → `KELAlle` casing, and refresh `llms.txt`. |
| `[DOC-007]` | Add "Which Import Should I Use?" Subpath Decision Guide | P2 | Add a concise 5-row goal-to-import chooser table at the top of `docs/user-guide.md` §1 (linked from `docs/getting-started.md`) mapping common developer scenarios to the right subpath without exposing internal browser IIFE bundles. |
| `[DOC-008]` | Add Real-World App & i18n Integration Recipes | P2 | Add concise copy-pasteable integration patterns for React/JSX, `i18next` / `react-i18next` custom formatters, and transactional HTML email templates (demonstrating encode-after-inflect) in `docs/user-guide.md` or `docs/integrations.md`, linked from `README.md` and `llms.txt`. |
| `[BUG-028]` | Fix `tsup` Parallel `clean` Race, Consolidate DTS Pass & Verify `"exports"` Files | P2 | ✅ Completed (added `scripts/clean-dist.ts` before `tsup` in `package.json`, set `clean: false` and consolidated ESM/CJS/DTS entries into one `dts: true` config with `dts: false` on IIFE configs in `tsup.config.ts`, added `findMissingExportTargets()`/`verifyPackageExports()` in `scripts/verify-bundle.ts`, and added `tests/verify-bundle.test.ts`). |
| `[OPT-006]` | Batch Consumer TS Verification into Single `ts.createProgram()` in `verify-doc-examples.ts` | P2 | ✅ Completed (mounted all consumer TS documentation snippets as isolated virtual modules in one `CompilerHost` and single `ts.createProgram()` call in `scripts/verify-doc-examples.ts`, preserving per-block file/line error attribution and adding multi-block isolation coverage in `tests/verify-docs.test.ts`). |
| `[OPT-007]` | Eliminate Redundant Doc Verification & Double Test Suite Runs in `npm run check` | P2 | ✅ Completed (kept `tests/verify-docs.test.ts` focused on fast unit and synthetic helper checks while leaving full-repo doc checks to `verify:docs`, cached shared `generateApiDocsMap()` via `before()` in `tests/generate-api-docs.test.ts` for 2 calls total instead of 4, removed duplicate `npm run test` before `npm run test:coverage` inside `npm run check` while keeping standalone `npm test`, and synced `CONTRIBUTING.md` to 7 gates). |

### Planned Queue — Milestone v0.6.0: Personal Name Morphology & Disambiguation

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[TASK-005]` | Kotus Type 41 (*vieras*) Personal Name Declension (`Tuomas` $\to$ `Tuomaan`) | P1 | Support Kotus Type 41 (*vieras*) declension and disambiguation options for traditional *-as/-äs* personal names (*Tuomas* $\to$ *Tuomaan*, *Tuomaalle*, *Tuomaaseen* alongside *Tuomaksen*). |
| `[ICE-002]` | Foreign Given Names and Surnames Ending in `-tti` | P2 | Research safe heuristics or curated registries for foreign *-tti* names (*Donizetti*, *Pavarotti*, *Anetti*) without false-positive gradation resistance on native Finnish *-tti* names (*Matti*, *Antti*, *Pentti*, *Martti*, *Tytti*). |
| `[ICE-003]` | Foreign & Global Personal Name Disambiguation (`Elaine`, `Corinne`, `Njoki`) | P2 | Design heuristics or role/language awareness to prevent foreign given names ending in coincidental Finnish nature-noun substrings (*-laine*, *-rinne*, *-joki*) from matching surname nature-noun paradigms when `{ role: 'givenName' }` is omitted. |
| `[ICE-004]` | Hyphenated `Iso-` and `Uusi-` Surname Disambiguation (`Iso-Anttila`, `Uusi-Pietilä`) | P2 | Distinguish standalone Finnish farmstead surnames starting with `Iso-` and `Uusi-` (prefix uninflected: *Iso-Anttilan*, *Uusi-Pietilän*) from congruently inflecting compound toponyms (*Iso-Britannia* $\to$ *Ison-Britannian*, *Uusi-Seelanti* $\to$ *Uuden-Seelannin*) when `role: 'person'` is omitted. |
| `[BUG-017]` | Unreachable `'Guy'` Entry in `SILENT_FINAL_REGEX` | P2 | Decide per Kotus foreign-name apostrophe guidance whether to check `SILENT_FINAL_REGEX` before the vowel-final fast path in `src/morphology/stem.ts` (for vocalic diphthong `/gai/` $\to$ `Guy’n`) or remove the dead `'guy'` branch. |
| `[BUG-023]` | Long Double-Vowel Partitive & Illative in `src/person/stem-person.ts` | P2 | Handle long double-vowel endings (`aa\|ee\|ii\|oo\|uu\|yy\|ää\|öö`) in `resolveVocalicPersonParadigm()` (`-ta/-tä` partitive and `-seen`/`-hVn` illative instead of `-a`/`-Vn`) once `[OPT-005]` restores `taivuta/person` bundle headroom. |
| `[BUG-024]` | `taivuta/preferences` vs. `taivuta/person` Default Parity & Latinate `-ius`/`-eus` S-Stem Default | P2 | Share lightweight default predicates in `src/morphology/` between `stem.ts`/`stem-person.ts` and `preferences/detect.ts` so `detectNameDisambiguation()` `defaultOptionId` always matches unconfigured `inflectPerson()` across `s-stem` (`Lampenius`, `Lukas`, `Thomas`, `Aatos`) and `gradation` (`Aatu`, `Into`, `Aapo`), default Latinate `-ius`/`-eus` names (`Lampenius`, `Sibelius`, `Topelius`) to Kotus `-kse-` s-stems, and enforce unconfigured default parity in `tests/preferences.test.ts` (scheduled after `[OPT-005]` restores subpath headroom). |
| `[BUG-025]` | Overly Aggressive `detectAcronymDimension()` on Symbol/Punctuation Handles (`_A_`, `STUDIO_`, `TEAM#`) | P2 | Restrict `detectAcronymDimension()` in `src/preferences/detect.ts` to all-uppercase alphabetic heads (`/^[A-ZÅÄÖ]{2,}$/` with only uppercase letters and hyphens in `name`) so symbol- or punctuation-delimited handles that require colons (`_A_`, `STUDIO_`, `TEAM#`, `KELA.`) do not falsely trigger `acronym-colon`. |
| `[BUG-026]` | `buildCartesianOptions()` & `deduplicateOptions()` Collapse `vowel-harmony` Choices | P2 | Include `examples.adessive` and `examples.ablative` in `deduplicateOptions()`'s signature and format labels with `adessive, ablative` in `buildCartesianOptions()` (`src/preferences/detect.ts`) when a `vowel-harmony` dimension is present so `harmony-front` and `harmony-back` are never deduplicated away on multi-dimensional handles. |
| `[BUG-027]` | Compound `'+'`-Joined Preference Option IDs Ignored by `resolvePersonPreference()` | P2 | Support bounded `'+'`-delimited compound option IDs (e.g. `'no-gradation+word'`, `'s-stem+word'`) in `isKnownPersonPreferenceId()` and `normalizeSinglePreference()` (`src/person/stem-person.ts`) with `Object.hasOwn` per-segment validation and adversarial tests in `tests/security.test.ts`, and assert `{ preference: opt.id }` parity alongside `{ preference: opt.params }` in `tests/preferences.test.ts` (scheduled after `[OPT-005]` restores `taivuta/person` headroom). |

### Planned Queue — Milestone v0.7.0: Extended Place Name & Urban Toponym Morphology

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[TASK-006]` | Finnish Street, Square & Urban Toponym Inflection (`-katu`, `-tie`, `-tori`, `-aukio`) | P1 | Extend place morphology and role detection beyond country/municipality registries to handle Finnish street, road, square, and urban microtoponym formatives (`-katu`, `-tie`, `-kuja`, `-polku`, `-raitti`, `-bulevardi`, `-väylä`, `-tori`, `-aukio`, `-ranta`, `-silta`) with Kotus external local cases (`-lla/-lta/-lle`, e.g. *Mannerheimintiellä*, *Aleksanterinkadulla*, *Kauppatorilla*) and `'place'` role classification within subpath budgets. |

### Planned Queue — Milestone v1.0.0-RC: Production Release Candidate

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[ICE-001]` | Bulk Execution Performance & Adversarial Fuzz Suite | P1 | Benchmark execution speed and allocation pressure over 100,000+ name iterations and run randomized Unicode/adversarial stability sweeps verifying sub-millisecond latency and zero crashes. |
| `[OPT-004]` | Zero-Allocation Token Splitting & Fast-Path Scans for Very Long Inputs | P2 | Replace `.split()` array allocations in `src/morphology/vowels.ts` (`getLastSegment`) and `src/person/inflect-person.ts`, reverse-scan `scanVowels()`, and add length/suffix fast paths in `normalizeForeignAccents()` and `inflectPluralIslandArchipelago()` on 100k–1M char inputs. |
| `[ICE-005]` | Script CLI Hygiene & Strict ESLint Rules for `scripts/**/*.ts` | P2 | Standardize non-zero exit codes on missing inputs and relative path logging across `scripts/`, fix the `mtime` sorting comment in `extract-dvv-names.ts`, and tighten `eslint.config.js` for `scripts/**/*.ts` (`complexity <= 10`, `max-depth <= 3`, `max-params <= 3`). |

---

## 2. Active Milestone Specifications (v0.5.0)

### `[BUG-019]` Anchor `tt`/`kk` Geminate Exclusion Regexes in `weakenQualitative()`
- **Priority**: `P2`
- **Affected Components**: `src/morphology/gradation.ts`, `tests/gradation.test.ts`
- **Problem**: In `weakenQualitative()`, the `/tt[aeiouyäö]/i` and `/kk[aeiouyäö]/i` exclusion guards lack trailing `$` anchors (unlike the cluster guard `/(?:nkk|mpp|ltt|rtt|ntt)[aeiouyäö]$/i`), causing an earlier-syllable `tt` or `kk` in compound stems to suppress legitimate final-syllable qualitative gradation (`t -> d` or `lk/rk -> l/r`).
- **Desired Behavior**: Anchor both exclusion regexes to the stem-final syllable (`tt[aeiouyäö]$` and `kk[aeiouyäö]$`) so earlier geminates never inhibit final-syllable qualitative weakening, and add regression tests in `tests/gradation.test.ts`.

### `[BUG-020]` Validate `options.localCase` Override in `assembleCase()`
- **Priority**: `P2`
- **Affected Components**: `src/morphology/assembler.ts`, `tests/assembler.test.ts`, `tests/security.test.ts`
- **Problem**: `buildContextualCase()` assigns `const pref = options.localCase ?? paradigm.defaultSpatialCase` without validating that `options.localCase` is `'in'` or `'on'`. Invalid non-nullish values pass into `resolveContextualCase()`, which checks `spatialCase === 'on'` and silently coerces them to `'in'` even when `paradigm.defaultSpatialCase` is `'on'`.
- **Desired Behavior**: Validate `options.localCase === 'in' || options.localCase === 'on'` in `buildContextualCase()` and fall back to `paradigm.defaultSpatialCase` otherwise. Add unit tests confirming `'on'` paradigm fallback preservation.

### `[DOC-003]` Interactive Demo Improvements & Stale Budget Copy (`demo/index.html`)
- **Priority**: `P2`
- **Affected Components**: `demo/index.html`
- **Problem**: Three UX/accuracy issues exist in `demo/index.html`: (1) the Architectural Separation callout states `taivuta/preferences` subpath `(< 15 kB)` instead of `< 10 kB`; (2) the Inflection Explorer shows auto-detected entity type (e.g. *"Papua-Uusi-Guinea"* displays *"Entity detection: Person name"* even though `local*` cases still inflect accurately) without letting users manually override the entity role or explaining why inflection can still succeed when auto-detection misses; and (3) nothing indicates that the hosted demo runs on the bleeding-edge `main` development build rather than the latest published release.
- **Desired Behavior**: Update `demo/index.html` to (1) change `< 15 kB` to `< 10 kB`, (2) add a manual entity-role selector (`auto` / `person` / `place`) in the Inflection Explorer alongside a brief note clarifying that `detectEntityRole()` is a heuristic and inflection often still works even when auto-detection guesses wrong, and (3) add a clear notice (e.g. in the footer) stating that the demo runs on the bleeding-edge development version of `taivuta`.

### `[SEC-006]` Strict Boolean Validation for Top-Level `colon`, `doubleOnly`, and `singleKLoss` Options
- **Priority**: `P2`
- **Affected Components**: `src/person/inflect-person.ts`, `src/morphology/gradation.ts`, `tests/security.test.ts`
- **Problem**: Top-level `options.colon` in `inflectSingleName()` (`options.colon ?? needsColon(token)`) and `options.doubleOnly` / `options.singleKLoss` in `weakenConsonants()` rely on truthiness rather than explicit boolean checks, allowing non-boolean truthy inputs (e.g., `{ colon: 'false' }`) to force colon synthesis on clean inputs or alter gradation.
- **Desired Behavior**: Check `typeof options.colon === 'boolean'` before overriding `needsColon(token)` in `src/person/inflect-person.ts`, check `safeOptions.doubleOnly === true` and `safeOptions.singleKLoss === true` in `src/morphology/gradation.ts`, and add coupled adversarial tests in `tests/security.test.ts`.

### `[SEC-007]` Enforce `Object.hasOwn()` on Preference `params` and `localCase` Property Checks
- **Priority**: `P2`
- **Affected Components**: `src/cases/inflect.ts`, `src/person/stem-person.ts`, `tests/security.test.ts`
- **Problem**: `extractLocalCaseFromItem()` and `isPersonPreferenceItem()` in `src/cases/inflect.ts`, along with `normalizeSinglePreference()` in `src/person/stem-person.ts`, use prototype-walking `'localCase' in item` and `'params' in item` checks instead of `Object.hasOwn()` / `safeGet()`, allowing custom prototypes to inject preference fields.
- **Desired Behavior**: Replace `'localCase' in item`, direct `item.params.localCase` access, and `'params' in item` with `Object.hasOwn()` / `safeGet()` across both files, and add prototype-chain injection regression tests in `tests/security.test.ts`.

### `[SEC-008]` Enforce `MAX_INPUT_LENGTH` Ceiling in `assembleCase()`
- **Priority**: `P2`
- **Affected Components**: `src/morphology/assembler.ts`, `tests/security.test.ts`
- **Problem**: `getPersonParadigm()` and `getPlaceParadigm()` return an unanalyzed `StemParadigm` when input exceeds `MAX_INPUT_LENGTH` (`1,000,000` chars), but calling `assembleCase()` directly on that fallback paradigm (or a manually constructed oversized paradigm) still appends case suffixes instead of returning `paradigm.nominative` unchanged.
- **Desired Behavior**: In `assembleCase()`, return `paradigm.nominative` unchanged whenever `paradigm.nominative.length > MAX_INPUT_LENGTH`, ensuring consistent `1,000,000`-character uninflected behavior across all `taivuta/morphology` and paradigm entry points. Add regression coverage in `tests/security.test.ts`.

### `[DOC-006]` Surface Core Functions First in `docs/api/root.md` & Fix TSDoc Gaps (Agentic-First)
- **Priority**: `P2`
- **Affected Components**: `scripts/generate-api-docs.ts`, `src/person/inflect-person.ts`, `src/index.ts`, `src/cases/types.ts`, `llms.txt`, `tests/generate-api-docs.test.ts`, `docs/api/*.md`
- **Problem**: Generated `docs/api/root.md` lists `getStatus()` and 7 low-level morphology primitives before `inflect()`, `format()`, and `t()`; `GrammaticalCase` / `PlaceLocalCase` comments show Finnish suffixes without plain-English UI intents for IDE autocomplete and AI coding agents; `inflectPerson()` and `format()` show blank `@param` description cells in generated tables; `PersonPreferenceParams.colon` TSDoc shows `KELA → Kelalle` instead of `KELAlle`; and `llms.txt` opens with Finnish grammar jargon.
- **Desired Behavior**: Reorder `docs/api/root.md` (and `docs/api/README.md` summary order) to present Core API functions first ahead of Advanced Morphology Primitives & Metadata (with a quick jump list), enrich `GrammaticalCase` and `PlaceLocalCase` TSDoc comments in `src/cases/types.ts` with plain-English intent hints while keeping a single canonical `CaseName` union for deterministic agent code generation, have `InflectPersonOptions extends PersonPreferenceParams` and `InflectOptions extends PersonPreferenceParams, PlacePreferenceParams` in `src/cases/types.ts` so option-layer inheritance is explicit in `.d.ts` and `docs/api/*.md` (confirming `scripts/generate-api-docs.ts` and `scripts/verify-docs.ts` render inherited properties cleanly), align `@param` docs and TSDoc examples in source, regenerate `docs/api/*.md`, and refresh `llms.txt` opening copy.

### `[DOC-007]` Add "Which Import Should I Use?" Subpath Decision Guide
- **Priority**: `P2`
- **Affected Components**: `docs/user-guide.md`, `docs/getting-started.md`
- **Problem**: New developers lack an immediate goal-to-subpath lookup before reading full environment setup examples.
- **Desired Behavior**: Add a concise 5-row chooser table at the top of `docs/user-guide.md` §1 (linked from `docs/getting-started.md`) mapping developer goals to `taivuta`, `taivuta/person`, `taivuta/place`, `taivuta/template`, `taivuta/preferences`, and `taivuta/morphology`, while keeping `dist/index.global.js` internal and undocumented.

### `[DOC-008]` Add Real-World App & i18n Integration Recipes
- **Priority**: `P2`
- **Affected Components**: `docs/user-guide.md` (or `docs/integrations.md`), `README.md`, `llms.txt`
- **Problem**: Developers wiring `taivuta` into UI frameworks or i18n pipelines lack short, practical integration snippets.
- **Desired Behavior**: Add concise, runnable-style integration recipes for React/JSX, `i18next` / `react-i18next` custom formatters, and transactional HTML emails (demonstrating encode-after-inflect), linked from `README.md` and `llms.txt`.

---

## 3. Icebox (P3: Future Explorations)

- **`[ICE-006]` All-Caps Nature-Noun Casing Preservation (`JÄRVI`)**: Investigate preserving uppercase stem characters in `capitalizeForm()` (`src/morphology/nature-nouns.ts`) so all-uppercase tokens like `JÄRVI` do not drop casing to `Järven`.
- **`[ICE-007]` Stacked `Uusi-` + Solid `Uusi*` Place Compounds (`Uusi-Uusikaupunki`)**: Consider delegating the trailing head in `inflectCompoundPrefixes()` (`src/place/inflect-place.ts`) through `inflectUnhyphenatedPrefixCompound()` before `resolveStandardPlace()`.
- **`[ICE-008]` Publish Consumer Docs & `llms.txt` on GitHub Pages**: Extend `.github/workflows/deploy-demo.yml` to publish `docs/` (including generated `docs/api/`) and `llms.txt` alongside the interactive demo on GitHub Pages.
- **`[ICE-009]` Demo-to-Docs Loop & Live Copyable Code Snippet in `demo/index.html`**: Add header links from the interactive demo back to `README.md`, `docs/getting-started.md`, and `docs/preferences-guide.md`, and render a live copyable one-liner reflecting the current demo input and options (pairs with `[ICE-008]`).
- **`[ICE-010]` Explore Exposing Browser IIFE Global Bundle (`dist/index.global.js`)**: Evaluate supporting and documenting `dist/index.global.js` (and `dist/preferences/index.global.js`) as an official `<script>` / CDN global distribution target rather than an internal demo-only build artifact.
