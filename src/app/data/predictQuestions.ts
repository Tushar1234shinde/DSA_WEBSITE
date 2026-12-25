import { type VisualizationStep } from "./visualization";

export interface PredictionQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function optionOrder(sessionId: string, stepIndex: number) {
  let seed = 2166136261;
  for (const character of `${sessionId}:${stepIndex}`) {
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  }
  const correctIndex = (seed >>> 0) % 4;
  return correctIndex;
}

function withRandomizedAnswer(
  correct: string,
  alternatives: string[],
  sessionId: string,
  stepIndex: number,
) {
  const options = alternatives.filter((option) => option !== correct).slice(0, 3);
  if (options.length !== 3 || new Set([correct, ...options]).size !== 4) {
    throw new Error("Prediction options must contain four distinct answers.");
  }
  const correctIndex = optionOrder(sessionId, stepIndex);
  options.splice(correctIndex, 0, correct);
  return { options, correctIndex };
}

function describeOperation(step: VisualizationStep) {
  const operation = step.operationId ?? "";
  const index = step.activeIndices?.[0];
  const value = index == null ? undefined : step.array[index];
  switch (operation) {
    case "compare":
    case "block-compare":
    case "select-min":
      return step.message;
    case "swap":
      return step.message;
    case "write":
    case "shift":
      return step.message;
    case "update-low":
    case "update-high":
    case "found":
    case "not-found":
      return step.message;
    case "pivot":
    case "pivot-place":
    case "recurse":
      return step.message;
    case "visit":
      return index == null ? step.message : `Visit index ${index} (${value}).`;
    case "insert":
    case "delete":
    case "reverse-step":
    case "enqueue":
    case "dequeue":
    case "push":
    case "pop":
    case "peek":
    case "front":
    case "clear":
    case "relax":
    case "finalize":
      return step.message;
    default:
      return null;
  }
}

function operationAlternatives(algorithm: string) {
  if (["Bubble Sort", "Insertion Sort", "Selection Sort", "Merge Sort", "Quick Sort"].includes(algorithm)) {
    return [
      "Compare the next values in the active range",
      "Swap the active values",
      "Write the selected value into the output range",
      "Mark the active partition as complete",
      "Return from the current recursive call",
      "Move the search boundary",
    ];
  }
  if (algorithm.includes("Tree") || algorithm.startsWith("BST")) {
    return [
      "Compare the target or new value with the current node",
      "Visit the next node in traversal order",
      "Insert the value at the selected child",
      "Return the current node as the match",
      "Backtrack to the parent node",
    ];
  }
  if (algorithm.includes("Graph") || algorithm.startsWith("Breadth-First") || algorithm.startsWith("Depth-First") || algorithm.includes("Dijkstra")) {
    return [
      "Visit the next discovered node",
      "Add an unvisited neighbor to the pending collection",
      "Compare the tentative path distance",
      "Finalize the node with the smallest distance",
      "Finish the reachable component",
    ];
  }
  if (algorithm.includes("Search")) {
    return [
      "Compare the next candidate with the target",
      "Move the lower boundary past the current value",
      "Move the upper boundary before the current value",
      "Report the target at the current index",
      "Continue without changing the search range",
    ];
  }
  if (algorithm.includes("Stack") || algorithm.includes("Push") || algorithm.includes("Pop")) {
    return ["Push the value onto the top", "Pop the current top", "Read the top without removing it", "Clear the structure", "Continue to the next item"];
  }
  if (algorithm.includes("Queue") || algorithm.includes("Enqueue") || algorithm.includes("Dequeue")) {
    return ["Enqueue a value at the rear", "Dequeue the front value", "Read the front without removing it", "Clear the structure", "Continue to the next item"];
  }
  return [
    "Visit the next item",
    "Write the selected value",
    "Insert the requested value",
    "Remove the active value",
    "Finish the current operation",
  ];
}

export function createPredictionQuestion(
  algorithm: string,
  step: VisualizationStep,
  sessionId: string,
  stepIndex: number,
  nextStep?: VisualizationStep,
): PredictionQuestion | null {
  if (algorithm === "Bubble Sort" && step.operationId === "compare" && step.comparedIndices?.length === 2) {
    const [left, right] = step.comparedIndices;
    const leftValue = step.array[left];
    const rightValue = step.array[right];
    const swap = leftValue > rightValue;
    const correct = swap ? `Swap indices ${left} and ${right}` : `Keep indices ${left} and ${right} unchanged`;
    const answers = withRandomizedAnswer(correct, [
      swap ? `Keep indices ${left} and ${right} unchanged` : `Swap indices ${left} and ${right}`,
      `Move the current pair to the front of the array`,
      "Stop the algorithm before completing this pass",
    ], sessionId, stepIndex);
    return {
      prompt: `Compare ${leftValue} at index ${left} with ${rightValue} at index ${right}. What does Bubble Sort do?`,
      ...answers,
      explanation: swap
        ? `${leftValue} is greater than ${rightValue}; swapping this adjacent pair moves the larger value toward the end.`
        : `${leftValue} is not greater than ${rightValue}; leave this pair in place and continue the pass.`,
    };
  }

  if (algorithm === "Binary Search" && step.operationId === "compare" && step.midIndex != null) {
    const midValue = step.array[step.midIndex];
    const target = Number(step.variables?.target);
    if (!Number.isFinite(target)) return null;
    const correct = midValue === target
      ? "Return mid as the matching index"
      : midValue < target
        ? "Move low to mid + 1"
        : "Move high to mid - 1";
    const answers = withRandomizedAnswer(correct, [
      "Return mid as the matching index",
      "Move low to mid + 1",
      "Move high to mid - 1",
      "Search the same range without changing a boundary",
    ], sessionId, stepIndex);
    return {
      prompt: `With low = ${step.lowIndex}, mid = ${step.midIndex}, high = ${step.highIndex}, arr[mid] = ${midValue}, and target = ${target}, what happens next?`,
      ...answers,
      explanation: midValue === target
        ? `${midValue} equals ${target}, so return the matching sorted-copy index ${step.midIndex}.`
        : midValue < target
          ? `${midValue} is less than ${target}; discard the lower half by setting low to mid + 1.`
          : `${midValue} is greater than ${target}; discard the upper half by setting high to mid - 1.`,
    };
  }

  const meaningfulCurrentOperations = new Set([
    "compare", "block-compare", "select-min", "pivot", "visit", "enqueue",
    "push", "relax", "finalize", "update-low", "update-high", "insert",
    "delete", "write", "shift", "reverse-step", "peek", "front", "clear",
  ]);
  if (!meaningfulCurrentOperations.has(step.operationId ?? "") || !nextStep) return null;
  const correct = describeOperation(nextStep);
  if (!correct) return null;
  const answers = withRandomizedAnswer(correct, operationAlternatives(algorithm), sessionId, stepIndex);
  return {
    prompt: `${step.message} What should the algorithm do next?`,
    ...answers,
    explanation: `The next modeled operation is: ${nextStep.message}`,
  };

}
