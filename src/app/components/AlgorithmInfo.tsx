import { useState } from "react";
import { Bookmark, Clock3, HardDrive, MessageSquareQuote } from "lucide-react";
import { type Algorithm } from "../data/algorithms";
import { type VisualizationStep } from "../data/visualization";
import { ScrollArea } from "./ui/scroll-area";
import { CodeViewer } from "./CodeViewer";

interface AlgorithmInfoProps {
  algorithm: Algorithm | null;
  currentStep: number;
  currentStepIndex: number;
  message: string;
  totalSteps: number;
  step: VisualizationStep | null;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

type InfoTab = "Overview" | "Code" | "Variables" | "Complexity" | "Interview";

const interviewQuestions: Record<string, Array<{ question: string; answer: string }>> = {
  default: [
    { question: "What is the core invariant of this algorithm?", answer: "The invariant is that each operation preserves progress toward the final ordered, traversed or searched state." },
    { question: "What is the auxiliary-space tradeoff?", answer: "It depends on the data structure and whether extra state is allocated." },
    { question: "How should boundary cases be handled?", answer: "Validate empty input, single-element input and duplicate values before and during execution." },
  ],
  "Bubble Sort": [
    { question: "Why is Bubble Sort O(n) in its best case?", answer: "It stops after one pass when no adjacent pair needs swapping." },
    { question: "Is Bubble Sort stable?", answer: "Yes. Equal values keep their relative order because only reversed unequal pairs are swapped." },
    { question: "Is Bubble Sort in-place?", answer: "Yes. Swaps use only constant auxiliary storage." },
  ],
  "Binary Search": [
    { question: "Why must Binary Search receive sorted input?", answer: "Sorting guarantees that every mid-element comparison permits safely eliminating one half." },
    { question: "What result is returned for duplicates?", answer: "The implementation can return any matching index; this visualization highlights the first match it reaches." },
    { question: "What is its space complexity?", answer: "The iterative implementation uses O(1) auxiliary space." },
  ],
  "Quick Sort": [
    { question: "What causes Quick Sort's worst case?", answer: "Repeatedly choosing the smallest or largest element as pivot can create unbalanced partitions." },
    { question: "Is Quick Sort stable?", answer: "The standard partition-based implementation is not stable." },
    { question: "Why is the recursive depth O(log n) on average?", answer: "Balanced partitions divide the work into halves on average." },
  ],
};

export const AlgorithmInfo = ({
  algorithm,
  currentStep,
  currentStepIndex,
  message,
  totalSteps,
  step,
  isBookmarked,
  onToggleBookmark,
}: AlgorithmInfoProps) => {
  const [activeTab, setActiveTab] = useState<InfoTab>("Overview");
  if (!algorithm) return null;

  const tabs: InfoTab[] = ["Overview", "Code", "Variables", "Complexity", "Interview"];
  const questions = interviewQuestions[algorithm.name] ?? [
    { question: `What is the key invariant in ${algorithm.name}?`, answer: algorithm.description },
    { question: "What are the best- and worst-case time costs for this variant?", answer: `Best: ${algorithm.timeComplexity.best}; worst: ${algorithm.timeComplexity.worst}. The walkthrough's variant and preprocessing assumptions are described above.` },
    { question: "What is the auxiliary-space tradeoff?", answer: `${algorithm.spaceComplexity}. ${algorithm.advantages ?? ""} ${algorithm.disadvantages ?? ""}`.trim() },
  ];

  return (
    <aside className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 lg:w-[24%] lg:min-w-[280px] lg:border-t-0 lg:border-l">
      <ScrollArea className="h-[420px] lg:h-[calc(100vh-4rem)]">
        <div className="p-4">
          <div className="mb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">Active topic</p>
            <div className="flex items-center justify-between gap-2"><h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{algorithm.name}</h2><button type="button" aria-label={`${isBookmarked ? "Remove" : "Add"} bookmark`} onClick={onToggleBookmark} className="rounded-lg p-2 text-slate-400 hover:text-amber-500"><Bookmark className={`size-4 ${isBookmarked ? "fill-current text-amber-500" : ""}`} /></button></div>
          </div>
          <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${activeTab === tab ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "Overview" && (
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-sm font-semibold">How it works</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{algorithm.description}</p>
              </section>
              <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="mb-2 flex items-center gap-2 text-slate-700 dark:text-slate-200"><MessageSquareQuote className="size-4" /><h3 className="text-sm font-semibold">Current step</h3></div>
                {step?.explanation ? (
                  <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                    <p><strong className="text-slate-900 dark:text-slate-100">What:</strong> {step.explanation.what}</p>
                    <p><strong className="text-slate-900 dark:text-slate-100">Why:</strong> {step.explanation.why}</p>
                    <p><strong className="text-slate-900 dark:text-slate-100">Values:</strong> {step.explanation.involved}</p>
                    <p><strong className="text-slate-900 dark:text-slate-100">Next:</strong> {step.explanation.next}</p>
                  </div>
                ) : <p className="text-sm text-slate-600 dark:text-slate-400">{message}</p>}
              </section>
              <section className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                <p className="font-semibold">Real-world example</p>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  {algorithm.category === "Sorting Algorithms"
                    ? "Ordering products by price or sorting names in an address book."
                    : algorithm.category === "Searching Algorithms"
                      ? "Finding a record in an indexed or sorted dataset."
                      : "Tracing and organizing information in a collection or network."}
                </p>
              </section>
            </div>
          )}

          {activeTab === "Code" && <CodeViewer algorithm={algorithm.name} step={step} compact />}

          {activeTab === "Variables" && (
            <section className="space-y-2">
              {Object.entries(step?.variables ?? {}).length ? Object.entries(step?.variables ?? {}).map(([name, value]) => (
                <div key={name} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-3 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{name}</span>
                  <span className="max-w-[60%] break-all font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">{value === null ? "—" : String(value)}</span>
                </div>
              )) : <p className="text-sm text-slate-500">No live variables for this step.</p>}
            </section>
          )}

          {activeTab === "Complexity" && (
            <div className="space-y-3">
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-500/20 dark:bg-sky-500/10">
                <div className="mb-3 flex items-center gap-2 text-sky-700 dark:text-sky-300"><Clock3 className="size-4" /><h3 className="text-sm font-semibold">Time</h3></div>
                <p className="text-sm">Best: {algorithm.timeComplexity.best}</p>
                <p className="text-sm">Average: {algorithm.timeComplexity.average}</p>
                <p className="text-sm">Worst: {algorithm.timeComplexity.worst}</p>
              </div>
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-500/20 dark:bg-orange-500/10">
                <div className="mb-3 flex items-center gap-2 text-orange-700 dark:text-orange-300"><HardDrive className="size-4" /><h3 className="text-sm font-semibold">Auxiliary space</h3></div>
                <p className="text-sm">{algorithm.spaceComplexity}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                <p><strong>Stability:</strong> {algorithm.stability ?? "Not applicable"}</p>
                <p className="mt-2"><strong>In-place:</strong> {algorithm.inPlace ?? "Varies"}</p>
                {algorithm.advantages && <p className="mt-3"><strong>Advantages:</strong> {algorithm.advantages}</p>}
                {algorithm.disadvantages && <p className="mt-2"><strong>Limitations:</strong> {algorithm.disadvantages}</p>}
              </div>
            </div>
          )}

          {activeTab === "Interview" && (
            <div className="space-y-2">
              {questions.map((item) => (
                <details key={item.question} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-800 dark:text-slate-200">{item.question}</summary>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.answer}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
};
