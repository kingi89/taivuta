# taivuta

> Inflect Finnish person and place names naturally in Node.js and browsers—zero dependencies, TypeScript-ready.

[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD--3--Clause-blue.svg)](https://opensource.org/licenses/BSD-3-Clause)
![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)

**[Try the Interactive Demo →](https://kingi89.github.io/taivuta/)** · [Getting Started](docs/getting-started.md) · [User Guide](docs/user-guide.md) · [API Reference](docs/api/README.md)

---

## Why `taivuta`?

In Finnish, names and places change endings based on their role in a sentence—and cities don't follow a single pattern (*Helsinki* uses "in" → *Helsingissä*, while *Tampere* uses "on" → *Tampereella*). Without inflection, Finnish UI copy sounds robotic:

| UI Message | Without `taivuta` | With `taivuta` |
| :--- | :--- | :--- |
| Erkki's birthday | *"Käyttäjällä Erkki on syntymäpäivä"* | *"Tänään on **Erkin** syntymäpäivä!"* |
| Travel to a city | *"Matkusta kohteeseen Tampere"* | *"Matkusta **Tampereelle**!"* / *"**Helsinkiin**!"* |
| Message to Satu | *"Viesti käyttäjälle Satu"* | *"Lähetä viesti **Sadulle**!"* (or ***Satulle**!*) |

---

## Quickstart

```bash
npm install taivuta
```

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

Ships **ESM**, **CommonJS**, and **TypeScript** definitions for Node.js `>= 18` and ES2022 browsers. For all 11 grammatical cases, explicit `role` hints, or user-chosen name preferences (*Sadulle* vs. *Satulle*), see the **[Getting Started Guide](docs/getting-started.md)**, **[User Guide](docs/user-guide.md)**, or **[Preferences Guide](docs/preferences-guide.md)**.

---

## Verified Accuracy & Scope

`taivuta` is purpose-built for **proper nouns in UI copy** (people, places, and templates)—not full-text Finnish NLP or lemmatization like Voikko or Omorfi.

- **Places (CI-verified exact match)**: **100%** across all **308 official Finnish municipalities** (`local`, `localFrom`, `localTo`, and `genitive`), all **19 official + 4 historical Finnish regions** (local cases and all 11 grammatical cases), and **all official UN member states** (197 countries, local cases and `genitive`).
- **Personal names**: Rule-based Finnish morphology for Finnish and common foreign given names, surnames, full names, hyphenated names, acronyms, and handles—plus optional user disambiguation via `taivuta/preferences` when a name has multiple accepted forms (*Satu* → *Sadulle* vs. *Satulle*).
- **Safe by default**: Pure, non-throwing functions with `dependencies: {}`, single-pass template formatting, and bounded runtime—always HTML-escape or validate URLs **after** inflecting (see [Security Policy](SECURITY.md)).

---

## Modular Subpaths

Import `taivuta` for the full API, or import a focused subpath when bundle size matters. Every subpath is enforced in CI against its minified size ceiling:

| Subpath | Primary Use Case | Minified Ceiling |
| :--- | :--- | :--- |
| `taivuta` | Full library with auto role detection & templates | < 32 kB |
| `taivuta/person` | Given names, surnames, foreign names | < 12 kB |
| `taivuta/place` | Municipalities, regions, countries & local cases | < 25 kB |
| `taivuta/template` | Featherweight tagged template & string formatter | < 2 kB |
| `taivuta/preferences` | Ambiguity detection & user preference options | < 10 kB |
| `taivuta/morphology` | Low-level phonology, gradation & stem paradigms | < 12 kB |

---

## Documentation

- **[Getting Started](docs/getting-started.md)** — 5-minute setup for ESM, CommonJS, and TypeScript with an English-intent case cheat sheet.
- **[User Guide](docs/user-guide.md)** — Complete reference for all 11+3 cases, options, template syntax, modular subpaths, and edge-case/fallback behavior.
- **[Integration Recipes](docs/integrations.md)** — Copy-pasteable recipes for React/JSX, `i18next` / `react-i18next`, and transactional HTML emails.
- **[Preferences Guide](docs/preferences-guide.md)** — Detect ambiguous names during onboarding and store user choices (`taivuta/preferences`).
- **[API Reference](docs/api/README.md)** — Full TypeScript & JavaScript API reference across all 6 subpaths.
- **[AI Agent Context (`llms.txt`)](llms.txt)** — Compact code-generation rules and documentation map for LLMs and coding assistants.
- **[Security Policy](SECURITY.md)** — Consumer trust guarantees, output-encoding boundaries, and vulnerability reporting.

**Project & Contributing:** [Architecture](ARCHITECTURE.md) · [Contributing & Quality Gates](CONTRIBUTING.md) · [Versioning & Deprecation](CONTRIBUTING.md#3-api-evolution--deprecation-policy) · [Changelog](CHANGELOG.md) · [Attribution](ATTRIBUTION.md) · [Authors](AUTHORS)

---

## License

BSD-3-Clause. Certain linguistic datasets and benchmarks use open data sources licensed under CC-BY 4.0; see [ATTRIBUTION.md](ATTRIBUTION.md) for source details and attributions.
