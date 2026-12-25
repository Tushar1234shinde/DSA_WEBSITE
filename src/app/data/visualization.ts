import { createInteractiveSteps, type InteractiveOperation } from "./interactiveOperations";

export interface VisualizationStep {
  array: number[];
  currentLine: number;
  message: string;
  activeIndices?: number[];
  comparedIndices?: number[];
  sortedIndices?: number[];
  visitedIndices?: number[];
  pivotIndex?: number;
  foundIndex?: number;
  searchRange?: [number, number];
  renderMode?: "boxes" | "list" | "tree" | "graph";
  nodeLabels?: string[];
  treeNodes?: Array<{ id: number; parentId: number | null; depth: number }>;
  edges?: Array<[number, number]>;
  comparisons?: number;
  swaps?: number;
  writes?: number;
  visited?: number;
  recursionDepth?: number;
  preprocessingComparisons?: number;
  preprocessingWrites?: number;
  lowIndex?: number;
  midIndex?: number;
  highIndex?: number;
  operationId?: string;
  metricDelta?: {
    comparisons?: number;
    swaps?: number;
    writes?: number;
    visited?: number;
  };
  pendingIndices?: number[];
  temporaryArray?: number[];
  variables?: Record<string, string | number | boolean | null>;
  explanation?: {
    what: string;
    why: string;
    involved: string;
    next: string;
  };
}

const defaultData = [64, 34, 25, 12, 22, 11, 90];
const treeData = [8, 3, 10, 1, 6, 9, 14];
const graphData = [0, 1, 2, 3, 4, 5];
const queueData = [12, 24, 36, 48, 60];
const stackData = [10, 20, 30, 40];
const graphEdges: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [4, 5],
];
const weightedGraphEdges: Array<[number, number, number]> = [
  [0, 1, 3], [0, 2, 1], [1, 3, 1], [1, 4, 5], [2, 5, 2], [4, 5, 1],
];

function getGraphEdges(nodeCount: number): Array<[number, number]> {
  return graphEdges.filter(([from, to]) => from < nodeCount && to < nodeCount);
}

const clone = (step: VisualizationStep): VisualizationStep => ({
  ...step,
  array: [...step.array],
  activeIndices: step.activeIndices ? [...step.activeIndices] : [],
  comparedIndices: step.comparedIndices ? [...step.comparedIndices] : [],
  sortedIndices: step.sortedIndices ? [...step.sortedIndices] : [],
  visitedIndices: step.visitedIndices ? [...step.visitedIndices] : [],
  searchRange: step.searchRange ? ([...step.searchRange] as [number, number]) : undefined,
  nodeLabels: step.nodeLabels ? [...step.nodeLabels] : undefined,
  treeNodes: step.treeNodes ? step.treeNodes.map((node) => ({ ...node })) : undefined,
  edges: step.edges ? step.edges.map(([a, b]) => [a, b]) : undefined,
  pendingIndices: step.pendingIndices ? [...step.pendingIndices] : undefined,
  temporaryArray: step.temporaryArray ? [...step.temporaryArray] : undefined,
  metricDelta: step.metricDelta ? { ...step.metricDelta } : undefined,
});

const push = (steps: VisualizationStep[], step: VisualizationStep) => steps.push(clone(step));

const init = (array: number[], message: string, extra?: Partial<VisualizationStep>): VisualizationStep => ({
  array,
  currentLine: 0,
  message,
  activeIndices: [],
  comparedIndices: [],
  sortedIndices: [],
  renderMode: "boxes",
  ...extra,
});

const unique = (input: number[]) => Array.from(new Set(input));
const treeStep = (array: number[], currentLine: number, message: string, extra?: Partial<VisualizationStep>): VisualizationStep => ({
  array,
  currentLine,
  message,
  renderMode: "tree",
  ...extra,
});
const graphStep = (
  array: number[],
  currentLine: number,
  message: string,
  nodeLabels: string[],
  extra?: Partial<VisualizationStep>,
): VisualizationStep => ({
  array,
  currentLine,
  message,
  renderMode: "graph",
  nodeLabels,
  edges: getGraphEdges(array.length),
  ...extra,
});

function bubbleSortSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  const sorted = new Set<number>();
  push(steps, init(arr, "Starting Bubble Sort."));
  for (let i = 0; i < arr.length; i += 1) {
    let swapped = false;
    push(steps, { array: arr, currentLine: 1, message: `Pass ${i + 1}: scan adjacent values.`, sortedIndices: [...sorted], activeIndices: [i] });
    for (let j = 0; j < arr.length - i - 1; j += 1) {
      push(steps, { array: arr, currentLine: 2, operationId: "compare", metricDelta: { comparisons: 1 }, message: `Compare ${arr[j]} and ${arr[j + 1]}.`, sortedIndices: [...sorted], comparedIndices: [j, j + 1] });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        push(steps, { array: arr, currentLine: 4, operationId: "swap", metricDelta: { swaps: 1, writes: 2 }, message: `Swap ${arr[j + 1]} with ${arr[j]}.`, sortedIndices: [...sorted], activeIndices: [j, j + 1] });
      }
    }
    sorted.add(arr.length - i - 1);
    push(steps, { array: arr, currentLine: swapped ? 4 : 5, message: swapped ? `Largest value is fixed at index ${arr.length - i - 1}.` : "No swaps happened, so the array is already sorted.", sortedIndices: [...sorted] });
    if (!swapped) break;
  }
  push(steps, { array: arr, currentLine: 5, message: "Bubble Sort finished.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function insertionSortSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "Starting Insertion Sort."));
  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    let keyHeld = false;
    push(steps, { array: arr, currentLine: 1, message: `Pick ${key} and insert it into the sorted left side.`, activeIndices: [i], sortedIndices: Array.from({ length: i }, (_, k) => k) });
    while (j >= 0) {
      push(steps, {
        array: arr,
        currentLine: 3,
        operationId: "compare",
        metricDelta: { comparisons: 1 },
        message: `Compare ${arr[j]} with key ${key}.`,
        comparedIndices: [j, i],
        sortedIndices: Array.from({ length: i }, (_, k) => k),
        variables: { i, j, key, "arr[j]": arr[j], keyHeld, keyHeldIndex: j + 1 },
      });
      if (arr[j] <= key) break;
      push(steps, { array: arr, currentLine: 3, operationId: "shift", message: `Shift ${arr[j]} right because it is greater than ${key}.`, comparedIndices: [j, j + 1], sortedIndices: Array.from({ length: i }, (_, k) => k) });
      arr[j + 1] = arr[j];
      keyHeld = true;
      push(steps, { array: arr, currentLine: 4, operationId: "write", metricDelta: { writes: 1 }, message: `Moved ${arr[j + 1]} to index ${j + 1}; key ${key} remains held for insertion.`, activeIndices: [j + 1], variables: { i, j, key, keyHeld, keyHeldIndex: j + 1 } });
      j -= 1;
    }
    arr[j + 1] = key;
    push(steps, { array: arr, currentLine: 6, operationId: "write", metricDelta: { writes: 1 }, message: `${key} is now in the correct position.`, activeIndices: [j + 1], sortedIndices: Array.from({ length: i + 1 }, (_, k) => k), variables: { i, j: j + 1, key, keyHeld: false, keyHeldIndex: null } });
  }
  push(steps, { array: arr, currentLine: 6, message: "Insertion Sort finished.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function selectionSortSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  const sorted = new Set<number>();
  push(steps, init(arr, "Starting Selection Sort."));
  for (let i = 0; i < arr.length; i += 1) {
    let min = i;
    push(steps, { array: arr, currentLine: 1, message: `Assume index ${i} holds the minimum value.`, activeIndices: [i], sortedIndices: [...sorted] });
    for (let j = i + 1; j < arr.length; j += 1) {
      push(steps, { array: arr, currentLine: 2, operationId: "compare", metricDelta: { comparisons: 1 }, message: `Compare current minimum ${arr[min]} with ${arr[j]}.`, comparedIndices: [min, j], sortedIndices: [...sorted] });
      if (arr[j] < arr[min]) {
        min = j;
        push(steps, { array: arr, currentLine: 3, message: `${arr[min]} is the new minimum.`, activeIndices: [min], sortedIndices: [...sorted] });
      }
    }
    if (i !== min) {
      [arr[i], arr[min]] = [arr[min], arr[i]];
    }
    sorted.add(i);
    push(steps, { array: arr, currentLine: 4, operationId: i === min ? "place" : "swap", metricDelta: i === min ? undefined : { swaps: 1, writes: 2 }, message: `Place the minimum value at index ${i}.`, activeIndices: [i, min], sortedIndices: [...sorted] });
  }
  push(steps, { array: arr, currentLine: 4, message: "Selection Sort finished.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function quickSortSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  const sorted = new Set<number>();
  push(steps, init(arr, "Starting Quick Sort."));
  const sort = (low: number, high: number, depth = 1) => {
    push(steps, { array: arr, currentLine: 0, operationId: "recurse", recursionDepth: depth, message: `Quick Sort range [${low}, ${high}].`, sortedIndices: [...sorted], searchRange: [low, high] });
    if (low >= high) {
      if (low === high) sorted.add(low);
      push(steps, { array: arr, currentLine: 1, operationId: "return", recursionDepth: depth, message: "This partition is already resolved.", sortedIndices: [...sorted], searchRange: [low, high] });
      return;
    }
    const pivot = arr[high];
    let i = low;
    push(steps, { array: arr, currentLine: 2, operationId: "pivot", recursionDepth: depth, message: `Choose ${pivot} as the pivot.`, pivotIndex: high, sortedIndices: [...sorted], searchRange: [low, high] });
    for (let j = low; j < high; j += 1) {
      push(steps, { array: arr, currentLine: 2, operationId: "compare", recursionDepth: depth, metricDelta: { comparisons: 1 }, message: `Compare ${arr[j]} with pivot ${pivot}.`, comparedIndices: [j, high], pivotIndex: high, sortedIndices: [...sorted], searchRange: [low, high] });
      if (arr[j] <= pivot) {
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          push(steps, { array: arr, currentLine: 2, operationId: "swap", recursionDepth: depth, metricDelta: { swaps: 1, writes: 2 }, message: `Move ${arr[i]} into the left partition.`, activeIndices: [i, j], pivotIndex: high, sortedIndices: [...sorted], searchRange: [low, high] });
        }
        i += 1;
      }
    }
    if (i !== high) {
      [arr[i], arr[high]] = [arr[high], arr[i]];
    }
    sorted.add(i);
    push(steps, { array: arr, currentLine: 3, operationId: "pivot-place", recursionDepth: depth, metricDelta: i === high ? undefined : { swaps: 1, writes: 2 }, message: `Place pivot ${arr[i]} at its final index ${i}.`, activeIndices: [i, high], pivotIndex: i, sortedIndices: [...sorted], searchRange: [low, high] });
    sort(low, i - 1, depth + 1);
    sort(i + 1, high, depth + 1);
  };
  sort(0, arr.length - 1);
  push(steps, { array: arr, currentLine: 4, message: "Quick Sort finished.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function mergeSortSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "Starting Merge Sort."));
  const sort = (left: number, right: number, depth = 1) => {
    push(steps, { array: arr, currentLine: 0, operationId: "recurse", recursionDepth: depth, message: `Split range [${left}, ${right}].`, searchRange: [left, right] });
    if (left >= right) {
      push(steps, { array: arr, currentLine: 1, operationId: "return", recursionDepth: depth, message: "Single value ranges are already sorted.", searchRange: [left, right] });
      return;
    }
    const mid = Math.floor((left + right) / 2);
    sort(left, mid, depth + 1);
    sort(mid + 1, right, depth + 1);
    const merged: number[] = [];
    let i = left;
    let j = mid + 1;
    while (i <= mid && j <= right) {
      push(steps, { array: arr, currentLine: 4, operationId: "compare", recursionDepth: depth, metricDelta: { comparisons: 1 }, message: `Merge by comparing ${arr[i]} and ${arr[j]}.`, comparedIndices: [i, j], searchRange: [left, right], temporaryArray: merged });
      if (arr[i] <= arr[j]) merged.push(arr[i++]);
      else merged.push(arr[j++]);
    }
    while (i <= mid) merged.push(arr[i++]);
    while (j <= right) merged.push(arr[j++]);
    merged.forEach((value, offset) => {
      arr[left + offset] = value;
      push(steps, { array: arr, currentLine: 4, operationId: "write", recursionDepth: depth, metricDelta: { writes: 1 }, message: `Write ${value} back into the merged range.`, activeIndices: [left + offset], searchRange: [left, right], temporaryArray: merged });
    });
  };
  sort(0, arr.length - 1);
  push(steps, { array: arr, currentLine: 4, message: "Merge Sort finished.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function binarySearchSteps(input: number[], targetValue?: number) {
  const original = [...input];
  const arr = [...input];
  let preprocessingComparisons = 0;
  let preprocessingWrites = 0;
  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0) {
      preprocessingComparisons += 1;
      if (arr[j] <= key) break;
      arr[j + 1] = arr[j];
      preprocessingWrites += 1;
      j -= 1;
    }
    arr[j + 1] = key;
    preprocessingWrites += 1;
  }
  const steps: VisualizationStep[] = [];
  const target = targetValue ?? arr[Math.floor(arr.length / 2)];
  const sortedChanged = original.some((value, index) => value !== arr[index]);
  push(steps, init(arr, sortedChanged
    ? "Binary Search preprocessing sorted a copy; returned indices refer to this sorted copy."
    : "The input is already sorted; no preprocessing sort was needed.", {
    preprocessingComparisons,
    preprocessingWrites,
    variables: { preprocessingComparisons, preprocessingWrites },
  }));
  let left = 0;
  let right = arr.length - 1;
  push(steps, init(arr, `Search for target ${target} in the sorted array.`));
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    push(steps, { array: arr, currentLine: 2, operationId: "compare", metricDelta: { comparisons: 1, visited: 1 }, message: `Compare target ${target} with middle value ${arr[mid]} at index ${mid}.`, comparedIndices: [mid], activeIndices: [mid], searchRange: [left, right], lowIndex: left, midIndex: mid, highIndex: right, variables: { low: left, mid, high: right, target, "arr[mid]": arr[mid] } });
    if (arr[mid] === target) {
      push(steps, { array: arr, currentLine: 3, operationId: "found", message: `Target ${target} found at index ${mid}.`, foundIndex: mid, activeIndices: [mid], searchRange: [left, right], lowIndex: left, midIndex: mid, highIndex: right, variables: { low: left, mid, high: right, target, "arr[mid]": arr[mid] } });
      return steps;
    }
    if (arr[mid] < target) {
      left = mid + 1;
      push(steps, { array: arr, currentLine: 4, operationId: "update-low", message: `Target is larger, so move low to ${left}.`, activeIndices: [mid], searchRange: [left, right], lowIndex: left, midIndex: mid, highIndex: right, variables: { low: left, mid, high: right, target } });
    } else {
      right = mid - 1;
      push(steps, { array: arr, currentLine: 5, operationId: "update-high", message: `Target is smaller, so move high to ${right}.`, activeIndices: [mid], searchRange: [left, right], lowIndex: left, midIndex: mid, highIndex: right, variables: { low: left, mid, high: right, target } });
    }
  }
  push(steps, init(arr, "Target not found.", { operationId: "not-found", lowIndex: left, highIndex: right, variables: { low: left, high: right, target } }));
  return steps;
}

function linearSearchSteps(input: number[], targetValue?: number) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  const target = targetValue ?? arr[arr.length - 1];
  push(steps, init(arr, `Search for target ${target} from left to right.`));
  for (let i = 0; i < arr.length; i += 1) {
    push(steps, { array: arr, currentLine: 1, operationId: "compare", metricDelta: { comparisons: 1, visited: 1 }, message: `Check index ${i}: compare ${arr[i]} with target ${target}.`, activeIndices: [i], comparedIndices: [i], variables: { i, target, value: arr[i] } });
    if (arr[i] === target) {
      push(steps, { array: arr, currentLine: 2, operationId: "found", message: `Found ${target} at index ${i}.`, foundIndex: i, activeIndices: [i], variables: { i, target, value: arr[i] } });
      return steps;
    }
  }
  push(steps, init(arr, "Target not found.", { operationId: "not-found", variables: { target } }));
  return steps;
}

function jumpSearchSteps(input: number[], targetValue?: number) {
  const arr = [...input];
  let preprocessingComparisons = 0;
  let preprocessingWrites = 0;
  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0) {
      preprocessingComparisons += 1;
      if (arr[j] <= key) break;
      arr[j + 1] = arr[j];
      preprocessingWrites += 1;
      j -= 1;
    }
    arr[j + 1] = key;
    preprocessingWrites += 1;
  }
  const steps: VisualizationStep[] = [];
  const target = targetValue ?? arr[Math.floor(arr.length / 2)];
  const jump = Math.max(1, Math.floor(Math.sqrt(arr.length)));
  let prev = 0;
  let current = jump;
  push(steps, init(arr, `Search for ${target} using jump size ${jump}.`, {
    preprocessingComparisons,
    preprocessingWrites,
    variables: { target, jump, prev, current, preprocessingComparisons, preprocessingWrites },
  }));
  while (prev < arr.length) {
    const idx = Math.min(current, arr.length) - 1;
    push(steps, { array: arr, currentLine: 1, operationId: "block-compare", metricDelta: { comparisons: 1, visited: 1 }, message: `Jump to index ${idx} and compare ${arr[idx]} with target ${target}.`, activeIndices: [idx], comparedIndices: [idx], searchRange: [prev, idx], lowIndex: prev, highIndex: idx, variables: { target, jump, prev, current, low: prev, high: idx, value: arr[idx] } });
    if (arr[idx] >= target) break;
    prev = current;
    current += jump;
  }
  for (let i = prev; i < Math.min(current, arr.length); i += 1) {
    push(steps, { array: arr, currentLine: 2, operationId: "compare", metricDelta: { comparisons: 1, visited: 1 }, message: `Compare ${arr[i]} with target ${target} inside the block at index ${i}.`, activeIndices: [i], comparedIndices: [i], searchRange: [prev, Math.min(current, arr.length) - 1], lowIndex: prev, highIndex: Math.min(current, arr.length) - 1, variables: { target, jump, prev, current, i, value: arr[i] } });
    if (arr[i] === target) {
      push(steps, { array: arr, currentLine: 3, operationId: "found", message: `Found ${target} at index ${i}.`, activeIndices: [i], foundIndex: i, lowIndex: prev, highIndex: Math.min(current, arr.length) - 1, variables: { target, jump, prev, current, i, value: arr[i] } });
      return steps;
    }
  }
  push(steps, init(arr, "Target not found.", { operationId: "not-found", lowIndex: prev, highIndex: Math.min(current, arr.length) - 1, variables: { target, jump, prev, current } }));
  return steps;
}

function arrayTraversalSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "Start at the first array cell."));
  arr.forEach((value, i) => {
    push(steps, { array: arr, currentLine: 1, operationId: "visit", metricDelta: { visited: 1 }, message: `Visit index ${i} and read value ${value}.`, activeIndices: [i], visitedIndices: Array.from({ length: i + 1 }, (_, k) => k) });
  });
  push(steps, { array: arr, currentLine: 2, message: "Array traversal complete.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function arrayRotationSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  const shift = arr.length > 1 ? 1 : 0;
  push(steps, init(arr, `Rotate the array right by ${shift} positions.`));
  for (let i = 0; i < shift; i += 1) {
    const last = arr[arr.length - 1];
    arr.pop();
    arr.unshift(last);
    push(steps, { array: arr, currentLine: 1, operationId: "rotate", metricDelta: { writes: arr.length }, message: `Move ${last} from the end to the front.`, activeIndices: [0] });
  }
  push(steps, { array: arr, currentLine: 2, message: "Rotation complete.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function kadaneSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  if (!arr.length) {
    push(steps, init(arr, "Kadane's Algorithm needs at least one value; an empty array has no non-empty subarray sum."));
    return steps;
  }
  let current = arr[0] ?? 0;
  let best = arr[0] ?? 0;
  push(steps, init(arr, "Start Kadane's Algorithm with the first value."));
  for (let i = 0; i < arr.length; i += 1) {
    if (i > 0) {
      current = Math.max(arr[i], current + arr[i]);
      best = Math.max(best, current);
    }
    push(steps, { array: arr, currentLine: 1, operationId: "compare", metricDelta: { comparisons: i > 0 ? 2 : 0, visited: 1 }, message: `At index ${i}, current sum is ${current} and best sum is ${best}.`, activeIndices: [i], variables: { i, current, best, value: arr[i] } });
  }
  push(steps, { array: arr, currentLine: 2, message: `Maximum subarray sum found: ${best}.`, sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function insertNodeSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  const at = Math.min(2, arr.length);
  push(steps, init(arr, "Traverse the list to the insertion point."));
  for (let i = 0; i < at; i += 1) push(steps, { array: arr, currentLine: 1, message: `Move to node ${i} with value ${arr[i]}.`, activeIndices: [i] });
  arr.splice(at, 0, 99);
  push(steps, { array: arr, currentLine: 2, operationId: "insert", metricDelta: { writes: 1 }, message: `Insert new node 99 at position ${at}.`, activeIndices: [at] });
  push(steps, { array: arr, currentLine: 3, message: "Reconnect pointers around the new node.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function deleteNodeSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  if (!arr.length) {
    push(steps, init(arr, "Cannot delete from an empty linked list; no node was changed.", { operationId: "underflow" }));
    return steps;
  }
  const at = Math.min(2, arr.length - 1);
  push(steps, init(arr, "Find the node to remove."));
  for (let i = 0; i <= at; i += 1) push(steps, { array: arr, currentLine: 1, operationId: "visit", metricDelta: { visited: 1 }, message: `Visit node ${i} with value ${arr[i]}.`, activeIndices: [i] });
  const [removed] = arr.splice(at, 1);
  push(steps, { array: arr, currentLine: 2, operationId: "delete", metricDelta: { writes: 1 }, message: `Delete node ${removed} and bypass it.`, activeIndices: arr.length ? [Math.max(0, at - 1)] : [] });
  push(steps, { array: arr, currentLine: 3, message: "Linked list updated after deletion.", sortedIndices: arr.map((_, i) => i) });
  return steps;
}

function reverseListSteps(input: number[]) {
  const values = [...input];
  const reversed: number[] = [];
  const steps: VisualizationStep[] = [];
  push(steps, init(values, "Reverse the linked list by redirecting each next pointer.", { renderMode: "list" }));
  for (let index = 0; index < values.length; index += 1) {
    const current = values[index];
    const previous = index > 0 ? values[index - 1] : null;
    const next = values[index + 1] ?? null;
    reversed.unshift(current);
    push(steps, {
      array: [...reversed, ...values.slice(index + 1)],
      currentLine: 2,
      operationId: "reverse-step",
      metricDelta: { writes: 1, visited: 1 },
      message: `Set node ${current}.next to ${previous ?? "null"}; retain ${next ?? "null"} as the next node to process.`,
      activeIndices: [0],
      renderMode: "list",
      variables: { current, previous, next },
    });
  }
  push(steps, { array: reversed, currentLine: 3, message: "Reverse list complete.", sortedIndices: reversed.map((_, i) => i), renderMode: "list" });
  return steps;
}

function pushOperationSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "The current top is the last element."));
  arr.push(55);
  push(steps, { array: arr, currentLine: 1, operationId: "push", metricDelta: { writes: 1 }, message: "Push 55 on top of the stack.", activeIndices: [arr.length - 1] });
  push(steps, { array: arr, currentLine: 2, message: "The new top now points to the pushed value.", sortedIndices: [arr.length - 1] });
  return steps;
}

function popOperationSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "Identify the current top element."));
  if (!arr.length) {
    push(steps, { array: arr, currentLine: 1, operationId: "underflow", message: "Stack underflow: cannot pop from an empty stack." });
    return steps;
  }
  push(steps, { array: arr, currentLine: 1, message: `Top element is ${arr[arr.length - 1]}.`, activeIndices: [arr.length - 1] });
  const removed = arr.pop();
  push(steps, { array: arr, currentLine: 2, operationId: "pop", metricDelta: { writes: 1 }, message: `Pop ${removed} from the stack.`, activeIndices: arr.length ? [arr.length - 1] : [] });
  push(steps, { array: arr, currentLine: 3, message: "Top moves to the previous element." });
  return steps;
}

function stackApplicationsSteps(input: number[]) {
  const arr = [...input];
  const reversed: number[] = [];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "Push each value to simulate a stack-based reversal."));
  arr.forEach((value, i) => push(steps, { array: arr, currentLine: 1, operationId: "push", metricDelta: { writes: 1 }, message: `Push ${value} onto the helper stack.`, activeIndices: [i] }));
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    reversed.push(arr[i]);
    push(steps, { array: reversed, currentLine: 2, operationId: "pop", metricDelta: { writes: 1 }, message: `Pop ${arr[i]} and place it in reversed output.`, activeIndices: [reversed.length - 1] });
  }
  push(steps, { array: reversed, currentLine: 3, message: "Stack application complete: data is reversed.", sortedIndices: reversed.map((_, i) => i) });
  return steps;
}

function enqueueSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "The rear of the queue is the last slot."));
  arr.push(72);
  push(steps, { array: arr, currentLine: 1, operationId: "enqueue", metricDelta: { writes: 1 }, message: "Enqueue 72 at the rear.", activeIndices: [arr.length - 1] });
  push(steps, { array: arr, currentLine: 2, message: "Queue state updated after enqueue.", searchRange: [0, arr.length - 1] });
  return steps;
}

function dequeueSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "The front of the queue is the first slot."));
  if (!arr.length) {
    push(steps, { array: arr, currentLine: 1, operationId: "underflow", message: "Queue underflow: cannot dequeue from an empty queue." });
    return steps;
  }
  push(steps, { array: arr, currentLine: 1, message: `Front value ${arr[0]} is ready to leave the queue.`, activeIndices: [0] });
  const removed = arr.shift();
  push(steps, { array: arr, currentLine: 2, operationId: "dequeue", metricDelta: { writes: 1 }, message: `Dequeue ${removed} and shift the front forward.`, activeIndices: arr.length ? [0] : [] });
  push(steps, { array: arr, currentLine: 3, message: "Queue state updated after dequeue." });
  return steps;
}

function circularQueueSteps(input: number[]) {
  const arr = [...input];
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "In a circular queue, the front wraps around."));
  const first = arr.shift();
  if (typeof first === "number") {
    push(steps, { array: [first, ...arr], currentLine: 1, operationId: "dequeue", metricDelta: { writes: 1 }, message: `Remove ${first} from the front.`, activeIndices: [0] });
    arr.push(first);
    push(steps, { array: arr, currentLine: 2, operationId: "enqueue", metricDelta: { writes: 1 }, message: `Wrap ${first} to the rear to show circular movement.`, activeIndices: [arr.length - 1] });
  }
  push(steps, { array: arr, currentLine: 3, message: "Front and rear continue in a circular manner.", searchRange: arr.length ? [0, arr.length - 1] : undefined });
  return steps;
}

function binaryTreeTraversalSteps(input: number[]) {
  const arr = [...input];
  const order: number[] = [];
  const traverse = (index: number) => {
    if (index >= arr.length) return;
    order.push(index);
    traverse(index * 2 + 1);
    traverse(index * 2 + 2);
  };
  traverse(0);
  const steps: VisualizationStep[] = [];
  push(steps, init(arr, "Use preorder traversal: root, left, right.", { renderMode: "tree" }));
  const visited = new Set<number>();
  order.forEach((index) => {
    visited.add(index);
    push(steps, treeStep(arr, 1, `Visit node ${arr[index]} as traversal step ${visited.size}.`, {
      operationId: "visit",
      metricDelta: { visited: 1 },
      activeIndices: [index],
      visitedIndices: [...visited],
    }));
  });
  push(steps, treeStep(arr, 2, "Binary tree traversal complete.", { operationId: "complete", visitedIndices: order }));
  return steps;
}

interface BSTNode {
  id: number;
  value: number;
  parentId: number | null;
  depth: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

function buildBST(values: number[]) {
  let root: BSTNode | null = null;
  let nextId = 0;
  for (const value of values) {
    if (root === null) {
      root = { id: nextId++, value, parentId: null, depth: 0, left: null, right: null };
      continue;
    }
    let node = root;
    while (true) {
      if (value === node.value) break;
      const direction = value < node.value ? "left" : "right";
      const child = node[direction];
      if (child) {
        node = child;
        continue;
      }
      node[direction] = {
        id: nextId++,
        value,
        parentId: node.id,
        depth: node.depth + 1,
        left: null,
        right: null,
      };
      break;
    }
  }
  return { root, nextId };
}

function bstSnapshot(root: BSTNode | null) {
  const nodes: BSTNode[] = [];
  if (root) {
    const queue = [root];
    while (queue.length) {
      const node = queue.shift()!;
      nodes.push(node);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  return {
    array: nodes.map((node) => node.value),
    treeNodes: nodes.map(({ id, parentId, depth }) => ({ id, parentId, depth })),
  };
}

function bstInsertSteps(input: number[]) {
  const { root, nextId } = buildBST(input);
  const steps: VisualizationStep[] = [];
  const value = 9;
  const start = bstSnapshot(root);
  push(steps, init(start.array, `Insert ${value} into the BST built from the input values; duplicate values are ignored.`, { renderMode: "tree", treeNodes: start.treeNodes }));
  let parent: BSTNode | null = null;
  let current = root;
  let duplicate = false;
  while (current) {
    const index = start.treeNodes.findIndex((node) => node.id === current?.id);
    const matches = value === current.value;
    push(steps, treeStep(start.array, 1, `Compare ${value} with node ${current.value}.`, {
      operationId: "compare",
      metricDelta: { comparisons: matches ? 1 : 2 },
      activeIndices: [index],
      treeNodes: start.treeNodes,
      variables: { value, "current node": current.value },
    }));
    if (matches) {
      duplicate = true;
      break;
    }
    parent = current;
    current = value < current.value ? current.left : current.right;
  }
  if (duplicate) {
    push(steps, treeStep(start.array, 2, `${value} already exists; duplicate insertion is ignored.`, { treeNodes: start.treeNodes }));
    return steps;
  }
  const inserted: BSTNode = { id: nextId, value, parentId: parent?.id ?? null, depth: (parent?.depth ?? -1) + 1, left: null, right: null };
  if (parent) {
    if (value < parent.value) parent.left = inserted;
    else parent.right = inserted;
  }
  const finalTree = bstSnapshot(root);
  const insertedIndex = finalTree.treeNodes.findIndex((node) => node.id === inserted.id);
  push(steps, treeStep(finalTree.array, 2, `Insert ${value} as a new BST node.`, { operationId: "insert", activeIndices: [insertedIndex], treeNodes: finalTree.treeNodes }));
  push(steps, treeStep(finalTree.array, 3, "BST structure updated after insertion.", { operationId: "complete", treeNodes: finalTree.treeNodes }));
  return steps;
}

function bstSearchSteps(input: number[], targetValue?: number) {
  const { root } = buildBST(input);
  const snapshot = bstSnapshot(root);
  const steps: VisualizationStep[] = [];
  const target = targetValue ?? input[Math.min(4, input.length - 1)];
  push(steps, init(snapshot.array, `Search for ${target} in the BST built from the input values.`, { renderMode: "tree", treeNodes: snapshot.treeNodes }));
  let current = root;
  while (current && target !== undefined) {
    const index = snapshot.treeNodes.findIndex((node) => node.id === current?.id);
    const matches = current.value === target;
    push(steps, treeStep(snapshot.array, 1, `Compare target ${target} with node ${current.value}.`, {
      operationId: "compare",
      metricDelta: { comparisons: matches ? 1 : 2, visited: 1 },
      activeIndices: [index],
      treeNodes: snapshot.treeNodes,
      variables: { target, "current node": current.value },
    }));
    if (matches) {
      push(steps, treeStep(snapshot.array, 2, `Found ${target} in the BST.`, { operationId: "found", activeIndices: [index], foundIndex: index, treeNodes: snapshot.treeNodes }));
      return steps;
    }
    current = target < current.value ? current.left : current.right;
  }
  push(steps, treeStep(snapshot.array, 3, "Target not found in the BST.", { operationId: "not-found", treeNodes: snapshot.treeNodes }));
  return steps;
}

function breadthFirstSearchSteps(input: number[]) {
  const nodes = unique(input);
  const labels = nodes.map(String);
  const adjacency = nodes.map(() => [] as number[]);
  for (const [from, to] of getGraphEdges(nodes.length)) {
    adjacency[from].push(to);
    adjacency[to].push(from);
  }
  const queue: number[] = nodes.length ? [0] : [];
  const discovered = new Set(queue);
  const visited = new Set<number>();
  const steps: VisualizationStep[] = [];
  push(steps, graphStep(nodes, 0, "Start BFS at node 0; mark it discovered and enqueue it.", labels, {
    operationId: "start",
    pendingIndices: [...queue],
  }));
  while (queue.length) {
    const node = queue.shift()!;
    visited.add(node);
    push(steps, graphStep(nodes, 1, `Dequeue node ${labels[node]} and visit it.`, labels, {
      operationId: "visit",
      metricDelta: { visited: 1 },
      activeIndices: [node],
      visitedIndices: [...visited],
      pendingIndices: [...queue],
    }));
    for (const neighbor of adjacency[node]) {
      if (discovered.has(neighbor)) continue;
      discovered.add(neighbor);
      queue.push(neighbor);
      push(steps, graphStep(nodes, 2, `Discover node ${labels[neighbor]} and enqueue it.`, labels, {
        operationId: "enqueue",
        activeIndices: [node, neighbor],
        visitedIndices: [...visited],
        pendingIndices: [...queue],
      }));
    }
  }
  push(steps, graphStep(nodes, 3, "Breadth-first traversal complete for the start node's connected component.", labels, { operationId: "complete", visitedIndices: [...visited] }));
  return steps;
}

function depthFirstSearchSteps(input: number[]) {
  const nodes = unique(input);
  const labels = nodes.map(String);
  const adjacency = nodes.map(() => [] as number[]);
  for (const [from, to] of getGraphEdges(nodes.length)) {
    adjacency[from].push(to);
    adjacency[to].push(from);
  }
  const stack: number[] = nodes.length ? [0] : [];
  const discovered = new Set(stack);
  const visited = new Set<number>();
  const steps: VisualizationStep[] = [];
  push(steps, graphStep(nodes, 0, "Start DFS at node 0 and push it onto the stack.", labels, {
    operationId: "start",
    pendingIndices: [...stack],
  }));
  while (stack.length) {
    const node = stack.pop()!;
    if (visited.has(node)) continue;
    visited.add(node);
    push(steps, graphStep(nodes, 1, `Pop and visit node ${labels[node]}.`, labels, {
      operationId: "visit",
      metricDelta: { visited: 1 },
      activeIndices: [node],
      visitedIndices: [...visited],
      pendingIndices: [...stack],
    }));
    for (const neighbor of [...adjacency[node]].reverse()) {
      if (discovered.has(neighbor)) continue;
      discovered.add(neighbor);
      stack.push(neighbor);
      push(steps, graphStep(nodes, 2, `Discover node ${labels[neighbor]} and push it onto the stack.`, labels, {
        operationId: "push",
        activeIndices: [node, neighbor],
        visitedIndices: [...visited],
        pendingIndices: [...stack],
      }));
    }
  }
  push(steps, graphStep(nodes, 3, "Depth-first traversal complete for the start node's connected component.", labels, { operationId: "complete", visitedIndices: [...visited] }));
  return steps;
}

function dijkstraSteps(input: number[]) {
  const nodes = unique(input).slice(0, 6);
  const labels = nodes.map(String);
  const adjacency = nodes.map(() => [] as Array<[number, number]>);
  for (const [from, to, weight] of weightedGraphEdges) {
    if (from < nodes.length && to < nodes.length) {
      adjacency[from].push([to, weight]);
      adjacency[to].push([from, weight]);
    }
  }
  const dist = nodes.map((_, index) => index === 0 ? 0 : Number.POSITIVE_INFINITY);
  const finalized = new Set<number>();
  const steps: VisualizationStep[] = [];
  push(steps, graphStep(dist, 0, "Initialize source node 0 to distance 0; other distances are infinity.", labels, {
    operationId: "start",
    sortedIndices: [],
    pendingIndices: nodes.map((_, index) => index),
  }));
  while (finalized.size < nodes.length) {
    let node = -1;
    for (let index = 0; index < nodes.length; index += 1) {
      if (finalized.has(index)) continue;
      if (node !== -1) {
        push(steps, graphStep(dist, 1, `Compare tentative distances ${dist[node]} at node ${labels[node]} and ${dist[index]} at node ${labels[index]}.`, labels, {
          operationId: "select-min",
          metricDelta: { comparisons: 1 },
          activeIndices: [node, index],
          comparedIndices: [node, index],
          visitedIndices: [...finalized],
        }));
      }
      if (node === -1 || dist[index] < dist[node]) node = index;
    }
    if (node === -1 || !Number.isFinite(dist[node])) break;
    finalized.add(node);
    push(steps, graphStep(dist, 1, `Finalize node ${labels[node]} at shortest distance ${dist[node]}.`, labels, {
      operationId: "finalize",
      metricDelta: { visited: 1 },
      activeIndices: [node],
      visitedIndices: [...finalized],
      pendingIndices: nodes.map((_, index) => index).filter((index) => !finalized.has(index)),
    }));
    for (const [neighbor, weight] of adjacency[node]) {
      if (finalized.has(neighbor)) continue;
      const candidate = dist[node] + weight;
      const improves = candidate < dist[neighbor];
      push(steps, graphStep(dist, 2, `Compare path ${node}→${neighbor} with weight ${weight}: ${candidate} ${improves ? "improves" : "does not improve"} distance ${dist[neighbor]}.`, labels, {
        operationId: "relax",
        metricDelta: { comparisons: 1 },
        activeIndices: [node, neighbor],
        comparedIndices: [node, neighbor],
        visitedIndices: [...finalized],
      }));
      if (improves) {
        dist[neighbor] = candidate;
        push(steps, graphStep(dist, 3, `Update distance for node ${labels[neighbor]} to ${candidate}.`, labels, {
          operationId: "write",
          metricDelta: { writes: 1 },
          activeIndices: [neighbor],
          visitedIndices: [...finalized],
        }));
      }
    }
  }
  push(steps, graphStep(dist, 4, "Dijkstra's algorithm complete; unreachable nodes retain infinite distance.", labels, { operationId: "complete", visitedIndices: [...finalized] }));
  return steps;
}

function fallbackSteps(input: number[], algorithm: string) {
  return [init([...input], `${algorithm} is loaded and ready, but its custom visualization flow has not been modeled yet.`)];
}

function getOperationId(algorithm: string, step: VisualizationStep): string {
  if (step.operationId) return step.operationId;
  const operationByLine: Record<string, Record<number, string>> = {
    "Bubble Sort": { 0: "start", 1: "pass", 2: "compare", 4: "swap", 5: "complete" },
    "Insertion Sort": { 0: "start", 1: "select", 3: "compare", 4: "write", 6: "write" },
    "Selection Sort": { 0: "start", 1: "select", 2: "compare", 3: "minimum", 4: "place" },
    "Quick Sort": { 0: "recurse", 1: "return", 2: "partition", 3: "pivot-place", 4: "complete" },
    "Merge Sort": { 0: "recurse", 1: "return", 2: "split", 4: "merge" },
    "Binary Search": { 0: "start", 2: "compare", 3: "found", 4: "update-low", 5: "update-high" },
    "Linear Search": { 0: "start", 1: "compare", 2: "found", 3: "not-found" },
    "Jump Search": { 0: "start", 1: "block-compare", 2: "compare", 3: "found" },
  };
  return operationByLine[algorithm]?.[step.currentLine] ?? `line-${step.currentLine}`;
}

function getStepVariables(algorithm: string, step: VisualizationStep): Record<string, string | number | boolean | null> {
  const result: Record<string, string | number | boolean | null> = {};
  const message = step.message;
  const active = step.activeIndices?.[0];
  const compared = step.comparedIndices ?? [];

  if (algorithm === "Bubble Sort" || algorithm === "Insertion Sort" || algorithm === "Selection Sort") {
    result.i = active ?? null;
    result.j = compared[0] ?? active ?? null;
    if (compared.length > 1) {
      result["arr[j]"] = step.array[compared[0]] ?? null;
      result["arr[j+1]"] = step.array[compared[1]] ?? null;
    }
    result.swapped = /swap|no swaps|already sorted/i.test(message) ? message.includes("Swap") : null;
  }

  if (algorithm === "Binary Search" || algorithm === "Jump Search") {
    result.low = step.lowIndex ?? step.searchRange?.[0] ?? null;
    result.mid = step.midIndex ?? null;
    result.high = step.highIndex ?? step.searchRange?.[1] ?? null;
    result.target = step.message.match(/target\s+(-?\d+)/i)?.[1] ?? null;
    result["arr[mid]"] = step.midIndex != null ? step.array[step.midIndex] ?? null : null;
  }

  if (algorithm === "Quick Sort") {
    result.pivot = step.pivotIndex != null ? step.array[step.pivotIndex] ?? null : null;
    result.low = step.searchRange?.[0] ?? null;
    result.high = step.searchRange?.[1] ?? null;
    result["partition index"] = step.pivotIndex ?? null;
  }

  if (algorithm === "Merge Sort") {
    result.left = step.searchRange?.[0] ?? null;
    result.right = step.searchRange?.[1] ?? null;
    result.mid = step.searchRange ? Math.floor((step.searchRange[0] + step.searchRange[1]) / 2) : null;
    result["temporary array"] = step.temporaryArray?.join(", ") ?? "";
  }

  if (step.renderMode === "tree") {
    result["current node"] = active != null ? step.nodeLabels?.[active] ?? step.array[active] ?? null : null;
    result["recursion depth"] = step.recursionDepth ?? 0;
  }

  if (step.renderMode === "graph") {
    result["current node"] = active != null ? step.nodeLabels?.[active] ?? step.array[active] ?? null : null;
    result["visited set"] = step.visitedIndices?.map((index) => step.nodeLabels?.[index] ?? index).join(", ") || "empty";
    const pending = step.pendingIndices?.map((index) => step.nodeLabels?.[index] ?? index).join(", ") || "empty";
    result[algorithm === "Depth-First Search" ? "stack" : "queue"] = pending;
  }

  if (active != null) result["active index"] = active;
  if (step.searchRange) result["search range"] = `${step.searchRange[0]}..${step.searchRange[1]}`;
  return { ...result, ...step.variables };
}

function getStepExplanation(algorithm: string, step: VisualizationStep): VisualizationStep["explanation"] {
  const message = step.message;
  const lower = message.toLowerCase();
  if (step.comparedIndices?.length === 2) {
    const [left, right] = step.comparedIndices;
    const leftValue = step.array[left];
    const rightValue = step.variables?.key ?? step.array[right];
    return {
      what: `Compare ${leftValue} at index ${left} with ${rightValue} at index ${right}.`,
      why: `${leftValue} and ${rightValue} determine the next ${algorithm} operation.`,
      involved: `Indices ${left} and ${right}; values ${leftValue} and ${rightValue}.`,
      next: lower.includes("swap") ? "Apply the comparison result." : "Move to the next comparison or eliminate one search range.",
    };
  }
  if (lower.includes("swap") || lower.includes("place")) {
    return {
      what: message,
      why: "The values are out of their required order for this algorithm.",
      involved: step.activeIndices?.length ? `Active indices: ${step.activeIndices.join(", ")}.` : "The current partition or adjacent values.",
      next: "Continue until the current pass or partition is complete.",
    };
  }
  if (lower.includes("not found") || lower.includes("exhaust")) {
    return {
      what: message,
      why: "No remaining element satisfies the search condition.",
      involved: "The complete or remaining search range.",
      next: "Finish the algorithm with a negative result.",
    };
  }
  if (lower.includes("found")) {
    return {
      what: message,
      why: "The target matches the current element.",
      involved: step.foundIndex != null ? `Found index: ${step.foundIndex}.` : "The matched value.",
      next: "Stop the search and report the result.",
    };
  }
  return {
    what: message,
    why: "This operation advances the algorithm's current state toward its final result.",
    involved: step.activeIndices?.length ? `Active indices: ${step.activeIndices.join(", ")}.` : "The current algorithm state.",
    next: "Continue to the next operation in the execution sequence.",
  };
}

function enrichStepStatistics(steps: VisualizationStep[], algorithm: string): VisualizationStep[] {
  let comparisons = 0;
  let swaps = 0;
  let writes = 0;
  let visited = 0;
  let preprocessingComparisons = 0;
  let preprocessingWrites = 0;

  return steps.map((step) => {
    comparisons += step.metricDelta?.comparisons ?? 0;
    swaps += step.metricDelta?.swaps ?? 0;
    writes += step.metricDelta?.writes ?? 0;
    visited += step.metricDelta?.visited ?? 0;
    preprocessingComparisons = step.preprocessingComparisons ?? preprocessingComparisons;
    preprocessingWrites = step.preprocessingWrites ?? preprocessingWrites;
    const recursionDepth = step.recursionDepth ?? 0;
    const variables = getStepVariables(algorithm, step);
    const explanation = getStepExplanation(algorithm, step);
    const operationId = getOperationId(algorithm, step);

    return {
      ...step,
      comparisons,
      swaps,
      writes,
      visited,
      recursionDepth,
      preprocessingComparisons,
      preprocessingWrites,
      variables,
      explanation,
      operationId,
    };
  });
}

export function getDefaultInput(algorithm: string | null) {
  switch (algorithm) {
    case "Binary Search":
    case "Linear Search":
    case "Jump Search":
      return [4, 8, 15, 16, 23, 42, 108];
    case "Binary Tree Traversal":
    case "BST Insert":
    case "BST Search":
      return treeData;
    case "Breadth-First Search":
    case "Depth-First Search":
    case "Dijkstra's Algorithm":
      return graphData;
    case "Push Operation":
    case "Pop Operation":
    case "Stack Applications":
      return stackData;
    case "Enqueue":
    case "Dequeue":
    case "Circular Queue":
      return queueData;
    default:
      return defaultData;
  }
}

export function generateVisualizationSteps(algorithm: string | null, input: number[], targetValue?: number, operation?: InteractiveOperation) {
  const safeInput = [...input];
  let steps: VisualizationStep[];
  const interactive = algorithm && operation?.action
    ? createInteractiveSteps(algorithm, safeInput, targetValue, operation)
    : null;
  if (interactive) {
    steps = interactive;
  } else switch (algorithm) {
    case "Bubble Sort": steps = bubbleSortSteps(safeInput); break;
    case "Insertion Sort": steps = insertionSortSteps(safeInput); break;
    case "Selection Sort": steps = selectionSortSteps(safeInput); break;
    case "Quick Sort": steps = quickSortSteps(safeInput); break;
    case "Merge Sort": steps = mergeSortSteps(safeInput); break;
    case "Binary Search": steps = binarySearchSteps(safeInput, targetValue); break;
    case "Linear Search": steps = linearSearchSteps(safeInput, targetValue); break;
    case "Jump Search": steps = jumpSearchSteps(safeInput, targetValue); break;
    case "Array Traversal": steps = arrayTraversalSteps(safeInput); break;
    case "Array Rotation": steps = arrayRotationSteps(safeInput); break;
    case "Kadane's Algorithm": steps = kadaneSteps(safeInput); break;
    case "Insert Node": steps = insertNodeSteps(safeInput); break;
    case "Delete Node": steps = deleteNodeSteps(safeInput); break;
    case "Reverse List": steps = reverseListSteps(safeInput); break;
    case "Push Operation": steps = pushOperationSteps(safeInput); break;
    case "Pop Operation": steps = popOperationSteps(safeInput); break;
    case "Stack Applications": steps = stackApplicationsSteps(safeInput); break;
    case "Enqueue": steps = enqueueSteps(safeInput); break;
    case "Dequeue": steps = dequeueSteps(safeInput); break;
    case "Circular Queue": steps = circularQueueSteps(safeInput); break;
    case "Binary Tree Traversal": steps = binaryTreeTraversalSteps(safeInput); break;
    case "BST Insert": steps = bstInsertSteps(safeInput); break;
    case "BST Search": steps = bstSearchSteps(safeInput, targetValue); break;
    case "Breadth-First Search": steps = breadthFirstSearchSteps(safeInput); break;
    case "Depth-First Search": steps = depthFirstSearchSteps(safeInput); break;
    case "Dijkstra's Algorithm": steps = dijkstraSteps(safeInput); break;
    default: steps = fallbackSteps(safeInput, algorithm ?? "Algorithm");
  }
  return enrichStepStatistics(steps, algorithm ?? "");
}
