import { type DayActivity } from "../data/learningStorage";

export const ActivityHeatmap = ({ activity }: { activity: Record<string, DayActivity> }) => {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 83);
  const days = Array.from({ length: 84 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { key, date, detail: activity[key] };
  });
  const activeCount = days.filter(({ detail }) => (detail?.interactions ?? 0) > 0).length;
  const intensity = (minutes: number) => minutes === 0 ? "bg-slate-100 dark:bg-slate-900" : minutes < 5 ? "bg-emerald-200 dark:bg-emerald-900" : minutes < 20 ? "bg-emerald-400 dark:bg-emerald-700" : "bg-emerald-600 dark:bg-emerald-500";
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between"><div><h2 className="font-semibold">Learning activity</h2><p className="mt-1 text-xs text-slate-500">{activeCount} active days in the last 12 weeks</p></div><div className="flex items-center gap-1 text-[10px] text-slate-400">Less <i className="size-3 rounded-sm bg-slate-100 dark:bg-slate-900" /><i className="size-3 rounded-sm bg-emerald-200 dark:bg-emerald-900" /><i className="size-3 rounded-sm bg-emerald-400 dark:bg-emerald-700" /><i className="size-3 rounded-sm bg-emerald-600" />More</div></div>
      <div className="mt-4 grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-2" role="group" aria-label="Learning activity over the last 12 weeks">
        {days.map(({ key, date, detail }) => <button key={key} type="button" title={`${date.toLocaleDateString()}: ${detail?.interactions ?? 0} learning activities, ${Math.floor(detail?.minutes ?? 0)} minutes`} aria-label={`${date.toLocaleDateString()}: ${detail?.interactions ?? 0} activities`} className={`size-3 rounded-sm transition hover:ring-2 hover:ring-blue-500 ${intensity(detail?.minutes ?? 0)}`} />)}
      </div>
    </section>
  );
};
