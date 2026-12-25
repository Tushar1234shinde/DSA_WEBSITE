import { type VisualizationStep } from "../data/visualization";

export const ComparisonStats = ({ step, label }: {
  step: VisualizationStep | null;
  label: "A" | "B";
}) => {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {[
        ["Comparisons", step?.comparisons ?? 0],
        ["Swaps", step?.swaps ?? 0],
        ["Writes", step?.writes ?? 0],
        ["Visited", step?.visited ?? 0],
        ["Recursion", step?.recursionDepth ?? 0],
        ["Preprocess comparisons", step?.preprocessingComparisons ?? 0],
        ["Preprocess writes", step?.preprocessingWrites ?? 0],
      ].map(([name, value]) => (
        <div key={name} className="rounded-lg bg-slate-50 px-2 py-2 dark:bg-slate-900">
          <p className="text-[9px] font-semibold uppercase text-slate-400">{name}</p>
          <p className="mt-1 font-mono text-sm font-semibold">{value}</p>
        </div>
      ))}
      <div className="rounded-lg bg-slate-50 px-2 py-2 dark:bg-slate-900">
        <p className="text-[9px] font-semibold uppercase text-slate-400">Panel</p>
        <p className="mt-1 text-sm font-semibold">{label}</p>
      </div>
    </div>
  );
};
