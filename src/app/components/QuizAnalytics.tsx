import { type LearningProgress } from "../data/learningStorage";

export const QuizAnalytics = ({ progress, onPractice }: {
  progress: LearningProgress;
  onPractice: (algorithm: string) => void;
}) => {
  const grouped = new Map<string, { correct: number; answered: number }>();
  const groupedCategories = new Map<string, { correct: number; answered: number }>();
  progress.quizAttempts.filter((attempt) => !attempt.skipped).forEach((attempt) => {
    const current = grouped.get(attempt.algorithm) ?? { correct: 0, answered: 0 };
    current.answered += 1;
    if (attempt.correct) current.correct += 1;
    grouped.set(attempt.algorithm, current);
    const category = groupedCategories.get(attempt.category) ?? { correct: 0, answered: 0 };
    category.answered += 1;
    if (attempt.correct) category.correct += 1;
    groupedCategories.set(attempt.category, category);
  });
  const weak = [...grouped.entries()].filter(([, value]) => value.answered >= 5 && value.correct / value.answered < 0.6);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <h2 className="font-semibold">Quiz performance</h2>
      <p className="mt-1 text-xs text-slate-500">Accuracy excludes skipped questions.</p>
      <div className="mt-3 space-y-3">
        {[...grouped.entries()].map(([name, value]) => (
          <div key={name}>
            <div className="mb-1 flex justify-between text-xs"><span>{name}</span><span>{Math.round(value.correct / value.answered * 100)}% · {value.answered} answered</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900"><div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${value.correct / value.answered * 100}%` }} /></div>
          </div>
        ))}
        {!grouped.size && <p className="text-sm text-slate-500">Answer questions in Predict Mode to see your analytics.</p>}
      </div>
      {groupedCategories.size > 0 && <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800"><h3 className="text-sm font-semibold">Category accuracy</h3>{[...groupedCategories.entries()].map(([name, value]) => <div key={name} className="mt-2 flex justify-between text-xs"><span>{name}</span><span>{Math.round(value.correct / value.answered * 100)}% ({value.answered})</span></div>)}</div>}
      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
        <h3 className="text-sm font-semibold">Weak topics</h3>
        {weak.length ? weak.map(([name, value]) => <div key={name} className="mt-2 flex items-center justify-between gap-2 text-sm"><span>{name} · {value.correct}/{value.answered}</span><button type="button" onClick={() => onPractice(name)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700">Practice Again</button></div>) : <p className="mt-2 text-xs text-slate-500">No weak topics identified yet. A topic needs at least five answered questions.</p>}
      </div>
    </section>
  );
};
