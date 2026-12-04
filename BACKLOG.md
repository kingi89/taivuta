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

### Active Queue — Milestone v0.4.0: Algorithmic Place Paradigms & Finnish Regions

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[REFACTOR-001]` | Unify Place Paradigm Resolution on `StemParadigm` Model | P1 | ✅ Completed. |
| `[OPT-001]` | Algorithmic Generation for Recurring Irregular Place Classes | P1 | ✅ Completed (`taivuta` root `31.94 kB` $\to$ `25.50 kB`, `taivuta/place` `23.69 kB` $\to$ `17.17 kB`). |
| `[BUG-015]` | Secondary Case Coverage for Geopolitical State Compounds | P2 | ✅ Completed (`taivuta` root `25.50 kB` $\to$ `25.17 kB`, `taivuta/place` `17.17 kB` $\to$ `16.84 kB`). |
| `[TEST-003]` | 11-Case Paradigm Verification for Irregular & Algorithmic Places | P2 | ✅ Completed (29 representative irregular, algorithmic, and state-compound places verified across all 11 cases in `tests/place.test.ts`). |
| `[BUG-021]` | Kotus Type 20 (*filee*) Partitive & Illative for Swedish-Origin `-ö` Municipalities | P2 | ✅ Completed (hybrid `TYPE_20_O_PLACES` set + guarded `[bcfqwxzå]` heuristic in `src/place/stem-places.ts`; all 4 Åland `-ö` municipalities verified across all 11 cases). |
| `[TASK-004]` | Finnish Administrative & Historical Regions Support | P1 | ✅ Completed (100% spatial triad and 11-case benchmark across all 19 official regions + 4 historical/former regions in `tests/fixtures/regions.json`). |
| `[BUG-022]` | External Local Case Selection for `Keuruu` (`Keuruulla`, `Keuruulta`, `Keuruulle`) | P2 | ✅ Completed (`Keuruu` added to `EXTERNAL_CASE_MUNICIPALITIES`; external spatial triad and 11-case paradigm including grammatical illative `Keuruuseen` verified in `tests/place.test.ts`). |
| `[MAINT-007]` | Decouple `build-municipalities-fixture.ts` from `src/` Imports | P2 | ✅ Completed (froze `tests/fixtures/municipalities.json` as a curated static JSON fixture matching `un-countries.json` and `regions.json`, removed `scripts/build-municipalities-fixture.ts` and its `package.json` script, and updated `data/README.md`). |
| `[SEC-003]` | Security Regression Coverage for Algorithmic Place Resolvers & Demo Audit | P2 | ✅ Completed (hardened `demo/index.html` DOM rendering with pure `createElement`/`textContent`/`replaceChildren` APIs, added static HTML sink audit in `tests/serve-demo.test.ts`, and expanded `tests/security.test.ts` across `v0.4.0` place/state resolvers). |
| `[OPT-005]` | Morphology & Subpath Footprint Compaction | P2 | ✅ Completed (`taivuta` root `25.73 kB` $\to$ `24.02 kB`, `taivuta/person` `11.92 kB` $\to$ `10.45 kB`, `taivuta/place` `17.45 kB` $\to$ `15.81 kB`, `taivuta/morphology` `10.66 kB` $\to$ `8.93 kB`, `taivuta/preferences` `9.44 kB` $\to$ `8.74 kB`). |

### Planned Queue — Milestone v0.5.0: Comprehensive User Documentation & Verification

| ID | Title | Priority | Target Outcome & Constraints |
| :--- | :--- | :--- | :--- |
| `[DOC-001]` | Synchronize `ARCHITECTURE.md` with Current Engine Implementation | P2 | Update `StemParadigm` interface documentation, supported 11+3 case inventory, final-syllable regex gradation explanation, and `-lahti` internal local case classification in `ARCHITECTURE.md`. |
| `[DOC-002]` | Author Comprehensive User & Preferences Guides (`docs/`) | P1 | Create `docs/user-guide.md` (all cases, options, template syntax, role hints, and edge-case/fallback contract matrix) and `docs/preferences-guide.md` (onboarding UX and persistence recipes), linked from `README.md`. |
| `[TEST-004]` | Automated Documentation Example Verification (`scripts/verify-docs.ts`) | P2 | Add a zero-dependency script wired into `npm run check` that extracts and validates code examples from `README.md`, `docs/*.md`, and TSDoc `@example` blocks. |
| `[SEC-005]` | Freeze Exported Static Registries Against Runtime Mutation | P2 | Freeze `NATURE_NOUN_RULES` (and rule objects) in `src/morphology/nature-nouns.ts` and protect `WORD_DERIVED_GIVEN_NAMES` in `src/preferences/ambiguous-names.data.ts` against accidental downstream mutation. |
| `[BUG-018]` | Include `tarStem`, `colon`, and `harmony` in `hasPersonOptions()` | P2 | Update `hasPersonOptions()` in `src/cases/inflect.ts` so explicit `tarStem`, `colon`, or `harmony` options are honored instead of being silently dropped on place-like tokens. |
| `[BUG-019]` | Anchor `tt`/`kk` Geminate Exclusion Regexes in `weakenQualitative()` | P2 | Add trailing `$` anchors to the `tt` and `kk` checks in `src/morphology/gradation.ts` (L102, L110) so earlier-syllable geminates do not suppress final-syllable qualitative gradation in compounds. |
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

## 2. Active Milestone Specifications (v0.4.0)

*No open tasks remaining in the active v0.4.0 queue.*

---

## 3. Icebox (P3: Future Explorations)

- **`[ICE-006]` All-Caps Nature-Noun Casing Preservation (`JÄRVI`)**: Investigate preserving uppercase stem characters in `capitalizeForm()` (`src/morphology/nature-nouns.ts`) so all-uppercase tokens like `JÄRVI` do not drop casing to `Järven`.
- **`[ICE-007]` Stacked `Uusi-` + Solid `Uusi*` Place Compounds (`Uusi-Uusikaupunki`)**: Consider delegating the trailing head in `inflectCompoundPrefixes()` (`src/place/inflect-place.ts`) through `inflectUnhyphenatedPrefixCompound()` before `resolveStandardPlace()`.
