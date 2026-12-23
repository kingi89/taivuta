# `taivuta` User Guide

This guide is the comprehensive reference for using `taivuta` in production JavaScript and TypeScript applications—from environment setup and all 14 supported case identifiers to options, templates, edge cases, and public API boundaries.

---

## 1. Environments & Subpath Imports

You can import the all-in-one `taivuta` package, or import focused subpaths when bundle size matters. **Every entry point ships dual ESM (`.mjs`), CommonJS (`.cjs`), and TypeScript (`.d.ts`) definitions** for Node.js `>= 18` and ES2022 browsers—pick whichever module format your project uses.

### Which Import Should I Use?

| Your Goal | Import | API Reference |
| :--- | :--- | :--- |
| All-in-one UI copy (people, places, auto role detection, `format()` / `t`) | `taivuta` | [root.md](api/root.md) |
| People only (lightweight CRM / notifications, optionally with templates) | `taivuta/person` *(+ `taivuta/template`)* | [person.md](api/person.md) · [template.md](api/template.md) |
| Places only (shipping, logistics, municipalities, regions, countries) | `taivuta/place` | [place.md](api/place.md) |
| Onboarding / profile UI to let users pick a preferred name declension | `taivuta/preferences` | [preferences.md](api/preferences.md) |
| Custom Finnish morphology tooling (harmony, gradation, `StemParadigm`) | `taivuta/morphology` | [morphology.md](api/morphology.md) |

See [Modular Subpaths](../README.md#modular-subpaths) for current CI-enforced minified size ceilings.

### Full Library (Shown in TypeScript / ESM)

```typescript
import { inflect, format, t, type CaseName } from 'taivuta';

// Express intent directly without writing Finnish grammar rules
const target: CaseName = 'localTo';
inflect('Helsinki', target); // "Helsinkiin" ("to Helsinki")

// Build natural UI sentences with auto role detection (person vs. place)
format('{$user:genitive} matka {$city:localTo} alkaa.', {
  user: 'Erkki',
  city: 'Tampere'
});
// "Erkin matka Tampereelle alkaa." ("Erkki's trip to Tampere begins.")
```

### Place-Only Backend Worker (Shown in CommonJS, `taivuta/place`)

When a backend shipping or logistics worker only formats addresses and cities, import `taivuta/place` (available in ESM, CommonJS, and TypeScript) to omit personal-name heuristics and templates:

```javascript
const { inflectPlace, detectLocalCase } = require('taivuta/place');

// Automatic local case selection ("in Helsinki", "to Tampere")
detectLocalCase('Helsinki'); // "in" (uses internal -ssa/-sta/-iin forms)
detectLocalCase('Tampere');  // "on" (uses external -lla/-lta/-lle forms)

const from = inflectPlace('Helsinki', 'localFrom'); // "Helsingistä" ("from Helsinki")
const to = inflectPlace('Tampere', 'localTo');      // "Tampereelle" ("to Tampere")
```

### Lightweight Browser CRM (Shown in ESM, `taivuta/person` + `taivuta/template`)

When a frontend app only addresses people, pair `taivuta/person` with `createTemplateEngine()` from `taivuta/template` to exclude the Finnish municipality and toponym dataset:

```javascript
import { inflectPerson } from 'taivuta/person';
import { createTemplateEngine } from 'taivuta/template';

const { format, t } = createTemplateEngine(inflectPerson);

// Email greeting ("Hello to Matti Virtanen!")
format('Hei {$name:allative}!', { name: 'Matti Virtanen' });
// "Hei Matti Virtaselle!"

// Inline prompt ("Assigned to Satu")
t`Osoitettu käyttäjälle: ${['Satu', 'nominative']} (viesti ${['Satu', 'allative']})`;
// "Osoitettu käyttäjälle: Satu (viesti Sadulle)"
```

---

## 2. Complete Case Reference

### Recommended Place Cases (`PlaceLocalCase`)

Always prefer `'local'`, `'localFrom'`, and `'localTo'` for places. In Finnish, cities and regions do not share a single preposition-like ending—for example, *Helsinki* uses *"in"* endings (*Helsingissä*, *Helsinkiin*), whereas *Tampere* uses *"on"* endings (*Tampereella*, *Tampereelle*), and using the wrong one sounds unnatural. `'local'`, `'localFrom'`, and `'localTo'` spare you from memorizing which place takes which ending: `taivuta` selects the idiomatic Finnish form automatically:

| Case | English UI Intent | `Helsinki` (`"in"`) | `Tampere` (`"on"`) | Finnish Label |
| :--- | :--- | :--- | :--- | :--- |
| `'local'` | Located in / at a place | `Helsingissä` | `Tampereella` | *inessiivi / adessiivi (missä)* |
| `'localFrom'` | Coming / shipped from a place | `Helsingistä` | `Tampereelta` | *elatiivi / ablatiivi (mistä)* |
| `'localTo'` | Going / delivered to a place | `Helsinkiin` | `Tampereelle` | *illatiivi / allatiivi (mihin)* |

*(When `role` and options are omitted, `'local'`, `'localFrom'`, and `'localTo'` always assume a place name. When combined with an explicit person `role` (`'person'`, `'givenName'`, `'surname'`) or person-specific options/preferences in `inflect()` / `format()`, they route to `inflectPerson()` using external cases—`'adessive'`, `'ablative'`, `'allative'`—matching natural Finnish "at / from / to a person", or internal cases if `{ localCase: 'in' }` is also passed.)*

### All 11 Grammatical Cases (`GrammaticalCase`)

You can also try all 11 cases on any name or place with example sentences in the [interactive browser demo](https://kingi89.github.io/taivuta/).

| Case | English UI Intent / Meaning | Person (`Matti`) | Place (`Helsinki`) | Place (`Tampere`) | Finnish Name |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `'nominative'` | Base form / subject (*"Matti"*) | `Matti` | `Helsinki` | `Tampere` | *nominatiivi* |
| `'genitive'` | Possessive (*"Matti's"*) | `Matin` | `Helsingin` | `Tampereen` | *genetiivi* |
| `'partitive'` | Object of action (*"Follow Matti"* / *"Applies to Tampere"*) | `Mattia` | `Helsinkiä` | `Tamperetta` | *partitiivi* |
| `'inessive'` | Physically inside (*"in Matti / Helsinki"*) | `Matissa` | `Helsingissä` | `Tampereessa` | *inessiivi* |
| `'elative'` | Out of / from inside / about (*"about Matti"*, *"from Helsinki"*) | `Matista` | `Helsingistä` | `Tampereesta` | *elatiivi* |
| `'illative'` | Into (*"into Helsinki"*) | `Mattiin` | `Helsinkiin` | `Tampereeseen` | *illatiivi* |
| `'adessive'` | On / at / possessing (*"Matti has..."*, *"at Tampere"*) | `Matilla` | `Helsingillä` | `Tampereella` | *adessiivi* |
| `'ablative'` | Off / from a person or `"on"`-place (*"from Matti / Tampere"*) | `Matilta` | `Helsingiltä` | `Tampereelta` | *ablatiivi* |
| `'allative'` | Recipient / to a person or `"on"`-place (*"to Matti / Tampere"*) | `Matille` | `Helsingille` | `Tampereelle` | *allatiivi* |
| `'essive'` | Role / capacity (*"as Matti"*) | `Mattina` | `Helsinkinä` | `Tampereena` | *essiivi* |
| `'translative'` | Change / becoming (*"renamed to Matti"*) | `Matiksi` | `Helsingiksi` | `Tampereeksi` | *translatiivi* |

*(Marginal literary cases—abessive, comitative, and instructive—are intentionally omitted for proper nouns.)*

---

## 3. Template Engine (`format`, `t`, `createTemplateEngine`)

### String Templates (`format`)

Use `{$variable}`, `{$variable:case}`, or `{$variable:case:role}` inside template strings:

```typescript
import { format } from 'taivuta';

// Basic placeholder inflection ("Matti's invoice is ready.")
format('{$customer:genitive} lasku on valmis.', { customer: 'Matti' });
// "Matin lasku on valmis."

// Explicit inline role avoids guesswork on dual-role names ("Tuuli's message" as surname)
format('{$who:genitive:surname} viesti lähetettiin.', { who: 'Tuuli' });
// "Tuulen viesti lähetettiin." ("Tuuli's [surname] message was sent.")

// Unspecified case interpolates raw string/number values unchanged
format('Tilaus #{$id} lähetetty {$city:localTo}.', { id: 42, city: 'Turku' });
// "Tilaus #42 lähetetty Turkuun." ("Order #42 shipped to Turku.")
```

Pass `FormatOptions.preferences` to apply user preferences per template variable (or `{ localCase }` for places):

```typescript
import { format } from 'taivuta';

format('Lähetä viesti {$user:allative} ({$area:local})!', {
  user: 'Satu',
  area: 'Isomäki'
}, {
  preferences: {
    user: 'no-gradation',
    area: { localCase: 'in' }
  }
});
// "Lähetä viesti Satulle (Isomäessä)!"
```

### Tagged Template Literals (`t`)

Pass `[value, caseName]` or `[value, caseName, options]` tuples alongside plain strings or numbers:

```typescript
import { t } from 'taivuta';

const user = 'Lucas';
const city = 'Rovaniemi';

// Travel confirmation ("Welcome! Lucas's train departs from Rovaniemi.")
t`Tervetuloa! ${[user, 'genitive', { sStem: true }]} juna lähtee ${[city, 'localFrom']}.`;
// "Tervetuloa! Lucaksen juna lähtee Rovaniemeltä."
```

---

## 4. Options & Roles Reference

| Option | Type | Applies To | Purpose |
| :--- | :--- | :--- | :--- |
| `role` | `'auto' \| 'person' \| 'place' \| 'givenName' \| 'surname'` | `inflect()`, `inflectPerson()` (`'auto' \| 'givenName' \| 'surname'`) | Tells `taivuta` whether input is a first name, surname, person, or place. |
| `localCase` | `'in' \| 'on'` | `inflect()`, `inflectPlace()` | Overrides automatic internal (`-ssa`) vs. external (`-lla`) place selection. |
| `gradation` | `boolean` | `inflect()`, `inflectPerson()` | Enables (`true`) or prevents (`false`) consonant weakening (*Satu* → *Sadun* vs. *Satun*). |
| `sStem` | `boolean` | `inflect()`, `inflectPerson()` | *Deprecated in v0.6.0 (removed in v0.7.0; use `sStemVariant`).* Forces `-ksen` (`true`: *Lucaksen*) vs. `-in` (`false`: *Lucasin*) for `-s` names. |
| `sStemVariant` | `'kse' \| 'vieras' \| 'vocalic'` | `inflect()`, `inflectPerson()` | Selects Kotus Type 39 (`'kse'`: *Tuomaksen*), Type 41 (`'vieras'`: *Tuomaan*), or vocalic (`'vocalic'`: *Tuomasin*) declension; overrides `sStem`. |
| `tarStem` | `boolean` | `inflect()`, `inflectPerson()` | Forces `-ttare-` (`true`: *Ilmattaren*) vs. `-tari-` (`false`: *Ilmatarin*) for `-tar/-tär` names. |
| `vocalicStemVariant` | `'nominative' \| 'inflected'` | `inflect()`, `inflectPerson()` | Keeps `-i` (`'nominative'`: *Tuulin*) or alternates to `-e` (`'inflected'`: *Tuulen*). |
| `colon` | `boolean` | `inflect()`, `inflectPerson()` | Forces (`true`: *KELA:lle*) or disables (`false`: *KELAlle*) colon suffixation. |
| `harmony` | `'front' \| 'back'` | `inflect()`, `inflectPerson()` | Sets front (`ä/ö/y`) or back (`a/o/u`) suffix harmony for digit/symbol endings (*Agent007:llä* vs. `:lla`). |
| `preference` | `GeneralPreference` / `PersonPreference` | `inflect()`, `inflectPerson()` | Applies an option ID, `params` object, `PreferenceOption`, or ordered array (latter wins). |
| `preferences` | `Record<string, GeneralPreference>` | `format()` (`FormatOptions`) | Maps template variable names to stored user or place preferences. |

```typescript
import { inflect, inflectPerson } from 'taivuta';

// Explicit role disambiguation on a place-like surname ("Niemi's")
inflect('Niemi', 'genitive', { role: 'surname' }); // "Niemen"

// Override district spatial heuristic ("in Isomäki" instead of default "Isomäellä")
inflect('Isomäki', 'local', { localCase: 'in' }); // "Isomäessä"

// Person-specific morphology controls
inflectPerson('Lucas', 'genitive', { sStem: true });               // "Lucaksen" ("Lucas's")
inflectPerson('Ilmatar', 'genitive', { tarStem: false });          // "Ilmatarin" ("Ilmatar's")
inflectPerson('KELA', 'allative', { colon: true });                // "KELA:lle" ("to Kela")
inflectPerson('Agent007', 'adessive', { harmony: 'front' });       // "Agent007:llä" ("Agent007 has")
```

---

## 5. Unexpected Outcomes, Edge Cases & Safety Boundaries

1. **Inflection alters inputs — always encode after inflecting**: Grammar changes may drop double consonants (`Erkki` → `Erkin`), alter stems (`Helsinki` → `Helsingissä`), insert a typographic apostrophe (`Kaj` → `Kaj’n`), or insert a colon (`STT` → `STT:hen`). Never assume the input string remains intact inside the output. `taivuta` outputs plain Unicode text verbatim (`<a>` → `<a>:ssa`) without HTML escaping or URL sanitization—and both `format()` and `t` substitute variables in a **strict single pass** (literal `{$...}` inside substituted values is never re-evaluated). Always encode or validate **after** inflection (see [Security Policy](../SECURITY.md)).
2. **Context improves role guessing**: When `role` is omitted, `detectEntityRole()` infers `'person'` vs. `'place'` from structural patterns and registries. Full names (`'Matti Lahti'`) always classify as `'person'`, whereas isolated words ending in Finnish geographic elements (`'Lahti'`, `'Niemi'`) default to `'place'`. Pass `{ role: 'surname' }` or `{ role: 'givenName' }` whenever your app already knows the field type.
3. **Automatic colons (`:`) on acronyms, handles, and vowel-less tokens**: Single letters (`X:ään`), periods after isolated letters (`P.:lle`), vowel-less acronyms (`STT:hen`), handles ending in digits/symbols (`Agent007:lla`), and strings without Finnish vowels (`https:n`) automatically attach a colon (`:`) before the ending. All-caps pronounceable words (`KELA` → `KELAlle` by default) can opt into colons via `{ colon: true }` or preference `'acronym'`.
4. **Typographic apostrophe (`’`, `U+2019`) on silent-final foreign names**: Foreign names ending in a silent letter (`Kaj`, `Bordeaux`, `Dumas`) synthesize the Finnish orthographic apostrophe `’` (`U+2019`, e.g. `Kaj’n`, `Bordeaux’ssa`) rather than ASCII `'`.
5. **Internal vs. external place conventions**: Finnish cities, regions, and islands use either internal (*Helsingissä*, *Helsinkiin*) or external (*Tampereella*, *Tampereelle*) local cases based on established Kotus conventions. Always use `'local'`, `'localFrom'`, `'localTo'`, or override explicitly via `{ localCase: 'in' | 'on' }`.
6. **Built-in safety limits & non-throwing fallbacks**: Normal user inputs never hit `taivuta`'s resource limits—built-in boundaries only trigger on truly unreasonable inputs (see [Security Policy](../SECURITY.md)). Public entry points never throw:

| Input Condition | Runtime Fallback Behavior |
| :--- | :--- |
| Empty or whitespace-only string (`'   '`) | Returns `''` (`detectLocalCase` → `'in'`, `detectEntityRole` → `'person'`). |
| Non-string runtime value (`null`, `undefined`, object, boxed `new String`) | Returns `''` (empty string) without throwing (`format()`/`t` accept finite numbers). |
| Unknown case identifier (e.g. `'invalid'` or `'toString'`) | Returns the trimmed input unchanged (`'Matti'`). |
| Proper noun exceeding `1,000,000` UTF-16 code units | Returns the trimmed input unchanged in constant time. |
| Malformed template placeholder (`{$missing:genitive}`, `{$unclosed`) | Left intact verbatim in formatted output. |

---

## 6. Public API Boundary & Related Guides

Only symbols exported by the **six `package.json` entry points** are public semantic-versioned API. Internal modules and helpers under `src/` are private implementation details.

- **[API Reference Index](api/README.md)**: Complete TypeScript signatures for [`taivuta`](api/root.md), [`taivuta/person`](api/person.md), [`taivuta/place`](api/place.md), [`taivuta/preferences`](api/preferences.md), [`taivuta/template`](api/template.md), and the advanced low-level [`taivuta/morphology`](api/morphology.md) primitives (`getVowelHarmony()`, `weakenConsonants()`, `analyzeStem()`, `createStemParadigm()`, `assembleCase()`).
- **[Integration Recipes](integrations.md)**: Copy-pasteable patterns for React/JSX, `i18next` / `react-i18next`, and transactional HTML emails.
- **[Preferences & Disambiguation Guide](preferences-guide.md)**: How to detect ambiguous names during signup and persist name-holder preferences cleanly.
