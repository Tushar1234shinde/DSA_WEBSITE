import { useEffect, useMemo, useState } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { InputSection } from "./components/InputSection";
import { VisualizationCanvas } from "./components/VisualizationCanvas";
import { PlaybackControls } from "./components/PlaybackControls";
import { AlgorithmInfo } from "./components/AlgorithmInfo";
import { algorithms } from "./data/algorithms";
import {
  generateVisualizationSteps,
  getDefaultInput,
  type VisualizationStep,
} from "./data/visualization";
import { usePlayback } from "./hooks/usePlayback";
import { LearningMode } from "./components/LearningMode";
import { ComparisonWorkspace } from "./components/ComparisonWorkspace";

function AppContent() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>("Bubble Sort");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputData, setInputData] = useState<number[]>(getDefaultInput("Bubble Sort"));
  const [steps, setSteps] = useState<VisualizationStep[]>(
    generateVisualizationSteps("Bubble Sort", getDefaultInput("Bubble Sort")),
  );
  const [targetValue, setTargetValue] = useState<number | null>(16);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [workspaceMode, setWorkspaceMode] = useState<"Visualizer" | "Compare">("Visualizer");
  const {
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    seek,
    previous,
    next,
    restart,
    first,
    last,
    togglePlayback,
  } = usePlayback({ totalSteps: steps.length });

  const currentAlgorithmData = useMemo(
    () => algorithms.find((algorithm) => algorithm.name === selectedAlgorithm) ?? null,
    [selectedAlgorithm],
  );

  useEffect(() => {
    const defaultInput = getDefaultInput(selectedAlgorithm);
    setInputData(defaultInput);
    setSteps(generateVisualizationSteps(selectedAlgorithm, defaultInput, selectedAlgorithm.includes("Search") ? (targetValue ?? undefined) : undefined));
    restart();
  }, [selectedAlgorithm]);

  useEffect(() => {
    if (!selectedAlgorithm.includes("Search")) return;
    setSteps(generateVisualizationSteps(selectedAlgorithm, inputData, targetValue ?? undefined));
    restart();
  }, [targetValue]);

  const activeStep = steps[currentStep] ?? null;

  const handleVisualize = (data: number[]) => {
    const normalizedData = data.length > 0 ? data : getDefaultInput(selectedAlgorithm);
    setInputData(normalizedData);
    setSteps(generateVisualizationSteps(
      selectedAlgorithm,
      normalizedData,
      selectedAlgorithm.includes("Search") ? (targetValue ?? undefined) : undefined,
    ));
    restart();
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-[#080D19] dark:text-slate-100">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-[1200px] gap-1">
          {(["Visualizer", "Compare"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setWorkspaceMode(mode === "Compare" ? "Compare" : "Visualizer")}
              className={`border-b-2 px-4 py-3 text-sm font-semibold ${workspaceMode === mode ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500"}`}
            >
              {mode === "Compare" ? "Compare Algorithms" : "Visualizer"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
        {workspaceMode === "Visualizer" && !leftCollapsed && <Sidebar
          searchQuery={searchQuery}
          selectedAlgorithm={selectedAlgorithm}
          onSelectAlgorithm={setSelectedAlgorithm}
        />}

        <main className="min-w-0 flex-1 p-3 md:p-5 xl:p-6">
          {workspaceMode === "Compare" ? (
            <div className="mx-auto max-w-[1500px]"><ComparisonWorkspace /></div>
          ) : (
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setLeftCollapsed((value) => !value)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700">
                {leftCollapsed ? "Show" : "Hide"} algorithms
              </button>
              <button type="button" onClick={() => setRightCollapsed((value) => !value)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700">
                {rightCollapsed ? "Show" : "Hide"} details
              </button>
            </div>
            <InputSection
              algorithm={selectedAlgorithm}
              initialData={inputData}
              onVisualize={handleVisualize}
              targetValue={targetValue}
              onTargetChange={setTargetValue}
            />

            <VisualizationCanvas
              algorithm={selectedAlgorithm}
              currentStep={currentStep}
              step={activeStep}
              totalSteps={steps.length}
            />

            <section className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-3 xl:grid-cols-6 dark:border-slate-800 dark:bg-slate-950">
              {[
                ["Step", `${currentStep + 1}/${steps.length}`],
                ["Progress", `${steps.length > 1 ? Math.round((currentStep / (steps.length - 1)) * 100) : 0}%`],
                ["Comparisons", activeStep?.comparisons ?? 0],
                ["Swaps", activeStep?.swaps ?? 0],
                ["Writes", activeStep?.writes ?? 0],
                ["Visited", activeStep?.visited ?? 0],
                ["Recursion", activeStep?.recursionDepth ?? 0],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-900">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">{value}</p>
                </div>
              ))}
            </section>

            <PlaybackControls
              currentStep={currentStep}
              isPlaying={isPlaying}
              onNext={next}
              onPlayPause={togglePlayback}
              onPrevious={previous}
              onReset={restart}
              onFirst={first}
              onLast={last}
              onSeek={seek}
              onSpeedChange={setSpeed}
              speed={speed}
              totalSteps={steps.length}
            />
            <LearningMode
              algorithm={selectedAlgorithm}
              steps={steps}
              currentStep={currentStep}
              isPlaying={isPlaying}
              onSeek={seek}
              onNext={next}
              onTogglePlayback={togglePlayback}
            />
          </div>
          )}
        </main>

        {workspaceMode === "Visualizer" && !rightCollapsed && <AlgorithmInfo
          algorithm={currentAlgorithmData}
          currentStep={activeStep?.currentLine ?? 0}
          currentStepIndex={currentStep}
          message={activeStep?.message ?? "Pick an algorithm to begin."}
          totalSteps={steps.length}
          step={activeStep}
        />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
