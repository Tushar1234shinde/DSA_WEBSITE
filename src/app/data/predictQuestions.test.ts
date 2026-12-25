import { describe, expect, it } from "vitest";
import { createPredictionQuestion } from "./predictQuestions";
import { generateVisualizationSteps } from "./visualization";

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
});
