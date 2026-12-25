import { useEffect, useState } from "react";
import { Play, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { getDefaultInput } from "../data/visualization";
import { getDefaultOperation, operationNeedsTarget, type InteractiveOperation } from "../data/interactiveOperations";
import { DataStructureControls } from "./DataStructureControls";

interface InputSectionProps {
  algorithm: string;
  initialData: number[];
  onVisualize: (data: number[], operation: InteractiveOperation) => void;
  operation: InteractiveOperation;
  onOperationChange: (operation: InteractiveOperation) => void;
  targetValue: number | null;
  onTargetChange: (value: number | null) => void;
}

function randomArray(length: number) {
  return Array.from({ length }, () => Math.floor(Math.random() * 90) + 10);
}

export const InputSection = ({
  algorithm,
  initialData,
  onVisualize,
  operation,
  onOperationChange,
  targetValue,
  onTargetChange,
}: InputSectionProps) => {
  const [inputValue, setInputValue] = useState(initialData.join(", "));
  const [error, setError] = useState("");
  const [targetError, setTargetError] = useState("");
  const [size, setSize] = useState(Math.max(3, Math.min(initialData.length, 30)));
  const graphAlgorithm = ["Breadth-First Search", "Depth-First Search", "Dijkstra's Algorithm"].includes(algorithm);
  const valuesLabel = ["Insert Node", "Delete Node", "Reverse List"].includes(algorithm)
    ? "Linked-list node values"
    : ["Push Operation", "Pop Operation", "Stack Applications"].includes(algorithm)
      ? "Stack values"
      : ["Enqueue", "Dequeue", "Circular Queue"].includes(algorithm)
        ? "Queue values"
        : ["Binary Tree Traversal", "BST Insert", "BST Search"].includes(algorithm)
          ? "Tree node values"
          : graphAlgorithm ? "Graph node labels" : "Array values";
  const showTarget = operationNeedsTarget(algorithm, operation);

  useEffect(() => {
    setInputValue(initialData.join(", "));
    setSize(Math.max(3, Math.min(initialData.length, graphAlgorithm ? 12 : 30)));
    setError("");
    setTargetError("");
  }, [initialData, graphAlgorithm]);

  const handleVisualize = () => {
    if (showTarget && (targetError || targetValue === null || !Number.isSafeInteger(targetValue))) {
      setTargetError("Enter a safe integer search target.");
      return;
    }
    const parts = inputValue.split(",").map((value) => value.trim());
    if (!parts.length || parts.every((value) => value === "")) {
      setError("Enter at least one number.");
      return;
    }
    if (parts.length > 50) {
      setError("Use 50 values or fewer.");
      return;
    }
    if (parts.some((value) => !/^[-+]?\d+$/.test(value) || !Number.isSafeInteger(Number(value)))) {
      setError("Use comma-separated safe integers only, with no empty values.");
      return;
    }
    const parsedData = parts.map((value) => Number(value));
    if (graphAlgorithm && parsedData.length > 12) {
      setError("Graph visualizations support at most 12 nodes.");
      return;
    }
    if (graphAlgorithm && new Set(parsedData).size !== parsedData.length) {
      setError("Graph node labels must be unique.");
      return;
    }
    setError("");
    onVisualize(parsedData, operation);
  };

  const handleRandomize = () => {
    const randomized = graphAlgorithm
      ? Array.from({ length: Math.min(size, 12) }, (_, index) => index)
      : Array.from({ length: size }, () => Math.floor(Math.random() * 181) - 90);
    if (algorithm.includes("Search")) randomized.sort((a, b) => a - b);

    const randomizedOperation = graphAlgorithm
      ? {
          ...operation,
          startNode: 0,
          edges: randomized.slice(1).map((_, index) =>
            algorithm === "Dijkstra's Algorithm" ? `${index}-${index + 1}:1` : `${index}-${index + 1}`,
          ).join(", "),
        }
      : operation;
    setInputValue(randomized.join(", "));
    setError("");
    onOperationChange(randomizedOperation);
    onVisualize(randomized, randomizedOperation);
  };

  const handleResetTemplate = () => {
    const defaults = getDefaultInput(algorithm);
    setInputValue(defaults.join(", "));
    onOperationChange(getDefaultOperation(algorithm));
    onVisualize(defaults, getDefaultOperation(algorithm));
  };

  const handleTargetInput = (value: string) => {
    if (value === "") {
      setTargetError("");
      onTargetChange(null);
      return;
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed)) {
      setTargetError("Enter a safe integer search target.");
      return;
    }
    setTargetError("");
    onTargetChange(parsed);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="p-4 md:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">Input</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{algorithm}</h2>
          </div>
          {showTarget && (
            <div className="flex items-center gap-2">
              <label htmlFor="target-value" className="text-xs font-medium text-slate-500 dark:text-slate-400">Target</label>
              <Input
                id="target-value"
                type="number"
                value={targetValue ?? ""}
                aria-label="Search target"
                    aria-invalid={Boolean(targetError)}
                    aria-describedby={targetError ? "target-input-error" : undefined}
                    onChange={(event) => handleTargetInput(event.target.value)}
                className="h-10 w-24 rounded-xl"
                placeholder="16"
              />
            </div>
          )}
        </div>
        {targetError && <p id="target-input-error" className="mb-2 text-sm text-red-700 dark:text-red-400" role="alert">{targetError}</p>}

        <div className="space-y-3">
          <div>
            <Input
              type="text"
              value={inputValue}
              aria-label={valuesLabel}
              aria-describedby={error ? "array-input-error" : undefined}
              onChange={(event) => setInputValue(event.target.value)}
              aria-invalid={Boolean(error)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleVisualize();
              }}
              placeholder="64, 34, 25, 12"
              className="h-12 w-full rounded-xl border-slate-200 bg-slate-50 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {error && <p id="array-input-error" className="mt-2 text-sm text-red-700 dark:text-red-400" role="alert">{error}</p>}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={handleRandomize}
                className="h-10 rounded-xl"
              >
                <Sparkles className="mr-2 size-4" />Random
              </Button>
              <Button
                variant="outline"
                onClick={handleResetTemplate}
                className="h-10 rounded-xl"
              >
                <RefreshCw className="mr-2 size-4" />Reset
              </Button>
            </div>
            <Button
              onClick={handleVisualize}
              className="h-10 rounded-xl bg-blue-600 px-5 text-white hover:bg-blue-700"
            >
              <Play className="mr-2 size-4" />Visualize
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <label className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">Random dataset size: {size}</label>
            <input
              type="range"
              min="3"
              max={graphAlgorithm ? 12 : 30}
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
              aria-label="Random dataset size"
              className="h-6 w-full max-w-xs accent-blue-600"
            />
          </div>
          <DataStructureControls
            algorithm={algorithm}
            operation={operation}
            onChange={onOperationChange}
          />
        </div>
      </div>
    </section>
  );
};
