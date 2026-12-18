"use client";

import { useMemo, useState, type ReactNode } from "react";
import { CopyButton } from "@/shared/components";
import { cn } from "@/shared/utils/cn";

interface CodeBlockProps {
  filename?: string;
  copyText: string;
  children: ReactNode;
  collapsible?: boolean;
  collapsedLines?: number;
  className?: string;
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

const TOKEN_COLORS: Record<TokenKind, string> = {
  plain: "text-slate-100",
  comment: "text-slate-500 italic",
  string: "text-emerald-300",
  keyword: "text-sky-300",
  literal: "text-rose-300",
  number: "text-orange-300",
  tag: "text-cyan-300",
  property: "text-blue-200",
  function: "text-amber-300",
  operator: "text-slate-200",
  punctuation: "text-slate-300",
};

const TOKEN_RULES: Array<{ kind: TokenKind; regex: RegExp }> = [
  { kind: "comment", regex: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/y },
  { kind: "string", regex: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/y },
  {
    kind: "keyword",
    regex:
      /\b(?:import|from|export|default|function|return|const|let|var|if|else|for|while|switch|case|break|continue|new|class|extends|interface|type|enum|as|async|await|try|catch|finally|throw|in|of|typeof|instanceof)\b/y,
  },
  { kind: "literal", regex: /\b(?:true|false|null|undefined)\b/y },
  { kind: "number", regex: /\b\d+(?:\.\d+)?\b/y },
  { kind: "tag", regex: /<\/?[A-Za-z][\w.-]*/y },
  { kind: "function", regex: /\b[A-Za-z_$][\w$]*(?=\()/y },
  { kind: "property", regex: /\b[A-Za-z_$][\w$-]*(?==)/y },
  { kind: "operator", regex: /=>|===|!==|==|!=|<=|>=|\+\+|--|&&|\|\||[=+\-*/%<>!&|^~?:]/y },
  { kind: "punctuation", regex: /[{}[\]().,;]/y },
];

function tokenizeCode(code: string): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;

  while (cursor < code.length) {
    let matched = false;

    for (const rule of TOKEN_RULES) {
      rule.regex.lastIndex = cursor;
      const match = rule.regex.exec(code);
      if (match?.index === cursor) {
        tokens.push({ kind: rule.kind, value: match[0] });
        cursor += match[0].length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      tokens.push({ kind: "plain", value: code[cursor] ?? "" });
      cursor += 1;
    }
  }

  return tokens;
}

export function CodeBlock({
  filename,
  copyText,
  children,
  collapsible = true,
  collapsedLines = 22,
  className,
}: CodeBlockProps) {
  const rawCode = typeof children === "string" ? children : copyText;
  const lineCount = useMemo(() => rawCode.split("\n").length, [rawCode]);
  const isCollapsible = collapsible && lineCount > collapsedLines;
  const [expanded, setExpanded] = useState(false);
  const tokens = useMemo(() => tokenizeCode(rawCode), [rawCode]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-white/10 bg-[#0f172a]",
        className,
      )}
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
        {filename && (
          <span className="text-xs font-medium text-slate-400">
            {filename}
            {isCollapsible && (
              <span className="ml-2 text-[11px] text-slate-500">
                ({lineCount} lines)
              </span>
            )}
          </span>
        )}
        <CopyButton
          text={copyText}
          variant="labeled"
          label="Copy code"
          copiedLabel="Copied!"
          iconSize={14}
          className="ml-auto gap-1.5 text-xs text-slate-400 hover:text-white"
          copiedClassName="text-green-400"
        />
      </div>
      <div
        className={cn(
          "relative p-6 overflow-x-auto",
          isCollapsible && !expanded && "max-h-72 overflow-y-hidden",
        )}
      >
        <pre className="font-mono text-sm leading-relaxed">
          {tokens.map((token, index) => (
            <span key={`${token.kind}-${index}`} className={TOKEN_COLORS[token.kind]}>
              {token.value}
            </span>
          ))}
        </pre>
        {isCollapsible && !expanded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/85 to-transparent" />
        )}
      </div>
      {isCollapsible && (
        <div className="flex justify-center border-t border-white/10 bg-[#0f172a]/95 px-4 py-2.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <span>{expanded ? "Show less" : `Show more (${lineCount} lines)`}</span>
            <svg
              className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")}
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
          </button>
        </div>
      )}
    </div>
  );
}
