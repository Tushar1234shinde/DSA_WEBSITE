import { Bookmark, X } from "lucide-react";

export const BookmarksPanel = ({ bookmarks, onOpen, onRemove }: {
  bookmarks: string[];
  onOpen: (algorithm: string) => void;
  onRemove: (algorithm: string) => void;
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
    <h2 className="flex items-center gap-2 font-semibold"><Bookmark className="size-4 text-blue-600" />Bookmarks</h2>
    {!bookmarks.length ? <p className="mt-3 text-sm text-slate-500">Bookmark algorithms from the sidebar or visualizer to build your quick-access list.</p> : (
      <div className="mt-3 flex flex-wrap gap-2">{bookmarks.map((name) => <span key={name} className="flex items-center gap-1 rounded-lg bg-slate-100 pl-3 text-sm dark:bg-slate-900"><button type="button" onClick={() => onOpen(name)} className="py-2 font-medium">{name}</button><button type="button" aria-label={`Remove ${name} bookmark`} onClick={() => onRemove(name)} className="p-2 text-slate-400 hover:text-red-500"><X className="size-3.5" /></button></span>)}</div>
    )}
  </section>
);
