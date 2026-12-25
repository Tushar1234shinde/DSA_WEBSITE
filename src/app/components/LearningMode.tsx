import { useEffect, useMemo, useRef, useState } from "react";
import { Brain, RotateCcw, SkipForward, Trophy, X } from "lucide-react";
import { type VisualizationStep } from "../data/visualization";
import { type QuizAttempt } from "../data/learningStorage";

interface LearningModeProps {
  algorithm: string;
  steps: VisualizationStep[];
  currentStep: number;
  isPlaying: boolean;
  onSeek: (step: number) => void;
  onNext: () => void;
  onTogglePlayback: () => void;
  sessionId: string;
  category: string;
  onQuizAttempt: (attempt: QuizAttempt) => void;
  preferredMode: "Watch" | "Predict";
  onModeChange: (mode: "Watch" | "Predict") => void;
  onQuizComplete: (correct: number, bestStreak: number) => void;
  savedAttempts: QuizAttempt[];
  onRetry: () => void;
}

function scoreFromAttempts(attempts: QuizAttempt[]): Score {
  let streak = 0;
  let bestStreak = 0;
  attempts.forEach((attempt) => {
    if (attempt.skipped || !attempt.correct) streak = 0;
    else {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
    }
  });
  return {
    attempted: attempts.length,
    correct: attempts.filter((attempt) => !attempt.skipped && attempt.correct).length,
    incorrect: attempts.filter((attempt) => !attempt.skipped && !attempt.correct).length,
    skipped: attempts.filter((attempt) => attempt.skipped).length,
    streak,
    bestStreak,
  };
}

interface Score {
  attempted: number;
  correct: number;
  incorrect: number;
  skipped: number;
  streak: number;
  bestStreak: number;
}

interface Question {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function makeQuestion(algorithm: string, step: VisualizationStep): Question | null {
  const operation = step.operationId ?? "step";
  if (!["compare", "swap", "pivot", "merge", "visit", "insert", "delete", "push", "pop", "enqueue", "dequeue"].includes(operation)) return null;

  if (algorithm === "Bubble Sort" && step.comparedIndices?.length === 2) {
    const [left, right] = step.comparedIndices;
    const leftValue = step.array[left];
    const rightValue = step.array[right];
    const shouldSwap = leftValue > rightValue;
    const choices = shouldSwap
      ? [`Swap ${leftValue} and ${rightValue}`, `Leave ${leftValue} and ${rightValue} unchanged`, `Move ${leftValue} to the front`, `Skip the remaining comparisons`]
      : [`Leave ${leftValue} and ${rightValue} unchanged`, `Swap ${leftValue} and ${rightValue}`, `Move ${rightValue} to the front`, `Stop Bubble Sort now`];
    const correctIndex = choices.findIndex((choice) => choice === (shouldSwap ? `Swap ${leftValue} and ${rightValue}` : `Leave ${leftValue} and ${rightValue} unchanged`));
    return {
      prompt: `Array currently contains ${step.array.join(", ")}. What should Bubble Sort do next?`,
      options: choices,
      correctIndex,
      explanation: shouldSwap
        ? `${leftValue} is greater than ${rightValue}, so swapping moves the larger value toward the end.`
        : `${leftValue} is not greater than ${rightValue}, so leaving this pair unchanged preserves the pass order.`,
    };
  }

  if (algorithm === "Binary Search" && step.midIndex != null) {
    const midValue = step.array[step.midIndex];
    const target = Number(step.message.match(/target\s+(-?\d+)/i)?.[1] ?? midValue);
    const shouldGoRight = midValue < target;
    const choices = midValue === target
      ? ["Return mid as the result", "Move low to mid + 1", "Move high to mid - 1", "Search again from index 0"]
      : shouldGoRight
        ? ["Move low to mid + 1", "Move high to mid - 1", "Return mid as the result", "Search again from index 0"]
        : ["Move high to mid - 1", "Move low to mid + 1", "Return mid as the result", "Randomize the array"];
    const correctIndex = 0;
    return {
      prompt: `With mid = ${step.midIndex}, arr[mid] = ${midValue}, and target = ${target}, what happens next?`,
      options: choices,
      correctIndex,
      explanation: midValue === target
        ? `${midValue} equals target ${target}, so the search found the target at mid.`
        : shouldGoRight
          ? `${midValue} is smaller than target ${target}, so low must move to mid + 1.`
          : `${midValue} is larger than target ${target}, so high must move to mid - 1.`,
    };
  }

  const active = step.activeIndices?.[0];
  const choices = [
    `Continue the current ${algorithm} operation`,
    "Restart the entire algorithm",
    "Eliminate all remaining elements",
    "Complete without another state change",
  ];
  const correctIndex = 0;
  return {
    prompt: `${step.message} What is the next meaningful action?`,
    options: choices,
    correctIndex,
    explanation: `The current state advances ${algorithm} by continuing ${operation.replace("-", " ")}${active != null ? ` at index ${active}` : ""}.`,
  };
}

export const LearningMode = ({
  algorithm,
  steps,
  currentStep,
  isPlaying,
  onSeek,
  onNext,
  onTogglePlayback,
  sessionId,
  category,
  onQuizAttempt,
  preferredMode,
  onModeChange,
  onQuizComplete,
  savedAttempts,
  onRetry,
}: LearningModeProps) => {
  const [mode, setMode] = useState<"Watch" | "Predict">(preferredMode);
  const sessionAttempts = savedAttempts.filter((attempt) => attempt.id.startsWith(`${sessionId}:`));
  const [score, setScore] = useState<Score>(() => scoreFromAttempts(sessionAttempts));
  const [answeredIndex, setAnsweredIndex] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const scoredSteps = useRef(new Set<number>(sessionAttempts.map((attempt) => Number(attempt.id.slice(attempt.id.lastIndexOf(":") + 1)))));
  const resultsRecorded = useRef(false);

  const step = steps[currentStep] ?? null;
  const question = useMemo(() => mode === "Predict" && step ? makeQuestion(algorithm, step) : null, [algorithm, mode, step]);

  useEffect(() => {
    if (mode === "Predict" && isPlaying && question && !scoredSteps.current.has(currentStep) && answeredIndex === null) {
      onTogglePlayback();
    }
  }, [answeredIndex, currentStep, isPlaying, mode, onTogglePlayback, question]);

  useEffect(() => {
    if (currentStep === steps.length - 1 && mode === "Predict" && score.attempted > 0 && !showResults) {
      setShowResults(true);
      if (!resultsRecorded.current) {
        resultsRecorded.current = true;
        onQuizComplete(score.correct, score.bestStreak);
      }
    }
  }, [currentStep, mode, onQuizComplete, score.attempted, score.bestStreak, score.correct, showResults, steps.length]);

  useEffect(() => {
    const attempts = savedAttempts.filter((attempt) => attempt.id.startsWith(`${sessionId}:`));
    setScore(scoreFromAttempts(attempts));
    setAnsweredIndex(null);
    setMistakes([]);
    setShowResults(false);
    scoredSteps.current = new Set(attempts.map((attempt) => Number(attempt.id.slice(attempt.id.lastIndexOf(":") + 1))));
    resultsRecorded.current = false;
  }, [algorithm, sessionId, steps]);

  const selectAnswer = (optionIndex: number) => {
    if (!question || answeredIndex !== null) return;
    setAnsweredIndex(optionIndex);
    if (scoredSteps.current.has(currentStep)) return;
    scoredSteps.current.add(currentStep);
    const isCorrect = optionIndex === question.correctIndex;
    onQuizAttempt({
      id: `${sessionId}:${currentStep}`,
      algorithm,
      category,
      correct: isCorrect,
      skipped: false,
      date: new Date().toISOString(),
    });
    setScore((previous) => {
      const streak = isCorrect ? previous.streak + 1 : 0;
      return {
        attempted: previous.attempted + 1,
        correct: previous.correct + (isCorrect ? 1 : 0),
        incorrect: previous.incorrect + (isCorrect ? 0 : 1),
        skipped: previous.skipped,
        streak,
        bestStreak: Math.max(previous.bestStreak, streak),
      };
    });
    if (!isCorrect) setMistakes((previous) => [...previous, question.explanation]);
  };

  const skipQuestion = () => {
    if (!question) return;
    if (!scoredSteps.current.has(currentStep)) {
      scoredSteps.current.add(currentStep);
      onQuizAttempt({
        id: `${sessionId}:${currentStep}`,
        algorithm,
        category,
        correct: false,
        skipped: true,
        date: new Date().toISOString(),
      });
      setScore((previous) => ({ ...previous, attempted: previous.attempted + 1, skipped: previous.skipped + 1, streak: 0 }));
      setMistakes((previous) => [...previous, `Skipped: ${question.explanation}`]);
    }
    setAnsweredIndex(null);
    onNext();
    window.setTimeout(onTogglePlayback, 0);
  };

  const resume = () => {
    setAnsweredIndex(null);
    onNext();
    window.setTimeout(onTogglePlayback, 0);
  };

  const accuracy = score.attempted ? Math.round((score.correct / score.attempted) * 100) : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Brain className="size-4 text-blue-600" />
          <span className="text-sm font-semibold">Learning mode</span>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
          {(["Watch", "Predict"] as const).map((item) => (
            <button key={item} type="button" onClick={() => { setMode(item); onModeChange(item); setAnsweredIndex(null); }} className={`rounded-lg px-3 py-2 text-xs font-semibold ${mode === item ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" : "text-slate-500"}`}>{item}</button>
          ))}
        </div>
      </div>

      {mode === "Predict" && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 xl:grid-cols-7">
          {[["Attempted", score.attempted], ["Correct", score.correct], ["Incorrect", score.incorrect], ["Skipped", score.skipped], ["Accuracy", `${accuracy}%`], ["Streak", score.streak], ["Best", score.bestStreak]].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-slate-50 px-2 py-2 text-slate-500 dark:bg-slate-900"><span className="block text-[9px] uppercase">{label}</span><strong className="text-sm text-slate-900 dark:text-slate-100">{value}</strong></div>
          ))}
        </div>
      )}

      {mode === "Predict" && question && answeredIndex === null && (
        <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-500/20 dark:bg-blue-500/10">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{question.prompt}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {question.options.map((option, index) => (
              <button key={option} type="button" onClick={() => selectAnswer(index)} className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-left text-sm transition hover:border-blue-400 dark:border-slate-700 dark:bg-slate-950">{String.fromCharCode(65 + index)}. {option}</button>
            ))}
          </div>
          <button type="button" onClick={skipQuestion} className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500"><SkipForward className="size-3" />Skip question</button>
        </div>
      )}

      {mode === "Predict" && question && answeredIndex !== null && (
        <div className={`mt-3 rounded-xl border p-4 ${answeredIndex === question.correctIndex ? "border-emerald-200 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10" : "border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/10"}`}>
          <p className="text-sm font-semibold">{answeredIndex === question.correctIndex ? "Correct" : "Incorrect"}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{question.explanation}</p>
          <button type="button" onClick={resume} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Continue</button>
        </div>
      )}

      {showResults && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-950">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3"><Trophy className="size-6 text-amber-500" /><h2 className="text-xl font-semibold">Session results</h2></div>
              <button type="button" aria-label="Close results" onClick={() => setShowResults(false)}><X className="size-5" /></button>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-xs text-slate-500">Final score</p><p className="mt-1 text-2xl font-semibold">{score.correct}/{score.attempted}</p></div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-xs text-slate-500">Accuracy</p><p className="mt-1 text-2xl font-semibold">{accuracy}%</p></div>
            </div>
            {mistakes.length > 0 && <div className="mt-4 max-h-32 overflow-y-auto rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="text-xs font-semibold uppercase text-slate-500">Review</p>{mistakes.map((mistake, index) => <p key={index} className="mt-2 text-sm text-slate-600 dark:text-slate-400">{mistake}</p>)}</div>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowResults(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm dark:border-slate-700">Return to visualization</button>
              <button type="button" onClick={() => { setMistakes([]); setShowResults(false); resultsRecorded.current = false; onRetry(); onSeek(0); }} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"><RotateCcw className="size-4" />Retry</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
