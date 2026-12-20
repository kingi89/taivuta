/**
 * Template engine and tagged template literal helper for Finnish nominal inflection.
 *
 * Provides factory createTemplateEngine() for composing natural Finnish text
 * with inline inflections.
 *
 * @packageDocumentation
 */

import type {
  CaseName,
  GeneralPreference,
  InflectOptions
} from '../cases/types.ts';

/**
 * Format variables mapping for template interpolation.
 */
export type FormatValues = Record<string, string | number | undefined | null>;

/**
 * Configuration options for template string formatting.
 */
export interface FormatOptions {
  /**
   * Optional map of variable names to their person or place inflection preferences.
   *
   * @example
   * ```typescript
   * format("Soita {$user:allative}!", { user: "Satu" }, {
   *   preferences: { user: "no-gradation" }
   * });
   * // "Soita Satulle!"
   *
   * format("Asun {$city:local}.", { city: "Tampere" }, {
   *   preferences: { city: { localCase: "in" } }
   * });
   * // "Asun Tampereessa."
   * ```
   */
  readonly preferences?: Record<string, GeneralPreference>;
}

/**
 * Function signature for proper noun inflection in template engines.
 */
export type InflectorFn<C extends string = string, O = unknown> = (
  name: string,
  targetCase: C,
  options?: O
) => string;

/**
 * Type of template literal arguments supported by the tagged template `t`.
 */
export type TaggedTemplateArg =
  | string
  | number
  | null
  | undefined
  | [string, CaseName]
  | [string, CaseName, InflectOptions];

/**
 * An instantiated template engine providing format() and tagged template t`` functions.
 */
export interface TemplateEngine {
  /**
   * Interpolates variables into a template string, inflecting them into requested cases.
   *
   * Expression syntax: `{$variable:case[:role]}`
   *
   * @param template - The template string containing expressions like `{$user:genitive}`.
   * @param values - Key-value map of variable values.
   * @param options - Optional formatting options, such as nameholder preferences.
   * @returns The formatted and inflected string.
   */
  readonly format: (template: string, values: FormatValues, options?: FormatOptions) => string;

  /**
   * Tagged template literal helper for inline Finnish name inflection.
   *
   * @param strings - The template string parts.
   * @param values - Interleaved values, strings, numbers, or inflection tuples.
   * @returns The composed and inflected string.
   */
  readonly t: (
    strings: TemplateStringsArray,
    ...values: readonly TaggedTemplateArg[]
  ) => string;
}

interface InterpolationContext<C extends string, O> {
  readonly values: FormatValues;
  readonly inflect: InflectorFn<C, O>;
  readonly options?: FormatOptions;
}

function resolvePreference(
  options: FormatOptions | undefined,
  key: string
): GeneralPreference | undefined {
  if (!options || !Object.hasOwn(options, 'preferences')) {
    return undefined;
  }
  const prefs = options.preferences;
  if (prefs && typeof prefs === 'object' && Object.hasOwn(prefs, key)) {
    return prefs[key];
  }
  return undefined;
}

function toTemplateString(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return null;
}

function formatTaggedArg<C extends string, O>(
  val: unknown,
  inflect: InflectorFn<C, O>
): string {
  if (Array.isArray(val)) {
    const name = toTemplateString(val[0]);
    return name === null ? '' : inflect(name, val[1] as C, val[2] as O);
  }
  return toTemplateString(val) ?? '';
}

function interpolateMatch<C extends string, O>(
  token: string,
  context: InterpolationContext<C, O>
): string {
  const parts = token.slice(2, -1).split(':');
  const key = parts[0];
  if (!key || !Object.hasOwn(context.values, key)) {
    return '';
  }

  const strVal = toTemplateString(context.values[key]);
  if (strVal === null) {
    return '';
  }

  const caseName = parts[1];
  if (!caseName) {
    return strVal;
  }

  const role = parts[2];
  const preference = resolvePreference(context.options, key);
  const options: Record<string, unknown> = role ? { role } : {};
  if (preference !== undefined) {
    options.preference = preference;
  }
  return context.inflect(strVal, caseName as C, options as unknown as O);
}

/**
 * Creates an isolated template engine bound to the specified inflection function.
 *
 * @param inflect - The inflection function to use (e.g. universal inflect, inflectPerson, or inflectPlace).
 * @returns An object containing `format()` and tagged template `t`` functions.
 *
 * @example
 * ```ts
 * import { createTemplateEngine } from 'taivuta/template';
 * import { inflectPerson } from 'taivuta/person';
 *
 * const { format, t } = createTemplateEngine(inflectPerson);
 * format("Onnea {$name:allative}!", { name: "Matti" }); // "Onnea Matille!"
 * ```
 */
export function createTemplateEngine<C extends string = string, O = unknown>(
  inflect: InflectorFn<C, O>
): TemplateEngine {
  const safeInflect: InflectorFn<C, O> = typeof inflect === 'function'
    ? inflect
    : (name: string): string => (typeof name === 'string' ? name : '');

  function format(template: string, values: FormatValues, options?: FormatOptions): string {
    if (typeof template !== 'string' || !template) {
      return '';
    }

    const safeValues: FormatValues = values && typeof values === 'object' ? values : {};
    const safeOptions: FormatOptions | undefined =
      options && typeof options === 'object' ? options : undefined;
    const context: InterpolationContext<C, O> = {
      values: safeValues,
      inflect: safeInflect,
      options: safeOptions
    };
    return template.replace(/\{\$[a-zA-Z0-9_]+(?::[a-zA-Z0-9_]+)?(?::[a-zA-Z0-9_]+)?\}/g, (token) => {
      return interpolateMatch(token, context);
    });
  }

  function t(
    strings: TemplateStringsArray,
    ...values: readonly TaggedTemplateArg[]
  ): string {
    if (!Array.isArray(strings)) {
      return '';
    }
    let result = '';

    for (let i = 0; i < strings.length; i++) {
      const part = strings[i];
      result += typeof part === 'string' ? part : '';
      if (i < values.length) {
        result += formatTaggedArg(values[i], safeInflect);
      }
    }

    return result;
  }

  return { format, t };
}
