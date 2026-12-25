import { algorithmCategories } from "./algorithms";

export const LEARNING_STORAGE_KEY = "dsa-learning-progress";
export const LEARNING_SCHEMA_VERSION = 2;

export type TopicStatus = "Not Started" | "In Progress" | "Completed";

export interface LearningSession {
  sessionId?: string;
  algorithm: string;
  step: number;
  input: number[];
  target: number | null;
  operation?: {
    action: string;
    position?: "head" | "tail" | "position";
    index?: number;
    value?: number;
    startNode?: number;
    from?: number;
    to?: number;
    weight?: number;
    traversal?: "preorder" | "inorder" | "postorder";
    edges?: string;
  };
  language: string;
  updatedAt: string;
}

export interface QuizAttempt {
  id: string;
  algorithm: string;
  category: string;
  correct: boolean;
  skipped: boolean;
  date: string;
}

export interface DayActivity {
  date: string;
  minutes: number;
  interactions: number;
}

export interface LearningPreferences {
  theme: "light" | "dark";
  speed: number;
  language: string;
  codeFontSize: number;
  sidebarCollapsed: boolean;
  detailsCollapsed: boolean;
  lastAlgorithm: string;
  learningMode: "Watch" | "Predict";
}

export interface LearningProgress {
  version: number;
  statuses: Record<string, TopicStatus>;
  completedAt: Record<string, string>;
  visitedAt: Record<string, string>;
  bookmarks: string[];
  recent: string[];
  lastSession: LearningSession | null;
  quizAttempts: QuizAttempt[];
  bestQuizScore: number;
  bestAnswerStreak: number;
  activity: Record<string, DayActivity>;
  totalActiveSeconds: number;
  updatedAt: string;
  preferences: LearningPreferences;
}

export const defaultPreferences: LearningPreferences = {
  // Used only when importing older progress exports. ThemeContext owns the
  // active setting in dsa-theme, so progress synchronization cannot override it.
  theme: "dark",
  speed: 1,
  language: "Pseudocode",
  codeFontSize: 12,
  sidebarCollapsed: false,
  detailsCollapsed: false,
  lastAlgorithm: "Bubble Sort",
  learningMode: "Watch",
};

export function createEmptyProgress(): LearningProgress {
  return {
    version: LEARNING_SCHEMA_VERSION,
    statuses: {},
    completedAt: {},
    visitedAt: {},
    bookmarks: [],
    recent: [],
    lastSession: null,
    quizAttempts: [],
    bestQuizScore: 0,
    bestAnswerStreak: 0,
    activity: {},
    totalActiveSeconds: 0,
    updatedAt: new Date().toISOString(),
    preferences: { ...defaultPreferences },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateLearningProgress(value: unknown): value is LearningProgress {
  if (!isRecord(value)) return false;
  if (value.version === 1) {
    value.version = 2;
    value.completedAt = {};
    value.visitedAt = {};
  }
  if (value.version !== LEARNING_SCHEMA_VERSION) return false;
  if (!isRecord(value.statuses) || !isRecord(value.completedAt) || !isRecord(value.visitedAt) || !Array.isArray(value.bookmarks) || !Array.isArray(value.recent)) return false;
  if (!Array.isArray(value.quizAttempts) || !isRecord(value.activity) || !isRecord(value.preferences)) return false;
  if (typeof value.totalActiveSeconds !== "number" || !Number.isFinite(value.totalActiveSeconds) || value.totalActiveSeconds < 0) return false;
  if (typeof value.bestQuizScore !== "number" || typeof value.bestAnswerStreak !== "number" || typeof value.updatedAt !== "string") return false;
  if (value.lastSession !== null && !isRecord(value.lastSession)) return false;
  const topicNames = new Set(algorithmCategories.flatMap((category) => category.items));
  const preferences = value.preferences;
  const session = value.lastSession as Record<string, unknown> | null;
  const sessionOperation = session?.operation;
  const sessionOperationValid = sessionOperation === undefined || (isRecord(sessionOperation)
    && typeof sessionOperation.action === "string"
    && (sessionOperation.position === undefined || ["head", "tail", "position"].includes(String(sessionOperation.position)))
    && ["index", "value", "startNode", "from", "to", "weight"].every((key) => sessionOperation[key] === undefined || (typeof sessionOperation[key] === "number" && Number.isSafeInteger(sessionOperation[key])))
    && (sessionOperation.traversal === undefined || ["preorder", "inorder", "postorder"].includes(String(sessionOperation.traversal)))
    && (sessionOperation.edges === undefined || (typeof sessionOperation.edges === "string" && sessionOperation.edges.length <= 1000)));
  const statusesValid = Object.entries(value.statuses).every(([name, status]) =>
    topicNames.has(name) && (status === "Not Started" || status === "In Progress" || status === "Completed"));
  const activityValid = Object.entries(value.activity).every(([date, entry]) =>
    /^\d{4}-\d{2}-\d{2}$/.test(date) && isRecord(entry)
    && typeof entry.minutes === "number" && Number.isFinite(entry.minutes) && entry.minutes >= 0
    && typeof entry.interactions === "number" && Number.isFinite(entry.interactions) && entry.interactions >= 0);
  const preferenceValid = (preferences.theme === "light" || preferences.theme === "dark")
    && typeof preferences.speed === "number" && Number.isFinite(preferences.speed) && preferences.speed >= 0.25 && preferences.speed <= 4
    && typeof preferences.language === "string" && typeof preferences.codeFontSize === "number"
    && preferences.codeFontSize >= 10 && preferences.codeFontSize <= 18
    && typeof preferences.sidebarCollapsed === "boolean" && typeof preferences.detailsCollapsed === "boolean"
    && typeof preferences.lastAlgorithm === "string" && topicNames.has(preferences.lastAlgorithm)
    && (preferences.learningMode === "Watch" || preferences.learningMode === "Predict");
  const sessionValid = session === null || (
    typeof session.algorithm === "string" && topicNames.has(session.algorithm)
    && Number.isInteger(session.step) && Number(session.step) >= 0
    && Array.isArray(session.input) && session.input.length <= 50 && session.input.every((item) => typeof item === "number" && Number.isFinite(item))
    && (session.target === null || typeof session.target === "number")
    && sessionOperationValid
    && typeof session.language === "string" && typeof session.updatedAt === "string");
  return statusesValid && activityValid && preferenceValid && sessionValid
    && value.bookmarks.every((item) => typeof item === "string" && topicNames.has(item))
    && value.recent.every((item) => typeof item === "string")
    && value.quizAttempts.every((attempt) => isRecord(attempt)
      && typeof attempt.id === "string"
      && typeof attempt.algorithm === "string"
      && typeof attempt.category === "string"
      && typeof attempt.correct === "boolean"
      && typeof attempt.skipped === "boolean"
      && typeof attempt.date === "string");
}

export function parseLearningProgress(raw: string | null): LearningProgress {
  if (!raw) return createEmptyProgress();
  const parsed: unknown = JSON.parse(raw);
  if (!validateLearningProgress(parsed)) throw new Error("Learning progress has an unsupported or invalid structure.");
  return parsed;
}

export function readLearningProgress(storage: Storage = localStorage): LearningProgress {
  try {
    return parseLearningProgress(storage.getItem(LEARNING_STORAGE_KEY));
  } catch (error) {
    const raw = storage.getItem(LEARNING_STORAGE_KEY);
    if (raw) {
      try {
        storage.setItem(`${LEARNING_STORAGE_KEY}.recovery.${Date.now()}`, raw);
      } catch {
        // Keep the original value untouched when recovery storage is unavailable.
      }
    }
    console.error("Unable to load saved learning progress; a recovery copy was retained when possible.", error);
    return createEmptyProgress();
  }
}

export function writeLearningProgress(progress: LearningProgress, storage: Storage = localStorage) {
  const next = { ...progress, version: LEARNING_SCHEMA_VERSION, updatedAt: new Date().toISOString() };
  try {
    storage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(next));
  } catch (error) {
    console.error("Unable to save learning progress. Browser storage may be full or disabled.", error);
    throw new Error("Could not save learning progress. Free browser storage space and try again.");
  }
}

export function categoryStats(progress: LearningProgress) {
  return algorithmCategories.map((category) => {
    const completed = category.items.filter((name) => progress.statuses[name] === "Completed").length;
    const inProgress = category.items.filter((name) => progress.statuses[name] === "In Progress").length;
    return { ...category, completed, inProgress, total: category.items.length, percentage: category.items.length ? Math.round((completed / category.items.length) * 100) : 0 };
  });
}

export function quizStats(attempts: QuizAttempt[]) {
  const answered = attempts.filter((attempt) => !attempt.skipped);
  const correct = answered.filter((attempt) => attempt.correct).length;
  return { attempted: attempts.length, answered: answered.length, correct, incorrect: answered.length - correct, skipped: attempts.length - answered.length, accuracy: answered.length ? Math.round((correct / answered.length) * 100) : 0 };
}

export function streakStats(activity: Record<string, DayActivity>, now = new Date()) {
  const days = Object.keys(activity).filter((date) => activity[date].interactions > 0).sort();
  if (!days.length) return { current: 0, longest: 0, activeDays: 0 };
  let longest = 1;
  let run = 1;
  for (let index = 1; index < days.length; index += 1) {
    const previous = days[index - 1].split("-").map(Number);
    const current = days[index].split("-").map(Number);
    const gap = (Date.UTC(current[0], current[1] - 1, current[2]) - Date.UTC(previous[0], previous[1] - 1, previous[2])) / 86400000;
    run = gap === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  const today = localDateKey(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = localDateKey(yesterdayDate);
  let current = 0;
  let cursor = days.includes(today) ? new Date(now) : days.includes(yesterday) ? yesterdayDate : null;
  while (cursor && activity[localDateKey(cursor)]?.interactions) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { current, longest, activeDays: days.length };
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
