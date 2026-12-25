import { useCallback, useEffect, useMemo, useState } from "react";
import {
  categoryStats,
  createEmptyProgress,
  defaultPreferences,
  localDateKey,
  parseLearningProgress,
  quizStats,
  readLearningProgress,
  streakStats,
  writeLearningProgress,
  type LearningProgress,
  type LearningSession,
  type QuizAttempt,
  type TopicStatus,
} from "../data/learningStorage";

function persist(next: LearningProgress, setProgress: (progress: LearningProgress) => void) {
  const updated = { ...next, updatedAt: new Date().toISOString() };
  writeLearningProgress(updated);
  setProgress(updated);
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>(() => readLearningProgress());
  const [storageError, setStorageError] = useState("");

  const update = useCallback((mutate: (current: LearningProgress) => LearningProgress) => {
    try {
      persist(mutate(readLearningProgress()), setProgress);
      setStorageError("");
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Could not save progress.");
    }
  }, []);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== "dsa-learning-progress" || !event.newValue) return;
      try {
        setProgress(parseLearningProgress(event.newValue));
      } catch {
        setStorageError("Another browser tab saved malformed progress. Your current session is unchanged.");
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const setStatus = useCallback((algorithm: string, status: TopicStatus) => update((current) => ({
    ...current,
    statuses: { ...current.statuses, [algorithm]: status },
    completedAt: status === "Completed"
      ? { ...current.completedAt, [algorithm]: current.completedAt[algorithm] ?? new Date().toISOString() }
      : { ...current.completedAt, [algorithm]: "" },
  })), [update]);

  const toggleBookmark = useCallback((algorithm: string) => update((current) => ({
    ...current,
    bookmarks: current.bookmarks.includes(algorithm)
      ? current.bookmarks.filter((item) => item !== algorithm)
      : [...current.bookmarks, algorithm],
  })), [update]);

  const visitAlgorithm = useCallback((algorithm: string) => update((current) => ({
    ...current,
    statuses: current.statuses[algorithm] === "Completed" ? current.statuses : { ...current.statuses, [algorithm]: "In Progress" },
    visitedAt: { ...current.visitedAt, [algorithm]: new Date().toISOString() },
    recent: [algorithm, ...current.recent.filter((item) => item !== algorithm)].slice(0, 10),
    preferences: { ...current.preferences, lastAlgorithm: algorithm },
  })), [update]);

  const saveSession = useCallback((session: Omit<LearningSession, "updatedAt">) => update((current) => ({
    ...current,
    lastSession: { ...session, updatedAt: new Date().toISOString() },
  })), [update]);

  const markActivity = useCallback((minutes = 0, interaction = true) => update((current) => {
    const date = localDateKey();
    const existing = current.activity[date] ?? { date, minutes: 0, interactions: 0 };
    return {
      ...current,
      activity: {
        ...current.activity,
        [date]: {
          ...existing,
          minutes: existing.minutes + minutes,
          interactions: existing.interactions + (interaction ? 1 : 0),
        },
      },
      totalActiveSeconds: current.totalActiveSeconds + minutes * 60,
    };
  }), [update]);

  const recordQuizAttempt = useCallback((attempt: QuizAttempt) => update((current) => {
    if (current.quizAttempts.some((item) => item.id === attempt.id)) return current;
    return { ...current, quizAttempts: [...current.quizAttempts, attempt] };
  }), [update]);

  const recordQuizResult = useCallback((score: number, bestStreak: number) => update((current) => ({
    ...current,
    bestQuizScore: Math.max(current.bestQuizScore, score),
    bestAnswerStreak: Math.max(current.bestAnswerStreak, bestStreak),
  })), [update]);

  const updatePreferences = useCallback((values: Partial<LearningProgress["preferences"]>) => update((current) => ({
    ...current,
    preferences: { ...current.preferences, ...values },
  })), [update]);

  const resetProgress = useCallback(() => {
    const fresh = createEmptyProgress();
    fresh.preferences = progress.preferences;
    try {
      writeLearningProgress(fresh);
      setProgress(fresh);
      setStorageError("");
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Could not reset progress.");
    }
  }, [progress.preferences]);

  const resetPreferences = useCallback(() => update((current) => ({
    ...current,
    preferences: { ...defaultPreferences },
  })), [update]);

  const importProgress = useCallback((raw: string) => {
    if (raw.length > 2_000_000) throw new Error("Import file exceeds the 2 MB limit.");
    const imported = parseLearningProgress(raw);
    writeLearningProgress(imported);
    setProgress(imported);
    setStorageError("");
    return imported;
  }, []);

  const stats = useMemo(() => {
    const categories = categoryStats(progress);
    const quiz = quizStats(progress.quizAttempts);
    const streak = streakStats(progress.activity);
    const completed = Object.values(progress.statuses).filter((value) => value === "Completed").length;
    const inProgress = Object.values(progress.statuses).filter((value) => value === "In Progress").length;
    const total = categories.reduce((count, item) => count + item.total, 0);
    return {
      categories,
      quiz,
      streak,
      completed,
      inProgress,
      total,
      completion: total ? Math.round((completed / total) * 100) : 0,
    };
  }, [progress]);

  return {
    progress,
    stats,
    storageError,
    setStatus,
    toggleBookmark,
    visitAlgorithm,
    saveSession,
    markActivity,
    recordQuizAttempt,
    recordQuizResult,
    updatePreferences,
    resetProgress,
    resetPreferences,
    importProgress,
  };
}
