/**
 * Grammatical case definitions and options for Finnish nominal inflection.
 *
 * @packageDocumentation
 */

/**
 * Standard Finnish grammatical cases supported by the library.
 *
 * For place names, prefer `PlaceLocalCase` (`'local'`, `'localFrom'`, `'localTo'`)
 * so Finnish cities and regions automatically select the idiomatic internal (`-ssa`) vs.
 * external (`-lla`) spatial ending.
 */
export type GrammaticalCase =
  | 'nominative' // base form / subject ("Matti", "Helsinki")
  | 'genitive' // -n: possessive ("Matti's" -> "Matin")
  | 'partitive' // -a / -ä / -ta / -tä: object of action ("Follow Matti" -> "Mattia")
  | 'inessive' // -ssa / -ssä: inside ("in Helsinki" -> "Helsingissä")
  | 'elative' // -sta / -stä: out of / about ("about Matti" -> "Matista", "from Helsinki" -> "Helsingistä")
  | 'illative' // -Vn / -seen / -iin: into ("into Helsinki" -> "Helsinkiin")
  | 'adessive' // -lla / -llä: on / at / possessing ("Matti has..." -> "Matilla", "at Tampere" -> "Tampereella")
  | 'ablative' // -lta / -ltä: from a person or "on"-place ("from Matti" -> "Matilta", "from Tampere" -> "Tampereelta")
  | 'allative' // -lle: recipient / to a person or "on"-place ("to Matti" -> "Matille", "to Tampere" -> "Tampereelle")
  | 'essive' // -na / -nä: role / capacity ("as Matti" -> "Mattina")
  | 'translative'; // -ksi: change / becoming ("renamed to Matti" -> "Matiksi")

/**
 * Classification of local case preference for place names:
 * - 'in': internal local cases (-ssa/-ssä, -sta/-stä, -seen/-Vn)
 * - 'on': external local cases (-lla/-llä, -lta/-ltä, -lle)
 */
export type LocalCaseType = 'in' | 'on';

/**
 * Smart spatial cases for place names that automatically resolve to the idiomatic
 * internal (`-ssa/-sta/-Vn`) or external (`-lla/-lta/-lle`) Finnish case for each place.
 */
export type PlaceLocalCase =
  | 'local' // in / at a place ("Helsingissä", "Tampereella") — inessive or adessive
  | 'localFrom' // coming / shipped from a place ("Helsingistä", "Tampereelta") — elative or ablative
  | 'localTo'; // going / delivered to a place ("Helsinkiin", "Tampereelle") — illative or allative

/**
 * All accepted case identifiers.
 */
export type CaseName = GrammaticalCase | PlaceLocalCase;

/**
 * Concrete morphological parameters for a person nameholder preference.
 */
export interface PersonPreferenceParams {
  /**
   * Explicitly control whether consonant gradation applies.
   * - `false`: Prevents consonant weakening (e.g. `Satu` -> `Satun`, `Sampo` -> `Sampon`).
   * - `true`: Forces consonant gradation (e.g. `Satu` -> `Sadun`, `Sampo` -> `Sammon`).
   */
  readonly gradation?: boolean;
  /**
   * Explicitly force or disable s-stem (-ksen/-kseen) declension for names ending in -s.
   * - `true`: Forces -ksen declension (e.g. `Lucas` -> `Lucaksen`).
   * - `false`: Forces vocalic -in declension (e.g. `Lucas` -> `Lucasin`).
   *
   * @deprecated Since v0.6.0. Use `sStemVariant` (`'kse'` | `'vieras'` | `'vocalic'`) instead. Will be removed in v0.7.0.
   */
  readonly sStem?: boolean;
  /**
   * Selects the declension paradigm for personal names ending in `-s`:
   * - `'kse'`: Finnish Kotus Type 39 s-stem (`-kse-`, e.g. `Tuomas` -> `Tuomaksen`, `Lucas` -> `Lucaksen`).
   * - `'vieras'`: Finnish Kotus Type 41 long-vowel stem (`-as/-äs` -> `-aa-/-ää-`, e.g. `Tuomas` -> `Tuomaan`, `Armas` -> `Armaan`).
   * - `'vocalic'`: Direct consonant linking vowel `-i-` (e.g. `Tuomas` -> `Tuomasin`, `Lucas` -> `Lucasin`).
   *
   * Takes precedence over deprecated `sStem` when both are provided.
   *
   * @example
   * ```ts
   * inflectPerson("Tuomas", "genitive", { sStemVariant: "kse" });     // "Tuomaksen"
   * inflectPerson("Tuomas", "genitive", { sStemVariant: "vieras" });  // "Tuomaan"
   * inflectPerson("Tuomas", "genitive", { sStemVariant: "vocalic" }); // "Tuomasin"
   * ```
   */
  readonly sStemVariant?: 'kse' | 'vieras' | 'vocalic';
  /**
   * Explicitly force or disable Kotus Type 32 (-ttare-/-ttäre-) declension for names ending in -tar/-tär.
   * - `true`: Forces Type 32 declension (e.g. `Ilmatar` -> `Ilmattaren`).
   * - `false`: Forces epenthetic -i- declension (e.g. `Ilmatar` -> `Ilmatarin`).
   */
  readonly tarStem?: boolean;
  /**
   * Controls stem vowel mutation for word-derived given names ending in -i.
   * - 'nominative': Retains stem vowel -i (e.g. `Tuuli` -> `Tuulin`, `Meri` -> `Merin`).
   * - 'inflected': Alternates stem vowel -i to -e (e.g. `Tuuli` -> `Tuulen`, `Meri` -> `Meren`).
   */
  readonly vocalicStemVariant?: 'nominative' | 'inflected';
  /**
   * Explicitly controls whether an abbreviation or all-caps name uses colon suffixation.
   * - `true`: Forces colon suffixation (e.g. `KELA` -> `KELA:lle`).
   * - `false`: Inflects directly as a word (e.g. `KELA` -> `KELAlle`).
   */
  readonly colon?: boolean;
  /**
   * Vowel harmony override for handles ending in digits or non-Latin characters.
   * - 'back': Forces back vowel harmony (e.g. `Agent007` as 'seiska' -> `Agent007:lla`).
   * - 'front': Forces front vowel harmony (e.g. `Agent007` as 'seitsemän' -> `Agent007:llä`).
   */
  readonly harmony?: 'front' | 'back';
}

/**
 * Concrete inflection parameters for a place name preference (future-ready).
 */
export interface PlacePreferenceParams {
  /**
   * Local case override ('in' for inessive/illative or 'on' for adessive/allative).
   */
  readonly localCase?: LocalCaseType;
}

/**
 * Union of all supported entity preference parameters.
 */
export type PreferenceParams = PersonPreferenceParams | PlacePreferenceParams;

/**
 * A discrete choice for an orthogonal ambiguity dimension.
 */
export interface DimensionChoice {
  /**
   * Stable identifier for this specific choice.
   */
  readonly id: string;
  /**
   * Human-readable label for UI selection.
   */
  readonly label: string;
  /**
   * Parameter overrides associated with this choice.
   */
  readonly params: Partial<PersonPreferenceParams>;
}

/**
 * An orthogonal dimension of morphological ambiguity for a name.
 */
export interface AmbiguityDimension {
  /**
   * Category key identifying the nature of ambiguity.
   */
  readonly key: 'gradation' | 's-stem' | 'tar-stem' | 'vocalic-variant' | 'acronym-colon' | 'vowel-harmony';
  /**
   * Descriptive title suitable for form section headers.
   */
  readonly title: string;
  /**
   * Optional explanatory context regarding Kotus recommendations.
   */
  readonly description?: string;
  /**
   * Available choices along this dimension.
   */
  readonly choices: readonly DimensionChoice[];
  /**
   * Default choice identifier adhering to standard Kotus guidelines.
   */
  readonly defaultChoiceId: string;
}

/**
 * A discrete, pre-composed preference option suitable for direct single-choice UI lists.
 */
export interface PreferenceOption<P = PersonPreferenceParams> {
  /**
   * Stable identifier for this preference (e.g. 'gradation', 'no-gradation', 's-stem', 'vocalic').
   */
  readonly id: string;
  /**
   * Human-readable label suitable for UI display (e.g. "Sadun, Sadulle", "Satun, Satulle").
   */
  readonly label: string;
  /**
   * Optional linguistic explanation or Kotus citation.
   */
  readonly description?: string;
  /**
   * Grammatical case samples demonstrating this preference in context.
   */
  readonly examples: {
    readonly genitive: string;
    readonly allative: string;
    readonly illative: string;
    readonly adessive?: string;
    readonly ablative?: string;
  };
  /**
   * Concrete morphological parameters applied when this option is selected.
   */
  readonly params: P;
  /**
   * Whether this option represents the Kotus default or statistical majority.
   */
  readonly isDefault?: boolean;
}

/**
 * Disambiguation detection result returned when inspecting a name for multiple valid declensions.
 */
export interface NameDisambiguation<P = PersonPreferenceParams> {
  /**
   * The analyzed proper noun or username.
   */
  readonly name: string;
  /**
   * Whether this name has multiple valid morphological declensions.
   */
  readonly isAmbiguous: boolean;
  /**
   * Orthogonal dimensions of ambiguity (useful for multi-step or multi-toggle forms).
   */
  readonly dimensions: readonly AmbiguityDimension[];
  /**
   * Pre-composed combination options ready for simple single-choice radio button lists.
   */
  readonly options: readonly PreferenceOption<P>[];
  /**
   * Default option identifier matching Kotus guidelines.
   */
  readonly defaultOptionId?: string;
}

/**
 * Supported individual preference representations for person names.
 */
export type PersonPreferenceInput =
  | string
  | PersonPreferenceParams
  | PreferenceOption<PersonPreferenceParams>;

/**
 * Single or multi-choice preference configuration for person names.
 */
export type PersonPreference =
  | PersonPreferenceInput
  | readonly PersonPreferenceInput[];

/**
 * Supported individual preference representations for generic entities.
 */
export type GeneralPreferenceInput =
  | string
  | PersonPreferenceParams
  | PlacePreferenceParams
  | PreferenceOption<PersonPreferenceParams>
  | PreferenceOption<PlacePreferenceParams>;

/**
 * Single or multi-choice preference configuration for generic entities.
 */
export type GeneralPreference =
  | GeneralPreferenceInput
  | readonly GeneralPreferenceInput[];

/**
 * Configuration options for person name inflection.
 */
export interface InflectPersonOptions extends PersonPreferenceParams {
  /**
   * The morphological role of the name.
   * - 'givenName': Inflected as a first/given name (resists single k/p/t gradation).
   * - 'surname': Inflected as a family name (e.g. -nen -> -sen).
   * - 'auto': Automatically determined by position and structure (default).
   */
  readonly role?: 'givenName' | 'surname' | 'auto';
  /**
   * Nameholder inflection preference option, option ID, array of preferences, or parameter bundle.
   * e.g. 'no-gradation', ['no-gradation', 'acronym'], or `{ gradation: false, colon: true }`.
   */
  readonly preference?: PersonPreference;
}

/**
 * Options controlling unified nominal inflection.
 */
export interface InflectOptions extends PersonPreferenceParams, PlacePreferenceParams {
  /**
   * The semantic entity or morphological role of the proper noun:
   * - 'person': Person name (given name, surname, compound).
   * - 'place': Toponym / geographic place name.
   * - 'givenName': Person name explicitly treated as a first/given name.
   * - 'surname': Person name explicitly treated as a family name.
   * - 'auto': Detects based on place dictionary, toponymic suffixes, or default nominal rules.
   * - `undefined` (omitted): Equivalent to `'auto'`, except when person- or place-specific options
   *   (such as `gradation`, `sStem`, or `localCase`) implicitly disambiguate the entity role.
   */
  readonly role?: 'person' | 'place' | 'givenName' | 'surname' | 'auto';
  /**
   * Nameholder or place preference option, option ID, array of preferences, or parameter bundle.
   */
  readonly preference?: GeneralPreference;
}

