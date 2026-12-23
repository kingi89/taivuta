# taivuta Product Roadmap

This document outlines the strategic milestones, architectural direction, and release horizons for **`taivuta`**.

---

## Strategic Vision & Core Principles

- **Zero Runtime Dependencies**: The published package will indefinitely maintain `dependencies: {}`.
- **Strict Size Budgets**: Every published subpath is enforced in CI against a minified size ceiling (see [Modular Subpaths](README.md#modular-subpaths) and `scripts/verify-bundle.ts`).
- **Linguistic Fidelity**: Kotus (Institute for the Languages of Finland) standards serve as the baseline authority for proper noun inflection.
- **Name-Holder Authority**: When multiple declensions exist, the name holder's preference is primary. Heuristics supply safe defaults when omitted.

---

## Release Milestones

### Milestone 1: Foundational Morphology & Toponyms (v0.1.0) — ✅ Completed
- [x] Dual module builds (clean ESM `.mjs`, CommonJS `.cjs`, and TypeScript `.d.ts` declaration maps).
- [x] Finnish consonant gradation engine (quantitative stops and native qualitative clusters).
- [x] Vowel harmony resolver supporting front, back, and neutral vowel stems.
- [x] 100% accuracy benchmark on all 309 official Finnish municipalities for spatial cases (*sisä-* vs. *ulkopaikallissijat*).
- [x] Top-500 Finnish given names and surnames benchmark ($\ge 95\%$ accuracy).
- [x] Zero-dependency native Node.js 22 test runner with native coverage reporting.

### Milestone 2: Name-Holder Preference & Disambiguation (v0.1.1) — ✅ Completed
- [x] Dedicated `taivuta/preferences` subpath for detecting ambiguous names (< 15 kB budget).
- [x] Support for qualitative gradation variation (*Satu*, *Sampo*), *s*-stem alternation (*Lucas*, *Niklas*), word-derived nominal stems (*Tuuli*, *Meri*, *Lumi*), all-caps acronym colons (*KELA*), and trailing symbol/digit vowel harmony (*Agent007*).
- [x] Cartesian option deduplication ensuring users only receive distinct linguistic choices.
- [x] String template formatter (`format()`) and tagged template literal helper (`t`) supporting preference maps.
- [x] Interactive 3-tab browser demo featuring an onboarding simulation and technical implementation panel.

### Milestone 3: Advanced Nominal Paradigms (v0.2.0) — ✅ Completed
- [x] **Kotus Type 9 Nominal Gradation**: Support intervocalic single-$k$ loss ($k \to \emptyset$) for ambiguous word-derived first names (*Taika $\to$ Taian* vs. *Taikan*) with diphthong/hiatus handling.
- [x] **Foreign Feminine Geminates**: Support quantitative gradation preferences for foreign feminine names ending in *-ette/-otte/-itte* (*Janette $\to$ Janetelle* vs. *Janettelle*).
- [x] **Single-Letter Proper Noun & Acronym Inflection**: Phonetic letter name inflection for single Latin letters (A–Ö, foreign diacritics Á, Ø, and Š, Ž), colon attachment after periods (`P.:lle`), arbitrary alphanumeric tokens ending in isolated letters (`foo123x:ään`), and pure punctuation (`...:ssa`).
- [x] **Bundle Footprint Preservation**: Tuple optimization for `NATURE_NOUN_RULES` to maintain `taivuta/preferences` strictly within the 15 kB budget.

### Milestone 4: Toponym Spatial Accuracy & Full Case Benchmark (v0.3.0) — ✅ Completed
- [x] **Full Spatial Triad Benchmark**: 100% accuracy across all Finnish municipalities for `local` (*missä*), `localFrom` (*mistä*), `localTo` (*mihin*), and `genitive`.
- [x] **Compound Vowel Harmony & -pää/-pyy Illatives**: Resolve vowel harmony from the final harmony-bearing vowel across compound words (*Sodankylässä*, *Yrjömatilla*) and form Kotus Type 18 *-hVn* illatives for *-pää* and *-pyy* stems (*Järvenpäähän*, *Kankaanpäähän*, *Oripäähän*, *Kruunupyyhyn*).
- [x] **Expanded Municipality & Toponym Paradigms**: Support congruent prefix inflection in `localFrom` (*Uudestakaupungista*, *Isostakyröstä*), plural external cases for *-inen* municipalities (*Kauniaisille*, *Kauniaisilla*, *Kauniaisilta*), and complete local case coverage across irregular toponyms (*Kuortaneelta*, *Alavudelta*, *Virroissa*, *Mustasaaressa*, *Merikarvialla*, *Mauritiukseen*).

### Milestone 5: Personal Name Accuracy, Disambiguation & Templates (v0.3.1) — ✅ Completed
- [x] **Nature Surname & Type 32 `-tar`/`-tär` Declension**: Defaulted standalone and hyphenated nature surnames (*Niemi*, *Virtanen-Niemi*) to nature-noun declension, preserved multi-word suffix capitalization (*Matti Niemen*), and added Kotus Type 32 support for *-tar/-tär* and *-tytär* names (*Ilmatar*, *Päivätär*, *Matintytär*) with `tarStem` disambiguation.
- [x] **Given Name & Hyphenated Disambiguation**: Prevented false-positive qualitative gradation detection for *-rko/-lko* given names (*Marko*, *Jyrki*) and supported hyphenated personal name disambiguation (*Marja-Satu*).
- [x] **Classification Pipeline & Template Forwarding**: Decomposed entity role classification into discrete stages so multi-word names classify as people, forwarded `'givenName'`/`'surname'` roles and `PlacePreferenceParams` through `inflect()` and `format()`, and verified end-to-end coverage across ambiguous and compound nominals.

### Milestone 6: Preferences Bundle Isolation, CI & Tooling Hygiene (v0.3.2) — ✅ Completed
- [x] **Preferences Bundle Isolation & Phonology Consolidation**: Decoupled `inflectPerson` and `stem.ts` from `taivuta/preferences` (keeping it under `10 kB`) and consolidated shared spoken-letter and Latin phonology primitives in `vowels.ts`.
- [x] **Security Hardening & Consumer Trust Policy**: Hardened runtime boundaries across all 6 subpaths (safe prototype lookups, $O(N)$ scaling, `1,000,000`-character proper-noun ceiling, consistent trimming, Kotus typographic `’` `U+2019` apostrophe, and `tests/security.test.ts`), published `SECURITY.md`, and added Node `>=18.0.0` `"engines"` with CI `18.x` runtime verification.
- [x] **CI Modernization, Demo Server & Fixture Pipeline**: Upgraded GitHub Actions and Pages workflows to Node 24-native releases, gated demo deployment on `npm run check`, added `scripts/**/*.ts` linting and version parity verification, extracted `scripts/serve-demo.ts`, retired obsolete/redundant fixture scripts, and documented active fixture workflows in `data/README.md`.

### Milestone 7: Algorithmic Place Paradigms & Finnish Regions (v0.4.0) — ✅ Completed
- [x] **Algorithmic Place Paradigms & Full 11-Case Coverage**: Unified irregular toponyms, geopolitical state compounds, and plural archipelagos on `StemParadigm` assembly, added Kotus Type 20 support for Swedish-origin `-ö` places (*Brändö* $\to$ *Brändötä*, *Brändöhön*), corrected *Keuruu* external local cases (*Keuruulla*), and verified 11-case paradigms across representative toponyms.
- [x] **Finnish Administrative & Historical Regions**: Added 100% spatial triad and 11-case benchmark support across all 19 official Finnish regions and 4 historical/former regions (*Varsinais-Suomi*, *Kanta-Häme*, *Päijät-Häme*, *Etelä-Pohjanmaa*, *Uusimaa*, *Itä-Uusimaa*).
- [x] **Subpath Footprint Compaction & Security Hardening**: Compacted place registries and shared morphology tables (`taivuta` root `24.02 kB`, `taivuta/place` `15.81 kB`, `taivuta/person` `10.45 kB`, `taivuta/morphology` `8.93 kB`, `taivuta/preferences` `8.74 kB`), retired circular municipality fixture generation, hardened `demo/index.html` DOM rendering, and expanded adversarial security regression coverage.

### Milestone 8: Comprehensive User Documentation & Verification (v0.5.0) — ✅ Completed
- [x] **Consumer Guides, Integration Recipes & AI Discovery**: Published Getting Started, User Guide (with a subpath decision chooser), Preferences & Disambiguation Guide, React/`i18next`/HTML-email Integration Recipes, and `llms.txt`; sharpened `README.md` positioning and aligned `ARCHITECTURE.md` with the 6-subpath architecture.
- [x] **Core-First API Reference & Automated Documentation Verification**: Generated deterministic `docs/api/*.md` across all 6 subpaths leading with Core API functions and a Quick Jump index, enriched TypeScript case TSDoc with plain-English UI intents, formalized option interface inheritance (`InflectPersonOptions` / `InflectOptions`), and gated CI on automated link, freshness, leak, bundle-budget parity, and executable example verification.
- [x] **Inflection & Routing Refinements**: Routed `local*` cases combined with explicit person roles or person options/preferences to external person cases (`adessive`, `ablative`, `allative`), routed all 6 person preference options consistently through `inflect()`, anchored `tt`/`kk` geminate guards in qualitative gradation, validated `localCase` overrides in `assembleCase()`, and added a manual entity-role selector with contextual notices in the interactive demo.
- [x] **Security Hardening & Build Reliability**: Deep-froze and deprecated internal exported registries, enforced strict own-property, boolean, and length boundaries across all 6 subpaths, eliminated parallel build clean races, and verified all package export targets on disk.

### Milestone 9: Personal Name Morphology & Disambiguation (v0.6.0) — 🔄 In Progress
- [x] **Scheduled `v0.5.0` Deprecated Internal Export Removals (`[MAINT-008]`)**: Remove internal registries/regexes deprecated in `v0.5.0` (`NATURE_NOUN_RULES`, `NatureNounRule`, `WORD_DERIVED_GIVEN_NAMES`, `TOPONYM_SUFFIX_REGEX`) to reclaim subpath bundle headroom.
- [x] **Kotus Type 41 (*vieras*) Personal Names & Unified `sStemVariant` API (`[TASK-005]`)**: Introduce `sStemVariant?: 'kse' | 'vieras' | 'vocalic'` (deprecating boolean `sStem` for `v0.7.0`), support Kotus Type 41 declension with reverse gradation (*Tuomas* $\to$ *Tuomaan*, *Armas* $\to$ *Armaan*), and expose `'vieras'` disambiguation for polysyllabic *-as/-äs* names.
- [ ] **Preferences Parity, Compound Option IDs & Unified Precedence (`[BUG-024]`, `[BUG-025]`, `[BUG-026]`, `[BUG-027]`, `[BUG-034]`)**: Align `taivuta/preferences` defaults with `taivuta/person` (including Latinate *-ius/-eus* s-stems), tighten acronym detection, preserve `vowel-harmony` options during deduplication, support `'+'`-joined compound option IDs, and unify `options.preference`-wins precedence across person and place APIs.
- [ ] **Foreign Personal Name Safety, `-tti` Heuristics & Global Name Audit (`[ICE-002]`, `[ICE-003]`, `[TASK-007]`, `[BUG-017]`)**: Add algorithmic nature-noun boundary guards (*Elaine*, *Corinne*, *Njoki*), resist foreign *-tti* gradation (*Donizetti*, *Pavarotti*, *Anetti*) with preference support, audit a representative global personal name corpus, and remove the dead `'guy'` entry from `SILENT_FINAL_REGEX`.
- [ ] **Hyphenated Farmstead Surname Disambiguation (`[ICE-004]`)**: Distinguish standalone `Iso-` and `Uusi-` surnames (*Iso-Anttilan*, *Uusi-Pietilän*) from congruently inflecting compound toponyms (*Iso-Britannia*, *Uusi-Seelanti*) when `role: 'person'` is omitted.
- [ ] **Morphology, Colon Harmony & Security Hardening (`[SEC-010]`, `[BUG-023]`, `[BUG-033]`, `[BUG-031]`, `[BUG-032]`, `[DOC-009]`)**: Enforce `MAX_INPUT_LENGTH` on non-`nominative` paradigm stems, handle double-vowel person endings, implement spoken-letter lookback harmony for colon-inflected acronyms (`MAX:ssä`, `AI:ssa`, `IE:ssä`), align `isBackSpokenLetter()` trimming, honor custom `stemDef` in `inflectNatureNounSurname()`, and correct `docs/user-guide.md` fallback wording.

### Milestone 10: Extended Place Name & Urban Toponym Morphology (v0.7.0) — 📋 Planned
- [ ] **Remove Deprecated Boolean `sStem` Option (`[MAINT-009]`)**: Remove the legacy `sStem` boolean flag deprecated in `v0.6.0` in favor of `sStemVariant`.
- [ ] **Finnish Streets, Squares & Urban Toponyms (`[TASK-006]`)**: Extend place morphology and entity role detection beyond country/municipality lists to handle Finnish street, road, square, and urban microtoponym suffixes (`-katu`, `-tie`, `-kuja`, `-polku`, `-raitti`, `-bulevardi`, `-väylä`, `-tori`, `-aukio`, `-ranta`, `-silta`) using Kotus external local cases (*Mannerheimintiellä*, *Aleksanterinkadulla*, *Kauppatorilla*).

### Milestone 11: Production Release v1.0.0 (Release Candidate) — 📋 Planned
- [ ] Formal API freeze with stable semver guarantees.
- [ ] Production npm packaging, provenance signing, and release validation.
- [ ] Performance and adversarial fuzz benchmark verifying sub-millisecond execution and zero crashes over 100,000+ name and randomized Unicode inputs (`[ICE-001]`).
- [ ] **Long-Input Zero-Allocation & Fast-Path Optimizations (`[OPT-004]`)**: Replace `.split()` allocations and add length/suffix fast paths in phonology, person, and place hot paths for 100k–1M character inputs.
- [ ] **Script CLI Hygiene & Strict Tooling Linting (`[ICE-005]`)**: Standardize script exit codes and relative path logging across `scripts/` and tighten `eslint.config.js` complexity/depth/parameter rules for `scripts/**/*.ts`.

---

## Roadmap Lifecycle & Governance

The roadmap is assessed and updated at every **Minor release boundary** (e.g. v0.1 $\to$ v0.2 $\to$ v0.3) and **Major release candidate** (v1.0.0-rc) according to the 3-step review protocol defined in [`CONTRIBUTING.md`](CONTRIBUTING.md).
