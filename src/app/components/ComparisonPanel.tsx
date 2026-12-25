import { CheckCircle2, Clock3, HardDrive } from "lucide-react";
import { algorithms } from "../data/algorithms";
import { type VisualizationStep } from "../data/visualization";
import { VisualizationCanvas } from "./VisualizationCanvas";
import { ComparisonStats } from "./ComparisonStats";
import { CodeViewer } from "./CodeViewer";

interface Props {
  label: "A" | "B";
  algorithm: string;
  options: string[];
  onAlgorithmChange: (value: string) => void;
  steps: VisualizationStep[];
  currentStep: number;
  accent: "blue" | "purple";
}

export const ComparisonPanel = ({
  label, algorithm, options, onAlgorithmChange, steps, currentStep, accent,
}: Props) => {
  const step = steps[currentStep] ?? null;
  const data = algorithms.find((item) => item.name === algorithm);
  const progress = steps.length > 1 ? Math.round((currentStep / (steps.length - 1)) * 100) : 100;
  const finished = steps.length > 0 && currentStep >= steps.length - 1;

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div>
          <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${accent === "blue" ? "text-blue-600" : "text-violet-600"}`}>Algorithm {label}</p>
          <select
            value={algorithm}
            onChange={(event) => onAlgorithmChange(event.target.value)}
            className="mt-1 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            {options.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${finished ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-slate-100 text-slate-500 dark:bg-slate-900"}`}>
          <CheckCircle2 className="size-3.5" />{finished ? "Complete" : `${progress}% complete`}
        </div>
      </div>

      <div className="p-3">
        <VisualizationCanvas algorithm={algorithm} currentStep={currentStep} step={step} totalSteps={steps.length} />
      </div>

      <div className="grid gap-3 px-4 pb-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">Operation statistics</p>
          <ComparisonStats step={step} totalSteps={steps.length} label={label} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <Clock3 className="mb-2 size-4 text-blue-500" />
            <p className="text-[9px] uppercase text-slate-400">Complexity</p>
            <p className="mt-1 text-xs font-semibold">{data?.timeComplexity.average}</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <HardDrive className="mb-2 size-4 text-violet-500" />
            <p className="text-[9px] uppercase text-slate-400">Auxiliary</p>
            <p className="mt-1 text-xs font-semibold">{data?.spaceComplexity}</p>
          </div>
        </div>
      </div>

      <details className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
        <summary className="cursor-pointer text-sm font-semibold">Expandable code</summary>
        <div className="mt-3"><CodeViewer algorithm={algorithm} step={step} compact /></div>
      </details>
    </section>
  );
};
