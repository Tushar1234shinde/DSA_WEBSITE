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

function AppContent() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>("Bubble Sort");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputData, setInputData] = useState<number[]>(getDefaultInput("Bubble Sort"));
  const [steps, setSteps] = useState<VisualizationStep[]>(
    generateVisualizationSteps("Bubble Sort", getDefaultInput("Bubble Sort")),
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [targetValue, setTargetValue] = useState<number | null>(16);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  const currentAlgorithmData = useMemo(
    () => algorithms.find((algorithm) => algorithm.name === selectedAlgorithm) ?? null,
    [selectedAlgorithm],
  );

  useEffect(() => {
    const defaultInput = getDefaultInput(selectedAlgorithm);
    setInputData(defaultInput);
    setSteps(generateVisualizationSteps(selectedAlgorithm, defaultInput, selectedAlgorithm.includes("Search") ? targetValue : undefined));
    setCurrentStep(0);
    setIsPlaying(false);
  }, [selectedAlgorithm]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      setCurrentStep((previousStep) =>
        Math.min(previousStep + 1, steps.length - 1),
      );
    }, 900 / speed);

    return () => window.clearTimeout(timeout);
  }, [currentStep, isPlaying, speed, steps.length]);

  useEffect(() => {
    if (!selectedAlgorithm.includes("Search")) return;
    setSteps(generateVisualizationSteps(selectedAlgorithm, inputData, targetValue ?? undefined));
    setCurrentStep(0);
    setIsPlaying(false);
  }, [targetValue]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement;
      if (element?.matches("input, textarea, [contenteditable='true']")) return;
      if (event.code === "Space") {
        event.preventDefault();
        setIsPlaying((previous) => !previous);
      } else if (event.key === "ArrowLeft") {
        setCurrentStep((previous) => Math.max(0, previous - 1));
        setIsPlaying(false);
      } else if (event.key === "ArrowRight") {
        setCurrentStep((previous) => Math.min(steps.length - 1, previous + 1));
        setIsPlaying(false);
      } else if (event.key.toLowerCase() === "r") {
        setCurrentStep(0);
        setIsPlaying(false);
      } else if (event.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [steps.length]);

  const activeStep = steps[currentStep] ?? null;

  const handleVisualize = (data: number[]) => {
    const normalizedData = data.length > 0 ? data : getDefaultInput(selectedAlgorithm);
    setInputData(normalizedData);
    setSteps(generateVisualizationSteps(
      selectedAlgorithm,
      normalizedData,
      selectedAlgorithm.includes("Search") ? (targetValue ?? undefined) : undefined,
    ));
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handlePlayPause = () => {
    if (steps.length <= 1) return;
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying((previousValue) => !previousValue);
  };

  const handlePrevious = () => {
    setIsPlaying(false);
    setCurrentStep((previousStep) => Math.max(0, previousStep - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setCurrentStep((previousStep) => Math.min(steps.length - 1, previousStep + 1));
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
  };
  const handleSeek = (step: number) => {
    setIsPlaying(false);
    setCurrentStep(Math.max(0, Math.min(step, steps.length - 1)));
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-[#080D19] dark:text-slate-100">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
        {!leftCollapsed && <Sidebar
          searchQuery={searchQuery}
          selectedAlgorithm={selectedAlgorithm}
          onSelectAlgorithm={setSelectedAlgorithm}
        />}

        <main className="min-w-0 flex-1 p-3 md:p-5 xl:p-6">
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

            <PlaybackControls
              currentStep={currentStep}
              isPlaying={isPlaying}
              onNext={handleNext}
              onPlayPause={handlePlayPause}
              onPrevious={handlePrevious}
              onReset={handleReset}
              onFirst={() => handleSeek(0)}
              onLast={() => handleSeek(steps.length - 1)}
              onSeek={handleSeek}
              onSpeedChange={setSpeed}
              speed={speed}
              totalSteps={steps.length}
            />
          </div>
        </main>

        {!rightCollapsed && <AlgorithmInfo
          algorithm={currentAlgorithmData}
          currentStep={activeStep?.currentLine ?? 0}
          currentStepIndex={currentStep}
          message={activeStep?.message ?? "Pick an algorithm to begin."}
          totalSteps={steps.length}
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
