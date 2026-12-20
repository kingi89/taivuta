# Architecture & Design Principles

`taivuta` is a zero-dependency TypeScript library for Finnish proper noun inflection and local case detection. This document provides a contributor-oriented overview of the library's module boundaries, data flows, and architectural invariants.

---

## 1. Design Principles

- **Zero Runtime Dependencies**: The published package maintains `dependencies: {}`; all morphology rules, datasets, and formatting helpers are self-contained.
- **Strict DAG Subpath Isolation**: Six entry points are arranged as an acyclic dependency graph so consumers only ship the functionality they import. Bundle budgets and isolation constraints are enforced automatically by `scripts/verify-bundle.ts`.
- **Canonical `StemParadigm` Separation**: Word-specific stem derivation (entity heuristics, consonant gradation, Kotus stem classes) is decoupled from uniform case suffix assembly (`assembleCase()`).
- **Kotus Baseline & Name-Holder Authority**: Kotus linguistic standards supply safe default heuristics, while name-holder preferences allow callers to override ambiguous personal-name declensions.
- **Defensive, Non-Throwing Boundaries**: Every public entry point validates runtime inputs and returns safe fallbacks in linear $O(N)$ time (see [`SECURITY.md`](SECURITY.md)).

---

## 2. Module Map & Subpath Dependency DAG

```mermaid
flowchart TD
  root["taivuta (Root Entry)"]
  cases["src/cases/ (Routing & Classification)"]
  person["taivuta/person"]
  place["taivuta/place"]
  preferences["taivuta/preferences"]
  template["taivuta/template (Standalone DI)"]
  morphology["taivuta/morphology"]
  muni[("municipalities.data.ts")]
  ambig[("ambiguous-names.data.ts")]

  root --> cases
  root --> template
  root --> morphology
  cases --> person
  cases --> place
  cases --> morphology
  person --> morphology
  place --> morphology
  place --> muni
  preferences --> morphology
  preferences --> ambig
```

### Subpaths & Isolation Boundaries

| Subpath | Primary Use Case | Budget | Includes | Intentionally Excludes |
| :--- | :--- | :--- | :--- | :--- |
| `taivuta` | Full apps & templates | < 32 kB | `inflect()`, `detectEntityRole()`, `format()`, `t`, person/place/morphology APIs | `taivuta/preferences` |
| `taivuta/person` | CRMs, profiles, auth | < 12 kB | Given names, surnames, full/hyphenated names, preference resolution | Municipality/place datasets, templates |
| `taivuta/place` | Maps, logistics, travel | < 25 kB | Municipalities, regions, countries, toponyms, `detectLocalCase()` | Personal-name heuristics, templates |
| `taivuta/preferences` | Onboarding & settings UIs | < 10 kB | `detectNameDisambiguation()`, dimension/option generation | `inflectPerson`, `analyzeStem`, `matchNatureNoun`, place datasets |
| `taivuta/template` | Custom lightweight templates | < 2 kB | Dependency-injected `createTemplateEngine()` (`format()`, `t`) | All inflection engines and datasets |
| `taivuta/morphology` | Custom NLP & grammar tools | < 12 kB | Phonology, gradation, stem analysis, nature nouns, compounds, colon, `StemParadigm` | Municipality/place registries, domain routing |

`scripts/verify-bundle.ts` verifies every compiled `dist/` bundle against both its minified size limit and forbidden-symbol leak rules (preventing dataset or upward-engine imports).

### Repository Layout

- `src/cases/`: Unified entry (`inflect.ts`), heuristic role classifier (`classify.ts`), and shared public TypeScript types (`types.ts`).
- `src/morphology/`: Shared phonological, stem-building, suffix-assembly, and boundary-guard primitives.
- `src/person/`: Personal name routing and paradigm generation (`inflect-person.ts`, `stem-person.ts`).
- `src/place/`: Place routing, spatial case detection, geopolitical compounds, and municipality registries (`inflect-place.ts`, `stem-places.ts`, `state-places.ts`, `municipalities.data.ts`).
- `src/preferences/`: Algorithmic ambiguity detection and preview generation (`detect.ts`, `examples.ts`, `ambiguous-names.data.ts`).
- `src/template/`: Standalone dependency-injected template engine (`format.ts`).
- `scripts/`, `tests/`, `data/`, `demo/`: Verification/data scripts, native Node test suites and JSON fixtures, source notes, and the static browser demo.

---

## 3. End-to-End Inflection Pipeline

```mermaid
flowchart LR
  input["Input + Case + Options"] --> guard["Boundary Guard\n(guards.ts)"]
  guard --> role{"Role Resolution\n(inflect.ts / classify.ts)"}
  role -->|person| person["inflectPerson()"]
  role -->|place| place["inflectPlace()"]
  person --> assemble["Paradigm or Colon Assembly"]
  place --> assemble
  assemble --> out["Inflected Output"]
```

When a consumer calls `inflect(name, targetCase, options)` (`src/cases/inflect.ts`), execution flows through four stages:

1. **Boundary Guard**: Sanitizes and trims the input string, validates `targetCase`, and enforces `MAX_INPUT_LENGTH` via `src/morphology/guards.ts`.
2. **Role Resolution**: Explicit `role` hints or domain-specific options (`localCase`, person-specific flags/preferences) bypass heuristics. Otherwise, `classifyProperNoun()` (`src/cases/classify.ts`) runs a 4-stage classifier: explicit place datasets/prefixes/geopolitical markers $\to$ multi-word/hyphenated or word-derived given names $\to$ single-word morphological place markers $\to$ `'person'` default fallback.
3. **Domain Dispatch**: Routes to `inflectPerson()` or `inflectPlace()` with forwarded options and contextual case mapping (`local`/`localFrom`/`localTo` fall back to `inessive`/`elative`/`illative` for persons).
4. **Stem & Case Assembly**: Tokens requiring colon attachment delegate to `colon.ts`; all other nouns resolve a canonical `StemParadigm` and project the requested case through `assembleCase()`.

---

## 4. Core Morphological Engine (`src/morphology/`)

### The `StemParadigm` Contract

Rather than duplicating suffix logic across person and place handlers, all standard paradigms project onto `StemParadigm` (`src/morphology/paradigm.ts`):

```typescript
export interface StemParadigm {
  readonly nominative: string;
  readonly strongVocalicStem: string;
  readonly weakVocalicStem: string;
  readonly partitive: string;
  readonly illative: string;
  readonly vowelHarmony: VowelHarmony;
  readonly defaultSpatialCase: LocalCaseType;
  readonly genitive?: string;
  readonly isPlural?: boolean;
}
```

### Supported Cases & `assembleCase()`

`assembleCase()` (`src/morphology/assembler.ts`) projects 14 case identifiers deterministically from a `StemParadigm`:
- **11 primary grammatical cases**: `nominative`, `genitive`, `partitive`, `inessive`, `elative`, `illative`, `adessive`, `ablative`, `allative`, `essive`, `translative`.
- **3 contextual spatial cases**: `local`, `localFrom`, `localTo`, resolved via `options.localCase` or `paradigm.defaultSpatialCase` to internal (`inessive`/`elative`/`illative`) or external (`adessive`/`ablative`/`allative`) cases. Marginal Finnish cases (*abessive*, *comitative*, *instructive*) are intentionally omitted for proper nouns.

Inside `assembleCase()`, `essive` attaches to `strongVocalicStem`, `partitive` and `illative` use precomputed forms (accounting for single/double-vowel and consonant-stem rules), `genitive` uses an optional plural/irregular override or `weakVocalicStem`, and remaining regular cases attach harmonized suffixes from `CASE_SUFFIXES` to `weakVocalicStem`.

### Shared Morphological Primitives

- **Vowel Harmony & Spoken Letters (`vowels.ts`)**: Determines `'front'` vs. `'back'` harmony from the final harmony-bearing segment (compound-aware) and classifies spoken letter names for acronyms and single characters.
- **Consonant Gradation (`gradation.ts`)**: Applies quantitative geminate reduction (*kk/pp/tt*) and context-controlled qualitative weakening (*nk/mp/lt/rt/nt*, single stops, and opt-in Kotus Type 9 *k*-loss) using regular expressions anchored to the stem-final syllable—requiring no separate syllabifier and ensuring earlier compound syllables never grade falsely.
- **Stem Analysis (`stem.ts`)**: Generic nominative-to-stem classification (`-nen`, *s*-stems, consonant linking vowel `-i-`, silent-final foreign apostrophes).
- **Nature-Noun Formatives (`nature-nouns.ts`)**: Shared compact tuple registry expanding landscape/nature stems (used by both place toponyms and nature surnames) with inflectional stems and spatial defaults.
- **Compounds, `-tar/-tär`, & Colon (`compounds.ts`, `tar-names.ts`, `colon.ts`)**: Decompose compound names, assemble congruently inflecting prefixes (*Uusi-*, *Iso-*), detect native Kotus Type 32 `-tar/-tär` names, and attach harmonized colon suffixes (`:ssa`) to acronyms, symbols, digits, and vowel-less tokens.

---

## 5. Domain Engines (`src/person/` & `src/place/`)

- **Personal Names (`src/person/`)**: `inflectPerson()` (`inflect-person.ts`) decomposes tokens in stages—colon/acronym fast path, hyphenated compounds (inflecting the trailing segment), and multi-word full names (inflecting only the trailing surname). `getPersonParadigm()` (`stem-person.ts`) first normalizes caller preferences via `resolvePersonPreference()` (accepting option IDs, parameter objects, and preference arrays with latter-wins precedence), then derives Kotus-aligned stems supporting modern given-name gradation resistance, `-nen`, *s*-stems, Kotus Type 32 `-tar/-tär`, nature surnames, foreign linking `-i-`, and Kotus typographic apostrophe `’` (`U+2019`).
- **Place Names & Spatial Cases (`src/place/`)**:
  - `detectLocalCase()` (`inflect-place.ts`) resolves `'in'` vs. `'on'` in layered order: curated municipality, region, island-exception, and country registries (`municipalities.data.ts`, `inflect-place.ts`) $\to$ shared nature-noun defaults (e.g. *-järvi*/*-niemi* external vs. *-lahti*/*-kylä* internal) $\to$ general toponym suffix heuristics $\to$ `'in'` default.
  - Place paradigm construction handles multi-word geopolitical states and plural countries/archipelagos (`state-places.ts`), congruent inflecting prefixes (`compounds.ts`), and Kotus nominal classes plus irregular toponyms (`stem-places.ts`, `municipalities.data.ts`), projecting all 11+3 cases through `StemParadigm`.

---

## 6. Disambiguation & Template Subsystems (`src/preferences/` & `src/template/`)

- **Name-Holder Disambiguation (`src/preferences/`)**: Intentionally excluded from the root entry point and decoupled from `inflectPerson`, `analyzeStem`, and `matchNatureNoun` so onboarding UIs stay within the CI-enforced bundle budget. `detect.ts` inspects names for independent ambiguity dimensions (`gradation`, `s-stem`, `tar-stem`, `vocalic-variant`, `acronym-colon`, `vowel-harmony`), generates Cartesian option bundles, and deduplicates linguistically identical outcomes; `examples.ts` computes preview inflections directly from lightweight `morphology` primitives (`gradation.ts`, `vowels.ts`, `colon.ts`).
- **Template Engine (`src/template/`)**: A minimal standalone module built around `createTemplateEngine(inflector)` (`format.ts`) with zero runtime imports from any other subpath. Root `src/index.ts` binds it to `inflect()` to export `format` and tagged template `t`, while minimal applications can bind it to `inflectPerson` or `inflectPlace`. Both `format()` and `t` perform single-pass variable substitution.

---

## 7. Defensive Boundaries, Build & Verification

- **Runtime Boundary Layer (`src/morphology/guards.ts`)**: Shared guards enforce primitive `string` checks, consistent whitespace trimming, the `1,000,000`-character proper-noun length ceiling (`MAX_INPUT_LENGTH`), safe own-property lookups (`Object.hasOwn()` / `safeGet()`), and linear $O(N)$ execution across all subpaths. See [`SECURITY.md`](SECURITY.md) for full consumer trust guarantees and output-encoding responsibilities.
- **Build & Automated Verification**: `tsup.config.ts` compiles dual ESM (`.mjs`), CommonJS (`.cjs`), `.d.ts` type declarations, and an IIFE browser bundle for `demo/index.html`. Release verification scripts check version parity and subpath isolation (`scripts/verify-bundle.ts`) plus compiled Node ESM/CJS compatibility (`scripts/verify-runtime.mjs`). See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the contributor workflow and `npm run check` quality gates.

---

## 8. Where to Make Changes

| Contributor Task | Primary Source Files | Key Test Suites |
| :--- | :--- | :--- |
| Add or fix a municipality, region, or irregular place | `src/place/municipalities.data.ts`, `src/place/stem-places.ts` | `tests/place.test.ts` |
| Add or fix country / geopolitical state inflection | `src/place/state-places.ts`, `src/place/inflect-place.ts` | `tests/countries.test.ts` |
| Add or adjust a shared nature-noun formative | `src/morphology/nature-nouns.ts` | `tests/nature-nouns.test.ts`, `tests/place.test.ts`, `tests/person.test.ts` |
| Fix personal name morphology or preference resolution | `src/person/stem-person.ts`, `src/person/inflect-person.ts` | `tests/person.test.ts`, `tests/preference-applying.test.ts` |
| Adjust ambiguity detection or preview generation | `src/preferences/detect.ts`, `src/preferences/examples.ts` | `tests/preferences.test.ts` |
| Tune automatic person vs. place classification | `src/cases/classify.ts`, `src/cases/inflect.ts` | `tests/index.test.ts` |
| Update template engine or runtime security guards | `src/template/format.ts`, `src/morphology/guards.ts` | `tests/template.test.ts`, `tests/security.test.ts` |
