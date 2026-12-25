import { useEffect, useMemo, useRef, useState } from "react";
import { Brain, RotateCcw, SkipForward, Trophy } from "lucide-react";
import { type VisualizationStep } from "../data/visualization";
import { type QuizAttempt } from "../data/learningStorage";
import { createPredictionQuestion } from "../data/predictQuestions";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";

interface LearningModeProps {
  algorithm: string;
  steps: VisualizationStep[];
  currentStep: number;
  isPlaying: boolean;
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
  playbackCompletionVersion: number;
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

export const LearningMode = ({
  algorithm,
  steps,
  currentStep,
  isPlaying,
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
  playbackCompletionVersion,
}: LearningModeProps) => {
  const [mode, setMode] = useState<"Watch" | "Predict">(preferredMode);
  const sessionAttempts = savedAttempts.filter((attempt) => attempt.id.startsWith(`${sessionId}:`));
  const [score, setScore] = useState<Score>(() => scoreFromAttempts(sessionAttempts));
  const [answeredIndex, setAnsweredIndex] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const scoredSteps = useRef(new Set<number>(sessionAttempts.map((attempt) => Number(attempt.id.slice(attempt.id.lastIndexOf(":") + 1)))));
  const resultsRecorded = useRef(false);
  const observedCompletionVersion = useRef(playbackCompletionVersion);

  const step = steps[currentStep] ?? null;
  const question = useMemo(
    () => mode === "Predict" && step
      ? createPredictionQuestion(algorithm, step, sessionId, currentStep, steps[currentStep + 1])
      : null,
    [algorithm, currentStep, mode, sessionId, step, steps],
  );

  useEffect(() => {
    if (mode === "Predict" && isPlaying && question && !scoredSteps.current.has(currentStep) && answeredIndex === null) {
      onTogglePlayback();
    }
  }, [answeredIndex, currentStep, isPlaying, mode, onTogglePlayback, question]);

  useEffect(() => {
    if (!showResults || resultsRecorded.current) return;
    resultsRecorded.current = true;
    onQuizComplete(score.correct, score.bestStreak);
  }, [onQuizComplete, score.bestStreak, score.correct, showResults]);

  useEffect(() => {
    if (observedCompletionVersion.current === playbackCompletionVersion) return;
    observedCompletionVersion.current = playbackCompletionVersion;
    if (mode === "Predict" && score.attempted > 0) {
      setShowResults(true);
    }
  }, [mode, playbackCompletionVersion, score.attempted]);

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
    const nextIsLast = currentStep + 1 >= steps.length - 1;
    onNext();
    if (nextIsLast) {
      setShowResults(true);
      return;
    }
    onTogglePlayback();
  };

  const resume = () => {
    setAnsweredIndex(null);
    const nextIsLast = currentStep + 1 >= steps.length - 1;
    onNext();
    if (nextIsLast) {
      setShowResults(true);
      return;
    }
    onTogglePlayback();
  };

  const answered = score.correct + score.incorrect;
  const accuracy = answered ? Math.round((score.correct / answered) * 100) : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Brain className="size-4 text-blue-600" />
          <span className="text-sm font-semibold">Learning mode</span>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
          {(["Watch", "Predict"] as const).map((item) => (
            <button key={item} type="button" aria-pressed={mode === item} onClick={() => { setMode(item); onModeChange(item); setAnsweredIndex(null); }} className={`rounded-lg px-3 py-2 text-xs font-semibold ${mode === item ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" : "text-slate-500"}`}>{item}</button>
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

      {mode === "Predict" && !question && !showResults && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300" role="status">
          No decision question is available at this step. Advance to a modeled operation to continue predicting.
        </p>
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
        <div role="status" aria-live="polite" className={`mt-3 rounded-xl border p-4 ${answeredIndex === question.correctIndex ? "border-emerald-200 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10" : "border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/10"}`}>
          <p className="text-sm font-semibold">{answeredIndex === question.correctIndex ? "Correct" : "Incorrect"}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{question.explanation}</p>
          <button type="button" onClick={resume} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Continue</button>
        </div>
      )}

      <Dialog open={showResults} onOpenChange={setShowResults}>
        {showResults && (
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center gap-3"><Trophy className="size-6 text-amber-500" /><DialogTitle className="text-xl">Session results</DialogTitle></div>
              <DialogDescription>Review your answers and learning score for this attempt.</DialogDescription>
            </DialogHeader>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-xs text-slate-500">Final score</p><p className="mt-1 text-2xl font-semibold">{score.correct}/{score.attempted}</p></div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900"><p className="text-xs text-slate-500">Accuracy</p><p className="mt-1 text-2xl font-semibold">{accuracy}%</p></div>
            </div>
            {mistakes.length > 0 && <div className="mt-4 max-h-32 overflow-y-auto rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="text-xs font-semibold uppercase text-slate-500">Review</p>{mistakes.map((mistake, index) => <p key={index} className="mt-2 text-sm text-slate-600 dark:text-slate-400">{mistake}</p>)}</div>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowResults(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm dark:border-slate-700">Return to visualization</button>
              <button type="button" onClick={() => { setMistakes([]); setShowResults(false); resultsRecorded.current = false; onRetry(); }} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"><RotateCcw className="size-4" />Retry</button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
};
