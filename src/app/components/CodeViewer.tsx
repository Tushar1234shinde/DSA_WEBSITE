import { useEffect, useRef, useState } from "react";
import { Check, Copy, Maximize2, Minus, Plus } from "lucide-react";
import { getActiveCodeLine, getCodeSamples, type CodeLanguage } from "../data/educational";
import { type VisualizationStep } from "../data/visualization";

interface CodeViewerProps {
  algorithm: string;
  step: VisualizationStep | null;
  compact?: boolean;
}

function highlightLine(line: string) {
  const parts = line.split(/(\/\/.*|".*"|'[^']*'|\b(?:for|while|if|else|return|def|void|int|class|function|let|const|new|import|from|vector|swap)\b|\b\d+\b)/g);
  return parts.map((part, index) => {
    if (/^\/\//.test(part)) return <span key={index} className="text-emerald-500 dark:text-[#94A3B8]">{part}</span>;
    if (/^["']/.test(part)) return <span key={index} className="text-amber-600 dark:text-[#86EFAC]">{part}</span>;
    if (/^(for|while|if|else|return|def|void|int|class|function|let|const|new|import|from|vector|swap)$/.test(part)) return <span key={index} className="text-violet-600 dark:text-[#C084FC]">{part}</span>;
    if (/^\d+$/.test(part)) return <span key={index} className="text-cyan-600 dark:text-[#FDBA74]">{part}</span>;
    return <span key={index}>{part}</span>;
  });
}

export const CodeViewer = ({ algorithm, step, compact = false }: CodeViewerProps) => {
  const [language, setLanguage] = useState<CodeLanguage>(() =>
    (localStorage.getItem("dsa-code-language") as CodeLanguage) || "Pseudocode",
  );
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem("dsa-code-font-size")) || 12);
  const [expanded, setExpanded] = useState(!compact);
  const [copied, setCopied] = useState(false);
  const activeRef = useRef<HTMLDivElement>(null);
  const code = getCodeSamples(algorithm)[language];
  const activeLine = step ? getActiveCodeLine(algorithm, language, step) : null;

  useEffect(() => {
    localStorage.setItem("dsa-code-language", language);
    window.dispatchEvent(new CustomEvent("dsa-code-preference", { detail: { language } }));
  }, [language]);

  useEffect(() => {
    localStorage.setItem("dsa-code-font-size", String(fontSize));
    window.dispatchEvent(new CustomEvent("dsa-code-preference", { detail: { codeFontSize: fontSize } }));
  }, [fontSize]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeLine, language]);

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-[var(--border)] dark:bg-[#0B0B14]">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3 dark:border-[var(--border)]">
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {(["Pseudocode", "Java", "C++", "Python", "JavaScript"] as CodeLanguage[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLanguage(item)}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${language === item ? "bg-violet-600 text-white" : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[var(--surface-hover)]"}`}
            >
              {item}
            </button>
          ))}
        </div>
        <button type="button" aria-label="Decrease code font size" onClick={() => setFontSize((value) => Math.max(10, value - 1))} className="flex size-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><Minus className="size-3" /></button>
        <button type="button" aria-label="Increase code font size" onClick={() => setFontSize((value) => Math.min(18, value + 1))} className="flex size-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><Plus className="size-3" /></button>
        <button type="button" aria-label={expanded ? "Collapse code" : "Expand code"} onClick={() => setExpanded((value) => !value)} className="flex size-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><Maximize2 className="size-3" /></button>
        <button type="button" onClick={copyCode} className="flex h-8 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium dark:border-slate-700">
          {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {expanded && (
        <div className="max-h-[520px] overflow-auto bg-slate-50 font-mono dark:bg-[#0B0B14]" style={{ fontSize }}>
          {code.split("\n").map((line, index) => (
            <div
              key={`${language}-${index}`}
              ref={activeLine === index ? activeRef : undefined}
              className={`grid min-w-max grid-cols-[44px_minmax(0,1fr)] border-l-2 ${activeLine === index ? "border-violet-500 bg-violet-100/80 text-slate-950 dark:bg-[rgba(124,58,237,0.18)] dark:text-[#E4E4E7]" : "border-transparent text-slate-700 dark:text-[#E4E4E7]"}`}
            >
              <span className="select-none pr-3 text-right text-slate-400">{index + 1}</span>
              <code className="whitespace-pre pl-4 pr-6">{highlightLine(line)}</code>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
