# Integration Recipes

Practical, copy-pasteable patterns for wiring `taivuta` into modern JavaScript and TypeScript stacks—no Finnish language knowledge required.

In Finnish UI copy, person names and city names change their endings depending on their role in the sentence (for example, *Erkki* → *Erkin* for `"Erkki's"`, *Tampere* → *Tampereelle* for `"to Tampere"`, *Helsinki* → *Helsinkiin* for `"to Helsinki"`). Pick cases by English intent using [Getting Started](getting-started.md#2-pick-a-case-by-english-intent), and always follow one rule: **inflect into plain text first, then let your framework or escaper encode for HTML or URLs** (see [Security Policy](../SECURITY.md)).

---

## 1. React & JSX (React 19 / Next.js / Vite)

React escapes JSX text nodes automatically, so `taivuta` fits right inside components with zero extra escaping. Use `t` for inline sentences or `inflect()` for individual values:

```tsx
import { inflect, t, type PersonPreference } from 'taivuta';

interface OrderBannerProps {
  user: {
    name: string;
    namePreference?: PersonPreference; // optional choice from taivuta/preferences
  };
  city: string;
}

export function OrderBanner({ user, city }: OrderBannerProps) {
  return (
    <section>
      {/* "Erkki's orders" */}
      <h2>{t`${[user.name, 'genitive', { preference: user.namePreference }]} tilaukset`}</h2>

      {/* "Delivery to Tampere" / "Delivery to Helsinki" */}
      <p>{t`Toimitus ${[city, 'localTo']}`}</p>

      {/* "Send a message to Satu" */}
      <button type="button">
        Lähetä viesti {inflect(user.name, 'allative', { preference: user.namePreference })}
      </button>
    </section>
  );
}
```

> **Safety note:** JSX text interpolation (`{inflect(...)}`, ``{t`...`}``) encodes HTML after inflection automatically. Do **not** pass inflected strings into `dangerouslySetInnerHTML`, and never inflect `href` URLs.

---

## 2. `i18next` & `react-i18next` Custom Formatter

For international teams, registering a custom `i18next` formatter keeps your component code completely locale-agnostic: Finnish translators pick the right ending inside `fi.json`, while `en.json` uses plain placeholders.

### Step 1: Write the Locale-Safe Formatter Helper

This helper leaves non-Finnish locales and non-string values untouched, and applies `inflect()` only for Finnish (`fi`, `fi-FI`):

```typescript
import {
  inflect,
  type CaseName,
  type GeneralPreference,
  type InflectOptions
} from 'taivuta';

export interface TaivutaFormatOptions {
  case?: CaseName;
  role?: InflectOptions['role'];
  preference?: GeneralPreference;
}

export function formatWithTaivuta(
  value: unknown,
  lng: string | undefined,
  options?: TaivutaFormatOptions
): string {
  if (typeof value !== 'string') {
    return String(value ?? '');
  }
  if (!lng?.toLowerCase().startsWith('fi') || !options?.case) {
    return value;
  }
  return inflect(value, options.case, {
    role: options.role,
    preference: options.preference
  });
}

formatWithTaivuta('Tampere', 'fi', { case: 'localTo' });     // "Tampereelle" ("to Tampere")
formatWithTaivuta('Helsinki', 'fi-FI', { case: 'localTo' }); // "Helsinkiin" ("to Helsinki")
formatWithTaivuta('Erkki', 'fi', { case: 'genitive' });      // "Erkin" ("Erkki's")
formatWithTaivuta('Tampere', 'en', { case: 'localTo' });     // "Tampere" (unchanged)
```

### Step 2: Register with the Current `i18next` Formatter API

Register `formatWithTaivuta` using `i18next.services.formatter?.add(...)` (the current Formatter API; replaces legacy `interpolation.format`):

```ts ignore
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { formatWithTaivuta } from './formatWithTaivuta';

await i18next.use(initReactI18next).init({
  lng: 'fi',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false // React escapes interpolated JSX text automatically
  },
  resources: { /* load fi.json / en.json */ }
});

i18next.services.formatter?.add('taivuta', formatWithTaivuta);
```

### Step 3: Put Case Hints Only in `fi.json`

Use standard `i18next` option syntax `{{value, taivuta(case: localTo)}}` (separate multiple options with semicolons, e.g. `taivuta(case: genitive; role: surname)`):

```json
// fi.json
{
  "welcomeCity": "Tervetuloa {{city, taivuta(case: localTo)}}!",
  "userProfile": "{{name, taivuta(case: genitive)}} profiili"
}
```

```json
// en.json
{
  "welcomeCity": "Welcome to {{city}}!",
  "userProfile": "{{name}}'s profile"
}
```

### Step 4: Call `t()` Normally in Components

```tsx
import { useTranslation } from 'react-i18next';
import type { PersonPreference } from 'taivuta';

interface HeaderProps {
  city: string;
  user: { name: string; namePreference?: PersonPreference };
}

export function Header({ city, user }: HeaderProps) {
  const { t } = useTranslation();

  return (
    <header>
      {/* fi: "Tervetuloa Tampereelle!" | en: "Welcome to Tampere!" */}
      <h1>{t('welcomeCity', { city })}</h1>

      {/* Optional per-user preference forwarded via formatParams */}
      <a href="/profile">
        {t('userProfile', {
          name: user.name,
          formatParams: user.namePreference
            ? { name: { preference: user.namePreference } }
            : undefined
        })}
      </a>
    </header>
  );
}
```

---

## 3. Transactional HTML Emails (Node.js — Resend, Nodemailer, Postmark, SES)

When building raw HTML strings in Node.js (outside a JSX renderer), always **inflect plain text first, validate URLs separately, and HTML-escape every inserted value last**:

```typescript
import { format, type GeneralPreference } from 'taivuta';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ShippingEmailInput {
  recipientName: string;
  destinationCity: string;
  trackingUrl: string;
  namePreference?: GeneralPreference;
}

export function buildShippingEmail(input: ShippingEmailInput): {
  subject: string;
  text: string;
  html: string;
} {
  const parsedUrl = new URL(input.trackingUrl);
  if (parsedUrl.protocol !== 'https:') {
    throw new Error('Tracking URL must use https:');
  }
  const safeUrl = parsedUrl.toString();

  // 1. Inflect into plain Unicode text first ("Erkki's order is on its way to Tampere")
  const headline = format(
    '{$name:genitive} tilaus matkalla {$city:localTo}',
    { name: input.recipientName, city: input.destinationCity },
    input.namePreference ? { preferences: { name: input.namePreference } } : undefined
  );

  // 2. Escape after inflection when building HTML (plain-text body stays unescaped)
  return {
    subject: headline,
    text: `${headline}\nSeuraa lähetystä: ${safeUrl}`,
    html: `<p>${escapeHtml(headline)}</p><p><a href="${escapeHtml(safeUrl)}">Seuraa lähetystä</a></p>`
  };
}

const email = buildShippingEmail({
  recipientName: 'Erkki',
  destinationCity: 'Tampere',
  trackingUrl: 'https://example.com/track/123'
});
email.subject; // "Erkin tilaus matkalla Tampereelle"

const unsafeEmail = buildShippingEmail({
  recipientName: '<script>',
  destinationCity: 'Helsinki',
  trackingUrl: 'https://example.com/track/456'
});
unsafeEmail.html.includes('&lt;script&gt;:n tilaus matkalla Helsinkiin'); // true
unsafeEmail.html.includes('<script>'); // false
```

If you render emails with a JSX tool such as React Email, text nodes are escaped automatically just like in Section 1. If you use raw HTML templates (Handlebars, EJS, or string literals), always run your HTML escaper *after* calling `taivuta`.
