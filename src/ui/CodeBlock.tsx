"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CodeBlockLanguage =
  | "typescript"
  | "tsx"
  | "javascript"
  | "jsx"
  | "json"
  | "bash"
  | "css"
  | "text"
  | (string & {});

export type CodeBlockSize = "sm" | "md" | "lg";

export interface CodeBlockProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  code?: string;
  children?: string;
  language?: CodeBlockLanguage;
  filename?: string;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  size?: CodeBlockSize;
  maxLines?: number;
  collapsible?: boolean;
  showCopyButton?: boolean;
  copyText?: string;
}

type TokenKind =
  | "plain"
  | "comment"
  | "string"
  | "keyword"
  | "literal"
  | "number"
  | "tag"
  | "property"
  | "function"
  | "operator"
  | "punctuation";

interface Token {
  kind: TokenKind;
  value: string;
}

// ─── Style Maps ───────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<
  CodeBlockSize,
  { header: string; code: string; lineNo: string; linePad: string }
> = {
  sm: {
    header: "px-3 py-1.5 text-[11px]",
    code: "text-xs leading-5",
    lineNo: "w-8 pr-3 text-[11px]",
    linePad: "px-3 py-0.5",
  },
  md: {
    header: "px-4 py-2 text-xs",
    code: "text-sm leading-6",
    lineNo: "w-10 pr-4 text-xs",
    linePad: "px-4 py-0.5",
  },
  lg: {
    header: "px-5 py-2.5 text-sm",
    code: "text-base leading-7",
    lineNo: "w-12 pr-4 text-sm",
    linePad: "px-5 py-0.5",
  },
};

const TOKEN_COLORS: Record<TokenKind, string> = {
  plain: "text-slate-800 dark:text-slate-200",
  comment: "italic text-slate-400 dark:text-slate-500",
  string: "text-emerald-700 dark:text-emerald-300",
  keyword: "font-medium text-sky-700 dark:text-sky-300",
  literal: "text-rose-600 dark:text-rose-300",
  number: "text-amber-700 dark:text-amber-300",
  tag: "text-cyan-700 dark:text-cyan-300",
  property: "text-indigo-700 dark:text-blue-200",
  function: "text-violet-700 dark:text-amber-300",
  operator: "text-slate-600 dark:text-slate-300",
  punctuation: "text-slate-500 dark:text-slate-400",
};

// ─── Tokenizer ────────────────────────────────────────────────────────────────

function buildTokenRules(
  language: CodeBlockLanguage,
): Array<{ kind: TokenKind; regex: RegExp }> {
  const normalized = language.toLowerCase();
  const isShell = normalized === "bash" || normalized === "sh" || normalized === "zsh";
  const isCss = normalized === "css";
  const isJson = normalized === "json";

  if (normalized === "text" || normalized === "plain") {
    return [];
  }

  const rules: Array<{ kind: TokenKind; regex: RegExp }> = [
    {
      kind: "comment",
      regex: isShell
        ? /#[^\n]*/y
        : /\/\*[\s\S]*?\*\/|\/\/[^\n]*/y,
    },
  ];

  if (isJson) {
    rules.push(
      { kind: "property", regex: /"(?:\\.|[^"\\])*"(?=\s*:)/y },
      { kind: "string", regex: /"(?:\\.|[^"\\])*"/y },
      { kind: "literal", regex: /\b(?:true|false|null)\b/y },
      { kind: "number", regex: /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/y },
      { kind: "punctuation", regex: /[{}[\]:,]/y },
    );
    return rules;
  }

  rules.push(
    {
      kind: "string",
      regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/y,
    },
    {
      kind: "keyword",
      regex: isShell
        ? /\b(?:export|echo|cd|npm|pnpm|npx|yarn|git|if|then|else|fi|for|do|done|exit|return|curl)\b/y
        : isCss
          ? /@[a-z-]+|\b(?:important|from|to|and|or|not|only|screen)\b/y
          : /\b(?:import|from|export|default|function|return|const|let|var|if|else|for|while|switch|case|break|continue|new|class|extends|interface|type|enum|as|async|await|try|catch|finally|throw|in|of|typeof|instanceof|satisfies)\b/y,
    },
    { kind: "literal", regex: /\b(?:true|false|null|undefined)\b/y },
    {
      kind: "number",
      regex: isCss
        ? /#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|ms|s)?\b/y
        : /\b\d+(?:\.\d+)?\b/y,
    },
    { kind: "tag", regex: /<\/?[A-Za-z][\w.-]*/y },
    { kind: "function", regex: /\b[A-Za-z_$][\w$]*(?=\()/y },
    {
      kind: "property",
      regex: isCss
        ? /[a-z-]+(?=\s*:)/y
        : /\b[A-Za-z_$][\w$-]*(?=\s*[=:])/y,
    },
    {
      kind: "operator",
      regex: /=>|===|!==|==|!=|<=|>=|\+\+|--|&&|\|\||[=+\-*/%<>!&|^~?:]/y,
    },
    { kind: "punctuation", regex: /[{}[\]().,;]/y },
  );

  return rules;
}

function tokenizeToLines(code: string, language: CodeBlockLanguage): Token[][] {
  const rules = buildTokenRules(language);
  const flatTokens: Token[] = [];

  if (rules.length === 0) {
    flatTokens.push({ kind: "plain", value: code });
  } else {
    let cursor = 0;
    while (cursor < code.length) {
      let matched = false;

      for (const rule of rules) {
        rule.regex.lastIndex = cursor;
        const match = rule.regex.exec(code);
        if (match?.index === cursor) {
          flatTokens.push({ kind: rule.kind, value: match[0] });
          cursor += match[0].length;
          matched = true;
          break;
        }
      }

      if (!matched) {
        flatTokens.push({ kind: "plain", value: code[cursor] ?? "" });
        cursor += 1;
      }
    }
  }

  const lines: Token[][] = [[]];
  for (const token of flatTokens) {
    const parts = token.value.split("\n");
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) {
        lines.push([]);
      }
      const segment = parts[i];
      if (segment) {
        lines[lines.length - 1]?.push({ kind: token.kind, value: segment });
      }
    }
  }

  return lines;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function CopyIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="5.5"
        y="5.5"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3.5 10.5H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5l3 3 6-6.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDownIcon({ rotated }: { rotated: boolean }) {
  return (
    <svg
      className={cn(
        "h-3.5 w-3.5 shrink-0 transition-transform",
        rotated && "rotate-180",
      )}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CodeBlock({
  code,
  children,
  language = "typescript",
  filename,
  showLineNumbers = false,
  highlightLines,
  size = "md",
  maxLines,
  collapsible = false,
  showCopyButton = true,
  copyText,
  className,
  ...props
}: CodeBlockProps) {
  const resolvedCode = code ?? (typeof children === "string" ? children : "");
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const lines = useMemo(
    () => tokenizeToLines(resolvedCode, language),
    [language, resolvedCode],
  );

  const highlightSet = useMemo(
    () => new Set(highlightLines ?? []),
    [highlightLines],
  );

  const collapseLimit =
    maxLines ?? (collapsible ? 15 : undefined);
  const canCollapse =
    collapseLimit !== undefined &&
    collapseLimit > 0 &&
    lines.length > collapseLimit;
  const isCollapsed = canCollapse && !expanded;
  const visibleLines = isCollapsed ? lines.slice(0, collapseLimit) : lines;

  const handleCopy = useCallback(async () => {
    const payload = copyText ?? resolvedCode;
    try {
      await navigator.clipboard?.writeText(payload);
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted environments
    }
  }, [copyText, resolvedCode]);

  const tokens = SIZE_CLASSES[size];
  const hasHeader = Boolean(filename || language || showCopyButton);

  return (
    <div
      {...props}
      className={cn(
        "relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-900 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-100",
        className,
      )}
    >
      {hasHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 border-b border-slate-200 bg-white dark:border-[#1f2937] dark:bg-[#161b22]",
            tokens.header,
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            {filename && (
              <span className="truncate font-mono font-medium text-slate-700 dark:text-slate-300">
                {filename}
              </span>
            )}
            {language && (
              <span className="shrink-0 rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-400">
                {language}
              </span>
            )}
          </div>

          {showCopyButton && (
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              aria-label={copied ? "Copied code" : "Copy code"}
              className={cn(
                "ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                copied
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-white",
              )}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto py-3">
        <pre className={cn("font-mono", tokens.code)}>
          <code>
            {visibleLines.map((lineTokens, idx) => {
              const lineNumber = idx + 1;
              const isHighlighted = highlightSet.has(lineNumber);

              return (
                <div
                  key={lineNumber}
                  data-line={lineNumber}
                  data-highlighted={isHighlighted ? "true" : undefined}
                  className={cn(
                    "flex min-w-full",
                    tokens.linePad,
                    isHighlighted &&
                      "border-l-2 border-primary bg-primary/10 dark:bg-primary/15",
                  )}
                >
                  {showLineNumbers && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "shrink-0 select-none text-right font-mono text-slate-400 dark:text-slate-600",
                        tokens.lineNo,
                      )}
                    >
                      {lineNumber}
                    </span>
                  )}
                  <span className="flex-1 whitespace-pre">
                    {lineTokens.length === 0
                      ? " "
                      : lineTokens.map((token, tokenIdx) => (
                          <span
                            key={`${lineNumber}-${tokenIdx}`}
                            className={TOKEN_COLORS[token.kind]}
                          >
                            {token.value}
                          </span>
                        ))}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>

      {canCollapse && (
        <div className="flex justify-center border-t border-slate-200 bg-white/90 px-4 py-2 dark:border-[#1f2937] dark:bg-[#161b22]">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:text-slate-300 dark:hover:bg-[#1f2937] dark:hover:text-white"
          >
            <span>
              {expanded ? "Show less" : `Show more (${lines.length} lines)`}
            </span>
            <ChevronDownIcon rotated={expanded} />
          </button>
        </div>
      )}
    </div>
  );
}
