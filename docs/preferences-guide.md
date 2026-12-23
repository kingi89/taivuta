# Name-Holder Preferences & Disambiguation Guide

This guide explains how `taivuta/preferences` lets you offer optional name-pronunciation and spelling choices during user onboarding, store those preferences cleanly, and apply them across UI messages.

---

## 1. Why Preferences Exist (and Why They Are 100% Optional)

In Finnish, certain personal names have more than one grammatically valid way to change endings. Under Finnish naming custom, the name holder is the authority on how their own name inflects:

- **Satu** can decline as *"Sadun / Sadulle"* (`"Satu's / to Satu"`, weakened consonant) or *"Satun / Satulle"* (unchanged stem).
- **Lucas** can decline as *"Lucaksen"* (`"Lucas's"`, Finnish `-s` stem) or *"Lucasin"* (foreign stem).
- **KELA** can decline as *"KELA:lle"* (`"to Kela"`, read as an acronym) or *"KELAlle"* (read as a word).

**Zero setup required by default**: If your application does not ask users for name preferences, `taivuta` automatically picks natural, idiomatic Finnish defaults on every call. Add `taivuta/preferences` only if you want to give users a choice during signup or account settings. You can also try the live onboarding flow in the [interactive browser demo](https://kingi89.github.io/taivuta/).

---

## 2. Importing `taivuta/preferences`

Disambiguation detection lives in its own dedicated lightweight subpath (`taivuta/preferences`) and is excluded from the root `taivuta` bundle so notification and email renderers never ship onboarding logic. Like all subpaths, it works identically in ESM, CommonJS, and TypeScript:

```typescript
// TypeScript / ES Modules
import {
  detectNameDisambiguation,
  isAmbiguousName,
  getNamePreferenceOptions
} from 'taivuta/preferences';

// Quick boolean check ("Does this name have multiple valid Finnish forms?")
isAmbiguousName('Satu');  // true
isAmbiguousName('Matti'); // false ("Matti" only has one standard form)
```

```javascript
// CommonJS (.cjs)
const { detectNameDisambiguation } = require('taivuta/preferences');

// Returns null when the name has no ambiguity
detectNameDisambiguation('Matti'); // null
```

---

## 3. End-to-End Onboarding & Persistence Recipe

### Step 1: Detect Ambiguity During Signup or Profile Save

Call `detectNameDisambiguation(name)` when a user enters or edits their display name:

```typescript
import { detectNameDisambiguation } from 'taivuta/preferences';

const analysis = detectNameDisambiguation('Satu');

if (analysis?.isAmbiguous) {
  // Show a picker in onboarding/settings using ready-made radio options
  for (const option of analysis.options) {
    // Example option fields:
    // option.label     -> "Sadun, Sadulle"
    // option.isDefault -> true (marks the recommended default choice)
    // option.params    -> { gradation: false } (save this JSON object on the user profile)
    console.log(option.id, option.label, option.isDefault);
  }
}
```

For multi-step or toggle-based forms, `analysis.dimensions` exposes each underlying axis separately (`key`, `title`, `description`, `choices`, `defaultChoiceId`), while `analysis.options` already flattens them into single-choice radio options.

### Step 2: Persist `option.params` (Recommended)

When the user selects an option, save **`option.params`** (for example as JSON on your user record) alongside—or instead of—`option.id`:

```json
{
  "gradation": false
}
```

Why **`option.params`** is best for persistence:
- It works uniformly for both single-axis names (`Satu` → `{ "gradation": false }`) and multi-axis handles (`SATU` → `{ "gradation": false, "colon": false }`).
- You can pass the stored JSON object directly to `inflect()`, `inflectPerson()`, `format()`, and `t`.
- Single-dimension string IDs (`'gradation'`, `'no-gradation'`, `'s-stem'`, `'vieras'`, `'vocalic'`, `'tar-stem'`, `'tar-vocalic'`, `'nominative'`, `'inflected'`, `'acronym'`, `'word'`, `'harmony-front'`, `'harmony-back'`) also work directly when you prefer flat strings.

### Step 3: Apply the Stored Preference in Messages

Pass the stored preference when rendering notifications, emails, or UI strings:

```typescript
import { format, inflectPerson, t, type PersonPreferenceParams } from 'taivuta';

// Loaded from the user's saved profile (e.g. "Satun, Satulle" -> { gradation: false })
const userPreference: PersonPreferenceParams = { gradation: false };

// Template formatting ("Send a message to Satu!")
format('Lähetä viesti {$user:allative}!', { user: 'Satu' }, {
  preferences: { user: userPreference }
});
// "Lähetä viesti Satulle!"

// Tagged template literal ("Send a message to Satu!")
t`Lähetä viesti ${['Satu', 'allative', { preference: userPreference }]}!`;
// "Lähetä viesti Satulle!"

// Direct inflection ("Satu's account")
inflectPerson('Satu', 'genitive', { preference: userPreference }); // "Satun"
```

Places can also use saved preference objects (`PlacePreferenceParams`: `{ localCase: 'in' | 'on' }`) when a local neighborhood or district diverges from default suffix heuristics:

```javascript
// CommonJS example: override a local area's phrasing ("I live in Isomäki.")
// By default, the -mäki heuristic yields "Isomäellä"; use { localCase: 'in' } when an area uses "Isomäessä".
const { format } = require('taivuta');

format('Asun {$area:local}.', { area: 'Isomäki' }, {
  preferences: { area: { localCase: 'in' } }
});
// "Asun Isomäessä."
```

---

## 4. The 6 Ambiguity Dimensions

| Dimension (`key`) | What Varies (Plain English) | Example Input | Sample Choices |
| :--- | :--- | :--- | :--- |
| `'gradation'` | Weakening vs. keeping stem consonants | `'Satu'`, `'Taika'`, `'Janette'` | `Sadun` vs. `Satun`; `Taian` vs. `Taikan`; `Janetelle` vs. `Janettelle` |
| `'s-stem'` | Finnish `-kse-` ending, long-vowel `-aa-/-ää-` ending (`'vieras'`), or direct `-i-` ending on `-s` names | `'Tuomas'`, `'Lucas'` | `Tuomaksen` vs. `Tuomaan` vs. `Tuomasin`; `Lucaksen` vs. `Lucasin` |
| `'tar-stem'` | Traditional `-ttare-` ending vs. `-i-` ending on `-tar/-tär` names | `'Ilmatar'` | `Ilmattaren` vs. `Ilmatarin` |
| `'vocalic-variant'` | Keeping `-i` vs. shifting `-i` → `-e` on nature-word given names | `'Tuuli'` | `Tuulin` vs. `Tuulen` |
| `'acronym-colon'` | Reading an all-caps name as an acronym (`:`) vs. a regular word | `'KELA'` | `KELA:lle` vs. `KELAlle` |
| `'vowel-harmony'` | Front vs. back suffix vowels on handles ending in digits (e.g. `7`) | `'Agent007'` | `Agent007:llä` vs. `Agent007:lla` |

### Multi-Dimensional Combinations & Deduplication

Some handles trigger more than one dimension—for example, `'SATU'` combines `'gradation'` and `'acronym-colon'`. `detectNameDisambiguation('SATU')` builds the combined choices (`SATU:n`, `Sadun`, `Satun` in genitive) and automatically removes duplicate choices that produce identical inflections, so users only ever see genuinely distinct options.

---

## 5. Edge Cases & Nuances

- **Hyphenated & multi-word names**: In Finnish, only the **final** part of a hyphenated or multi-word personal name changes its ending—earlier parts stay untouched. Because detection inspects only that final part, `'Marja-Satu'` is ambiguous (ending in `'Satu'`, offering `'Marja-Sadun, Marja-Sadulle'` vs. `'Marja-Satun, Marja-Satulle'`), and `'Anna-Tuuli'` offers `'Anna-Tuulin, Anna-Tuulille'` vs. `'Anna-Tuulen, Anna-Tuulelle'`. By contrast, `'Satu-Emilia'` returns `null` because `'Satu'` stays unchanged and the final part `'Emilia'` has only one standard ending (`'Satu-Emilian'`).
- **Preference arrays (latter wins)**: Passing an array such as `['gradation', 'no-gradation']` applies entries from left to right, so later overrides win deterministically.
- **Invalid inputs & fallback safety**: Unknown preference IDs, malformed runtime values, empty strings, and oversized inputs never throw—unknown preferences are ignored so safe linguistic defaults apply (see [Security Policy](../SECURITY.md)).

---

## 6. Related Documentation

- **[API Reference: `taivuta/preferences`](api/preferences.md)**: Exact TypeScript signatures for `detectNameDisambiguation()`, `isAmbiguousName()`, `getNamePreferenceOptions()`, and all preference types.
- **[User Guide](user-guide.md)**: Full case reference, options, template syntax, and edge-case guide.
