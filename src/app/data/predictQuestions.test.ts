import { describe, expect, it } from "vitest";
import { algorithmCategories } from "./algorithms";
import { createPredictionQuestion } from "./predictQuestions";
import { generateVisualizationSteps, getDefaultInput } from "./visualization";

describe("execution-derived prediction questions", () => {
  it("offers one meaningful Bubble Sort answer among four distinct options", () => {
    const steps = generateVisualizationSteps("Bubble Sort", [5, 2]);
    const stepIndex = steps.findIndex((step) => step.operationId === "compare");
    const question = createPredictionQuestion("Bubble Sort", steps[stepIndex], "quiz-a", stepIndex);

    expect(question).not.toBeNull();
    expect(question?.options).toHaveLength(4);
    expect(new Set(question?.options).size).toBe(4);
    expect(question?.options[question!.correctIndex]).toBe("Swap indices 0 and 1");
    expect(createPredictionQuestion("Bubble Sort", steps[stepIndex], "quiz-a", stepIndex)).toEqual(question);
  });

  it("uses the sorted Binary Search state and the actual target to select the boundary", () => {
    const steps = generateVisualizationSteps("Binary Search", [8, 1, 4], 8);
    const stepIndex = steps.findIndex((step) => step.operationId === "compare" && step.array[step.midIndex!] < 8);
    const question = createPredictionQuestion("Binary Search", steps[stepIndex], "quiz-b", stepIndex);

    expect(question).not.toBeNull();
    expect(question?.options).toHaveLength(4);
    expect(new Set(question?.options).size).toBe(4);
    expect(question?.options[question!.correctIndex]).toBe("Move low to mid + 1");
    expect(question?.prompt).toContain("target = 8");
  });

  it("does not fabricate questions for unsupported topics or non-comparison states", () => {
    const step = generateVisualizationSteps("Insertion Sort", [2, 1])[0];
    expect(createPredictionQuestion("Insertion Sort", step, "quiz-c", 0)).toBeNull();
    expect(createPredictionQuestion("Bubble Sort", step, "quiz-c", 0)).toBeNull();
  });

  it("creates distinct execution-derived questions for decision steps across topics", () => {
    const decisionOperations = new Set([
      "compare", "block-compare", "select-min", "pivot", "visit", "enqueue",
      "push", "relax", "finalize", "update-low", "update-high", "insert",
      "delete", "write", "shift", "reverse-step", "peek", "front", "clear",
    ]);
    let covered = 0;
    for (const algorithm of algorithmCategories.flatMap((category) => category.items)) {
      const steps = generateVisualizationSteps(algorithm, getDefaultInput(algorithm), 16);
      const index = steps.findIndex((step, stepIndex) =>
        decisionOperations.has(step.operationId ?? "") && Boolean(steps[stepIndex + 1]?.operationId));
      if (index < 0) continue;
      const question = createPredictionQuestion(algorithm, steps[index], "all-topics", index, steps[index + 1]);
      if (!question) continue;
      covered += 1;
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options[question.correctIndex]).toBeTruthy();
      expect(question.explanation.length).toBeGreaterThan(0);
    }
    expect(covered).toBeGreaterThanOrEqual(18);
  });
});
