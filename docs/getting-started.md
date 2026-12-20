# Getting Started with `taivuta`

This guide gets you from installation to natural Finnish UI messages in minutes.

---

## 1. Install and Import

```bash
npm install taivuta
```

`taivuta` ships ESM, CommonJS, and TypeScript declarations out of the box (Node.js `>= 18` and ES2022 browsers):

*(Building a bundle-sensitive app? See [Which Import Should I Use?](user-guide.md#which-import-should-i-use) to choose between `taivuta` and focused subpaths.)*

### ES Modules (`.mjs` / `"type": "module"`)

```javascript
import { inflect, format } from 'taivuta';

// Possessive form ("Erkki's") for profile titles or ownership labels
inflect('Erkki', 'genitive'); // "Erkin"

// Complete UI greeting ("Welcome to Tampere!") — 'localTo' means "to a place"
format('Tervetuloa {$city:localTo}!', { city: 'Tampere' });
// "Tervetuloa Tampereelle!"
```

### CommonJS (`.cjs`)

```javascript
const { inflect, format } = require('taivuta');

// Possessive form ("Erkki's") for profile titles or ownership labels
inflect('Erkki', 'genitive'); // "Erkin"

// Complete UI greeting ("Welcome to Tampere!") — 'localTo' means "to a place"
format('Tervetuloa {$city:localTo}!', { city: 'Tampere' });
// "Tervetuloa Tampereelle!"
```

### TypeScript

```typescript
import { inflect, format, type CaseName } from 'taivuta';

// 'genitive' expresses possession ("Erkki's")
const possessiveCase: CaseName = 'genitive';
inflect('Erkki', possessiveCase); // "Erkin"

// Greeting card ("Today is Erkki's birthday!")
format('Tänään on {$user:genitive} syntymäpäivä!', { user: 'Erkki' });
// "Tänään on Erkin syntymäpäivä!"
```

---

## 2. Pick a Case by English Intent

Most everyday UI messages use these five intents:

| What You Mean in English | Use This Case | Example Input | Result |
| :--- | :--- | :--- | :--- |
| Possessive (`"Erkki's account"`) | `'genitive'` | `inflect('Erkki', 'genitive')` | `"Erkin"` |
| Recipient (`"Send to Liisa"`) | `'allative'` | `inflect('Liisa', 'allative')` | `"Liisalle"` |
| Located in / at (`"In Tampere / Helsinki"`) | `'local'` | `inflect('Tampere', 'local')` | `"Tampereella"` |
| Leaving / shipped from (`"From Rovaniemi"`) | `'localFrom'` | `inflect('Rovaniemi', 'localFrom')` | `"Rovaniemeltä"` |
| Going / delivered to (`"To Tampere / Helsinki"`) | `'localTo'` | `inflect('Helsinki', 'localTo')` | `"Helsinkiin"` |

> **Why `'local'`, `'localFrom'`, and `'localTo'`?**
> Finnish places choose between *"in"* (*Helsingissä*, *Helsinkiin*) and *"on"* (*Tampereella*, *Tampereelle*) by local convention rather than a single rule. Use `'local'`, `'localFrom'`, and `'localTo'` and `taivuta` picks the right form automatically for municipalities, regions, countries, and landscape names.

---

## 3. Common UI Recipes

### Templates with Placeholders (`format`)

Write `{$variable:case}` inside a template whenever a name or city needs to fit naturally into a Finnish sentence:

```typescript
import { format } from 'taivuta';

// Event notification ("Today is Erkki's birthday!")
format('Tänään on {$user:genitive} syntymäpäivä!', { user: 'Erkki' });
// "Tänään on Erkin syntymäpäivä!"

// Shipping status ("The package was shipped from Helsinki to Tampere.")
format('Paketti lähetettiin {$from:localFrom} {$to:localTo}.', {
  from: 'Helsinki',
  to: 'Tampere'
});
// "Paketti lähetettiin Helsingistä Tampereelle."
```

Variables without `:case` (like `{$code}`) are inserted unchanged.

### Inline JavaScript / TypeScript Strings (`t`)

When you prefer building strings directly in code instead of separate template strings, wrap each value as `[value, caseName]` inside `` t`...` ``:

```typescript
import { t } from 'taivuta';

const user = 'Matti Niemi';
const city = 'Rovaniemi';

// Action prompt ("Send a message to Matti Niemi!")
t`Lähetä viesti ${[user, 'allative']}!`;
// "Lähetä viesti Matti Niemelle!"

// Travel postcard ("Greetings from Rovaniemi!")
t`Terveisiä ${[city, 'localFrom']}!`;
// "Terveisiä Rovaniemeltä!"
```

### Passing Hints When Context Helps (`role`)

Multi-word full names (`Matti Niemi`) and cities (`Helsinki`, `Tampere`) are usually recognized automatically. When an isolated word could be a first name, surname, or place, pass what you know with `{ role }`—or `{$var:case:role}` inside `format()`:

```typescript
import { inflect, format } from 'taivuta';

// The same word can inflect differently as a first name vs. a family name
inflect('Tuuli', 'genitive', { role: 'givenName' }); // "Tuulin" ("Tuuli's", first name)
inflect('Tuuli', 'genitive', { role: 'surname' });   // "Tuulen" ("Tuuli's", surname)

// Inline role hints in templates when your app already knows the field type
format('{$n:genitive:givenName} / {$n:genitive:surname}', { n: 'Tuuli' });
// "Tuulin / Tuulen"
```

### Optional User Preferences (Zero Setup Needed by Default)

For most apps, `taivuta`'s default inflections work out of the box with zero configuration. If a user prefers an alternative pronunciation or spelling of their name (such as *Satulle* instead of the default *Sadulle* for *"to Satu"*), pass their stored preference:

```typescript
import { format } from 'taivuta';

// Override default inflection for a recipient ("Send a message to Satu!")
format('Lähetä viesti {$user:allative}!', { user: 'Satu' }, {
  preferences: { user: 'no-gradation' }
});
// "Lähetä viesti Satulle!"
```

See the [Preferences & Disambiguation Guide](preferences-guide.md) to let users pick their preferred form during onboarding.

---

## 4. Three Things Worth Knowing Up Front

1. **Output strings may transform inputs — always encode after inflecting**: Because Finnish grammar modifies word endings, `taivuta` may remove, change, or insert characters (`Erkki` → `Erkin` drops a `k`, `Kaj` → `Kaj’n` adds an apostrophe, `KELA` → `KELA:lle` adds a colon). Do not assume the original input appears verbatim inside the output, and always apply HTML escaping or URL validation **after** calling `taivuta`.
2. **Context matters**: The more context your app passes, the better `taivuta` inflects. A full name like `'Matti Niemi'` or an explicit `{ role }` hint (`'givenName'`, `'surname'`, `'person'`, `'place'`) removes guesswork on words that have multiple roles.
3. **Built-in safety limits**: In everyday usage, you are unlikely to ever hit any restriction—`taivuta`'s built-in limits and safe fallbacks only kick in on truly unreasonable inputs (such as million-character strings or malformed non-string values); see the [Security Policy](../SECURITY.md) for details.

---

## 5. Next Steps

- **Need more grammatical roles or edge-case guarantees?** Read the [User Guide](user-guide.md) to go beyond the 5 starter cases, pick a focused subpath in [Which Import Should I Use?](user-guide.md#which-import-should-i-use), and avoid surprises with acronyms or edge-case inputs.
- **Want users to choose how their own name inflects?** Read the [Preferences & Disambiguation Guide](preferences-guide.md) when building signup or profile settings so users with ambiguous names (*Satu*, *Lucas*) can pick and save their preferred form.
- **Looking up exact signatures or types in your editor?** Browse the [API Reference](api/README.md) whenever you want the full TypeScript contract for any subpath.
