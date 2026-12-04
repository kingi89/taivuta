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
| `[DOC-001]` | Synchronize `ARCHITECTURE.md` with Current Engine Implementation | P1 | Update `StemParadigm` interface documentation, supported 11+3 case inventory, final-syllable regex gradation explanation, and `-lahti` internal local case classification in `ARCHITECTURE.md`. |
| `[DOC-002]` | Author Comprehensive User & Preferences Guides (`docs/`) | P1 | Create `docs/user-guide.md` (all cases, options, template syntax, role hints, and edge-case/fallback contract matrix) and `docs/preferences-guide.md` (onboarding UX and persistence recipes), linked from `README.md`. |
| `[TEST-004]` | Automated Documentation Example Verification (`scripts/verify-docs.ts`) | P1 | Add a zero-dependency script wired into `npm run check` that extracts and validates code examples from `README.md`, `docs/*.md`, and TSDoc `@example` blocks. |
| `[SEC-005]` | Freeze Exported Static Registries Against Runtime Mutation | P2 | Freeze `NATURE_NOUN_RULES` (and rule objects) in `src/morphology/nature-nouns.ts` and protect `WORD_DERIVED_GIVEN_NAMES` in `src/preferences/ambiguous-names.data.ts` against accidental downstream mutation. |
| `[BUG-018]` | Include `tarStem`, `colon`, and `harmony` in `hasPersonOptions()` | P2 | Update `hasPersonOptions()` in `src/cases/inflect.ts` so explicit `tarStem`, `colon`, or `harmony` options are honored instead of being silently dropped on place-like tokens. |
| `[BUG-019]` | Anchor `tt`/`kk` Geminate Exclusion Regexes in `weakenQualitative()` | P2 | Add trailing `$` anchors to the `tt` and `kk` checks in `src/morphology/gradation.ts` so earlier-syllable geminates do not suppress final-syllable qualitative gradation in compounds. |
| `[BUG-020]` | Validate `options.localCase` Override in `assembleCase()` | P2 | Check `options.localCase === 'in' \|\| options.localCase === 'on'` in `src/morphology/assembler.ts` so invalid strings fall back to `paradigm.defaultSpatialCase` instead of coercing to `'in'`. |
| `[DOC-003]` | Update Stale `taivuta/preferences` Bundle Budget in `demo/index.html` | P2 | Update the technical panel text in `demo/index.html` (L523) from `< 15 kB` to `< 10 kB` to match the current subpath budget. |
| `[SEC-006]` | Strict Boolean Validation for Top-Level `colon`, `doubleOnly`, and `singleKLoss` Options | P2 | Validate `typeof options.colon === 'boolean'` in `src/person/inflect-person.ts` and `=== true` for `doubleOnly`/`singleKLoss` in `src/morphology/gradation.ts` so truthy non-boolean values (e.g. `{ colon: 'false' }`) cannot synthesize `:` on clean inputs or alter gradation, with coupled tests in `tests/security.test.ts`. |
| `[SEC-007]` | Enforce `Object.hasOwn()` on Preference `params` and `localCase` Property Checks | P2 | Replace prototype-walking `'localCase' in item` and `'params' in item` checks with `Object.hasOwn()`/`safeGet()` in `src/cases/inflect.ts` and `src/person/stem-person.ts` so custom prototypes cannot inject preference fields, with regression coverage in `tests/security.test.ts`. |
| `[SEC-008]` | Enforce `MAX_INPUT_LENGTH` Ceiling in `assembleCase()` | P2 | Return `paradigm.nominative` unchanged in `src/morphology/assembler.ts` when `paradigm.nominative.length > MAX_INPUT_LENGTH` so oversized fallback paradigms from `getPersonParadigm()`/`getPlaceParadigm()` remain strictly uninflected, with coverage in `tests/security.test.ts`. |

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

### Planned Queue — Milestone v1.0.0-RC: Production Release Candidate

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[ICE-001]` | Bulk Execution Performance & Adversarial Fuzz Suite | P1 | Benchmark execution speed and allocation pressure over 100,000+ name iterations and run randomized Unicode/adversarial stability sweeps verifying sub-millisecond latency and zero crashes. |
| `[OPT-004]` | Zero-Allocation Token Splitting & Fast-Path Scans for Very Long Inputs | P2 | Replace `.split()` array allocations in `src/morphology/vowels.ts` (`getLastSegment`) and `src/person/inflect-person.ts`, reverse-scan `scanVowels()`, and add length/suffix fast paths in `normalizeForeignAccents()` and `inflectPluralIslandArchipelago()` on 100k–1M char inputs. |
| `[ICE-005]` | Script CLI Hygiene & Strict ESLint Rules for `scripts/**/*.ts` | P2 | Standardize non-zero exit codes on missing inputs and relative path logging across `scripts/`, fix the `mtime` sorting comment in `extract-dvv-names.ts`, and tighten `eslint.config.js` for `scripts/**/*.ts` (`complexity <= 10`, `max-depth <= 3`, `max-params <= 3`). |

---

## 2. Active Milestone Specifications (v0.5.0)

### `[DOC-001]` Synchronize `ARCHITECTURE.md` with Current Engine Implementation
- **Priority**: `P1`
- **Affected Components**: `ARCHITECTURE.md`
- **Problem**: Several sections of `ARCHITECTURE.md` have drifted from the current engine implementation:
  1. Section 2 states *"four decoupled subpaths"* while the Mermaid diagram and module table document all 6 subpaths (`taivuta`, `person`, `place`, `preferences`, `template`, `morphology`).
  2. Section 3 `StemParadigm` shows an outdated 4-tuple with stale property names (`partitiveForm`, `illativeForm`, `harmony`) and omits `nominative`, `defaultSpatialCase`, optional `genitive`, and optional `isPlural`. Its `assembleCase` list also mentions `Abessive`, whereas `taivuta` intentionally supports 11 primary grammatical cases plus 3 contextual spatial cases (`local`, `localFrom`, `localTo`).
  3. Section 4 describes a `splitSyllables()`-based pipeline, whereas `weakenConsonants()` uses final-syllable-anchored regular expressions.
  4. Section 5 lists `-lahti` under external suffixes, whereas `-lahti` uses internal local cases in `src/morphology/nature-nouns.ts`.
- **Desired Behavior**: Update Sections 1–5 of `ARCHITECTURE.md` to accurately document the 6-subpath DAG, current `StemParadigm` interface (`src/morphology/paradigm.ts`), 11+3 case inventory (`src/morphology/assembler.ts`), regex-anchored gradation (`src/morphology/gradation.ts`), and nature-noun/toponym local case rules (`src/morphology/nature-nouns.ts`, `src/place/`).

### `[DOC-002]` Author Comprehensive User & Preferences Guides (`docs/`)
- **Priority**: `P1`
- **Affected Components**: `docs/user-guide.md`, `docs/preferences-guide.md`, `README.md`
- **Problem**: `README.md` covers quick-start usage, but consumers lack in-depth reference documentation for all supported cases, options, template syntax, entity role hints, non-throwing edge-case fallbacks, and end-to-end preference onboarding and storage workflows.
- **Desired Behavior**:
  - Author `docs/user-guide.md` covering the full 11+3 case reference, `inflect()` / `inflectPerson()` / `inflectPlace()` options, template syntax (`format()`, `t`, `createFormatter()`), role hints (`'person'`, `'givenName'`, `'surname'`, `'place'`, `'auto'`), and an explicit edge-case/fallback contract matrix.
  - Author `docs/preferences-guide.md` covering `detectNameDisambiguation()`, multi-dimensional options, onboarding UX flows, serialization/persistence of option IDs and `params`, and safe defaults.
  - Link both guides prominently from `README.md`.

### `[TEST-004]` Automated Documentation Example Verification (`scripts/verify-docs.ts`)
- **Priority**: `P1`
- **Affected Components**: `scripts/verify-docs.ts`, `package.json`, `CONTRIBUTING.md`
- **Problem**: Code examples in `README.md`, `docs/*.md`, and TSDoc `@example` blocks can drift out of sync with public signatures or inflection outputs as morphology rules evolve.
- **Desired Behavior**: Add a zero-dependency `scripts/verify-docs.ts` runner integrated into `npm run check` that extracts TypeScript/JavaScript examples from `README.md`, `docs/*.md`, and `src/**/*.ts` TSDoc `@example` blocks, verifies compilation/execution against the built package and inline comment expectations (e.g., `// "Matin"`), and fails with relative paths and line numbers on mismatches.

### `[SEC-005]` Freeze Exported Static Registries Against Runtime Mutation
- **Priority**: `P2`
- **Affected Components**: `src/morphology/nature-nouns.ts`, `src/preferences/ambiguous-names.data.ts`, `tests/security.test.ts`
- **Problem**: `NATURE_NOUN_RULES` (the exported array and its rule objects) and `WORD_DERIVED_GIVEN_NAMES` (`Set`) rely only on compile-time TypeScript `readonly` / `ReadonlySet` types, leaving them mutable at runtime by JavaScript consumers or type-casted code.
- **Desired Behavior**: Deep-freeze `NATURE_NOUN_RULES` (each expanded `NatureNounRule` object and the outer array via `Object.freeze()`) and protect `WORD_DERIVED_GIVEN_NAMES` from runtime `.add()`, `.delete()`, and `.clear()` mutation while staying within subpath bundle budgets. Add regression tests in `tests/security.test.ts`.

### `[BUG-018]` Include `tarStem`, `colon`, and `harmony` in `hasPersonOptions()`
- **Priority**: `P2`
- **Affected Components**: `src/cases/inflect.ts`, `tests/inflect.test.ts`
- **Problem**: `hasPersonOptions()` checks `preference`, `vocalicStemVariant`, `sStem`, and `gradation`, but omits `tarStem`, `colon`, and `harmony`. Passing `{ tarStem: true }`, `{ colon: true }`, or `{ harmony: 'front' }` without an explicit `role` routes place-like tokens to `inflectPlace()` and silently drops those person-specific options.
- **Desired Behavior**: Include `options.tarStem !== undefined`, `options.colon !== undefined`, and `options.harmony !== undefined` in `hasPersonOptions()` (with strict type validation alongside `[SEC-006]`) so tokens with explicit person-only options dispatch to `inflectPerson()`. Add targeted tests in `tests/inflect.test.ts`.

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

### `[DOC-003]` Update Stale `taivuta/preferences` Bundle Budget in `demo/index.html`
- **Priority**: `P2`
- **Affected Components**: `demo/index.html`
- **Problem**: The Architectural Separation callout in the Technical Implementation panel of `demo/index.html` states `taivuta/preferences` subpath `(< 15 kB)`, whereas the enforced budget is `< 10 kB`.
- **Desired Behavior**: Update the text in `demo/index.html` from `< 15 kB` to `< 10 kB` to match `scripts/verify-bundle.ts` and `ARCHITECTURE.md`.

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

---

## 3. Icebox (P3: Future Explorations)

- **`[ICE-006]` All-Caps Nature-Noun Casing Preservation (`JÄRVI`)**: Investigate preserving uppercase stem characters in `capitalizeForm()` (`src/morphology/nature-nouns.ts`) so all-uppercase tokens like `JÄRVI` do not drop casing to `Järven`.
- **`[ICE-007]` Stacked `Uusi-` + Solid `Uusi*` Place Compounds (`Uusi-Uusikaupunki`)**: Consider delegating the trailing head in `inflectCompoundPrefixes()` (`src/place/inflect-place.ts`) through `inflectUnhyphenatedPrefixCompound()` before `resolveStandardPlace()`.
