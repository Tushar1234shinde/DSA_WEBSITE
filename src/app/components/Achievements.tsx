import { Award, LockKeyhole } from "lucide-react";
import { algorithmCategories } from "../data/algorithms";
import { streakStats, type LearningProgress } from "../data/learningStorage";

interface Achievement {
  id: string;
  name: string;
  description: string;
  current: number;
  target: number;
  unlockedAt?: string;
}

export const getAchievements = (progress: LearningProgress): Achievement[] => {
  const completed = Object.keys(progress.completedAt).filter((name) => Boolean(progress.completedAt[name]));
  const sorting = algorithmCategories.find((category) => category.name === "Sorting Algorithms")?.items ?? [];
  const searching = algorithmCategories.find((category) => category.name === "Searching Algorithms")?.items ?? [];
  const trees = algorithmCategories.find((category) => category.name === "Trees")?.items ?? [];
  const graphs = algorithmCategories.find((category) => category.name === "Graphs")?.items ?? [];
  const answered = progress.quizAttempts.filter((attempt) => !attempt.skipped);
  const firstCompleted = completed.map((name) => progress.completedAt[name]).sort()[0];
  const quizGroups = new Map<string, typeof answered>();
  answered.forEach((attempt) => {
    const sessionId = attempt.id.split(":").slice(0, -1).join(":");
    const group = quizGroups.get(sessionId) ?? [];
    group.push(attempt);
    quizGroups.set(sessionId, group);
  });
  const perfectQuiz = [...quizGroups.values()].find((attempts) => attempts.length >= 5 && attempts.every((attempt) => attempt.correct));
  const quizPerfect = Boolean(perfectQuiz);
  const maxDate = (names: string[]) => {
    const dates = names.map((name) => progress.completedAt[name]).filter(Boolean).sort();
    return dates[dates.length - 1];
  };
  const longestStreak = streakStats(progress.activity).longest;
  const activeDates = Object.keys(progress.activity).filter((date) => progress.activity[date].interactions > 0).sort();
  let streakUnlockDate: string | undefined;
  for (let index = 6; index < activeDates.length; index += 1) {
    const first = new Date(`${activeDates[index - 6]}T12:00:00`).getTime();
    const seventh = new Date(`${activeDates[index]}T12:00:00`).getTime();
    if (Math.round((seventh - first) / 86400000) === 6) {
      streakUnlockDate = activeDates[index];
      break;
    }
  }
  return [
    { id: "first", name: "First Step", description: "Complete one algorithm.", current: completed.length, target: 1, unlockedAt: firstCompleted },
    { id: "sorting", name: "Sorting Master", description: "Complete all sorting algorithms.", current: sorting.filter((name) => completed.includes(name)).length, target: sorting.length, unlockedAt: maxDate(sorting) },
    { id: "searching", name: "Search Expert", description: "Complete all searching algorithms.", current: searching.filter((name) => completed.includes(name)).length, target: searching.length, unlockedAt: maxDate(searching) },
    { id: "trees", name: "Tree Explorer", description: "Complete all tree topics.", current: trees.filter((name) => completed.includes(name)).length, target: trees.length, unlockedAt: maxDate(trees) },
    { id: "graphs", name: "Graph Explorer", description: "Complete all graph topics.", current: graphs.filter((name) => completed.includes(name)).length, target: graphs.length, unlockedAt: maxDate(graphs) },
    { id: "quiz", name: "Quiz Champion", description: "Answer 50 questions correctly.", current: progress.quizAttempts.filter((attempt) => attempt.correct && !attempt.skipped).length, target: 50, unlockedAt: progress.quizAttempts.filter((attempt) => attempt.correct && !attempt.skipped).length >= 50 ? progress.quizAttempts.filter((attempt) => attempt.correct && !attempt.skipped)[49]?.date : undefined },
    { id: "streak", name: "Consistent Learner", description: "Maintain a 7-day learning streak.", current: Math.min(7, longestStreak), target: 7, unlockedAt: streakUnlockDate },
    { id: "perfect", name: "Perfect Score", description: "Get 100% on at least five answered questions in one quiz session.", current: quizPerfect ? 5 : 0, target: 5, unlockedAt: perfectQuiz?.[perfectQuiz.length - 1]?.date },
    { id: "master", name: "DSA Master", description: "Complete every available algorithm.", current: completed.length, target: algorithmCategories.reduce((sum, category) => sum + category.items.length, 0), unlockedAt: completed.length === algorithmCategories.reduce((sum, category) => sum + category.items.length, 0) ? maxDate(completed) : undefined },
  ];
};

export const Achievements = ({ progress }: { progress: LearningProgress }) => {
  const achievements = getAchievements(progress);
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Achievements</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{achievements.map((achievement) => {
        const unlocked = achievement.current >= achievement.target;
        return <article key={achievement.id} className={`rounded-2xl border p-4 ${unlocked ? "border-amber-200 bg-amber-50/60 dark:border-amber-500/20 dark:bg-amber-500/5" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"}`}>
          <div className="flex items-start gap-3"><span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${unlocked ? "bg-amber-100 text-amber-600 dark:bg-amber-500/10" : "bg-slate-100 text-slate-400 dark:bg-slate-900"}`}>{unlocked ? <Award className="size-5" /> : <LockKeyhole className="size-5" />}</span><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{achievement.name}</h3><p className="mt-1 text-xs text-slate-500">{achievement.description}</p><p className="mt-2 text-[10px] text-slate-400">{unlocked ? `Unlocked ${achievement.unlockedAt ? new Date(achievement.unlockedAt).toLocaleDateString() : ""}` : `${achievement.current}/${achievement.target}`}</p></div></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${Math.min(100, achievement.target ? achievement.current / achievement.target * 100 : 0)}%` }} /></div>
        </article>;
      })}</div>
    </section>
  );
};
