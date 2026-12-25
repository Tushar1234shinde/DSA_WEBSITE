import { describe, expect, it } from "vitest";
import { algorithmCategories } from "./algorithms";
import { generateVisualizationSteps, getDefaultInput } from "./visualization";

const sortingAlgorithms = [
  "Bubble Sort",
  "Selection Sort",
  "Insertion Sort",
  "Merge Sort",
  "Quick Sort",
];
const searchAlgorithms = ["Linear Search", "Binary Search", "Jump Search"];
const datasets = [
  [],
  [1],
  [2, 1],
  [1, 2, 3, 4, 5],
  [5, 4, 3, 2, 1],
  [7, 7, 7, 7],
  [5, 3, 5, 2, 3],
  [-10, -5, 0, 3, 8],
  [0, 0, -1, 1],
  [64, 34, 25, 12, 22, 11, 90],
];

function finalArray(algorithm: string, input: number[]) {
  const steps = generateVisualizationSteps(algorithm, input);
  return steps[steps.length - 1]?.array;
}

function finalStep<T>(items: T[]) {
  return items[items.length - 1];
}

describe("sorting visualization correctness", () => {
  it.each(sortingAlgorithms)("%s sorts required edge-case datasets without mutating input", (algorithm) => {
    for (const input of datasets) {
      const original = [...input];
      const steps = generateVisualizationSteps(algorithm, input);
      const expected = [...input].sort((a, b) => a - b);
      const actual = steps[steps.length - 1]?.array;
      expect(actual).toEqual(expected);
      expect(input).toEqual(original);
      for (const step of steps) {
        if (algorithm === "Bubble Sort" || algorithm === "Selection Sort" || algorithm === "Quick Sort") {
          expect([...step.array].sort((a, b) => a - b)).toEqual(expected);
        } else if (algorithm === "Insertion Sort" && step.variables?.keyHeld === true) {
          const logicalState = [...step.array];
          const keyIndex = step.variables.keyHeldIndex;
          expect(typeof keyIndex).toBe("number");
          logicalState[keyIndex as number] = step.variables.key as number;
          expect(logicalState.sort((a, b) => a - b)).toEqual(expected);
        } else {
          expect(step.array).toHaveLength(input.length);
        }
        for (const index of [...(step.activeIndices ?? []), ...(step.comparedIndices ?? []), ...(step.sortedIndices ?? [])]) {
          expect(index).toBeGreaterThanOrEqual(0);
          expect(index).toBeLessThan(input.length);
        }
      }
    }
  });

  it.each(sortingAlgorithms)("%s sorts 100 seeded randomized inputs", (algorithm) => {
    let seed = 0x5eed1234;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed;
    };
    for (let sample = 0; sample < 100; sample += 1) {
      const input = Array.from({ length: random() % 26 }, () => (random() % 101) - 50);
      expect(finalArray(algorithm, input)).toEqual([...input].sort((a, b) => a - b));
    }
  });

  it("places each Quick Sort pivot between its partition values", () => {
    for (const input of datasets) {
      const placements = generateVisualizationSteps("Quick Sort", input)
        .filter((step) => step.operationId === "pivot-place");
      for (const step of placements) {
        const pivotIndex = step.pivotIndex!;
        const [low, high] = step.searchRange!;
        const pivot = step.array[pivotIndex];
        expect(pivotIndex).toBeGreaterThanOrEqual(low);
        expect(pivotIndex).toBeLessThanOrEqual(high);
        expect(step.array.slice(low, pivotIndex).every((value) => value <= pivot)).toBe(true);
        expect(step.array.slice(pivotIndex + 1, high + 1).every((value) => value > pivot)).toBe(true);
      }
    }
  });

  it("reports operation counts from explicit operation deltas and restores them across steps", () => {
    const expected = [
      ["Bubble Sort", [2, 1], 1, 1, 2],
      ["Selection Sort", [2, 1], 1, 1, 2],
      ["Insertion Sort", [2, 1], 1, 0, 2],
      ["Merge Sort", [2, 1], 1, 0, 2],
      ["Quick Sort", [2, 1], 1, 1, 2],
    ] as const;
    for (const [algorithm, input, comparisons, swaps, writes] of expected) {
      const steps = generateVisualizationSteps(algorithm, [...input]);
      const final = steps[steps.length - 1];
      expect([final.comparisons, final.swaps, final.writes]).toEqual([comparisons, swaps, writes]);
      const compareStep = steps.find((step) => step.operationId === "compare");
      if (compareStep) expect(compareStep.comparisons).toBe(1);
      if (steps.length > 1) expect(steps[0].comparisons).toBe(0);
    }
  });
});

describe("search visualization correctness", () => {
  it.each(searchAlgorithms)("%s finds present values and safely terminates for missing values", (algorithm) => {
    const cases = [
      { input: [-9, 0, 4, 11, 18], target: -9 },
      { input: [-9, 0, 4, 11, 18], target: 18 },
      { input: [-9, 0, 4, 11, 18], target: 4 },
      { input: [3, 3, 3, 3], target: 3 },
      { input: [-5, 0, 3, -2, 8], target: 0 },
      { input: [42], target: 42 },
      { input: [1, 2, 3, 4], target: 99 },
      { input: [], target: 0 },
    ];
    for (const { input, target } of cases) {
      const steps = generateVisualizationSteps(algorithm, input, target);
      const final = steps[steps.length - 1];
      const prepared = algorithm === "Linear Search" ? input : [...input].sort((a, b) => a - b);
      if (input.includes(target)) {
        expect(final.foundIndex).toBeDefined();
        expect(final.array[final.foundIndex!]).toBe(target);
        if (algorithm === "Linear Search") expect(final.foundIndex).toBe(input.indexOf(target));
      } else {
        expect(final.foundIndex).toBeUndefined();
        expect(final.message.toLowerCase()).toContain("not found");
        expect(final.explanation?.why).toContain("No remaining element");
      }
      if (algorithm === "Linear Search") expect(steps[0].array).toEqual(input);
      for (const step of steps) {
        expect(step.array).toEqual(prepared);
        if (step.midIndex !== undefined) {
          expect(step.midIndex).toBeGreaterThanOrEqual(0);
          expect(step.midIndex).toBeLessThan(step.array.length);
          expect(step.array[step.midIndex]).toBe(step.variables?.["arr[mid]"] ?? step.array[step.midIndex]);
        }
      }
    }
  });

  it("tracks binary search preprocessing separately and reports updated low/high pointers", () => {
    const steps = generateVisualizationSteps("Binary Search", [3, 1, 2], 3);
    const final = steps[steps.length - 1];
    expect(final.preprocessingComparisons).toBe(3);
    expect(final.preprocessingWrites).toBe(4);
    expect(final.comparisons).toBe(2);
    expect(final.visited).toBe(2);
    expect(steps.find((step) => step.operationId === "update-low")?.lowIndex).toBe(2);
  });

  it("does not substitute defaults for empty inputs and preserves caller arrays", () => {
    for (const algorithm of [...sortingAlgorithms, ...searchAlgorithms]) {
      const input: number[] = [];
      const steps = generateVisualizationSteps(algorithm, input, 0);
      expect(steps.every((step) => step.array.length === 0)).toBe(true);
      expect(input).toEqual([]);
    }
  });
});

describe("data-structure and graph topics", () => {
  it("generates a non-empty concrete trace for every listed topic", () => {
    const topics = algorithmCategories.flatMap((category) => category.items);
    expect(topics).toHaveLength(26);
    for (const topic of topics) {
      const steps = generateVisualizationSteps(topic, getDefaultInput(topic));
      expect(steps.length, topic).toBeGreaterThan(0);
      for (const step of steps) {
        for (const index of [...(step.activeIndices ?? []), ...(step.comparedIndices ?? [])]) {
          expect(index, `${topic}: ${step.message}`).toBeGreaterThanOrEqual(0);
          expect(index, `${topic}: ${step.message}`).toBeLessThan(step.array.length);
        }
      }
    }
  });

  it("applies array and container demonstrations to the expected final states", () => {
    expect(finalArray("Array Rotation", [1, 2, 3, 4])).toEqual([4, 1, 2, 3]);
    expect(finalStep(generateVisualizationSteps("Kadane's Algorithm", [-2, 1, -3, 4, -1, 2, 1, -5, 4]))?.message).toContain("6");
    expect(finalArray("Insert Node", [1, 2])).toEqual([1, 2, 99]);
    expect(finalArray("Delete Node", [1, 2, 3, 4])).toEqual([1, 2, 4]);
    expect(finalArray("Reverse List", [1, 2, 3])).toEqual([3, 2, 1]);
    expect(finalArray("Push Operation", [10])).toEqual([10, 55]);
    expect(finalArray("Pop Operation", [10, 20])).toEqual([10]);
    expect(finalArray("Stack Applications", [1, 2, 3])).toEqual([3, 2, 1]);
    expect(finalArray("Enqueue", [1, 2])).toEqual([1, 2, 72]);
    expect(finalArray("Dequeue", [1, 2])).toEqual([2]);
    expect(finalArray("Circular Queue", [1, 2, 3])).toEqual([2, 3, 1]);
  });

  it("traverses the supported cyclic graph without duplicate visits", () => {
    const nodes = [0, 1, 2, 3, 4, 5];
    const bfs = generateVisualizationSteps("Breadth-First Search", nodes);
    const dfs = generateVisualizationSteps("Depth-First Search", nodes);
    const bfsOrder = bfs.filter((step) => step.operationId === "visit").flatMap((step) => step.activeIndices ?? []);
    const dfsOrder = dfs.filter((step) => step.operationId === "visit").flatMap((step) => step.activeIndices ?? []);
    expect(bfsOrder).toEqual([0, 1, 2, 3, 4, 5]);
    expect(dfsOrder).toEqual([0, 1, 3, 4, 5, 2]);
    expect(new Set(bfsOrder).size).toBe(nodes.length);
    expect(new Set(dfsOrder).size).toBe(nodes.length);
    expect(finalStep(bfs)?.visited).toBe(nodes.length);
    expect(finalStep(dfs)?.visited).toBe(nodes.length);
  });

  it("keeps unreachable graph nodes unvisited and calculates Dijkstra distances", () => {
    const disconnected = generateVisualizationSteps("Breadth-First Search", [0, 1, 2, 3, 4, 5, 6, 7]);
    expect(finalStep(disconnected)?.visitedIndices).toEqual([0, 1, 2, 3, 4, 5]);
    const shortest = finalStep(generateVisualizationSteps("Dijkstra's Algorithm", [0, 1, 2, 3, 4, 5]));
    expect(shortest?.array).toEqual([0, 3, 1, 4, 4, 3]);
    expect(shortest?.visited).toBe(6);
    expect(shortest?.comparisons).toBe(21);
    expect(generateVisualizationSteps("Dijkstra's Algorithm", [0, 1, 2, 3, 4, 5]).filter((step) => step.operationId === "select-min")).toHaveLength(15);
  });

  it("builds and searches a valid BST while ignoring duplicate keys", () => {
    const values = [8, 3, 10, 1, 6, 14, 4];
    const insert = generateVisualizationSteps("BST Insert", values);
    const final = finalStep(insert)!;
    expect(final.comparisons).toBe(4);
    const nodes = final.treeNodes ?? [];
    const byId = new Map(nodes.map((node, index) => [node.id, final.array[index]]));
    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    for (const node of nodes) {
      let child = node;
      while (child.parentId !== null) {
        const parent = nodeById.get(child.parentId)!;
        const childValue = byId.get(child.id)!;
        const parentValue = byId.get(parent.id)!;
        expect(child.depth).toBe(parent.depth + 1);
        if (childValue < parentValue) expect(byId.get(node.id)).toBeLessThan(parentValue);
        else expect(byId.get(node.id)).toBeGreaterThan(parentValue);
        child = parent;
      }
    }
    expect(Math.max(...nodes.map((node) => node.depth))).toBeGreaterThan(0);
    expect(Math.max(...(finalStep(generateVisualizationSteps("BST Insert", [1, 2, 3, 4, 5]))?.treeNodes ?? []).map((node) => node.depth))).toBe(5);
    expect(Math.max(...(finalStep(generateVisualizationSteps("BST Insert", [5, 4, 3, 2, 1]))?.treeNodes ?? []).map((node) => node.depth))).toBe(4);
    expect(final.array).toContain(9);
    expect(finalStep(generateVisualizationSteps("BST Insert", [9, 8, 9]))?.array).toEqual([9, 8]);
    const found = finalStep(generateVisualizationSteps("BST Search", values, 4));
    expect(found?.array[found.foundIndex!]).toBe(4);
    expect(found?.comparisons).toBe(7);
    expect(found?.visited).toBe(4);
    expect(finalStep(generateVisualizationSteps("BST Search", values, 99))?.foundIndex).toBeUndefined();
  });

  it("handles empty and single-element container operations without invalid indices", () => {
    for (const [algorithm, input] of [
      ["Delete Node", []],
      ["Delete Node", [7]],
      ["Pop Operation", []],
      ["Dequeue", []],
      ["Dequeue", [7]],
      ["Circular Queue", []],
      ["Binary Tree Traversal", []],
      ["BST Search", []],
      ["Breadth-First Search", []],
      ["Depth-First Search", []],
      ["Dijkstra's Algorithm", []],
    ] as const) {
      for (const step of generateVisualizationSteps(algorithm, [...input])) {
        for (const index of [...(step.activeIndices ?? []), ...(step.comparedIndices ?? [])]) {
          expect(index, `${algorithm}: ${step.message}`).toBeGreaterThanOrEqual(0);
          expect(index, `${algorithm}: ${step.message}`).toBeLessThan(step.array.length);
        }
        if (step.searchRange) {
          expect(step.searchRange[0]).toBeGreaterThanOrEqual(0);
          expect(step.searchRange[1]).toBeGreaterThanOrEqual(step.searchRange[0]);
          expect(step.searchRange[1]).toBeLessThan(step.array.length);
        }
      }
    }
    expect(finalStep(generateVisualizationSteps("Pop Operation", []))?.operationId).toBe("underflow");
    expect(finalStep(generateVisualizationSteps("Dequeue", []))?.operationId).toBe("underflow");
  });

  it("restores every cumulative statistic from the trace prefix when seeking backward", () => {
    const topics = algorithmCategories.flatMap((category) => category.items);
    for (const topic of topics) {
      let comparisons = 0;
      let swaps = 0;
      let writes = 0;
      let visited = 0;
      for (const step of generateVisualizationSteps(topic, getDefaultInput(topic))) {
        comparisons += step.metricDelta?.comparisons ?? 0;
        swaps += step.metricDelta?.swaps ?? 0;
        writes += step.metricDelta?.writes ?? 0;
        visited += step.metricDelta?.visited ?? 0;
        expect([step.comparisons, step.swaps, step.writes, step.visited]).toEqual([comparisons, swaps, writes, visited]);
      }
    }
  });
});
