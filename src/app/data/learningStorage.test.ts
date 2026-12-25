import { describe, expect, it } from "vitest";
import {
  LEARNING_STORAGE_KEY,
  createEmptyProgress,
  parseLearningProgress,
  quizStats,
  readLearningProgress,
  streakStats,
  writeLearningProgress,
  type DayActivity,
} from "./learningStorage";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
}

describe("versioned learning progress storage", () => {
  it("round-trips saved state and migrates version 1 records", () => {
    const storage = new MemoryStorage();
    const progress = createEmptyProgress();
    progress.bookmarks = ["Bubble Sort"];
    progress.lastSession = {
      algorithm: "Breadth-First Search",
      step: 2,
      input: [0, 1, 2],
      target: null,
      operation: { action: "bfs", startNode: 1, edges: "0-1, 1-2" },
      language: "Pseudocode",
      updatedAt: new Date().toISOString(),
    };
    writeLearningProgress(progress, storage);
    expect(readLearningProgress(storage).bookmarks).toEqual(["Bubble Sort"]);
    expect(readLearningProgress(storage).lastSession?.operation).toEqual(progress.lastSession?.operation);

    const invalidOperation = JSON.parse(JSON.stringify(progress)) as Record<string, unknown>;
    const invalidSession = invalidOperation.lastSession as Record<string, unknown>;
    invalidSession.operation = { action: "bfs", startNode: Number.NaN };
    expect(() => parseLearningProgress(JSON.stringify(invalidOperation))).toThrow(/invalid structure/);

    const legacy: Record<string, unknown> = { ...createEmptyProgress(), version: 1 };
    delete legacy.completedAt;
    delete legacy.visitedAt;
    expect(parseLearningProgress(JSON.stringify(legacy)).version).toBe(2);
  });

  it("preserves a recovery copy when saved JSON is malformed", () => {
    const storage = new MemoryStorage();
    storage.setItem(LEARNING_STORAGE_KEY, "{not-json");

    expect(readLearningProgress(storage).statuses).toEqual({});
    expect(storage.key(1)).toMatch(/^dsa-learning-progress\.recovery\./);
    expect(storage.getItem(LEARNING_STORAGE_KEY)).toBe("{not-json");
  });

  it("reports quota failures instead of returning a success-shaped result", () => {
    const storage = new MemoryStorage();
    storage.setItem = () => { throw new DOMException("quota", "QuotaExceededError"); };
    expect(() => writeLearningProgress(createEmptyProgress(), storage)).toThrow(/Could not save learning progress/);
  });
});

describe("learning analytics calculations", () => {
  it("excludes skipped questions from accuracy", () => {
    const attempts = [
      { id: "1", algorithm: "Bubble Sort", category: "Sorting", correct: true, skipped: false, date: "" },
      { id: "2", algorithm: "Bubble Sort", category: "Sorting", correct: false, skipped: true, date: "" },
      { id: "3", algorithm: "Bubble Sort", category: "Sorting", correct: false, skipped: false, date: "" },
    ];
    expect(quizStats(attempts)).toMatchObject({ attempted: 3, answered: 2, correct: 1, incorrect: 1, skipped: 1, accuracy: 50 });
  });

  it("calculates streaks from local calendar dates across month and year boundaries", () => {
    const activity: Record<string, DayActivity> = {
      "2024-12-30": { date: "2024-12-30", minutes: 1, interactions: 1 },
      "2024-12-31": { date: "2024-12-31", minutes: 1, interactions: 1 },
      "2025-01-01": { date: "2025-01-01", minutes: 1, interactions: 1 },
    };
    expect(streakStats(activity, new Date(2025, 0, 1, 12))).toEqual({ current: 3, longest: 3, activeDays: 3 });
    expect(streakStats(activity, new Date(2025, 0, 3, 12)).current).toBe(0);
  });
});
