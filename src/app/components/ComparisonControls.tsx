import { Pause, Play, RotateCcw, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import { type SyncMode } from "../hooks/useComparisonPlayback";

interface Props {
  isPlaying: boolean;
  progress: number;
  speed: number;
  syncMode: SyncMode;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
  onFirst: () => void;
  onLast: () => void;
  onSeek: (progress: number) => void;
  onSpeedChange: (speed: number) => void;
  onSyncModeChange: (mode: SyncMode) => void;
}

export const ComparisonControls = (props: Props) => (
  <section className="sticky bottom-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Jump to first" onClick={props.onFirst} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><StepBack className="size-4" /></button>
        <button type="button" aria-label="Previous step" onClick={props.onPrevious} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><SkipBack className="size-4" /></button>
        <button type="button" aria-label={props.isPlaying ? "Pause" : "Play"} onClick={props.onPlayPause} className="flex size-10 items-center justify-center rounded-lg bg-blue-600 text-white">{props.isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
        <button type="button" aria-label="Next step" onClick={props.onNext} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><SkipForward className="size-4" /></button>
        <button type="button" aria-label="Restart" onClick={props.onReset} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><RotateCcw className="size-4" /></button>
        <button type="button" aria-label="Jump to last" onClick={props.onLast} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><StepForward className="size-4" /></button>
      </div>
      <input type="range" aria-label="Comparison timeline" min={0} max={100} value={props.progress} onChange={(event) => props.onSeek(Number(event.target.value))} className="h-2 flex-1 accent-blue-600" />
      <span className="w-12 text-right font-mono text-xs">{props.progress.toFixed(0)}%</span>
      <select aria-label="Synchronization mode" value={props.syncMode} onChange={(event) => props.onSyncModeChange(event.target.value as SyncMode)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"><option value="step">Step-by-step</option><option value="percentage">Percentage</option></select>
      <label className="flex items-center gap-2 text-xs">Speed
        <input type="range" aria-label="Playback speed" min={0.25} max={4} step={0.25} value={props.speed} onChange={(event) => props.onSpeedChange(Number(event.target.value))} className="w-20 accent-blue-600" />
        <span className="w-9 font-mono">{props.speed}x</span>
      </label>
    </div>
  </section>
);
