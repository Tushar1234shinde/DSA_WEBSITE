import { algorithms } from "../data/algorithms";

export const ProgressOverview = ({ completed, inProgress, completion, quizCount, accuracy, currentStreak, longestStreak, activeSeconds, bookmarks, bestQuizScore, bestAnswerStreak }: {
  completed: number;
  inProgress: number;
  completion: number;
  quizCount: number;
  accuracy: number;
  currentStreak: number;
  longestStreak: number;
  activeSeconds: number;
  bookmarks: number;
  bestQuizScore: number;
  bestAnswerStreak: number;
}) => (
  <section className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[
        ["Algorithms", `${completed}/${algorithms.length}`, `${inProgress} in progress`],
        ["Quiz accuracy", `${accuracy}%`, `${quizCount} questions · best ${bestQuizScore} correct`],
        ["Learning streak", `${currentStreak} days`, `Best: ${longestStreak} days · answer streak ${bestAnswerStreak}`],
        ["Active learning", `${Math.floor(activeSeconds / 3600)}h ${Math.floor((activeSeconds % 3600) / 60)}m`, `${bookmarks} bookmarked`],
      ].map(([title, value, note]) => (
        <div key={title} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        </div>
      ))}
    </div>
    <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
      <div className="relative flex size-24 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(#2563eb ${completion}%, #e2e8f0 ${completion}% 100%)` }} role="img" aria-label={`${completion}% algorithms completed`}>
        <div className="flex size-[76px] items-center justify-center rounded-full bg-white text-lg font-bold dark:bg-slate-950">{completion}%</div>
      </div>
      <div><h2 className="text-lg font-semibold">Overall learning progress</h2><p className="mt-1 text-sm text-slate-500">Completed {completed} of {algorithms.length} available algorithms.</p></div>
    </div>
  </section>
);
