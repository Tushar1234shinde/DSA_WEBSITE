import { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { LEARNING_STORAGE_KEY, type LearningProgress } from "../data/learningStorage";

export const ProgressSettings = ({ progress, error, onImport, onResetProgress, onResetPreferences }: {
  progress: LearningProgress;
  error: string;
  onImport: (json: string) => void;
  onResetProgress: () => void;
  onResetPreferences: () => void;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const exportData = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dsa-learning-progress.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Progress exported.");
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 2_000_000) {
      setMessage("Import file exceeds the 2 MB limit.");
      return;
    }
    try {
      const text = await file.text();
      if (!window.confirm("Importing replaces current learning progress. Continue?")) return;
      onImport(text);
      setMessage("Progress imported.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "The file could not be imported.");
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <h2 className="font-semibold">Settings and data</h2>
      <p className="mt-1 text-xs text-slate-500">Progress is stored locally in this browser and is not automatically synced between devices.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={exportData} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"><Download className="size-4" />Export JSON</button>
        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"><Upload className="size-4" />Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => { void importFile(event.target.files?.[0]); event.currentTarget.value = ""; }} />
        <button type="button" onClick={() => { if (window.confirm("Reset all learning progress and bookmarks? This cannot be undone.")) onResetProgress(); }} className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 dark:border-red-500/30"><RotateCcw className="size-4" />Reset progress</button>
        <button type="button" onClick={() => { if (window.confirm("Restore default preferences? Your progress will remain unchanged.")) onResetPreferences(); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">Reset preferences</button>
      </div>
      <p className="mt-3 text-xs text-slate-500" aria-live="polite">{message || error}</p>
      <p className="sr-only">Storage key: {LEARNING_STORAGE_KEY}</p>
    </section>
  );
};
