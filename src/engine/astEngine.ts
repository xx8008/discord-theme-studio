import {
  comment as postcssComment,
  decl as createDecl,
  rule as createRule,
  type Comment,
  type Declaration,
  type Node,
  type Root,
  type Rule,
} from 'postcss';
import safeParse from 'postcss-safe-parser';
import { resolveSemanticAlias } from './aliases';
import { inferValueType } from './inference';
import { detectLineEnding, hasTrailingNewline, isSameLineGap } from './lineEndings';
import { parseImports } from './imports';
import { parseMetadata, reconstructCommentInner } from './metadata';
import { findTokenDefinition } from './tokens';
import type {
  OverrideDeclaration,
  ParsedTheme,
  ParseWarning,
  ThemeVariable,
} from './types';

export interface ThemeAstHandle {
  root: Root;
  source: string;
  lineEnding: '\r\n' | '\n';
  hasTrailingNewline: boolean;
  warnings: ParseWarning[];
}

/**
 * Parses a `.theme.css` string using `postcss-safe-parser`.
 * Never throws on incomplete or live-typed CSS; collects non-fatal warnings instead.
 */
export function parseThemeAst(source: string): ThemeAstHandle {
  const lineEnding = detectLineEnding(source);
  const trailingNewline = hasTrailingNewline(source);
  const warnings: ParseWarning[] = [];

  const parsed = safeParse(source);
  const root: Root = parsed.type === 'root' ? parsed : (parsed.first as Root);

  // Detect obvious unclosed braces/comments without failing the parse
  let braceDepth = 0;
  let inComment = false;
  let inString: '"' | "'" | null = null;
  let line = 1;
  let col = 1;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (ch === '\n') {
      line++;
      col = 1;
      continue;
    }

    if (inComment) {
      if (ch === '*' && next === '/') {
        inComment = false;
        i++;
        col += 2;
        continue;
      }
      col++;
      continue;
    }

    if (inString) {
      if (ch === '\\') {
        i++;
        col += 2;
        continue;
      }
      if (ch === inString) {
        inString = null;
      }
      col++;
      continue;
    }

    if (ch === '/' && next === '*') {
      inComment = true;
      i++;
      col += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
    } else if (ch === '{') {
      braceDepth++;
    } else if (ch === '}') {
      braceDepth--;
      if (braceDepth < 0) {
        warnings.push({ line, column: col, message: 'Unexpected closing brace `}`.' });
        braceDepth = 0;
      }
    }
    col++;
  }

  if (inComment) {
    warnings.push({ line, column: col, message: 'Unclosed block comment `/*`.' });
  }
  if (inString) {
    warnings.push({ line, column: col, message: `Unclosed string literal (${inString}).` });
  }
  if (braceDepth > 0) {
    warnings.push({ line, column: col, message: `Missing ${braceDepth} closing brace(s) \`}\`.` });
  }

  return {
    root,
    source,
    lineEnding,
    hasTrailingNewline: trailingNewline,
    warnings,
  };
}

/**
 * Serializes the PostCSS AST back to exact CSS text without formatting,
 * preserving `*//*`, CRLF/LF, trailing whitespace, quote styles, and EOF newline behavior.
 */
export function serializeThemeAst(handle: ThemeAstHandle): string {
  return handle.root.toString();
}

/**
 * Checks whether a Rule selector targets the root variable scope (`:root`, `.theme-dark`, etc.).
 */
function isRootVariableSelector(selector: string): boolean {
  const normalized = selector.replace(/\s+/g, ' ').trim().toLowerCase();
  return (
    normalized === ':root' ||
    normalized === '.theme-dark' ||
    normalized === '.theme-light' ||
    normalized === '.visual-refresh' ||
    normalized.split(',').some((part) => part.trim() === ':root')
  );
}

/**
 * Returns a same-line trailing comment immediately after a Declaration node, if any.
 * Never returns a separate-line section header comment such as `/* COLORS *\/`.
 */
function getDeclTrailingComment(rule: Rule, decl: Declaration): Comment | undefined {
  const nodes = rule.nodes ?? [];
  const idx = nodes.indexOf(decl);
  if (idx === -1) return undefined;
  const next = nodes[idx + 1];
  if (!next || next.type !== 'comment') return undefined;
  if (isSameLineGap(next.raws.before)) {
    return next;
  }
  return undefined;
}

/**
 * Extracts metadata, imports, auto-discovered `:root` / custom variables,
 * and non-variable override declarations into a clean UI-ready snapshot.
 */
export function extractParsedTheme(handle: ThemeAstHandle): ParsedTheme {
  const variables: ThemeVariable[] = [];
  const overrides: OverrideDeclaration[] = [];
  const occurrenceCounts = new Map<string, number>();

  handle.root.walkRules((rule) => {
    const isRootScope = isRootVariableSelector(rule.selector);
    rule.each((node: Node) => {
      if (node.type !== 'decl') return;
      const decl = node as Declaration;
      const inlineNode = getDeclTrailingComment(rule, decl);
      const inlineComment = inlineNode ? reconstructCommentInner(inlineNode).trim() : undefined;

      if (decl.prop.startsWith('--') && isRootScope) {
        const key = `${rule.selector}::${decl.prop}`;
        const occ = occurrenceCounts.get(key) ?? 0;
        occurrenceCounts.set(key, occ + 1);

        const alias = resolveSemanticAlias(decl.prop);
        const tokenDef = findTokenDefinition(decl.prop);
        variables.push({
          name: decl.prop,
          value: decl.value,
          selector: rule.selector,
          inferred: inferValueType(decl.value, decl.prop),
          semanticSlot: alias?.slot,
          region: alias?.region ?? tokenDef?.region,
          inlineComment,
          important: !!decl.important,
          occurrenceIndex: occ,
        });
      } else if (!isRootScope || !decl.prop.startsWith('--')) {
        overrides.push({
          selector: rule.selector,
          prop: decl.prop,
          value: decl.value,
          important: !!decl.important,
          inlineComment,
          inferred: inferValueType(decl.value, decl.prop),
        });
      }
    });
  });

  return {
    source: serializeThemeAst(handle),
    lineEnding: handle.lineEnding,
    hasTrailingNewline: handle.hasTrailingNewline,
    metadata: parseMetadata(handle.root),
    imports: parseImports(handle.root),
    variables,
    overrides,
    warnings: handle.warnings,
  };
}

/**
 * Convenience one-shot parser for read-only inspection.
 */
export function parseTheme(source: string): ParsedTheme {
  const handle = parseThemeAst(source);
  return extractParsedTheme(handle);
}

/**
 * Finds a matching Declaration node inside the AST.
 */
function findDeclaration(
  root: Root,
  selector: string,
  prop: string,
  occurrenceIndex = 0
): { rule: Rule; decl: Declaration } | null {
  const targetSel = selector.replace(/\s+/g, ' ').trim();
  let seen = 0;
  let found: { rule: Rule; decl: Declaration } | null = null;

  root.walkRules((rule) => {
    if (found) return;
    const ruleSel = rule.selector.replace(/\s+/g, ' ').trim();
    if (ruleSel !== targetSel) return;

    rule.each((node) => {
      if (found || node.type !== 'decl') return;
      const decl = node as Declaration;
      if (decl.prop === prop) {
        if (seen === occurrenceIndex) {
          found = { rule, decl };
        }
        seen++;
      }
    });
  });

  return found;
}

/**
 * Updates ONLY a declaration's value node in place, preserving all surrounding
 * formatting, indentation, `raws.between`, `!important`, and inline comments
 * (including zero-space `;/* comment *\/`).
 *
 * Returns `true` if updated, `false` if the declaration was not found.
 */
export function updateDeclarationValue(
  handle: ThemeAstHandle,
  prop: string,
  newValue: string,
  selector = ':root',
  occurrenceIndex = 0
): boolean {
  const match = findDeclaration(handle.root, selector, prop, occurrenceIndex);
  if (!match) return false;

  match.decl.value = newValue;
  return true;
}

/**
 * Updates an existing declaration in place, or inserts it into the target rule
 * (creating the rule block at the end of the stylesheet if it does not exist yet).
 */
export function upsertDeclaration(
  handle: ThemeAstHandle,
  selector: string,
  prop: string,
  value: string,
  options?: { important?: boolean; inlineComment?: string }
): void {
  const targetSel = selector.replace(/\s+/g, ' ').trim();
  const existing = findDeclaration(handle.root, selector, prop, 0);
  if (existing) {
    existing.decl.value = value;
    if (options?.important !== undefined) {
      existing.decl.important = options.important;
    }
    return;
  }

  const eol = handle.lineEnding;
  let targetRule: Rule | null = null;
  handle.root.walkRules((rule) => {
    if (targetRule) return;
    if (rule.selector.replace(/\s+/g, ' ').trim() === targetSel) {
      targetRule = rule;
    }
  });

  const newDecl = createDecl({
    prop,
    value,
    important: options?.important ?? false,
  });
  newDecl.raws.between = ': ';

  if (targetRule) {
    const rule = targetRule as Rule;
    // Match indentation of last existing declaration if present
    let indent = '  ';
    rule.each((n) => {
      if (n.type === 'decl' && n.raws.before) {
        const lineIndent = n.raws.before.split(/\r\n|\n/).pop();
        if (lineIndent !== undefined) indent = lineIndent;
      }
    });
    newDecl.raws.before = `${eol}${indent}`;
    // Ensure previous declaration has semicolon before appending a new one
    if (rule.last && rule.last.type === 'decl') {
      rule.raws.semicolon = true;
    }
    rule.append(newDecl);
    if (options?.inlineComment) {
      const c = createInlineComment(options.inlineComment);
      rule.append(c);
    }
    return;
  }

  // Create a new rule block appended at the end of the file
  const newRule = createRule({ selector });
  newRule.raws.before = handle.root.nodes && handle.root.nodes.length > 0 ? `${eol}${eol}` : '';
  newRule.raws.between = ' ';
  newRule.raws.after = eol;
  newRule.raws.semicolon = true;
  newDecl.raws.before = `${eol}  `;
  newRule.append(newDecl);
  if (options?.inlineComment) {
    newRule.append(createInlineComment(options.inlineComment));
  }
  handle.root.append(newRule);
}

/**
 * Deletes a CSS declaration completely (along with any same-line trailing comment,
 * while NEVER deleting separate-line section header comments like `/* COLORS *\/`).
 * Prunes the parent Rule node if it has zero declarations remaining.
 */
export function deleteDeclaration(
  handle: ThemeAstHandle,
  prop: string,
  selector = ':root',
  occurrenceIndex = 0
): boolean {
  const match = findDeclaration(handle.root, selector, prop, occurrenceIndex);
  if (!match) return false;

  const { rule, decl } = match;
  const trailingComment = getDeclTrailingComment(rule, decl);
  if (trailingComment) {
    trailingComment.remove();
  }
  decl.remove();

  // Prune empty ruleset if no declarations or nested rules/at-rules remain
  let hasContent = false;
  rule.each((child) => {
    if (child.type === 'decl' || child.type === 'rule' || child.type === 'atrule') {
      hasContent = true;
    }
  });
  if (!hasContent) {
    rule.remove();
  }

  return true;
}

function createInlineComment(text: string): Comment {
  const c = postcssComment({ text });
  c.raws.before = ' ';
  c.raws.left = '';
  c.raws.right = '';
  return c;
}
