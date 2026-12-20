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
| `[SEC-010]` | Enforce `MAX_INPUT_LENGTH` Ceiling on Non-`nominative` Stem Fields in `assembleCase()` | P2 | Check `strongVocalicStem`, `weakVocalicStem`, `partitive`, `illative`, and `genitive` lengths against `MAX_INPUT_LENGTH` in `src/morphology/assembler.ts` so manually constructed paradigms with short `nominative` and oversized stems cannot bypass the 1,000,000-character ceiling. |
| `[BUG-031]` | Clarify or Align Whitespace Trimming in `isBackSpokenLetter()` | P2 | Decide whether `isBackSpokenLetter()` in `src/morphology/vowels.ts` should trim surrounding whitespace via `sanitizeInput()` like other token helpers or explicitly document its strict single-character contract in TSDoc and `SECURITY.md`. |
| `[BUG-032]` | Honor Custom `stemDef` & Validate `GrammaticalCase` in `inflectNatureNounSurname()` | P2 | Use caller-supplied `stemDef` in `src/morphology/nature-nouns.ts` instead of short-circuiting to `matchNatureNoun()` when `name` matches built-in `NATURE_NOUN_RULES`, and guard `caseName` with `isValidGrammaticalCase()`. |
| `[DOC-009]` | Fix `> 1,000,000`-Char Fallback Wording in `docs/user-guide.md` | P2 | Update the `docs/user-guide.md` §5 fallback table entry for inputs exceeding `1,000,000` characters from *"Returns the trimmed input unchanged in constant time"* to *"Returns the input unchanged in constant time"* to match `fallbackString()` and `SECURITY.md`. |
| `[BUG-033]` | Align Colon-Suffix Vowel Harmony for Back-Vowel Acronyms Ending in Front Letters (`MAX`) | P2 | Reconcile `inflectColonWord()` partitive/illative spoken-letter front harmony (`MAX:ää`) vs. general case harmony (`MAX:ssa`) in `src/morphology/colon.ts` for acronyms containing back vowels whose final spoken letter has front harmony. |
| `[BUG-034]` | Unify or Document Top-Level Option vs. `preference` Precedence Across Person & Place APIs | P2 | Reconcile or explicitly document the precedence asymmetry where top-level `localCase` overrides `preference` in `buildPlaceOptions()` (`src/cases/inflect.ts`) while `preference` overwrites top-level person flags in `resolvePersonPreference()` (`src/person/stem-person.ts`). |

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

*No active milestone queue currently.*

---

## 3. Icebox (P3: Future Explorations)

- **`[ICE-006]` All-Caps Nature-Noun Casing Preservation (`JÄRVI`)**: Investigate preserving uppercase stem characters in `capitalizeForm()` (`src/morphology/nature-nouns.ts`) so all-uppercase tokens like `JÄRVI` do not drop casing to `Järven`.
- **`[ICE-007]` Stacked `Uusi-` + Solid `Uusi*` Place Compounds (`Uusi-Uusikaupunki`)**: Consider delegating the trailing head in `inflectCompoundPrefixes()` (`src/place/inflect-place.ts`) through `inflectUnhyphenatedPrefixCompound()` before `resolveStandardPlace()`.
- **`[ICE-008]` Publish Consumer Docs & `llms.txt` on GitHub Pages**: Extend `.github/workflows/deploy-demo.yml` to publish `docs/` (including generated `docs/api/`) and `llms.txt` alongside the interactive demo on GitHub Pages.
- **`[ICE-009]` Demo-to-Docs Loop & Live Copyable Code Snippet in `demo/index.html`**: Add header links from the interactive demo back to `README.md`, `docs/getting-started.md`, and `docs/preferences-guide.md`, and render a live copyable one-liner reflecting the current demo input and options (pairs with `[ICE-008]`).
- **`[ICE-010]` Explore Exposing Browser IIFE Global Bundle (`dist/index.global.js`)**: Evaluate supporting and documenting `dist/index.global.js` (and `dist/preferences/index.global.js`) as an official `<script>` / CDN global distribution target rather than an internal demo-only build artifact.
