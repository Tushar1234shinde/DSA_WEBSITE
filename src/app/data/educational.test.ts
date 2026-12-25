import { describe, expect, it } from "vitest";
import { algorithmCategories } from "./algorithms";
import { getActiveCodeLine, getCodeSamples } from "./educational";
import { getDefaultInput, generateVisualizationSteps } from "./visualization";

const sortingFunctions: Record<string, string> = {
  "Bubble Sort": "bubbleSort",
  "Insertion Sort": "insertionSort",
  "Selection Sort": "selectionSort",
  "Merge Sort": "mergeSort",
  "Quick Sort": "quickSort",
};

describe("educational code samples", () => {
  it("provides topic-specific samples in every supported language", () => {
    const topics = algorithmCategories.flatMap((category) => category.items);
    for (const topic of topics) {
      const samples = getCodeSamples(topic);
      expect(Object.values(samples).every((sample) => sample.trim().length > 0), topic).toBe(true);
      expect(samples.JavaScript, `${topic} must not use a generic fallback`).not.toContain("algorithm(arr)");
      expect(() => new Function(samples.JavaScript), `${topic} JavaScript syntax`).not.toThrow();
    }
  });

  it.each(Object.entries(sortingFunctions))("%s JavaScript implementation sorts adversarial samples", (algorithm, functionName) => {
    const source = getCodeSamples(algorithm).JavaScript;
    const sort = new Function(`${source}; return ${functionName};`)() as (values: number[]) => number[];
    for (const input of [[], [3], [2, 1], [4, 3, 2, 1], [-4, 2, -4, 0, 8], [7, 7, 7]]) {
      const original = [...input];
      expect(sort([...input])).toEqual([...input].sort((a, b) => a - b));
      expect(input).toEqual(original);
    }
  });

  it("maps modeled execution operations to code lines in all supported languages", () => {
    const skipped = new Set(["start", "complete", "not-found", "underflow"]);
    const unmapped = new Set<string>();
    for (const topic of algorithmCategories.flatMap((category) => category.items)) {
      for (const language of ["Pseudocode", "Java", "C++", "Python", "JavaScript"] as const) {
        const steps = generateVisualizationSteps(topic, getDefaultInput(topic), 16);
        for (const step of steps) {
          const operation = step.operationId;
          if (!operation || skipped.has(operation) || operation.startsWith("line-")) continue;
          if (getActiveCodeLine(topic, language, step) === null) unmapped.add(`${topic}/${language}/${operation}`);
        }
      }
    }
    expect([...unmapped].slice(0, 100), `${unmapped.size} algorithm/language/operation mappings are missing`).toEqual([]);
  });
});
