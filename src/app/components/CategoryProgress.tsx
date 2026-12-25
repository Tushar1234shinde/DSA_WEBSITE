import { useState } from "react";
import { Activity, Boxes, ChevronDown, ChevronRight, GitBranch, List, Network, Search, Layers3, RotateCw, Workflow } from "lucide-react";
import { type LearningProgress } from "../data/learningStorage";

export const CategoryProgress = ({ categories, progress, onOpen }: {
  categories: Array<{ name: string; items: string[]; completed: number; total: number; percentage: number }>;
  progress: LearningProgress;
  onOpen: (algorithm: string) => void;
}) => {
  const [expanded, setExpanded] = useState<string | null>(null);
  const iconFor = (name: string) => {
    if (name === "Arrays") return <Boxes className="size-4" />;
    if (name === "Linked List") return <Workflow className="size-4" />;
    if (name === "Stack") return <Layers3 className="size-4" />;
    if (name === "Queue") return <List className="size-4" />;
    if (name === "Trees") return <GitBranch className="size-4" />;
    if (name === "Graphs") return <Network className="size-4" />;
    if (name === "Searching Algorithms") return <Search className="size-4" />;
    if (name === "Sorting Algorithms") return <RotateCw className="size-4" />;
    return <Activity className="size-4" />;
  };
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Category progress</h2>
      {categories.map((category) => {
        const isOpen = expanded === category.name;
        return (
          <div key={category.name} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            <button type="button" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : category.name)} className="flex w-full items-center gap-3 text-left">
              <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">{iconFor(category.name)}</span>
              <span className="min-w-0 flex-1"><strong className="block text-sm">{category.name}</strong><span className="text-xs text-slate-500">{category.completed}/{category.total} complete · {category.percentage}%</span></span>
              {isOpen ? <ChevronDown className="size-4 text-slate-400" /> : <ChevronRight className="size-4 text-slate-400" />}
            </button>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900"><div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${category.percentage}%` }} /></div>
            {isOpen && <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">{category.items.map((name) => (
              <div key={name} className="flex items-center justify-between gap-3 text-sm">
                <span>{name}<span className="ml-2 text-xs text-slate-400">{progress.statuses[name] ?? "Not Started"}</span></span>
                <button type="button" onClick={() => onOpen(name)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">Continue</button>
              </div>
            ))}</div>}
          </div>
        );
      })}
    </section>
  );
};
