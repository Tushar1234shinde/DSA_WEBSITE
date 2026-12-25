import { BookOpenText, Maximize2, Moon, Search, Sun } from "lucide-react";
import { useEffect } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useTheme } from "../contexts/ThemeContext";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const Navbar = ({ searchQuery, onSearchChange }: NavbarProps) => {
  const { theme, toggleTheme } = useTheme();
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const inputs = Array.from(document.querySelectorAll<HTMLInputElement>("[data-algorithm-search]"));
        (inputs.find((input) => input.getClientRects().length > 0) ?? inputs[0])?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <nav className="sticky top-0 z-20 border-b border-white/30 bg-white/70 px-4 py-3 backdrop-blur-xl dark:border-[var(--border)] dark:bg-[var(--sidebar)]/95 md:px-6">
      <div className="mx-auto flex max-w-7xl items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-400 text-white shadow-lg shadow-violet-950/30">
            <BookOpenText className="size-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
              DSA Visualizer Lab
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Step-by-step algorithm playback with animated boxes
            </p>
          </div>
        </div>

        <div className="relative ml-auto hidden max-w-xl flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            data-algorithm-search
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search algorithms or categories"
            className="h-11 rounded-xl border-white/60 bg-white/75 pl-10 shadow-sm dark:border-[var(--border)] dark:bg-[var(--surface)]"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-md border border-slate-200 px-2 py-1 font-mono text-[10px] text-slate-400 dark:border-slate-700 lg:block">Ctrl K</span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Enter fullscreen"
            onClick={() => {
              if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
              else document.exitFullscreen?.();
            }}
            className="rounded-xl"
          >
            <Maximize2 className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            onClick={toggleTheme}
            className="rounded-xl border-white/60 bg-white/70 transition-transform duration-200 hover:scale-105 dark:border-[var(--border)] dark:bg-[var(--surface)]"
          >
            {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-3 max-w-7xl md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            data-algorithm-search
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search algorithms"
            className="h-11 rounded-xl border-white/60 bg-white/75 pl-10 shadow-sm dark:border-[var(--border)] dark:bg-[var(--surface)]"
          />
        </div>
      </div>
    </nav>
  );
};
