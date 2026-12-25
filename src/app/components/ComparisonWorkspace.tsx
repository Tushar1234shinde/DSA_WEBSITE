import { useEffect, useMemo, useState } from "react";
import { Maximize2, Shuffle } from "lucide-react";
import { generateVisualizationSteps, getDefaultInput, type VisualizationStep } from "../data/visualization";
import { algorithms } from "../data/algorithms";
import { ComparisonPanel } from "./ComparisonPanel";
import { ComparisonControls } from "./ComparisonControls";
import { ComparisonChart } from "./ComparisonChart";
import { ComparisonReport } from "./ComparisonReport";
import { useComparisonPlayback } from "../hooks/useComparisonPlayback";

const sorting = ["Bubble Sort", "Selection Sort", "Insertion Sort", "Merge Sort", "Quick Sort"];
const searching = ["Linear Search", "Binary Search", "Jump Search"];
const graphs = ["Breadth-First Search", "Depth-First Search"];

function categoryFor(name: string) {
  if (sorting.includes(name)) return "Sorting";
  if (searching.includes(name)) return "Searching";
  if (graphs.includes(name)) return "Graphs";
  return "Other";
}

function presetData(preset: string, size: number) {
  switch (preset) {
    case "Already Sorted": return Array.from({ length: size }, (_, i) => i - 2);
    case "Reverse Sorted": return Array.from({ length: size }, (_, i) => size - i);
    case "Nearly Sorted": { const value = Array.from({ length: size }, (_, i) => i + 1); if (value.length > 2) [value[value.length - 2], value[value.length - 1]] = [value[value.length - 1], value[value.length - 2]]; return value; }
    case "Duplicate Values": return Array.from({ length: size }, (_, i) => [3, 7, 3, 1, 7, 3][i % 6]);
    case "All Equal Values": return Array.from({ length: size }, () => 7);
    case "Negative Numbers": return Array.from({ length: size }, (_, i) => ((i * 17) % 23) - 12);
    default: return Array.from({ length: size }, () => Math.floor(Math.random() * 181) - 90);
  }
}

function defaultSearchTarget(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
}

export const ComparisonWorkspace = () => {
  const [algorithmA, setAlgorithmA] = useState("Bubble Sort");
  const [algorithmB, setAlgorithmB] = useState("Merge Sort");
  const [category, setCategory] = useState("Sorting");
  const [inputText, setInputText] = useState("5, 3, 8, 1, 2");
  const [preset, setPreset] = useState("Random");
  const [size, setSize] = useState(5);
  const [target, setTarget] = useState<number | null>(3);
  const [dataset, setDataset] = useState<number[]>([5, 3, 8, 1, 2]);
  const [stepsA, setStepsA] = useState<VisualizationStep[]>(generateVisualizationSteps("Bubble Sort", [5, 3, 8, 1, 2]));
  const [stepsB, setStepsB] = useState<VisualizationStep[]>(generateVisualizationSteps("Merge Sort", [5, 3, 8, 1, 2]));

  const options = category === "Sorting" ? sorting : category === "Searching" ? searching : graphs;
  const isSearch = category === "Searching";

  const changeCategory = (next: string) => {
    setCategory(next);
    const names = next === "Sorting" ? sorting : next === "Searching" ? searching : graphs;
    setAlgorithmA(names[0]);
    setAlgorithmB(names[1]);
    const sharedTarget = target ?? defaultSearchTarget(dataset);
    setStepsA(generateVisualizationSteps(names[0], [...dataset], next === "Searching" ? (sharedTarget ?? undefined) : undefined));
    setStepsB(generateVisualizationSteps(names[1], [...dataset], next === "Searching" ? (sharedTarget ?? undefined) : undefined));
  };

  useEffect(() => {
    if (category !== "Searching") return;
    const sharedTarget = target ?? defaultSearchTarget(dataset);
    setStepsA(generateVisualizationSteps(algorithmA, [...dataset], sharedTarget ?? undefined));
    setStepsB(generateVisualizationSteps(algorithmB, [...dataset], sharedTarget ?? undefined));
  }, [target]);

  const startComparison = () => {
    const parsed = inputText.split(",").map((value) => value.trim()).filter(Boolean).map(Number);
    if (!parsed.length || parsed.some((value) => !Number.isFinite(value))) return;
    const copyA = [...parsed];
    const copyB = [...parsed];
    const sharedTarget = target ?? defaultSearchTarget(parsed);
    setDataset([...parsed]);
    setStepsA(generateVisualizationSteps(algorithmA, copyA, isSearch ? (sharedTarget ?? undefined) : undefined));
    setStepsB(generateVisualizationSteps(algorithmB, copyB, isSearch ? (sharedTarget ?? undefined) : undefined));
  };

  const playback = useComparisonPlayback(stepsA, stepsB);
  const stepA = stepsA[playback.stepA] ?? null;
  const stepB = stepsB[playback.stepB] ?? null;

  const metrics = useMemo(() => [
    { name: "Comparisons", a: stepA?.comparisons ?? 0, b: stepB?.comparisons ?? 0 },
    { name: "Swaps", a: stepA?.swaps ?? 0, b: stepB?.swaps ?? 0 },
    { name: "Array writes", a: stepA?.writes ?? 0, b: stepB?.writes ?? 0 },
    { name: "Elements visited", a: stepA?.visited ?? 0, b: stepB?.visited ?? 0 },
    ...(isSearch ? [
      { name: "Preprocess comparisons", a: stepA?.preprocessingComparisons ?? 0, b: stepB?.preprocessingComparisons ?? 0 },
      { name: "Preprocess writes", a: stepA?.preprocessingWrites ?? 0, b: stepB?.preprocessingWrites ?? 0 },
    ] : []),
  ], [isSearch, stepA, stepB]);

  const applyPreset = (nextPreset: string) => {
    setPreset(nextPreset);
    const values = presetData(nextPreset, size);
    setInputText(values.join(", "));
  };

  const randomize = () => {
    const values = presetData("Random", size);
    setPreset("Random");
    setInputText(values.join(", "));
  };

  const reset = () => {
    const defaults = getDefaultInput(algorithmA);
    setInputText(defaults.join(", "));
    setDataset([...defaults]);
    const sharedTarget = target ?? defaultSearchTarget(defaults);
    setStepsA(generateVisualizationSteps(algorithmA, [...defaults], isSearch ? (sharedTarget ?? undefined) : undefined));
    setStepsB(generateVisualizationSteps(algorithmB, [...defaults], isSearch ? (sharedTarget ?? undefined) : undefined));
  };

  const changeAlgorithmA = (name: string) => {
    if (categoryFor(name) !== category) return;
    setAlgorithmA(name);
    const sharedTarget = target ?? defaultSearchTarget(dataset);
    setStepsA(generateVisualizationSteps(name, [...dataset], category === "Searching" ? (sharedTarget ?? undefined) : undefined));
  };
  const changeAlgorithmB = (name: string) => {
    if (categoryFor(name) !== category) return;
    setAlgorithmB(name);
    const sharedTarget = target ?? defaultSearchTarget(dataset);
    setStepsB(generateVisualizationSteps(name, [...dataset], category === "Searching" ? (sharedTarget ?? undefined) : undefined));
  };

  return (
    <div data-comparison-workspace className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Shared comparison input</p>
            <p className="mt-1 text-xs text-slate-500">{isSearch ? "Both searches receive the same sorted values and target. Preprocessing sort cost is reported separately." : "Both algorithms receive independent copies of this dataset."}</p>
          </div>
          <select value={category} onChange={(event) => changeCategory(event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="Sorting">Sorting</option>
            <option value="Searching">Searching</option>
            <option value="Graphs">Graph traversal</option>
          </select>
          <button type="button" aria-label="Fullscreen comparison" onClick={() => {
            const workspace = document.querySelector("[data-comparison-workspace]");
            if (!document.fullscreenElement) workspace?.requestFullscreen?.();
            else document.exitFullscreen?.();
          }} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold dark:border-slate-700"><Maximize2 className="size-3.5" />Fullscreen</button>
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <input type="text" value={inputText} onChange={(event) => setInputText(event.target.value)} aria-label="Comparison dataset" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" />
          {isSearch && <input type="number" value={target ?? ""} onChange={(event) => setTarget(event.target.value === "" ? null : Number(event.target.value))} aria-label="Search target" placeholder="Target" className="h-11 w-28 rounded-xl border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-900" />}
          <button type="button" onClick={randomize} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold dark:border-slate-700"><Shuffle className="size-4" />Random</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {["Random", "Already Sorted", "Reverse Sorted", "Nearly Sorted", "Duplicate Values", "All Equal Values", "Negative Numbers"].map((item) => (
            <button key={item} type="button" onClick={() => applyPreset(item)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${preset === item ? "bg-blue-600 text-white" : "border border-slate-200 dark:border-slate-700"}`}>{item}</button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-xs text-slate-500">Size {size}<input type="range" min={1} max={30} value={size} onChange={(event) => setSize(Number(event.target.value))} className="w-28 accent-blue-600" /></label>
          <button type="button" onClick={reset} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700">Reset</button>
          <button type="button" onClick={startComparison} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Start Comparison</button>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <ComparisonPanel label="A" algorithm={algorithmA} options={options} onAlgorithmChange={changeAlgorithmA} steps={stepsA} currentStep={playback.stepA} accent="blue" />
        <ComparisonPanel label="B" algorithm={algorithmB} options={options} onAlgorithmChange={changeAlgorithmB} steps={stepsB} currentStep={playback.stepB} accent="purple" />
      </div>

      <ComparisonControls
        isPlaying={playback.isPlaying}
        progress={playback.progress}
        speed={playback.speed}
        syncMode={playback.syncMode}
        onPlayPause={playback.toggle}
        onPrevious={playback.previous}
        onNext={playback.next}
        onReset={playback.reset}
        onFirst={playback.first}
        onLast={playback.last}
        onSeek={playback.seek}
        onSpeedChange={playback.setSpeed}
        onSyncModeChange={playback.setSyncMode}
      />

      <ComparisonChart nameA={algorithmA} nameB={algorithmB} metrics={metrics} />
      <ComparisonReport
        a={{ name: algorithmA, steps: stepsA, search: isSearch, target: isSearch ? target ?? defaultSearchTarget(dataset) : target, input: dataset }}
        b={{ name: algorithmB, steps: stepsB, search: isSearch, target: isSearch ? target ?? defaultSearchTarget(dataset) : target, input: dataset }}
      />
    </div>
  );
};
