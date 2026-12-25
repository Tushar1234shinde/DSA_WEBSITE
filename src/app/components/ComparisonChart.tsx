interface Metric {
  name: string;
  a: number;
  b: number;
}

export const ComparisonChart = ({ nameA, nameB, metrics }: {
  nameA: string;
  nameB: string;
  metrics: Metric[];
}) => {
  const max = Math.max(1, ...metrics.flatMap((metric) => [metric.a, metric.b]));
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <h3 className="text-sm font-semibold">Operation comparison</h3>
      <div className="mt-4 space-y-4">
        {metrics.map((metric) => (
          <div key={metric.name}>
            <div className="mb-2 flex justify-between text-xs"><span className="font-medium">{metric.name}</span><span className="text-slate-400">total operations</span></div>
            <div className="space-y-2" role="img" aria-label={`${metric.name}: ${nameA} ${metric.a}, ${nameB} ${metric.b}`}>
              <div className="flex items-center gap-2"><span className="w-24 truncate text-[11px] text-slate-500">{nameA}</span><div className="h-5 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-900"><div className="h-full rounded bg-blue-500 transition-all" style={{ width: `${(metric.a / max) * 100}%` }} /></div><span className="w-10 text-right font-mono text-xs">{metric.a}</span></div>
              <div className="flex items-center gap-2"><span className="w-24 truncate text-[11px] text-slate-500">{nameB}</span><div className="h-5 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-900"><div className="h-full rounded bg-violet-500 transition-all" style={{ width: `${(metric.b / max) * 100}%` }} /></div><span className="w-10 text-right font-mono text-xs">{metric.b}</span></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
