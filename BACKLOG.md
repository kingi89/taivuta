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

### Active Queue — Milestone v0.6.0: Personal Name Morphology & Disambiguation

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[MAINT-008]` | Remove v0.5.0 Deprecated Internal Exports | P1 | Remove `NATURE_NOUN_RULES`, `NatureNounRule`, `WORD_DERIVED_GIVEN_NAMES`, and `TOPONYM_SUFFIX_REGEX` to reclaim subpath bundle headroom first. |
| `[TASK-005]` | Kotus Type 41 (*vieras*) Personal Names & `sStemVariant` API | P1 | Add `sStemVariant?: 'kse' \| 'vieras' \| 'vocalic'` (deprecating boolean `sStem` for `v1.0.0`), algorithmic Type 41 declension with reverse gradation, and `'vieras'` disambiguation option for polysyllabic `-as/-äs` names. |
| `[BUG-024]` | `taivuta/preferences` vs. `taivuta/person` Default Parity & Latinate `-ius`/`-eus` | P1 | Share default predicates in `src/morphology/` so `defaultOptionId` matches unconfigured `inflectPerson()`, and default Latinate `-ius`/`-eus` names to Kotus `-kse-` s-stems. |
| `[ICE-002]` | Foreign `-tti` Gradation Resistance & Preference Support | P1 | Resist `tt → t` gradation by default for foreign-pattern `-tti` names (`Donizetti`, `Pavarotti`, `Anetti`) while preserving native Finnish `-tti` gradation and exposing `-etti`/`-otti`/`-itti` choices. |
| `[BUG-033]` | Spoken-Letter Lookback Vowel Harmony for Colon Acronyms | P2 | Apply right-to-left spoken-letter lookback harmony in `src/morphology/colon.ts` (`MAX:ssä`/`MAX:ää`, `AI:ssa`, `IE:ssä`). |
| `[BUG-025]` | Restrict `detectAcronymDimension()` on Symbol/Punctuation Handles | P1 | Match only all-uppercase alphabetic heads (`/^[A-ZÅÄÖ]{2,}$/`) and uppercase/hyphen tokens so `_A_`, `STUDIO_`, `TEAM#`, and `KELA.` do not falsely trigger `acronym-colon`. |
| `[BUG-026]` | Preserve `vowel-harmony` Choices in Cartesian Deduplication | P1 | Include `adessive`/`ablative` in `deduplicateOptions()` signature and `buildCartesianOptions()` labels when a `vowel-harmony` dimension is present. |
| `[BUG-027]` | Support Compound `'+'`-Joined Preference Option IDs | P1 | Accept bounded `'+'`-delimited compound IDs (e.g. `'no-gradation+word'`, `'s-stem+word'`, `'vieras+word'`) in `resolvePersonPreference()` with `Object.hasOwn` per-segment validation. |
| `[BUG-034]` | Unify `options.preference`-Wins Precedence Across Person & Place APIs | P1 | Make `options.preference` override top-level flags (`localCase`, `gradation`, `sStemVariant`, etc.) consistently across both person and place APIs. |
| `[ICE-003]` | Algorithmic Nature-Noun Boundary Guard for Foreign Names | P1 | Reject non-Finnish compound prefixes in `matchNatureNoun()` so foreign names (`Elaine`, `Corinne`, `Njoki`) stop colliding with surname/place nature-noun paradigms. |
| `[TASK-007]` | Foreign & Global Personal Name Morphology Audit & Regression Corpus | P1 | Audit a representative global name corpus across origins, review collision/gradation findings, decide fix-vs-defer disposition, and commit a regression suite. |
| `[SEC-010]` | Enforce `MAX_INPUT_LENGTH` on Non-`nominative` Paradigm Stems | P1 | Guard `strongVocalicStem`, `weakVocalicStem`, `partitive`, `illative`, and `genitive` against `MAX_INPUT_LENGTH` in `assembleCase()`. |
| `[BUG-023]` | Long Double-Vowel Partitive & Illative in `src/person/stem-person.ts` | P2 | Use `-ta/-tä` partitive and `-seen`/`-hVn` illative for long double-vowel endings (`aa\|ee\|ii\|oo\|uu\|yy\|ää\|öö`) in `resolveVocalicPersonParadigm()`. |
| `[BUG-017]` | Remove Unreachable `'Guy'` Entry from `SILENT_FINAL_REGEX` | P2 | Delete the dead `'guy'` branch in `src/morphology/stem.ts` per Kotus orthography (`Guyn`). |
| `[BUG-031]` | Align Whitespace Trimming in `isBackSpokenLetter()` | P2 | Trim surrounding whitespace via `sanitizeInput()` in `isBackSpokenLetter()` (`src/morphology/vowels.ts`). |
| `[BUG-032]` | Honor Custom `stemDef` & Validate Case in `inflectNatureNounSurname()` | P2 | Use caller-supplied `stemDef` instead of short-circuiting to `matchNatureNoun()`, and guard `caseName` with `isValidGrammaticalCase()`. |
| `[ICE-004]` | Hyphenated `Iso-` and `Uusi-` Farmstead Surname Disambiguation | P2 | Distinguish standalone farmstead surnames (`Iso-Anttila`, `Uusi-Pietilä`) from congruent toponyms (`Iso-Britannia`, `Uusi-Seelanti`) when `role: 'person'` is omitted. |
| `[DOC-009]` | Fix `> 1,000,000`-Char Fallback Wording in `docs/user-guide.md` | P2 | Update §5 fallback table entry to *"Returns the input unchanged in constant time"* to match `fallbackString()` and `SECURITY.md`. |

### Planned Queue — Milestone v0.7.0: Extended Place Name & Urban Toponym Morphology

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[TASK-006]` | Finnish Street, Square & Urban Toponym Inflection (`-katu`, `-tie`, `-tori`, `-aukio`) | P1 | Extend place morphology and role detection beyond country/municipality registries to handle Finnish street, road, square, and urban microtoponym formatives (`-katu`, `-tie`, `-kuja`, `-polku`, `-raitti`, `-bulevardi`, `-väylä`, `-tori`, `-aukio`, `-ranta`, `-silta`) with Kotus external local cases (`-lla/-lta/-lle`, e.g. *Mannerheimintiellä*, *Aleksanterinkadulla*, *Kauppatorilla*) and `'place'` role classification within subpath budgets. |
| `[BUG-029]` | Kotus Type 7 `-kärki` / `-kylki` / `-kurki` Toponym Declension (`Kirkkokärki` → `Kirkkokärjen`) | P2 | Support Kotus Type 7 (*ovi*) `e`-stem + `rk`/`lk` → `rj`/`lj` qualitative gradation for nature/toponym formatives such as `-kärki` (*Kirkkokärki* → *Kirkkokärjen*, *Kirkkokärjessä*), `-kylki`, and `-kurki` instead of `-i`-stem `r`/`l` weakening (*Kirkkokärin*). |

### Planned Queue — Milestone v1.0.0-RC: Production Release Candidate

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[ICE-001]` | Bulk Execution Performance & Adversarial Fuzz Suite | P1 | Benchmark execution speed and allocation pressure over 100,000+ name iterations and run randomized Unicode/adversarial stability sweeps verifying sub-millisecond latency and zero crashes. |
| `[OPT-004]` | Zero-Allocation Token Splitting & Fast-Path Scans for Very Long Inputs | P2 | Replace `.split()` array allocations in `src/morphology/vowels.ts` (`getLastSegment`) and `src/person/inflect-person.ts`, reverse-scan `scanVowels()`, and add length/suffix fast paths in `normalizeForeignAccents()` and `inflectPluralIslandArchipelago()` on 100k–1M char inputs. |
| `[ICE-005]` | Script CLI Hygiene & Strict ESLint Rules for `scripts/**/*.ts` | P2 | Standardize non-zero exit codes on missing inputs and relative path logging across `scripts/`, fix the `mtime` sorting comment in `extract-dvv-names.ts`, and tighten `eslint.config.js` for `scripts/**/*.ts` (`complexity <= 10`, `max-depth <= 3`, `max-params <= 3`). |

---

## 2. Active Milestone Specifications

### `[MAINT-008]` Remove v0.5.0 Deprecated Internal Exports *(P1)*
- **Goal**: Reclaim subpath bundle headroom (`taivuta/preferences` currently 9.02/10 kB, `taivuta/person` 10.74/12 kB) by removing exports deprecated in `v0.5.0` for `v0.6.0` removal.
- **Scope/Contract**: Remove `NATURE_NOUN_RULES` and `NatureNounRule` from `src/morphology/index.ts`, `WORD_DERIVED_GIVEN_NAMES` (and its read-only `Set` wrapper) from `src/preferences/index.ts` and `src/preferences/ambiguous-names.data.ts`, and `TOPONYM_SUFFIX_REGEX` (and its freeze wrapper) from `src/place/index.ts` and `src/place/inflect-place.ts`. Keep internal helpers/data private.
- **Key Files**: `src/morphology/{index,nature-nouns}.ts`, `src/preferences/{index,ambiguous-names.data}.ts`, `src/place/{index,inflect-place}.ts`, `tests/{nature-nouns,security,subpaths,generate-api-docs}.test.ts`, `docs/api/*.md`.
- **Verification**: `npm run docs:api && npm run check`; confirm bundle sizes drop and no broken references remain.

### `[TASK-005]` Kotus Type 41 (*vieras*) Personal Names & `sStemVariant` API *(P1)*
- **Goal**: Support Kotus Type 41 (*vieras*) declension for `-as/-äs` personal names alongside `-kse-` and vocalic `-i-` stems.
- **Scope/Contract**: Add `sStemVariant?: 'kse' | 'vieras' | 'vocalic'` to `PersonPreferenceParams` (`src/cases/types.ts`); mark boolean `sStem?: boolean` `@deprecated` for `v1.0.0` removal (`sStemVariant` takes precedence when both are supplied). Implement algorithmic `-as/-äs` → `-aa/-ää` stems with reverse consonant gradation (e.g. *Tuomas* → `Tuomaan`/`Tuomaalle`/`Tuomaaseen`/`Tuomasta`, *Armas* → `Armaan`, *Vilpas* → `Vilppaan`, *Luukas* → `Luukkaan`). Default only explicit `Armas` and `Uuras` to Type 41; other traditional `-as/-äs` names retain `-kse-` defaults. Surface `'vieras'` as a 3rd choice in `detectSStemDimension()` for all polysyllabic `-as/-äs` names emitting `{ sStemVariant: ... }`, and support `'vieras'` in `STRING_PREFERENCE_OVERRIDES` / `isKnownPersonPreferenceId()`.
- **Key Files**: `src/cases/types.ts`, `src/morphology/stem.ts`, `src/person/stem-person.ts`, `src/preferences/{detect,examples}.ts`, `src/cases/inflect.ts`, `docs/api/*.md`, `docs/{user-guide,preferences-guide}.md`.
- **Verification**: Unit tests covering Type 41 gradation/cases, `sStemVariant` vs. deprecated `sStem`, preference examples, and `npm run docs:api && npm run check`.

### `[BUG-024]` `taivuta/preferences` vs. `taivuta/person` Default Parity & Latinate `-ius`/`-eus` *(P1)*
- **Goal**: Eliminate default-option drift between `detectNameDisambiguation()` and unconfigured `inflectPerson()`.
- **Scope/Contract**: Extract lightweight shared default predicates into `src/morphology/` so `defaultOptionId` matches unconfigured `inflectPerson()` across `s-stem` (`Lampenius`, `Lukas`, `Thomas`, `Aatos`, `Armas`), `gradation` (`Aatu`, `Into`, `Aapo`, `Satu`, `Taika`, `Janette`, foreign `-tti`), `tar-stem`, and `vocalic-variant`. Default Latinate `-ius`/`-eus` names (`Lampenius`, `Sibelius`, `Topelius`) to Kotus `-kse-` s-stems. Keep `taivuta/preferences` isolated from `inflectPerson`, `analyzeStem`, and `matchNatureNoun`.
- **Key Files**: `src/morphology/`, `src/person/stem-person.ts`, `src/preferences/detect.ts`, `tests/preferences.test.ts`.
- **Verification**: Unconfigured default-parity assertions in `tests/preferences.test.ts` plus `verify:bundle` leak checks and `npm run check`.

### `[ICE-002]` Foreign `-tti` Gradation Resistance & Preference Support *(P1)*
- **Goal**: Avoid incorrect `tt → t` weakening on foreign `-tti` names while keeping native Finnish names untouched.
- **Scope/Contract**: Add a shared algorithmic predicate in `src/morphology/` resisting quantitative `tt → t` gradation by default for foreign-pattern `-tti` names (foreign orthography or 3+ syllable `-etti`/`-otti`/`-atti` excluding `-matti` compounds: *Donizetti*, *Pavarotti*, *Giacometti*, *Bugatti*, *Rossetti*, *Anetti*), preserving native Finnish `-tti` gradation (*Matti*, *Antti*, *Pentti*, *Martti*, *Tytti*, *Juhamatti*). Expose `-etti`/`-otti`/`-itti` in `taivuta/preferences` so name-holders can opt into either form.
- **Key Files**: `src/morphology/`, `src/person/stem-person.ts`, `src/preferences/detect.ts`, `tests/{person,preferences}.test.ts`.
- **Verification**: Tests across foreign and native `-tti` names plus DVV top-500 benchmark and preference parity checks.

### `[BUG-033]` Spoken-Letter Lookback Vowel Harmony for Colon Acronyms *(P2)*
- **Goal**: Eliminate mixed front/back suffixes inside a single colon-inflected acronym (e.g. `MAX:ssa` vs. `MAX:ää`).
- **Scope/Contract**: Implement right-to-left spoken-letter lookback harmony in `src/morphology/colon.ts`: definite front (`F, L, M, N, R, S, X, Š, Ä, Ö, Y, Ü, Ø, Æ`) and back (`A, H, K, O, Q, U, Z, Ž, Å`) spoken letters govern harmony (`MAX:ssä`/`MAX:ää`/`MAX:ään`, `HJK:ssa`); neutral letters (`B, C, D, E, G, I, J, P, T, V, W`) look back (`AI:ssa`, `ALV:ssä`, `AB:ssa`); all-neutral tokens default to `'front'` (`IE:ssä`, `TV:ssä`). Explicit `options.harmony` overrides unconditionally.
- **Key Files**: `src/morphology/colon.ts`, `src/morphology/vowels.ts`, `tests/{index,preferences,person}.test.ts`.
- **Verification**: Tests verifying full-paradigm harmony consistency for `MAX`, `AI`, `ALV`, `AB`, `IE`, `TV`, and `HJK`.

### `[BUG-025]` Restrict `detectAcronymDimension()` on Symbol/Punctuation Handles *(P1)*
- **Goal**: Prevent symbol- or punctuation-delimited handles requiring colons (`_A_`, `STUDIO_`, `TEAM#`, `KELA.`) from falsely triggering `acronym-colon`.
- **Scope/Contract**: Restrict `detectAcronymDimension()` in `src/preferences/detect.ts` to all-uppercase alphabetic heads (`/^[A-ZÅÄÖ]{2,}$/`) where `name` contains only uppercase letters and hyphens.
- **Key Files**: `src/preferences/detect.ts`, `tests/preferences.test.ts`.
- **Verification**: Regression tests confirming non-alphabetic handles return no `acronym-colon` dimension while `KELA` and `HY-IT` still do.

### `[BUG-026]` Preserve `vowel-harmony` Choices in Cartesian Deduplication *(P1)*
- **Goal**: Prevent `harmony-front` and `harmony-back` from collapsing during multi-dimensional deduplication.
- **Scope/Contract**: Include `examples.adessive` and `examples.ablative` in `deduplicateOptions()`'s signature and format labels with `adessive, ablative` in `buildCartesianOptions()` (`src/preferences/detect.ts`) when a `vowel-harmony` dimension is present.
- **Key Files**: `src/preferences/detect.ts`, `tests/preferences.test.ts`.
- **Verification**: Tests verifying multi-dimensional handles (e.g. `AGENT007`) retain distinct front/back harmony options.

### `[BUG-027]` Support Compound `'+'`-Joined Preference Option IDs *(P1)*
- **Goal**: Ensure every `PreferenceOption.id` emitted by `taivuta/preferences` (including multi-dimensional IDs) works directly when passed as `{ preference: opt.id }`.
- **Scope/Contract**: Support bounded `'+'`-delimited compound IDs (e.g. `'no-gradation+word'`, `'s-stem+word'`, `'vieras+word'`) in `isKnownPersonPreferenceId()` and `normalizeSinglePreference()` (`src/person/stem-person.ts`) using `Object.hasOwn` validation per segment (rejecting prototype keys and excessive segment counts in $O(N)$).
- **Key Files**: `src/person/stem-person.ts`, `tests/preferences.test.ts`, `tests/security.test.ts`.
- **Verification**: Assert `{ preference: opt.id }` parity alongside `{ preference: opt.params }` in `tests/preferences.test.ts` and add adversarial prototype/long-ID tests in `tests/security.test.ts`.

### `[BUG-034]` Unify `options.preference`-Wins Precedence Across Person & Place APIs *(P1)*
- **Goal**: Establish one predictable precedence contract across both person and place APIs reflecting name-holder authority.
- **Scope/Contract**: `options.preference` ALWAYS overrides top-level flags (`localCase`, `gradation`, `sStemVariant`, etc.) across `inflect()`, `inflectPerson()`, and `inflectPlace()`. Update `buildPlaceOptions()` (`src/cases/inflect.ts`) so `preference` overrides top-level `localCase` (preserving latter-wins inside preference arrays). Document precedence in TSDoc and `docs/user-guide.md`.
- **Key Files**: `src/cases/inflect.ts`, `src/person/stem-person.ts`, `tests/template.test.ts`, `docs/user-guide.md`.
- **Verification**: Tests verifying `preference` overrides top-level `localCase` and person flags in both `inflect()` and domain helpers; `npm run check`.

### `[ICE-003]` Algorithmic Nature-Noun Boundary Guard for Foreign Names *(P1)*
- **Goal**: Stop foreign given names/surnames (`Elaine`, `Corinne`, `Njoki`) from accidentally matching Finnish nature-noun paradigms (`-laine`, `-rinne`, `-joki`).
- **Scope/Contract**: Guard `matchNatureNoun()` (`src/morphology/nature-nouns.ts`, or a shared predicate) to accept exact standalone matches (`Laine`, `Rinne`, `Joki`, `Niemi`) or valid Finnish compound prefixes (`base.length >= 2`, contains a vowel, no foreign letters `c/q/w/x/z` or invalid initial consonant clusters).
- **Key Files**: `src/morphology/nature-nouns.ts`, `tests/{nature-nouns,person,place}.test.ts`.
- **Verification**: Verify `Elaine`/`Corinne`/`Njoki` inflect via standard vocalic rules and classify as `'person'`, with 100% municipality/region and DVV surname benchmark accuracy intact.

### `[TASK-007]` Foreign & Global Personal Name Morphology Audit & Regression Corpus *(P1)*
- **Goal**: Systematically evaluate how `taivuta` handles diverse global personal names before expanding foreign phonology further.
- **Scope/Contract**: Three phases: (1) gather a representative corpus of given names and surnames across European, Nordic, Slavic, Arabic, East/South Asian, African, and Hispanic origins; (2) analyze inflection and role classification output for accidental Finnish suffix collisions, gradation, harmony, and apostrophe issues; (3) review findings with the project lead to decide immediate fixes vs. deferred backlog entries (with intentional limitation tests) and commit a regression test suite.
- **Key Files**: `tests/` (new/expanded foreign-name regression suite), `BACKLOG.md` (if follow-ups are deferred).
- **Verification**: Regression suite passes under `npm run check` with every known limitation documented.

### `[SEC-010]` Enforce `MAX_INPUT_LENGTH` on Non-`nominative` Paradigm Stems *(P1)*
- **Goal**: Close the bypass where a manually constructed `StemParadigm` with a short `nominative` and oversized stem fields exceeds the 1,000,000-character ceiling.
- **Scope/Contract**: Check `strongVocalicStem`, `weakVocalicStem`, `partitive`, `illative`, and `genitive` lengths against `MAX_INPUT_LENGTH` in `assembleCase()` (`src/morphology/assembler.ts`), returning `nominative` when any checked field exceeds the limit.
- **Key Files**: `src/morphology/assembler.ts`, `tests/security.test.ts`.
- **Verification**: Coupled adversarial tests in `tests/security.test.ts` covering each stem field above `MAX_INPUT_LENGTH`.

### `[BUG-023]` Long Double-Vowel Partitive & Illative in `src/person/stem-person.ts` *(P2)*
- **Goal**: Produce Kotus-compliant partitive and illative forms for person names ending in long double vowels (`aa|ee|ii|oo|uu|yy|ää|öö`).
- **Scope/Contract**: Update `resolveVocalicPersonParadigm()` to attach `-ta/-tä` partitive and `-seen`/`-hVn` illative instead of `-a`/`-Vn` for double-vowel endings.
- **Key Files**: `src/person/stem-person.ts`, `tests/person.test.ts`.
- **Verification**: Unit tests for representative double-vowel names across all cases and `npm run check`.

### `[BUG-017]` Remove Unreachable `'Guy'` Entry from `SILENT_FINAL_REGEX` *(P2)*
- **Goal**: Remove dead code and confirm Kotus orthography for vowel-final `y` names (`Guy` → `Guyn`).
- **Scope/Contract**: Delete `'guy'` from `SILENT_FINAL_REGEX` in `src/morphology/stem.ts` (vowel-letter `y` attaches endings without an apostrophe).
- **Key Files**: `src/morphology/stem.ts`, `tests/person.test.ts`.
- **Verification**: Regression tests asserting `Guyn`/`Guylle` without apostrophes.

### `[BUG-031]` Align Whitespace Trimming in `isBackSpokenLetter()` *(P2)*
- **Goal**: Keep `isBackSpokenLetter()` consistent with the library-wide trimming guarantee across all public APIs.
- **Scope/Contract**: Trim surrounding whitespace via `sanitizeInput()` in `isBackSpokenLetter()` (`src/morphology/vowels.ts`) before testing the spoken-letter regex.
- **Key Files**: `src/morphology/vowels.ts`, `tests/security.test.ts`.
- **Verification**: Tests confirming `' A '` matches `'A'` and oversized/non-string inputs return `false`.

### `[BUG-032]` Honor Custom `stemDef` & Validate Case in `inflectNatureNounSurname()` *(P2)*
- **Goal**: Respect caller-supplied `stemDef` overrides and reject invalid case names deterministically.
- **Scope/Contract**: Use caller-supplied `stemDef` in `inflectNatureNounSurname()` (`src/morphology/nature-nouns.ts`) instead of short-circuiting to `matchNatureNoun()`, and validate `caseName` with `isValidGrammaticalCase()`.
- **Key Files**: `src/morphology/nature-nouns.ts`, `tests/{nature-nouns,security}.test.ts`.
- **Verification**: Unit and security tests covering custom `stemDef` on built-in nature names and invalid `caseName` inputs.

### `[ICE-004]` Hyphenated `Iso-` and `Uusi-` Farmstead Surname Disambiguation *(P2)*
- **Goal**: Distinguish standalone Finnish farmstead surnames (`Iso-Anttila`, `Uusi-Pietilä`) from congruently inflecting compound toponyms (`Iso-Britannia`, `Uusi-Seelanti`) when `role: 'person'` is omitted.
- **Scope/Contract**: Implementation strategy (suffix heuristic vs. curated list vs. optional dictionary bundle trade-off per `[ICE-011]`) is deferred to `[ICE-004]`'s planning phase. Explicit `role: 'place'` and `local*` cases must keep congruent inflection for `Iso-`/`Uusi-` places.
- **Key Files**: `src/cases/classify.ts`, `src/place/`, `tests/{index,person,place}.test.ts`.
- **Verification**: Classification and inflection tests covering both farmstead surnames and compound toponyms within subpath bundle budgets.

### `[DOC-009]` Fix `> 1,000,000`-Char Fallback Wording in `docs/user-guide.md` *(P2)*
- **Goal**: Match `docs/user-guide.md` to actual `fallbackString()` behavior and `SECURITY.md`.
- **Scope/Contract**: Update §5 fallback table entry for `> 1,000,000` characters from *"Returns the trimmed input unchanged in constant time"* to *"Returns the input unchanged in constant time"*.
- **Key Files**: `docs/user-guide.md`.
- **Verification**: `npm run verify:docs` passes.

---

## 3. Icebox (P3: Future Explorations)

- **`[ICE-006]` All-Caps Nature-Noun Casing Preservation (`JÄRVI`)**: Investigate preserving uppercase stem characters in `capitalizeForm()` (`src/morphology/nature-nouns.ts`) so all-uppercase tokens like `JÄRVI` do not drop casing to `Järven`.
- **`[ICE-007]` Stacked `Uusi-` + Solid `Uusi*` Place Compounds (`Uusi-Uusikaupunki`)**: Consider delegating the trailing head in `inflectCompoundPrefixes()` (`src/place/inflect-place.ts`) through `inflectUnhyphenatedPrefixCompound()` before `resolveStandardPlace()`.
- **`[ICE-008]` Publish Consumer Docs & `llms.txt` on GitHub Pages**: Extend `.github/workflows/deploy-demo.yml` to publish `docs/` (including generated `docs/api/`) and `llms.txt` alongside the interactive demo on GitHub Pages.
- **`[ICE-009]` Demo-to-Docs Loop & Live Copyable Code Snippet in `demo/index.html`**: Add header links from the interactive demo back to `README.md`, `docs/getting-started.md`, and `docs/preferences-guide.md`, and render a live copyable one-liner reflecting the current demo input and options (pairs with `[ICE-008]`).
- **`[ICE-010]` Explore Exposing Browser IIFE Global Bundle (`dist/index.global.js`)**: Evaluate supporting and documenting `dist/index.global.js` (and `dist/preferences/index.global.js`) as an official `<script>` / CDN global distribution target rather than an internal demo-only build artifact.
- **`[ICE-011]` Optional Curated Dictionary / Property-Map Subpaths**: Evaluate introducing opt-in secondary subpaths carrying curated place/person property maps or exception dictionaries (e.g. for `Iso-`/`Uusi-` compounds or rare foreign exceptions) so callers needing high-recall lexical exceptions can opt in without bloating core subpath bundle budgets.
