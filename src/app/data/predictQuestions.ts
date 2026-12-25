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

export function createPredictionQuestion(
  algorithm: string,
  step: VisualizationStep,
  sessionId: string,
  stepIndex: number,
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

  return null;
}
