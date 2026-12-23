# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Deprecated
- **`sStem` (`PersonPreferenceParams`, `InflectPersonOptions`, `InflectOptions`)**: Deprecated in favor of `sStemVariant` (`'kse' | 'vieras' | 'vocalic'`), which adds Kotus Type 41 (*vieras*) support alongside `-kse-` and vocalic `-i-` stems. `sStem` remains functional for backward compatibility (`sStemVariant` takes precedence when both are provided) and will be removed in `v0.7.0`.

---

## [0.5.0] - 2026-12-20

### Added
- **Comprehensive Consumer Guides & Integration Recipes**: Added [Getting Started](docs/getting-started.md), [User Guide](docs/user-guide.md) (including a "Which Import Should I Use?" subpath chooser), [Preferences & Disambiguation Guide](docs/preferences-guide.md), [Integration Recipes](docs/integrations.md) (React/JSX, `i18next`/`react-i18next`, and transactional HTML emails), [`llms.txt`](llms.txt) for AI coding assistants, and full subpath API reference pages under [`docs/api/`](docs/api/README.md).
- **Richer TypeScript IDE & Option Types**: Added plain-English UI intent hints to `GrammaticalCase` and `PlaceLocalCase` TSDoc comments, and formalized `InflectPersonOptions extends PersonPreferenceParams` and `InflectOptions extends PersonPreferenceParams, PlacePreferenceParams` in emitted `.d.ts` declarations.
- **Interactive Browser Demo Role Selector**: Added a manual `auto`/`person`/`place` entity-role selector with contextual case guidance in the interactive browser demo.

### Changed
- **`local*` Cases with Explicit Person Intent**: Calling `inflect()` or `format()` with `'local'`, `'localFrom'`, or `'localTo'` together with an explicit person `role` (`'person'`, `'givenName'`, `'surname'`) or person options/preferences now routes to `inflectPerson()` using natural Finnish external cases (`'adessive'`, `'ablative'`, `'allative'`, or internal cases if `{ localCase: 'in' }` is also passed). Unannotated `local*` calls continue to apply place rules.

### Fixed
- **Person Option Routing in `inflect()`**: Recognized `tarStem`, `colon`, and `harmony` alongside `gradation`, `sStem`, and `vocalicStemVariant` when implicitly routing calls in `inflect()` to person inflection, and normalized explicit `role: 'auto'` on multi-word full names.
- **Final-Syllable Qualitative Gradation**: Fixed earlier-syllable `tt`/`kk` geminates inadvertently blocking stem-final qualitative gradation in `weakenConsonants()`.
- **`localCase` Override Validation in `assembleCase()`**: Ignored invalid `options.localCase` values in `assembleCase()` so the paradigm's `defaultSpatialCase` is preserved.

### Deprecated
- **`NATURE_NOUN_RULES` & `NatureNounRule` (`taivuta/morphology`)**: Marked `@internal` and deprecated for consumers; use `matchNatureNoun()`, `matchNatureNounSurname()`, and `inflectNatureNounSurname()` instead. These exports will be removed from `taivuta/morphology` in `v0.6.0`.
- **`TOPONYM_SUFFIX_REGEX` (`taivuta/place`)**: Marked `@internal` and deprecated for consumers; this suffix matcher is an internal implementation detail and will be removed from the public `taivuta/place` export in `v0.6.0`.
- **`WORD_DERIVED_GIVEN_NAMES` (`taivuta/preferences`)**: Marked `@internal` and deprecated for consumers; use `detectNameDisambiguation()`, `isAmbiguousName()`, and `getNamePreferenceOptions()` instead. This export will be removed from `taivuta/preferences` in `v0.6.0`.

### Security
- **Runtime Immutability & Boundary Hardening**: Deep-froze deprecated exported registries against runtime mutation, enforced own-property (`Object.hasOwn`) option and record reads across all public APIs so prototype-inherited properties are ignored, tightened strict boolean option validation (`colon`, `doubleOnly`, `singleKLoss`), and enforced the `1,000,000`-character length ceiling in `assembleCase()`.

---

## [0.4.0] - 2026-12-04

### Added
- **Finnish Administrative & Historical Regions**: Added full spatial triad (`local`, `localFrom`, `localTo`) and 11-case declension support across all 19 official Finnish administrative regions (*maakunnat*) and 4 historical/former regions (*Häme*, *Karjala*, *Savo*, *Itä-Uusimaa*), including external-local-case regions (*Ahvenanmaa*, *Pirkanmaa*, *Pohjanmaa*, *Uusimaa*), congruent *Uusimaa* (*Uudellamaalla*), Kotus Type 48 *Häme* (*Hämeessä*, *Hämettä*, *Hämeeseen*), and hyphenated sub-region compounds (*Varsinais-Suomi*, *Kanta-Häme*, *Päijät-Häme*, *Etelä-Pohjanmaa*, *Länsi-Uusimaa*).

### Fixed
- **Geopolitical State & Plural Archipelago Secondary Cases**: Completed all 11 grammatical cases (including `adessive`, `ablative`, `allative`, `essive`, and `translative`) for multi-word state compounds (*Yhdistynyt kuningaskunta*, *Yhdistyneet arabiemiraatit*, *Dominikaaninen tasavalta*) and plural countries/archipelagos (*Alankomaat*, *Yhdysvallat*, *Filippiinit*).
- **Swedish-Origin `-ö` Municipalities & Toponyms**: Added Kotus Type 20 (*filee*) partitive (`-tä`) and illative (`-hön`) declension for Swedish-origin `-ö` municipalities (*Brändö* $\to$ *Brändötä*, *Brändöhön*; *Eckerö*, *Föglö*, *Vårdö*) and unlisted Swedish archipelago `-ö` places (*Bergö*, *Fårö*) without affecting native Finnish `-ö` toponyms or personal names (*Hämeenkyrö*, *Kihniö*, *Wäinö*).
- **`Keuruu` External Local Cases**: Classified *Keuruu* under external local cases (*Keuruulla*, *Keuruulta*, *Keuruulle*) while preserving its grammatical illative (*Keuruuseen*).

### Performance
- **Smaller Bundle Footprints Across Subpaths**: Replaced static per-case place override tables with algorithmic `StemParadigm` generation and compacted shared morphology lookup tables and regexes, reducing minified footprints across entry points (`taivuta` root `31.94 kB` $\to$ `24.02 kB`, `taivuta/place` `23.69 kB` $\to$ `15.81 kB`, `taivuta/person` `11.92 kB` $\to$ `10.45 kB`, `taivuta/morphology` `10.66 kB` $\to$ `8.93 kB`, `taivuta/preferences` `9.44 kB` $\to$ `8.74 kB`).

### Security
- **Interactive Demo DOM Hardening & Dev Toolchain Maintenance**: Replaced `.innerHTML` rendering in the browser demo (`demo/index.html`) with safe DOM text APIs (`createElement` / `textContent` / `replaceChildren`), expanded adversarial regression tests for algorithmic place and state resolvers, and updated transitive devDependency overrides (`cross-spawn >= 7.0.7`, `minimatch >= 11.0.8`).

---

## [0.3.2] - 2026-11-27

### Security
- **Runtime Boundary Hardening**: Hardened public APIs across all subpaths against malformed runtime inputs, `Object.prototype` collisions, and invalid options, aligned whitespace trimming across proper-noun entry points, and enforced linear $O(N)$ execution with a `1,000,000`-character proper-noun ceiling (keeping `format()` templates unbounded).
- **Kotus Typographic Apostrophe (`U+2019`)**: Switched synthesized inflectional apostrophes for silent-final foreign names (*Kaj’n*, *Bordeaux’ssa*, *Dumas’n*) from ASCII `'` (`U+0027`) to Kotus typographic `’` (`U+2019`).
- **Security Policy & Runtime Floor**: Published [`SECURITY.md`](SECURITY.md) documenting consumer trust guarantees and output-encoding boundaries, declared `"engines": { "node": ">=18.0.0" }`, and verified compiled ESM/CJS compatibility on Node 18+.

### Performance
- **Smaller `taivuta/preferences` Subpath**: Reduced the `taivuta/preferences` bundle footprint to under `10 kB` minified by decoupling it from the full person inflection engine.

---

## [0.3.1] - 2026-11-18

### Added
- **Kotus Type 32 `-tar`/`-tär` & `-tytär` Declension**: Added reverse quantitative gradation support (*Ilmatar* $\to$ *Ilmattaren*, *Päivätär* $\to$ *Päivättärellä*, *Matintytär* $\to$ *Matintyttärellä*) while preserving epenthetic *-i-* defaults for foreign `-tar` names (*Petar* $\to$ *Petarilla*), plus `tarStem` preference overrides and disambiguation in `taivuta/preferences`.
- **Unified `inflect()` End-to-End Matrix**: Expanded integration coverage across multi-word personal names, hyphenated compounds, preference-driven given names, compound/irregular toponyms, and homonyms.

### Fixed
- **Liquid-k Given Name Disambiguation**: Prevented false-positive qualitative gradation detection for `-rko`/`-lko` given names (*Marko*, *Jyrki*, *Mirka*).
- **Hyphenated Personal Name Disambiguation**: Inspected the trailing hyphenated segment in `detectNameDisambiguation()` to support compound given names such as *Marja-Satu* and *Tripla-Nimi-Tuuli*.
- **Nature Surname Defaults & TSDoc**: Defaulted standalone and hyphenated nature surnames (*Niemi*, *Virtanen-Niemi*) to nature-noun declension when `role` is omitted, and removed the unimplemented `{ inflectAll: true }` TSDoc claim.
- **Multi-Word Nature Surname Classification & Casing**: Classified multi-word personal names ending in nature surnames (*Matti Niemi*, *Pekka Mäki*) as `'person'` and preserved suffix capitalization in `matchNatureNoun()` (*Matti Niemen*).
- **Sub-Role & Place Preference Forwarding**: Widened `InflectOptions.role` to accept `'givenName' | 'surname'`, forwarded sub-roles to `inflectPerson()`, and supported `PlacePreferenceParams` (`localCase`) in `inflect()` and `format()`.

---

## [0.3.0] - 2026-11-15

### Added
- **Full Municipality Spatial Triad Benchmark**: Expanded the Finnish municipality test suite and JSON fixture to verify `local` (*missä*), `localFrom` (*mistä*), `localTo` (*mihin*), and `genitive` across all 308 municipalities at 100% accuracy.

### Fixed
- **Compound Vowel Harmony Resolution**: Resolved vowel harmony from the final harmony-bearing vowel across compound proper nouns (*Sodankylässä*, *Kruunupyyssä*, *Oripäässä*, *Kankaanpäässä*, *Yrjömatilla*).
- **Toponym *-pää* & *-pyy* Illatives**: Formed Kotus Type 18 *-hVn* illative suffixes for place names ending in *-pää* and *-pyy* (*Järvenpäähän*, *Kankaanpäähän*, *Oripäähän*, *Kruunupyyhyn*).
- **Compound Place Prefix Inflection in `localFrom`**: Preserved congruent adjective prefix inflection in elative/*mistä* forms (*Uudestakaupungista*, *Uudestakaarlepyystä*, *Isostakyröstä*).
- **Plural *-inen* Municipality External Cases**: Added plural external local case overrides (`adessive`, `ablative`, `allative`) for all 11 internal-case plural *-inen* municipalities (*Kauniaisilla*, *Kauniaisilta*, *Kauniaisille*, etc.).
- **Municipality & Toponym Local Case Exceptions**: Classified *Mustasaari* under internal local cases (*Mustasaaressa*) and *Merikarvia* under external local cases (*Merikarvialla*), populated missing elative/ablative overrides for 20 irregular municipalities (*Kuortaneelta*, *Alavudelta*, *Kempeleestä*, *Pihtiputaalta*, etc.), added *Virrat* inessive/elative overrides (*Virroissa*, *Virroista*), and corrected *Mauritius* illative (*Mauritiukseen*).

---

## [0.2.0] - 2026-11-09

### Added
- **Single-Letter & Acronym Inflection**: Full Kotus-compliant spoken letter name inflection for Latin letters (A–Ö, foreign diacritics, sibilants) with colon placement for initials (`P.:lle`), arbitrary trailing letters (`foo123x:ään`), and punctuation (`...:ssa`).
- **Kotus Type 9 Nominal Gradation**: Support for intervocalic single-$k$ loss in ambiguous word-derived names (*Taika $\to$ Taian / Taikan*).
- **Foreign Feminine Geminates**: Quantitative gradation preference options for foreign feminine names ending in *-ette/-otte/-itte* (*Janette $\to$ Janetelle / Janettelle*).

### Fixed
- **Demo Navigation**: Resolved tab switching and state management issues in the GitHub Pages interactive demo (`BUG-001`).

### Performance
- **Bundle Footprint**: Optimized nature noun rules representation in `taivuta/morphology`, reducing minified bundle size by 1.57 kB to preserve subpath size budgets.

---

## [0.1.1] - 2026-11-05

### Changed
- **Release Automation**: Migrated npm release workflow to Trusted Publishing via GitHub Actions OIDC tokens, eliminating long-lived secret tokens and enabling provenance attestations.

### Fixed
- **CI Compatibility**: Updated GitHub Actions test matrix to Node.js 22.x and 24.x with `fail-fast: false`, resolving `--experimental-strip-types` incompatibility on Node 20.
- **Dependencies**: Overrode transitive `minimatch` dependency to `>=11.0.4` to remediate GHSA-g3hv-75wg-m249 / CVE-2026-118764 DoS vulnerability.
- **Demo**: Added dual-path fallback script loading to `demo/index.html` to support both local execution and GitHub Pages deployment.

---

## [0.1.0] - 2026-11-05

### Added
- **Unified Nominal Inflection**: High-level `inflect()` function supporting automatic entity role detection (person vs. place) and all Finnish grammatical and contextual local cases.
- **Place Name Inflection & Local Case Detection**:
  - `inflectPlace()` and `detectLocalCase()` covering all 308 active Finnish municipalities.
  - Contextual spatial cases: `'local'` (*missä*), `'localFrom'` (*mistä*), `'localTo'` (*mihin*).
  - Geopolitical sovereign country names (UN member states) and toponymic nature formatives.
- **Person Name Inflection**:
  - `inflectPerson()` supporting given names, surnames, hyphenated compounds, and full multi-word names.
  - Consonant gradation (*astevaihtelu*) with given name single-stop resistance (*Aki* $\to$ *Akin*, *Riku* $\to$ *Rikun*).
  - Finnish *-nen* surnames, *s*-stem names (*Tuomas*, *Aleksis*), nature noun surnames (*Niemi*, *Mäki*, *Saari*, *Laine*), and foreign consonant/silent names (*John*, *Bordeaux*).
  - Canonical paradigm generator `getPersonParadigm()` and declarative traditional qualitative gradation registry (*Sampo*, *Satu*).
- **Decoupled Template Engine**:
  - `createTemplateEngine()` factory enabling featherweight, zero-dataset custom templating engines.
  - Root `format()` with `{$variable:case[:role]}` expression syntax and tagged template literal helper `t`.
- **Morphological Primitives**:
  - Canonical `StemParadigm` model and `assembleCase()` dispatcher for the 11 primary Finnish nominal cases.
  - Vowel harmony scanning (`getVowelHarmony`) and harmonization (`harmonize`).
  - Quantitative and qualitative consonant gradation (`weakenConsonants`).
  - Nominal stem analysis (`analyzeStem`) and colon suffixation for acronyms (`needsColon`, `inflectColonWord`).
- **Modular Subpath Exports**:
  - Dedicated zero-dependency entry points: `taivuta/person`, `taivuta/place`, `taivuta/morphology`, and `taivuta/template`.
  - First-class dual module distribution (ESM & CommonJS) with TypeScript `.d.ts` declaration maps.
