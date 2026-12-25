import { Bookmark, Clock3, Gauge, Play, Settings2 } from "lucide-react";
import { type LearningProgress } from "../data/learningStorage";
import { ProgressOverview } from "./ProgressOverview";
import { ContinueLearning } from "./ContinueLearning";
import { CategoryProgress } from "./CategoryProgress";
import { BookmarksPanel } from "./BookmarksPanel";
import { QuizAnalytics } from "./QuizAnalytics";
import { ActivityHeatmap } from "./ActivityHeatmap";
import { Achievements } from "./Achievements";
import { ProgressSettings } from "./ProgressSettings";

interface Props {
  progress: LearningProgress;
  stats: ReturnType<typeof import("../hooks/useLearningProgress").useLearningProgress>["stats"];
  storageError: string;
  onResume: (algorithm?: string) => void;
  onRemoveBookmark: (algorithm: string) => void;
  onImport: (json: string) => void;
  onResetProgress: () => void;
  onResetPreferences: () => void;
  onCategoryOpen: (algorithm: string) => void;
}

export const ProgressDashboard = ({
  progress, stats, storageError, onResume, onRemoveBookmark, onImport,
  onResetProgress, onResetPreferences, onCategoryOpen,
}: Props) => {
  const recent = progress.recent;
  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-600">Your learning dashboard</p><h1 className="mt-1 text-2xl font-semibold">My Progress</h1><p className="mt-1 text-sm text-slate-500">A local view of your algorithm practice, quiz results and learning habits.</p></div>
      </header>

      <ProgressOverview
        completed={stats.completed}
        inProgress={stats.inProgress}
        completion={stats.completion}
        quizCount={stats.quiz.attempted}
        accuracy={stats.quiz.accuracy}
        currentStreak={stats.streak.current}
        longestStreak={stats.streak.longest}
        activeSeconds={progress.totalActiveSeconds}
        bookmarks={progress.bookmarks.length}
        bestQuizScore={progress.bestQuizScore}
        bestAnswerStreak={progress.bestAnswerStreak}
      />

      <ContinueLearning session={progress.lastSession} onResume={() => onResume()} />

      <div className="grid gap-5 xl:grid-cols-2">
        <CategoryProgress categories={stats.categories} progress={progress} onOpen={onCategoryOpen} />
        <div className="space-y-5">
          <BookmarksPanel bookmarks={progress.bookmarks} onOpen={(algorithm) => onResume(algorithm)} onRemove={onRemoveBookmark} />
          <QuizAnalytics progress={progress} onPractice={(algorithm) => onResume(algorithm)} />
        </div>
      </div>

      <ActivityHeatmap activity={progress.activity} />
      <Achievements progress={progress} />

      <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
        <h2 className="font-semibold">Recently viewed</h2>
        {recent.length ? (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {recent.map((name) => {
              const category = stats.categories.find((item) => item.items.includes(name))?.name ?? "Algorithm";
              return <div key={name} className="flex flex-wrap items-center gap-3 py-3"><span className="min-w-0 flex-1"><strong className="block text-sm">{name}</strong><span className="text-xs text-slate-500">{category} · {progress.statuses[name] ?? "Not Started"}</span></span><span className="hidden text-xs text-slate-400 sm:block">{progress.visitedAt[name] ? `Visited ${new Date(progress.visitedAt[name]).toLocaleDateString()}` : ""}</span><button type="button" onClick={() => onResume(name)} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700"><Play className="size-3" />Resume</button></div>;
            })}
          </div>
        ) : <p className="mt-2 text-sm text-slate-500">Algorithms you open will appear here. Opening the dashboard does not count as activity.</p>}
      </section>

      <ProgressSettings progress={progress} error={storageError} onImport={onImport} onResetProgress={onResetProgress} onResetPreferences={onResetPreferences} />
    </div>
  );
};
