import { useEffect, useState } from "react";
import { Play, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { getDefaultInput } from "../data/visualization";

interface InputSectionProps {
  algorithm: string;
  initialData: number[];
  onVisualize: (data: number[]) => void;
  targetValue: number | null;
  onTargetChange: (value: number | null) => void;
}

function randomArray(length: number) {
  return Array.from({ length }, () => Math.floor(Math.random() * 90) + 10);
}

export const InputSection = ({
  algorithm,
  initialData,
  onVisualize,
  targetValue,
  onTargetChange,
}: InputSectionProps) => {
  const [inputValue, setInputValue] = useState(initialData.join(", "));
  const [error, setError] = useState("");
  const [size, setSize] = useState(Math.min(initialData.length, 30));

  useEffect(() => {
    setInputValue(initialData.join(", "));
  }, [initialData]);

  const handleVisualize = () => {
    const parts = inputValue.split(",").map((value) => value.trim()).filter(Boolean);
    if (!parts.length) {
      setError("Enter at least one number.");
      return;
    }
    if (parts.length > 50) {
      setError("Use 50 values or fewer.");
      return;
    }
    if (parts.some((value) => !/^[-+]?\d+$/.test(value))) {
      setError("Use comma-separated integers only.");
      return;
    }
    const parsedData = parts.map((value) => Number(value));
    setError("");
    onVisualize(parsedData);
  };

  const handleRandomize = () => {
    const randomized = Array.from({ length: size }, () =>
      Math.floor(Math.random() * 181) - 90,
    );
    if (algorithm.includes("Search")) randomized.sort((a, b) => a - b);

    setInputValue(randomized.join(", "));
    setError("");
    onVisualize(randomized);
  };

  const handleResetTemplate = () => {
    const defaults = getDefaultInput(algorithm);
    setInputValue(defaults.join(", "));
    onVisualize(defaults);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="p-4 md:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">Input</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{algorithm}</h2>
          </div>
          {algorithm.includes("Search") && (
            <div className="flex items-center gap-2">
              <label htmlFor="target-value" className="text-xs font-medium text-slate-500 dark:text-slate-400">Target</label>
              <Input
                id="target-value"
                type="number"
                value={targetValue ?? ""}
                onChange={(event) => onTargetChange(event.target.value === "" ? null : Number(event.target.value))}
                className="h-10 w-24 rounded-xl"
                placeholder="16"
              />
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <Input
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              aria-invalid={Boolean(error)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleVisualize();
              }}
              placeholder="64, 34, 25, 12"
              className="h-12 w-full rounded-xl border-slate-200 bg-slate-50 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={handleRandomize}
                className="h-10 rounded-xl"
              >
                <Sparkles className="mr-2 size-4" />Random
              </Button>
              <Button
                variant="outline"
                onClick={handleResetTemplate}
                className="h-10 rounded-xl"
              >
                <RefreshCw className="mr-2 size-4" />Reset
              </Button>
            </div>
            <Button
              onClick={handleVisualize}
              className="h-10 rounded-xl bg-blue-600 px-5 text-white hover:bg-blue-700"
            >
              <Play className="mr-2 size-4" />Visualize
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <label className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">Array size: {size}</label>
            <input
              type="range"
              min="3"
              max="30"
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
              className="h-2 w-full max-w-xs accent-blue-600"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
