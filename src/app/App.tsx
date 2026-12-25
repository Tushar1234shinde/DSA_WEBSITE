import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { MotionConfig } from "motion/react";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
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
import { getDefaultOperation, operationNeedsTarget, type InteractiveOperation } from "./data/interactiveOperations";
import { usePlayback } from "./hooks/usePlayback";
import { LearningMode } from "./components/LearningMode";
import { useLearningProgress } from "./hooks/useLearningProgress";
import { useActivityTracker } from "./hooks/useActivityTracker";
import { type QuizAttempt } from "./data/learningStorage";
import { useTheme } from "./contexts/ThemeContext";
import { getAchievements } from "./components/Achievements";

const ComparisonWorkspace = lazy(() => import("./components/ComparisonWorkspace").then((module) => ({ default: module.ComparisonWorkspace })));
const ProgressDashboard = lazy(() => import("./components/ProgressDashboard").then((module) => ({ default: module.ProgressDashboard })));

function AppContent() {
  const { setTheme } = useTheme();
  const learning = useLearningProgress();
  const savedSession = learning.progress.lastSession;
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>(savedSession?.algorithm ?? learning.progress.preferences.lastAlgorithm ?? "Bubble Sort");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputData, setInputData] = useState<number[]>(savedSession?.input ?? getDefaultInput(selectedAlgorithm));
  const [operation, setOperation] = useState<InteractiveOperation>(() => savedSession?.operation ?? getDefaultOperation(selectedAlgorithm));
  const [steps, setSteps] = useState<VisualizationStep[]>(generateVisualizationSteps(
    selectedAlgorithm,
    inputData,
    operationNeedsTarget(selectedAlgorithm, operation) ? savedSession?.target ?? undefined : undefined,
    operation,
  ));
  const [targetValue, setTargetValue] = useState<number | null>(savedSession ? savedSession.target : 16);
  const [leftCollapsed, setLeftCollapsed] = useState(learning.progress.preferences.sidebarCollapsed);
  const [rightCollapsed, setRightCollapsed] = useState(learning.progress.preferences.detailsCollapsed);
  const [workspaceMode, setWorkspaceMode] = useState<"Visualizer" | "Compare" | "Progress">("Visualizer");
  const [playbackCompletionVersion, setPlaybackCompletionVersion] = useState(0);
  const [achievementNotice, setAchievementNotice] = useState("");
  const seenAchievements = useRef<Set<string> | null>(null);
  const [sessionId, setSessionId] = useState(savedSession?.sessionId ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const initialSessionId = useRef(sessionId);
  const [sessionTouched, setSessionTouched] = useState(Boolean(savedSession));
  const resumePending = useRef<typeof savedSession>(null);
  const [restoreStep, setRestoreStep] = useState(savedSession?.step ?? 0);
  const skipInitialSessionSave = useRef(true);
  const handlePlaybackComplete = useCallback(() => {
    learning.setStatus(selectedAlgorithm, "Completed");
    setPlaybackCompletionVersion((version) => version + 1);
  }, [learning.setStatus, selectedAlgorithm]);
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
  } = usePlayback({
    totalSteps: steps.length,
    initialSpeed: learning.progress.preferences.speed,
    initialStep: restoreStep,
    enabled: workspaceMode === "Visualizer",
    resetKey: `${selectedAlgorithm}:${targetValue ?? ""}:${inputData.join(",")}`,
    onComplete: handlePlaybackComplete,
  });

  useActivityTracker(learning.markActivity, workspaceMode === "Visualizer");

  useEffect(() => {
    if (workspaceMode !== "Visualizer") return;
    const handleLearningShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      if (["Space", "ArrowLeft", "ArrowRight", "KeyR"].includes(event.code)) {
        setSessionTouched(true);
        if (learning.progress.statuses[selectedAlgorithm] !== "Completed") learning.setStatus(selectedAlgorithm, "In Progress");
      }
    };
    window.addEventListener("keydown", handleLearningShortcut);
    return () => window.removeEventListener("keydown", handleLearningShortcut);
  }, [workspaceMode, selectedAlgorithm, learning.progress.statuses]);

  useEffect(() => {
    const unlocked = new Set(getAchievements(learning.progress).filter((item) => item.current >= item.target).map((item) => item.id));
    if (seenAchievements.current) {
      const newAchievement = getAchievements(learning.progress).find((item) => unlocked.has(item.id) && !seenAchievements.current?.has(item.id));
      if (newAchievement) {
        setAchievementNotice(`Achievement unlocked: ${newAchievement.name}`);
        const timeout = window.setTimeout(() => setAchievementNotice(""), 4500);
        seenAchievements.current = unlocked;
        return () => window.clearTimeout(timeout);
      }
    }
    seenAchievements.current = unlocked;
  }, [learning.progress]);

  const currentAlgorithmData = useMemo(
    () => algorithms.find((algorithm) => algorithm.name === selectedAlgorithm) ?? null,
    [selectedAlgorithm],
  );

  useEffect(() => {
    if (savedSession && selectedAlgorithm === savedSession.algorithm && sessionId === initialSessionId.current) return;
    const pending = resumePending.current;
    if (pending?.algorithm === selectedAlgorithm) {
      const restoredOperation = pending.operation ?? getDefaultOperation(selectedAlgorithm);
      setOperation(restoredOperation);
      setInputData(pending.input);
      setTargetValue(pending.target);
      setSteps(generateVisualizationSteps(selectedAlgorithm, [...pending.input], pending.target ?? undefined, restoredOperation));
      resumePending.current = null;
      restart();
      return;
    }
    const defaultInput = getDefaultInput(selectedAlgorithm);
    const defaultOperation = getDefaultOperation(selectedAlgorithm);
    setOperation(defaultOperation);
    setInputData(defaultInput);
    setSteps(generateVisualizationSteps(selectedAlgorithm, defaultInput, operationNeedsTarget(selectedAlgorithm, defaultOperation) ? (targetValue ?? undefined) : undefined, defaultOperation));
    restart();
  }, [selectedAlgorithm]);

  useEffect(() => {
    if (!operationNeedsTarget(selectedAlgorithm, operation)) return;
    setSteps(generateVisualizationSteps(selectedAlgorithm, inputData, targetValue ?? undefined, operation));
    setSessionId(`${Date.now()}-${Math.random().toString(36).slice(2)}`);
    restart();
  }, [targetValue]);

  useEffect(() => {
    if (isPlaying) {
      setSessionTouched(true);
      if (learning.progress.statuses[selectedAlgorithm] !== "Completed") learning.setStatus(selectedAlgorithm, "In Progress");
    }
  }, [isPlaying]);

  useEffect(() => {
    if (skipInitialSessionSave.current) {
      skipInitialSessionSave.current = false;
      return;
    }
    if (!sessionTouched) return;
    learning.saveSession({
      sessionId,
      algorithm: selectedAlgorithm,
      step: currentStep,
      input: [...inputData],
      target: operationNeedsTarget(selectedAlgorithm, operation) ? targetValue : null,
      operation,
      language: localStorage.getItem("dsa-code-language") ?? "Pseudocode",
    });
  }, [currentStep, inputData, operation, selectedAlgorithm, sessionId, targetValue, sessionTouched]);

  useEffect(() => {
    learning.updatePreferences({
      speed,
      sidebarCollapsed: leftCollapsed,
      detailsCollapsed: rightCollapsed,
      lastAlgorithm: selectedAlgorithm,
    });
  }, [speed, leftCollapsed, rightCollapsed, selectedAlgorithm]);

  useEffect(() => {
    const preferences = learning.progress.preferences;
    setSpeed(preferences.speed);
    setLeftCollapsed(preferences.sidebarCollapsed);
    setRightCollapsed(preferences.detailsCollapsed);
    localStorage.setItem("dsa-code-language", preferences.language);
    localStorage.setItem("dsa-code-font-size", String(preferences.codeFontSize));
  }, [learning.progress.preferences]);

  useEffect(() => {
    const updateCodePreferences = (event: Event) => {
      const detail = (event as CustomEvent<Partial<{ language: string; codeFontSize: number }>>).detail;
      learning.updatePreferences(detail);
    };
    window.addEventListener("dsa-code-preference", updateCodePreferences);
    return () => window.removeEventListener("dsa-code-preference", updateCodePreferences);
  }, [learning.updatePreferences]);

  const activeStep = steps[currentStep] ?? null;

  const handleVisualize = (data: number[], selectedOperation: InteractiveOperation) => {
    setSessionTouched(true);
    setRestoreStep(0);
    const normalizedData = data.length > 0 ? data : getDefaultInput(selectedAlgorithm);
    setOperation(selectedOperation);
    setInputData(normalizedData);
    setSteps(generateVisualizationSteps(
      selectedAlgorithm,
      normalizedData,
      operationNeedsTarget(selectedAlgorithm, selectedOperation) ? (targetValue ?? undefined) : undefined,
      selectedOperation,
    ));
    setSessionId(`${Date.now()}-${Math.random().toString(36).slice(2)}`);
    learning.visitAlgorithm(selectedAlgorithm);
    restart();
  };

  const selectAlgorithm = (algorithm: string) => {
    setSessionTouched(true);
    setRestoreStep(0);
    setSelectedAlgorithm(algorithm);
    setSessionId(`${Date.now()}-${Math.random().toString(36).slice(2)}`);
    learning.visitAlgorithm(algorithm);
  };

  const resumeAlgorithm = (algorithm?: string) => {
    const session = algorithm && algorithm === savedSession?.algorithm
      ? savedSession
      : algorithm
        ? { algorithm, input: getDefaultInput(algorithm), target: null, step: 0, language: "Pseudocode", sessionId: `${Date.now()}-${Math.random().toString(36).slice(2)}`, updatedAt: new Date().toISOString() }
        : savedSession;
    if (!session) return;
    setSessionTouched(true);
    setRestoreStep(session.step);
    setWorkspaceMode("Visualizer");
    setSessionId(session.sessionId ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
    resumePending.current = session;
    if (selectedAlgorithm === session.algorithm) {
      const restoredOperation = session.operation ?? getDefaultOperation(session.algorithm);
      setOperation(restoredOperation);
      setInputData([...session.input]);
      setTargetValue(session.target);
      setSteps(generateVisualizationSteps(session.algorithm, [...session.input], operationNeedsTarget(session.algorithm, restoredOperation) ? session.target ?? undefined : undefined, restoredOperation));
      resumePending.current = null;
    } else {
      setSelectedAlgorithm(session.algorithm);
    }
    learning.visitAlgorithm(session.algorithm);
  };

  const recordQuizAttempt = (attempt: QuizAttempt) => {
    learning.recordQuizAttempt(attempt);
  };
  const retryQuiz = () => {
    setSessionId(`${Date.now()}-${Math.random().toString(36).slice(2)}`);
    setSessionTouched(true);
    seek(0);
  };
  const restoreDefaultPreferences = () => {
    learning.resetPreferences();
    setSpeed(1);
    setLeftCollapsed(false);
    setRightCollapsed(false);
    setSelectedAlgorithm("Bubble Sort");
    setTheme("dark");
    localStorage.setItem("dsa-code-language", "Pseudocode");
    localStorage.setItem("dsa-code-font-size", "12");
    window.dispatchEvent(new CustomEvent("dsa-code-preference", { detail: { language: "Pseudocode", codeFontSize: 12 } }));
  };
  const importProgress = (raw: string) => {
    const imported = learning.importProgress(raw);
    setTheme(imported.preferences.theme);
  };
  const markStep = (action: () => void) => {
    setSessionTouched(true);
    if (!learning.progress.statuses[selectedAlgorithm] || learning.progress.statuses[selectedAlgorithm] === "Not Started") {
      learning.setStatus(selectedAlgorithm, "In Progress");
    }
    action();
  };
  const handlePlay = () => markStep(togglePlayback);
  const handleTargetChange = (value: number | null) => {
    setSessionTouched(true);
    setRestoreStep(0);
    if (learning.progress.statuses[selectedAlgorithm] !== "Completed") learning.setStatus(selectedAlgorithm, "In Progress");
    setTargetValue(value);
  };
  const changeWorkspace = (mode: "Visualizer" | "Compare" | "Progress") => {
    if (mode !== "Visualizer") {
      seek(currentStep);
    }
    setWorkspaceMode(mode);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      {achievementNotice && <div role="status" className="fixed right-4 top-20 z-50 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 shadow-lg dark:border-amber-500/30 dark:bg-slate-900 dark:text-amber-300">{achievementNotice}</div>}
      <a href="#main-content" className="sr-only z-[100] rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to main content
      </a>
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="border-b border-slate-200 bg-white px-4 dark:border-[var(--border)] dark:bg-[var(--sidebar)]">
        <div className="mx-auto flex max-w-[1200px] gap-1">
          {(["Visualizer", "Compare", "Progress"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => changeWorkspace(mode)}
              aria-pressed={workspaceMode === mode}
              className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${workspaceMode === mode ? "border-violet-500 text-violet-300" : "border-transparent text-slate-500 hover:text-slate-300"}`}
            >
              {mode === "Compare" ? "Compare Algorithms" : mode === "Progress" ? "My Progress" : "Visualizer"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
        {workspaceMode === "Visualizer" && !leftCollapsed && <Sidebar
          searchQuery={searchQuery}
          selectedAlgorithm={selectedAlgorithm}
          onSelectAlgorithm={selectAlgorithm}
          bookmarks={learning.progress.bookmarks}
          onToggleBookmark={learning.toggleBookmark}
        />}

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 p-3 md:p-5 xl:p-6">
          {workspaceMode === "Progress" ? (
            <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-[var(--border)] dark:bg-[var(--surface)]" role="status">Loading progress dashboard...</div>}>
              <ProgressDashboard
                progress={learning.progress}
                stats={learning.stats}
                storageError={learning.storageError}
                onResume={resumeAlgorithm}
                onRemoveBookmark={learning.toggleBookmark}
                onImport={importProgress}
                onResetProgress={learning.resetProgress}
                onResetPreferences={restoreDefaultPreferences}
                onCategoryOpen={resumeAlgorithm}
              />
            </Suspense>
          ) : workspaceMode === "Compare" ? (
            <div className="mx-auto max-w-[1500px]">
              <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-[var(--border)] dark:bg-[var(--surface)]" role="status">Loading comparison workspace...</div>}>
                <ComparisonWorkspace />
              </Suspense>
            </div>
          ) : (
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4">
            <div className="flex items-center justify-between">
              <button type="button" aria-expanded={!leftCollapsed} onClick={() => setLeftCollapsed((value) => !value)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700">
                {leftCollapsed ? "Show" : "Hide"} algorithms
              </button>
              <button type="button" aria-expanded={!rightCollapsed} onClick={() => setRightCollapsed((value) => !value)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700">
                {rightCollapsed ? "Show" : "Hide"} details
              </button>
              <button
                type="button"
                aria-pressed={learning.progress.statuses[selectedAlgorithm] === "Completed"}
                onClick={() => learning.setStatus(selectedAlgorithm, learning.progress.statuses[selectedAlgorithm] === "Completed" ? "Not Started" : "Completed")}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700"
              >
                {learning.progress.statuses[selectedAlgorithm] === "Completed" ? "Mark incomplete" : "Mark completed"}
              </button>
            </div>
            <InputSection
              algorithm={selectedAlgorithm}
              initialData={inputData}
              onVisualize={handleVisualize}
              operation={operation}
              onOperationChange={setOperation}
              targetValue={targetValue}
              onTargetChange={handleTargetChange}
            />

            <VisualizationCanvas
              algorithm={selectedAlgorithm}
              currentStep={currentStep}
              step={activeStep}
              totalSteps={steps.length}
              isBookmarked={learning.progress.bookmarks.includes(selectedAlgorithm)}
              onToggleBookmark={() => learning.toggleBookmark(selectedAlgorithm)}
            />

            <section className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-3 xl:grid-cols-6 dark:border-[var(--border)] dark:bg-[var(--surface)]">
              {[
                ["Step", `${currentStep + 1}/${steps.length}`],
                ["Progress", `${steps.length > 1 ? Math.round((currentStep / (steps.length - 1)) * 100) : 0}%`],
                ["Comparisons", activeStep?.comparisons ?? 0],
                ["Swaps", activeStep?.swaps ?? 0],
                ["Writes", activeStep?.writes ?? 0],
                ["Visited", activeStep?.visited ?? 0],
                ["Recursion", activeStep?.recursionDepth ?? 0],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-[var(--surface-elevated)]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">{value}</p>
                </div>
              ))}
            </section>

            <PlaybackControls
              currentStep={currentStep}
              isPlaying={isPlaying}
              onNext={() => markStep(next)}
              onPlayPause={handlePlay}
              onPrevious={() => markStep(previous)}
              onReset={() => markStep(restart)}
              onFirst={() => markStep(first)}
              onLast={() => markStep(last)}
              onSeek={(step) => markStep(() => seek(step))}
              onSpeedChange={setSpeed}
              speed={speed}
              totalSteps={steps.length}
            />
            <LearningMode
              algorithm={selectedAlgorithm}
              steps={steps}
              currentStep={currentStep}
              isPlaying={isPlaying}
              onNext={next}
              onTogglePlayback={togglePlayback}
              sessionId={sessionId}
              category={currentAlgorithmData?.category ?? "Other"}
              onQuizAttempt={recordQuizAttempt}
              preferredMode={learning.progress.preferences.learningMode}
              onModeChange={(mode) => learning.updatePreferences({ learningMode: mode })}
              onQuizComplete={learning.recordQuizResult}
              savedAttempts={learning.progress.quizAttempts}
              onRetry={retryQuiz}
              playbackCompletionVersion={playbackCompletionVersion}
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
          isBookmarked={learning.progress.bookmarks.includes(selectedAlgorithm)}
          onToggleBookmark={() => learning.toggleBookmark(selectedAlgorithm)}
        />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AppErrorBoundary>
          <AppContent />
        </AppErrorBoundary>
      </MotionConfig>
    </ThemeProvider>
  );
}
