import { Play } from "lucide-react";
import { type LearningSession } from "../data/learningStorage";
import { generateVisualizationSteps } from "../data/visualization";

export const ContinueLearning = ({ session, onResume }: {
  session: LearningSession | null;
  onResume: () => void;
}) => {
  if (!session) return (
    <section className="rounded-2xl border border-dashed border-slate-300 p-5 dark:border-slate-700">
      <h3 className="font-semibold">Continue learning</h3>
      <p className="mt-2 text-sm text-slate-500">Your last visualization session will appear here after you start exploring an algorithm.</p>
    </section>
  );
  const steps = generateVisualizationSteps(session.algorithm, session.input, session.target ?? undefined);
  const stepCount = Math.max(1, session.step + 1);
  const percentage = steps.length > 1 ? Math.min(100, Math.round((session.step / (steps.length - 1)) * 100)) : 100;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Continue learning</p>
          <h3 className="mt-1 text-lg font-semibold">{session.algorithm}</h3>
          <p className="mt-1 text-xs text-slate-500">Step {stepCount} · [{session.input.join(", ")}]{session.target !== null ? ` · Target ${session.target}` : ""} · {session.language}</p>
        </div>
        <button type="button" onClick={onResume} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"><Play className="size-4" />Resume Learning</button>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${percentage}%` }} /></div>
      <p className="mt-2 text-right text-xs text-slate-500">{percentage}% complete</p>
      <p className="mt-2 text-right text-xs text-slate-500">Saved {new Date(session.updatedAt).toLocaleString()}</p>
    </section>
  );
};
