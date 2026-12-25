import { motion } from "motion/react";
import { Activity, Bookmark, Goal, Maximize2, Minus, Network, Plus, ScanSearch } from "lucide-react";
import { useState } from "react";
import { type VisualizationStep } from "../data/visualization";

interface VisualizationCanvasProps {
  algorithm: string;
  currentStep: number;
  step: VisualizationStep | null;
  totalSteps: number;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

function getNodeClasses(index: number, step: VisualizationStep) {
  const isSorted = step.sortedIndices?.includes(index);
  const isVisited = step.visitedIndices?.includes(index);
  const isFound = step.foundIndex === index;
  const isPivot = step.pivotIndex === index;
  const isActive = step.activeIndices?.includes(index);
  const isCompared = step.comparedIndices?.includes(index);
  const isInRange =
    step.searchRange &&
    index >= step.searchRange[0] &&
    index <= step.searchRange[1];
  const isEliminated = Boolean(step.searchRange && !isInRange);
  const isLow = step.lowIndex === index;
  const isMid = step.midIndex === index;
  const isHigh = step.highIndex === index;

  if (isFound) return "border-emerald-300 bg-gradient-to-br from-emerald-400 to-green-500 text-white shadow-lg shadow-emerald-500/25";
  if (isPivot) return "border-fuchsia-300 bg-gradient-to-br from-fuchsia-500 to-violet-500 text-white shadow-lg shadow-fuchsia-500/20";
  if (isSorted) return "border-cyan-200 bg-gradient-to-br from-cyan-400 to-sky-500 text-white shadow-lg shadow-sky-500/20";
  if (isVisited) return "border-sky-200 bg-sky-100 text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-100";
  if (isActive) return "border-orange-200 bg-gradient-to-br from-orange-400 to-amber-500 text-white shadow-lg shadow-orange-500/20";
  if (isCompared) return "border-yellow-200 bg-gradient-to-br from-yellow-300 to-orange-400 text-white shadow-lg shadow-yellow-500/20";
  if (isInRange) return "border-slate-300 bg-white text-slate-900 shadow-md dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";
  if (isEliminated) return "border-slate-200 bg-slate-100 text-slate-400 opacity-40 grayscale dark:border-slate-800 dark:bg-slate-900";
  return "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300";
}

function getSvgNodePalette(index: number, step: VisualizationStep) {
  const isSorted = step.sortedIndices?.includes(index);
  const isVisited = step.visitedIndices?.includes(index);
  const isFound = step.foundIndex === index;
  const isPivot = step.pivotIndex === index;
  const isActive = step.activeIndices?.includes(index);
  const isCompared = step.comparedIndices?.includes(index);
  const isInRange =
    step.searchRange &&
    index >= step.searchRange[0] &&
    index <= step.searchRange[1];

  if (isFound) return { fill: "#10b981", stroke: "#6ee7b7", text: "#ffffff" };
  if (isPivot) return { fill: "#a855f7", stroke: "#d8b4fe", text: "#ffffff" };
  if (isSorted) return { fill: "#0ea5e9", stroke: "#7dd3fc", text: "#ffffff" };
  if (isVisited) return { fill: "#bae6fd", stroke: "#38bdf8", text: "#0c4a6e" };
  if (isActive) return { fill: "#f97316", stroke: "#fdba74", text: "#ffffff" };
  if (isCompared) return { fill: "#f59e0b", stroke: "#fde68a", text: "#ffffff" };
  if (isInRange) return { fill: "#ffffff", stroke: "#94a3b8", text: "#0f172a" };
  return { fill: "#e2e8f0", stroke: "#cbd5e1", text: "#334155" };
}

function renderBoxes(step: VisualizationStep, currentStep: number) {
  const count = step.array.length;
  const elementSize = count > 20 ? 64 : count > 12 ? 76 : 96;
  return (
    <div className="relative min-h-[300px] overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/60 p-6 dark:border-[var(--border)] dark:bg-[var(--canvas)]">
      <div className="mx-auto flex min-w-max items-center justify-center gap-3" style={{ width: "max-content" }}>
      {step.array.map((value, index) => (
        <motion.div
          key={`box-${index}`}
          layout
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          style={{ height: elementSize, width: elementSize }}
          className={`relative flex shrink-0 flex-col items-center justify-center rounded-xl border text-center ${getNodeClasses(index, step)}`}
        >
          {(step.lowIndex === index || step.midIndex === index || step.highIndex === index) && (
            <span className="absolute -top-6 rounded-full bg-slate-900 px-2 py-0.5 text-[9px] font-bold uppercase text-white dark:bg-slate-100 dark:text-slate-900">
              {step.lowIndex === index ? "Low" : step.midIndex === index ? "Mid" : "High"}
            </span>
          )}
          <span className="text-xs font-semibold uppercase tracking-[0.25em] opacity-70">
            {index}
          </span>
          <span className="mt-1 text-2xl font-semibold">{value}</span>
        </motion.div>
      ))}
      </div>
    </div>
  );
}

function renderList(step: VisualizationStep, currentStep: number) {
  return (
    <div className="min-h-[300px] overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/60 p-6 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="flex min-h-[220px] min-w-max items-center justify-center gap-3">
        {step.array.map((value, index) => (
          <div className="flex items-center gap-3" key={`list-node-${index}-${currentStep}`}>
            <motion.div
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex size-20 shrink-0 flex-col items-center justify-center rounded-xl border ${getNodeClasses(index, step)}`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">Node {index}</span>
              <span className="mt-1 text-xl font-bold">{value}</span>
            </motion.div>
            {index < step.array.length - 1 && <span aria-hidden="true" className="text-lg font-semibold text-slate-400">→</span>}
          </div>
        ))}
        {!step.array.length && <p className="text-sm text-slate-500 dark:text-slate-400">The linked list is empty.</p>}
      </div>
    </div>
  );
}

function renderTree(step: VisualizationStep, currentStep: number, zoom: number) {
  if (step.treeNodes) {
    const maxDepth = step.treeNodes.reduce((depth, node) => Math.max(depth, node.depth), 0);
    const height = Math.max(240, (maxDepth + 1) * 92);
    const positions = new Map<number, { x: number; y: number }>();
    for (let depth = 0; depth <= maxDepth; depth += 1) {
      const levelNodes = step.treeNodes.filter((node) => node.depth === depth);
      levelNodes.forEach((node, levelIndex) => {
        positions.set(node.id, {
          x: ((levelIndex + 1) * 100) / (levelNodes.length + 1),
          y: 36 + depth * 78,
        });
      });
    }
    return (
      <div className="relative min-h-[320px] overflow-auto rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <svg viewBox={`0 0 100 ${height}`} style={{ transform: `scale(${zoom})`, transformOrigin: "center" }} className="h-full min-h-[320px] w-full overflow-visible">
          {step.treeNodes.map((node) => {
            if (node.parentId === null) return null;
            const from = positions.get(node.parentId);
            const to = positions.get(node.id);
            if (!from || !to) return null;
            return <line key={`tree-edge-${node.id}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.6" className="text-slate-500 dark:text-slate-300" />;
          })}
          {step.treeNodes.map((node, index) => {
            const position = positions.get(node.id);
            if (!position) return null;
            const palette = getSvgNodePalette(index, step);
            return (
              <g key={`tree-node-${node.id}-${currentStep}`}>
                <motion.circle initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} cx={position.x} cy={position.y} r={18} fill={palette.fill} stroke={palette.stroke} strokeWidth="1.2" />
                <text x={position.x} y={position.y + 2} textAnchor="middle" style={{ fill: palette.text, fontSize: "8px", fontWeight: 700 }}>{step.array[index]}</text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }
  const levels = Math.ceil(Math.log2(step.array.length + 1));
  const viewBoxHeight = Math.max(240, levels * 92);
  const radius = 18;

  return (
    <div className="relative min-h-[320px] overflow-auto rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/60">
      <svg viewBox={`0 0 100 ${viewBoxHeight}`} style={{ transform: `scale(${zoom})`, transformOrigin: "center" }} className="h-full min-h-[320px] w-full overflow-visible">
        {step.array.map((_, index) => {
          if (index === 0) return null;
          const parent = Math.floor((index - 1) / 2);
          const parentLevel = Math.floor(Math.log2(parent + 1));
          const level = Math.floor(Math.log2(index + 1));
          const parentIndexInLevel = parent - (2 ** parentLevel - 1);
          const indexInLevel = index - (2 ** level - 1);
          const parentX = ((parentIndexInLevel + 1) * 100) / (2 ** parentLevel + 1);
          const x = ((indexInLevel + 1) * 100) / (2 ** level + 1);
          const parentY = 36 + parentLevel * 78;
          const y = 36 + level * 78;
          return (
            <line
              key={`edge-${parent}-${index}-${currentStep}`}
              x1={parentX}
              y1={parentY}
              x2={x}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="0.6"
              className="text-slate-500 dark:text-slate-300"
            />
          );
        })}
        {step.array.map((value, index) => {
          const level = Math.floor(Math.log2(index + 1));
          const indexInLevel = index - (2 ** level - 1);
          const x = ((indexInLevel + 1) * 100) / (2 ** level + 1);
          const y = 36 + level * 78;
          const palette = getSvgNodePalette(index, step);
          return (
            <g key={`node-${index}-${value}-${currentStep}`}>
              <motion.circle
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                cx={x}
                cy={y}
                r={radius}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeWidth="1.2"
              />
              <text x={x} y={y + 2} textAnchor="middle" style={{ fill: palette.text, fontSize: "8px", fontWeight: 700 }}>
                {value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function renderGraph(step: VisualizationStep, currentStep: number, zoom: number) {
  const labels = step.nodeLabels ?? step.array.map(String);
  const graphPositions = step.array.map((_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / Math.max(step.array.length, 1);
    return { x: 50 + 38 * Math.cos(angle), y: 50 + 38 * Math.sin(angle) };
  });
  return (
    <div className="relative min-h-[320px] overflow-auto rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/60">
      <svg viewBox="0 0 100 100" style={{ transform: `scale(${zoom})`, transformOrigin: "center" }} className="h-full min-h-[320px] w-full overflow-visible">
        {(step.edges ?? []).map(([from, to], edgeIndex) => {
          const start = graphPositions[from];
          const end = graphPositions[to];
          if (!start || !end) return null;
          return (
            <line
              key={`g-edge-${edgeIndex}-${currentStep}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="0.7"
              className="text-slate-500 dark:text-slate-300"
            />
          );
        })}
        {step.array.map((value, index) => {
          const position = graphPositions[index] ?? { x: 50, y: 50 };
          const palette = getSvgNodePalette(index, step);
          return (
            <g key={`graph-node-${index}-${currentStep}`}>
              <motion.circle
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                cx={position.x}
                cy={position.y}
                r={7.5}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeWidth="1.2"
              />
              <text x={position.x} y={position.y + 1} textAnchor="middle" style={{ fill: palette.text, fontSize: "4px", fontWeight: 700 }}>
                {labels[index]}
              </text>
              <text x={position.x} y={position.y + 13} textAnchor="middle" style={{ fill: "#64748b", fontSize: "3.6px", fontWeight: 700 }}>
                {typeof value === "number" ? value : labels[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export const VisualizationCanvas = ({
  algorithm,
  currentStep,
  step,
  totalSteps,
  isBookmarked = false,
  onToggleBookmark,
}: VisualizationCanvasProps) => {
  const [zoom, setZoom] = useState(1);
  if (!step) {
    return (
      <section className="flex min-h-[420px] items-center justify-center rounded-[2rem] border border-dashed border-slate-300 bg-white/60 p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
        Select an algorithm and visualize some input to begin.
      </section>
    );
  }

  const focusLabel =
    step.renderMode === "tree"
      ? "Tree path"
      : step.renderMode === "graph"
        ? "Graph traversal"
        : step.renderMode === "list"
          ? "Linked-list pointers"
        : step.activeIndices?.length
          ? "Active box movement"
          : "State review";
  const legend = step.searchRange
    ? [
        ["bg-yellow-400", "Comparing"],
        ["bg-orange-500", "Low / Mid / High"],
        ["bg-slate-400", "Eliminated range"],
      ]
    : step.renderMode === "graph" || step.renderMode === "tree"
      ? [
          ["bg-orange-500", "Active node"],
          ["bg-sky-300", "Visited"],
          ["bg-slate-300", "Not visited"],
        ]
      : step.sortedIndices?.length
        ? [
            ["bg-yellow-400", "Comparing"],
            ["bg-orange-500", "Active"],
            ["bg-cyan-500", "Sorted"],
          ]
        : [
            ["bg-yellow-400", "Comparing"],
            ["bg-orange-500", "Active"],
            ["bg-emerald-500", "Found"],
          ];

  return (
    <section data-visualization-canvas className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[var(--border)] dark:bg-[var(--surface)]">
      <div className="border-b border-slate-200/70 p-6 dark:border-slate-800">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-sky-600 dark:text-sky-300">
              Visualization Canvas
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {algorithm}
            </h2>
            <button type="button" onClick={onToggleBookmark} aria-label={`${isBookmarked ? "Remove" : "Add"} ${algorithm} bookmark`} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-amber-500">
              <Bookmark className={`size-4 ${isBookmarked ? "fill-current text-amber-500" : ""}`} />{isBookmarked ? "Bookmarked" : "Bookmark"}
            </button>
            <p aria-live="polite" aria-atomic="true" className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              {step.message}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Enter fullscreen visualization"
              onClick={() => {
                const section = document.querySelector("[data-visualization-canvas]");
                if (!document.fullscreenElement) section?.requestFullscreen?.();
                else document.exitFullscreen?.();
              }}
              className="flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Maximize2 className="size-4" />
            </button>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-950 px-4 py-3 text-white dark:bg-slate-900">
              <div className="mb-1 flex items-center gap-2 text-cyan-300">
                <Activity className="size-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.25em]">
                  Step
                </span>
              </div>
              <p className="text-lg font-semibold">{currentStep + 1}/{totalSteps}</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-slate-900">
              <div className="mb-1 flex items-center gap-2 text-orange-500">
                <Goal className="size-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.25em]">
                  Focus
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {focusLabel}
              </p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-slate-900">
              <div className="mb-1 flex items-center gap-2 text-sky-500">
                {step.renderMode === "graph" ? <Network className="size-4" /> : <ScanSearch className="size-4" />}
                <span className="text-xs font-semibold uppercase tracking-[0.25em]">
                  View
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {step.renderMode === "tree" ? "Hierarchy layout" : step.renderMode === "graph" ? "Node-edge map" : step.renderMode === "list" ? "Linked nodes" : step.searchRange ? `${step.searchRange[0]} to ${step.searchRange[1]}` : "Whole structure"}
              </p>
            </div>
          </div>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100 dark:[background-image:radial-gradient(#2A2A3C_1px,transparent_1px)] dark:[background-size:18px_18px]" />
        {(step.renderMode === "tree" || step.renderMode === "graph") && (
          <div className="mb-3 flex justify-end gap-2">
            <button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(0.6, value - 0.2))} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><Minus className="size-4" /></button>
            <button type="button" aria-label="Fit to screen" onClick={() => setZoom(1)} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium dark:border-slate-700">Fit</button>
            <button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(2, value + 0.2))} className="flex size-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"><Plus className="size-4" /></button>
          </div>
        )}
        {step.renderMode === "tree"
          ? renderTree(step, currentStep, zoom)
          : step.renderMode === "graph"
            ? renderGraph(step, currentStep, zoom)
            : step.renderMode === "list"
              ? renderList(step, currentStep)
              : renderBoxes(step, currentStep)}
        <div aria-label="Visualization color legend" className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {legend.map(([color, label]) => (
            <span className="flex items-center gap-2" key={label}><i aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />{label}</span>
          ))}
        </div>
      </div>
    </section>
  );
};
