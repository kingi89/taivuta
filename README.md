# taivuta

> Finnish proper noun inflection and local case detection library for Node.js and browsers.

[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD--3--Clause-blue.svg)](https://opensource.org/licenses/BSD-3-Clause)
[![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)]()

---

## Why `taivuta`?

In Finnish, names and places change endings depending on grammatical role—and cities follow different spatial conventions (*Helsinki* uses *"in"* $\to$ *Helsingissä*, while *Tampere* uses *"on"* $\to$ *Tampereella*). Apps without proper inflection end up with stiff, robotic phrasing:

| UI Intent | Without `taivuta` | With `taivuta` |
| :--- | :--- | :--- |
| `"Erkki's birthday"` | *"Käyttäjällä Erkki on syntymäpäivä"* | *"Tänään on **Erkin** syntymäpäivä!"* |
| `"Travel to Tampere / Helsinki"` | *"Matkusta kohteeseen Tampere"* | *"Matkusta **Tampereelle**!"* / *"**Helsinkiin**!"* |
| `"Send a message to Satu"` | *"Viesti käyttäjälle Satu"* | *"Lähetä viesti **Sadulle**!"* (or ***Satulle**!*) |

**`taivuta`** handles Finnish inflection and place-case selection behind a dead-simple API—no Finnish grammar knowledge required.

### Key Features

- **Zero Finnish Prerequisite**: Express intent cleanly (`genitive`, `allative`, `local`, `localFrom`, `localTo`) without writing grammar rules.
- **Zero Runtime Dependencies**: Ships with `dependencies: {}` and pure, non-mutating, non-throwing functions.
- **Smart Place Cases**: Covers all official Finnish municipalities, administrative regions, countries, and toponyms automatically.
- **Opt-In Name-Holder Preferences**: Sensible linguistic defaults out of the box, with `taivuta/preferences` when users want a choice (*Satu* $\to$ *Sadulle* vs. *Satulle*).
- **Modular & Dual-Format**: First-class ESM (`.mjs`), CommonJS (`.cjs`), and TypeScript (`.d.ts`) across 6 tree-shakeable subpaths.

---

## Installation

```bash
npm install taivuta
```

---

## Quickstart

```typescript
import { inflect, format, t } from 'taivuta';

// Inflect a person or place in one call
inflect('Erkki', 'genitive');                  // "Erkin"
inflect('Tampere', 'local');                   // "Tampereella"
inflect('Helsinki', 'localTo');                // "Helsinkiin"

// Format UI strings safely in a single pass
format('Tänään on {$user:genitive} syntymäpäivä!', { user: 'Erkki' });
// "Tänään on Erkin syntymäpäivä!"

format('Tervetuloa {$city:localTo}!', { city: 'Tampere' });
// "Tervetuloa Tampereelle!"

// Or compose inline with the tagged template helper
t`Terveisiä ${['Rovaniemi', 'localFrom']}!`;
// "Terveisiä Rovaniemeltä!"
```

Want to support optional user-chosen name preferences (*Sadulle* vs. *Satulle*) or import minimal subpaths (`taivuta/person`, `taivuta/place`, `taivuta/template`)? See the **[Getting Started Guide](docs/getting-started.md)** or **[Preferences Guide](docs/preferences-guide.md)**.

---

## Modular Subpaths Overview

| Subpath | Primary Use Case | Bundle Budget |
| :--- | :--- | :--- |
| `taivuta` | Full library with auto role detection & templates | < 32 kB |
| `taivuta/person` | Given names, surnames, foreign names | < 12 kB |
| `taivuta/place` | Municipalities, countries, toponyms & local cases | < 25 kB |
| `taivuta/template` | Featherweight tagged template & string formatter | < 2 kB |
| `taivuta/preferences` | Disambiguation detection & preference options | < 10 kB |
| `taivuta/morphology` | Low-level phonology, gradation & stem paradigms | < 12 kB |

See [ARCHITECTURE.md](ARCHITECTURE.md) for full module boundaries and trade-offs.

---

## Security & Reliability

- **Zero Runtime Dependencies**: Ships with `dependencies: {}` and pure, non-mutating functions across all subpaths.
- **Resilient, Bounded Runtime**: Enforces strict primitive `string` boundaries, returns safe fallbacks without throwing on malformed inputs/options, and runs in linear $O(N)$ time up to the `1,000,000`-character proper-noun ceiling.
- **Encode-After-Inflect Contract**: Outputs plain Unicode text without implicit HTML/SQL escaping or unescaping, uses Kotus typographic `’` (`U+2019`) rather than ASCII `'` (`U+0027`), and may synthesize ASCII `:` (`U+003A`) for acronyms/abbreviations—always encode or validate URLs **after** inflection.
- **Runtime Floor**: Compiled bundles target ES2022 / Node.js `>=18.0.0` (verified in CI on `18.x`, `22.x`, and `24.x`).

See [SECURITY.md](SECURITY.md) for all 7 consumer trust guarantees, supported versions, and vulnerability reporting instructions.

---

## Documentation & Guides

- **[Getting Started](docs/getting-started.md)**: 5-minute setup guide for ESM, CommonJS, and TypeScript—start inflecting without knowing Finnish.
- **[User Guide](docs/user-guide.md)**: Complete case reference, options, template syntax, modular subpaths, and edge-case/fallback contracts.
- **[Preferences & Disambiguation Guide](docs/preferences-guide.md)**: Onboarding UX, storing user choices, and applying name-holder preferences (`taivuta/preferences`).
- **[API Reference](docs/api/README.md)** ([`llms.txt`](llms.txt)): Complete public TypeScript & JavaScript API reference across all 6 subpaths.
- **[Security Policy](SECURITY.md)**: Consumer trust guarantees, output-encoding boundaries, supported versions, and vulnerability reporting.
- **[Architecture & Design Principles](ARCHITECTURE.md)**: Contributor overview of the `StemParadigm` morphological engine and subpath DAG.
- **[Contributing Guide](CONTRIBUTING.md)**: Development environment setup, quality gates, and pull request conventions.
- **[Changelog](CHANGELOG.md)**: Detailed release history adhering to Keep a Changelog.
- **[Attribution & Sources](ATTRIBUTION.md)** & **[Authors](AUTHORS)**: Open data citations, licenses, and maintainers.

---

## Versioning & Stability

`taivuta` strictly adheres to [Semantic Versioning 2.0.0](https://semver.org/).

### Deprecation Policy
- Deprecated APIs will remain functional for at least one minor release cycle during `0.y.z` development, and until the next major version after `1.0.0`.
- Deprecated methods emit runtime warnings strictly in non-production environments (`process.env.NODE_ENV !== 'production'`) to keep production builds lean and silent.
- For complete details, see our [API Evolution & Deprecation Policy](CONTRIBUTING.md#3-api-evolution--deprecation-policy).

---

## Development

```bash
# Run all quality gates and bundle verifications
npm run check
```

---

## License

BSD-3-Clause. Certain linguistic datasets and benchmarks are derived from open data sources licensed under CC-BY 4.0; see [ATTRIBUTION.md](ATTRIBUTION.md) for source details and attributions.
