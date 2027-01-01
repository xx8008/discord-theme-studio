export type LineEnding = '\r\n' | '\n';

export type MetadataKey =
  | 'name'
  | 'version'
  | 'description'
  | 'author'
  | 'invite'
  | 'source'
  | 'website';

export const METADATA_KEYS: readonly MetadataKey[] = [
  'name',
  'version',
  'description',
  'author',
  'invite',
  'source',
  'website',
] as const;

export interface ThemeMetadata {
  name?: string;
  version?: string;
  description?: string;
  author?: string;
  invite?: string;
  source?: string;
  website?: string;
  /** Any extra non-standard @tag fields present in the JSDoc block */
  extras: Record<string, string>;
  /** Whether a leading JSDoc /** ... *\/ header block was found */
  hasHeader: boolean;
}

export type QuoteStyle = 'double' | 'single' | 'none';

export interface ThemeImport {
  /** Stable identifier for UI list keys (derived from index + url) */
  id: string;
  /** Exact URL extracted from url(...) or string literal */
  url: string;
  /** Exact quote style used in the original @import */
  quoteStyle: QuoteStyle;
  /** Whether wrapped in url(...) vs bare string @import "..." */
  wrappedInUrl: boolean;
  /** Optional media query or layer suffix after url(...) */
  suffix: string;
  /** Preserved same-line trailing comment text (inner text without delimiters) */
  inlineComment?: string;
  /** Whitespace between semicolon and trailing comment (e.g. " " or "") */
  inlineCommentBefore?: string;
  /** True if currently commented out (disabled) */
  disabled: boolean;
  /** Whether this is a Google Fonts import */
  isGoogleFont: boolean;
}

export type ColorFormat = 'hex' | 'rgb' | 'rgba' | 'hsl' | 'hsla';

export type InferredValueType =
  | 'color'
  | 'image'
  | 'gradient'
  | 'length'
  | 'opacity'
  | 'keyword'
  | 'font'
  | 'unknown';

export type KeywordCategory = 'background-size' | 'background-position' | 'background-repeat';

export interface InferredValue {
  type: InferredValueType;
  raw: string;
  colorFormat?: ColorFormat;
  /** Extracted unquoted image URL or data URI */
  imageUrl?: string;
  imageQuoteStyle?: QuoteStyle;
  isDataUri?: boolean;
  /** Numeric value for length or opacity */
  number?: number;
  /** Unit suffix for length (e.g. "px", "rem", "%") */
  unit?: string;
  /** True if decimal omitted leading zero (e.g. ".5") */
  leadingDot?: boolean;
  /** Canonical lowercase keyword for keyword dropdown matching */
  keyword?: string;
  keywordCategory?: KeywordCategory;
  /** Primary font name for font stacks */
  primaryFont?: string;
  fontFallbacks?: string[];
}

export type SemanticSlot =
  | 'accent.primary'
  | 'accent.secondary'
  | 'font.primary'
  | 'home.image'
  | 'home.size'
  | 'bg.image'
  | 'bg.color'
  | 'bg.position'
  | 'bg.size'
  | 'bg.repeat'
  | 'bg.blur'
  | 'bg.opacity'
  | 'code.background'
  | 'code.header';

export type DiscordRegionId =
  | 'titlebar'
  | 'home-button'
  | 'guilds'
  | 'channels'
  | 'user-panel'
  | 'channel-header'
  | 'chat'
  | 'code-blocks'
  | 'chat-input'
  | 'members'
  | 'scrollbars'
  | 'popouts'
  | 'modals'
  | 'tooltips'
  | 'typography'
  | 'background';

export interface ThemeVariable {
  /** Exact property name as written in CSS (e.g. --themeColor1) */
  name: string;
  /** Exact property value as written in CSS */
  value: string;
  /** Selector of the rule containing this variable (typically ":root") */
  selector: string;
  /** Auto-inferred control type and parsed metadata */
  inferred: InferredValue;
  /** Semantic preview slot if matched via alias map */
  semanticSlot?: SemanticSlot;
  /** Associated UI region for grouping */
  region?: DiscordRegionId;
  /** Same-line trailing explanatory comment text, if any */
  inlineComment?: string;
  /** Whether the original declaration had !important */
  important: boolean;
  /** Occurrence index for duplicate declarations across selectors */
  occurrenceIndex: number;
}

export interface OverrideDeclaration {
  selector: string;
  prop: string;
  value: string;
  important: boolean;
  inlineComment?: string;
  inferred: InferredValue;
}

export interface ParseWarning {
  line?: number;
  column?: number;
  message: string;
}

export interface ParsedTheme {
  source: string;
  lineEnding: LineEnding;
  hasTrailingNewline: boolean;
  metadata: ThemeMetadata;
  imports: ThemeImport[];
  variables: ThemeVariable[];
  overrides: OverrideDeclaration[];
  warnings: ParseWarning[];
}
