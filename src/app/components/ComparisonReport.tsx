import { algorithms } from "../data/algorithms";
import { type VisualizationStep } from "../data/visualization";

interface Result {
  name: string;
  steps: VisualizationStep[];
  search: boolean;
  target: number | null;
  input: number[];
}

function percentDifference(a: number, b: number) {
  if (a === b) return "Equal";
  if (a === 0) return b === 0 ? "Equal" : "N/A";
  return `${(((b - a) / a) * 100).toFixed(1)}%`;
}

function expectedTraversal(name: string, input: number[]) {
  if (!["Breadth-First Search", "Depth-First Search"].includes(name)) return null;
  const nodeCount = new Set(input).size;
  if (!nodeCount) return [];
  const adjacency = Array.from({ length: nodeCount }, () => [] as number[]);
  for (const [from, to] of [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 5]]) {
    if (from >= nodeCount || to >= nodeCount) continue;
    adjacency[from].push(to);
    adjacency[to].push(from);
  }
  const pending = [0];
  const discovered = new Set(pending);
  const visited: number[] = [];
  while (pending.length) {
    const node = name === "Breadth-First Search" ? pending.shift()! : pending.pop()!;
    visited.push(node);
    const neighbors = name === "Depth-First Search" ? [...adjacency[node]].reverse() : adjacency[node];
    for (const neighbor of neighbors) {
      if (discovered.has(neighbor)) continue;
      discovered.add(neighbor);
      pending.push(neighbor);
    }
  }
  return visited;
}

export const ComparisonReport = ({ a, b }: { a: Result; b: Result }) => {
  const finalA = a.steps[a.steps.length - 1];
  const finalB = b.steps[b.steps.length - 1];
  const dataA = algorithms.find((item) => item.name === a.name);
  const dataB = algorithms.find((item) => item.name === b.name);

  const traversalA = expectedTraversal(a.name, a.input);
  const traversalB = expectedTraversal(b.name, b.input);
  let outputA: number[] = traversalA ? (finalA?.visitedIndices ?? []).map((index) => finalA?.array[index] ?? index) : finalA?.array ?? a.input;
  let outputB: number[] = traversalB ? (finalB?.visitedIndices ?? []).map((index) => finalB?.array[index] ?? index) : finalB?.array ?? b.input;
  let validA = true;
  let validB = true;

  if (traversalA || traversalB) {
    validA = traversalA !== null && JSON.stringify(finalA?.visitedIndices ?? []) === JSON.stringify(traversalA);
    validB = traversalB !== null && JSON.stringify(finalB?.visitedIndices ?? []) === JSON.stringify(traversalB);
  } else if (!a.search && !b.search) {
    const reference = [...a.input].sort((x, y) => x - y);
    validA = outputA.length === reference.length && outputA.every((value, index) => value === reference[index]);
    validB = outputB.length === reference.length && outputB.every((value, index) => value === reference[index]);
  } else {
    const verify = (result: Result, finalStep: VisualizationStep | undefined) => {
      if (result.target == null) return false;
      if (finalStep?.foundIndex == null) return !result.input.includes(result.target);
      if (!Number.isInteger(finalStep.foundIndex) || finalStep.foundIndex < 0 || finalStep.foundIndex >= finalStep.array.length) return false;
      return finalStep.array[finalStep.foundIndex] === result.target;
    };
    validA = verify(a, finalA);
    validB = verify(b, finalB);
  }

  const metricRows = [
    ["Comparisons", finalA?.comparisons ?? 0, finalB?.comparisons ?? 0],
    ["Swaps", finalA?.swaps ?? 0, finalB?.swaps ?? 0],
    ["Array writes", finalA?.writes ?? 0, finalB?.writes ?? 0],
    ...(a.search ? [
      ["Preprocess comparisons", finalA?.preprocessingComparisons ?? 0, finalB?.preprocessingComparisons ?? 0] as const,
      ["Preprocess writes", finalA?.preprocessingWrites ?? 0, finalB?.preprocessingWrites ?? 0] as const,
    ] : []),
  ] as const;

  const fewer = (x: number, y: number) => x === y ? "Tie" : x < y ? "A" : "B";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Final comparison report</p>
          <h3 className="mt-1 text-lg font-semibold">{a.name} vs {b.name}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${validA && validB ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-red-100 text-red-700"}`}>
          {validA && validB ? "Outputs verified" : "Output mismatch"}
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
          <p className="font-semibold">Algorithm A: {a.name}</p>
          <p className="mt-2 break-words text-slate-500">Input: [{a.input.join(", ")}]</p>
          <p className="mt-1 break-words">Output: [{outputA.join(", ") || "not found"}]</p>
          {a.search && <p className="mt-1 text-xs text-slate-500">Target: {a.target ?? "not set"} · {finalA?.foundIndex == null ? "not found" : `index ${finalA.foundIndex}`}</p>}
          <p className="mt-1 text-xs text-slate-500">Time {dataA?.timeComplexity.average} · Space {dataA?.spaceComplexity}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900">
          <p className="font-semibold">Algorithm B: {b.name}</p>
          <p className="mt-2 break-words text-slate-500">Input: [{b.input.join(", ")}]</p>
          <p className="mt-1 break-words">Output: [{outputB.join(", ") || "not found"}]</p>
          {b.search && <p className="mt-1 text-xs text-slate-500">Target: {b.target ?? "not set"} · {finalB?.foundIndex == null ? "not found" : `index ${finalB.foundIndex}`}</p>}
          <p className="mt-1 text-xs text-slate-500">Time {dataB?.timeComplexity.average} · Space {dataB?.spaceComplexity}</p>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Metric</th><th>Algorithm A</th><th>Algorithm B</th><th>Difference</th><th>Fewer</th></tr></thead>
          <tbody>
            {metricRows.map(([label, valueA, valueB]) => (
              <tr key={label} className="border-t border-slate-200 dark:border-slate-800"><td className="py-3 font-medium">{label}</td><td>{valueA}</td><td>{valueB}</td><td>{percentDifference(valueA, valueB)}</td><td className={fewer(valueA, valueB) === "Tie" ? "" : "font-semibold"}>{fewer(valueA, valueB)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      {validA && validB && (
        <p className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-slate-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-slate-300">
          {metricRows[0][1] !== metricRows[0][2]
            ? `${fewer(metricRows[0][1], metricRows[0][2]) === "A" ? a.name : b.name} performed fewer comparisons for this dataset. `
            : "Both algorithms used the same number of comparisons. "}
          {a.search
            ? "Search performance depends on sorted preprocessing and duplicate handling rather than animation duration."
            : "Results reflect measured visualization operations, not wall-clock animation time. Dataset arrangement can change relative performance."}
        </p>
      )}
    </section>
  );
};
