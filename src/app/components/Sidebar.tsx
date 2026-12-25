import { Bookmark, ChevronDown, ChevronRight, Layers3 } from "lucide-react";
import { useMemo, useState } from "react";
import { algorithmCategories } from "../data/algorithms";
import { ScrollArea } from "./ui/scroll-area";

interface SidebarProps {
  searchQuery: string;
  selectedAlgorithm: string;
  onSelectAlgorithm: (algorithm: string) => void;
  bookmarks: string[];
  onToggleBookmark: (algorithm: string) => void;
}

export const Sidebar = ({
  searchQuery,
  selectedAlgorithm,
  onSelectAlgorithm,
  bookmarks,
  onToggleBookmark,
}: SidebarProps) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([
    "Sorting Algorithms",
    "Searching Algorithms",
  ]);

  const filteredCategories = useMemo(
    () =>
      algorithmCategories
        .map((category) => ({
          ...category,
          items: category.items.filter((item) => {
            const query = searchQuery.trim().toLowerCase();
            if (!query) return true;
            return (
              item.toLowerCase().includes(query) ||
              category.name.toLowerCase().includes(query)
            );
          }),
        }))
        .filter((category) => category.items.length > 0),
    [searchQuery],
  );

  const toggleCategory = (category: string) => {
    setExpandedCategories((previousValue) =>
      previousValue.includes(category)
        ? previousValue.filter((item) => item !== category)
        : [...previousValue, category],
    );
  };

  return (
    <aside className="border-b border-slate-200 bg-white dark:border-[var(--border)] dark:bg-[var(--sidebar)] lg:w-[18%] lg:min-w-[220px] lg:border-b-0 lg:border-r">
      <ScrollArea className="h-[calc(100vh-12rem)] lg:h-[calc(100vh-4rem)]">
        <div className="p-3">
          {filteredCategories.map((category) => {
            const isExpanded = expandedCategories.includes(category.name);

            return (
              <section key={category.name} className="mb-3 rounded-xl border border-white/40 bg-white/70 p-2 shadow-sm dark:border-[var(--border)] dark:bg-[var(--surface)]">
                <button
                  type="button"
                  onClick={() => toggleCategory(category.name)}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <div className="flex size-9 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                    <Layers3 className="size-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {category.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {category.items.length} topic{category.items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="size-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="size-4 text-slate-400" />
                  )}
                </button>

                {isExpanded ? (
                  <div className="mt-2 space-y-2 px-2 pb-2">
                    {category.items.map((item, index) => {
                      const isActive = selectedAlgorithm === item;
                      return (
                        <div
                          key={item}
                          className={`group relative flex w-full items-center gap-2 overflow-hidden rounded-2xl border px-3 py-2 text-left transition ${
                            isActive
                              ? "border-violet-400/50 bg-violet-500/15 text-violet-950 dark:text-violet-100"
                              : "border-transparent bg-slate-50 text-slate-700 hover:border-slate-200 hover:bg-white dark:bg-[var(--canvas)] dark:text-slate-300 dark:hover:border-[var(--border-hover)] dark:hover:bg-[var(--surface-hover)]"
                          }`}
                        >
                          <div className={`absolute inset-y-0 left-0 w-1 bg-violet-400 transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} />
                          <button type="button" onClick={() => onSelectAlgorithm(item)} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-1 text-left">
                            <span className="text-sm font-medium">{item}</span>
                            <span
                              className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                              }`}
                            >
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </button>
                          <button type="button" aria-label={`${bookmarks.includes(item) ? "Remove" : "Add"} ${item} bookmark`} onClick={() => onToggleBookmark(item)} className={`relative z-10 rounded p-1 hover:bg-black/10 ${bookmarks.includes(item) ? "text-amber-500" : "text-slate-400"}`}>
                            <Bookmark className={`size-3.5 ${bookmarks.includes(item) ? "fill-current" : ""}`} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </ScrollArea>
    </aside>
  );
};
