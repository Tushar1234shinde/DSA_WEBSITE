import { useCallback, useEffect, useState } from "react";
import { type VisualizationStep } from "../data/visualization";

export type SyncMode = "step" | "percentage";

export function useComparisonPlayback(
  stepsA: VisualizationStep[],
  stepsB: VisualizationStep[],
) {
  const [stepA, setStepA] = useState(0);
  const [stepB, setStepB] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [syncMode, setSyncMode] = useState<SyncMode>("step");

  const reset = useCallback(() => {
    setStepA(0);
    setStepB(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    reset();
  }, [stepsA, stepsB, reset]);

  useEffect(() => {
    if (!isPlaying) return;
    const doneA = stepA >= stepsA.length - 1;
    const doneB = stepB >= stepsB.length - 1;
    if (doneA && doneB) {
      setIsPlaying(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      if (syncMode === "percentage") {
        setStepA((current) => {
          const progressA = stepsA.length > 1 ? current / (stepsA.length - 1) : 1;
          const progressB = stepsB.length > 1 ? stepB / (stepsB.length - 1) : 1;
          const nextProgress = Math.min(1, Math.max(progressA, progressB) + 0.08);
          return Math.round(nextProgress * (stepsA.length - 1));
        });
        setStepB((current) => {
          const progressA = stepsA.length > 1 ? stepA / (stepsA.length - 1) : 1;
          const progressB = stepsB.length > 1 ? current / (stepsB.length - 1) : 1;
          const nextProgress = Math.min(1, Math.max(progressA, progressB) + 0.08);
          return Math.round(nextProgress * (stepsB.length - 1));
        });
      } else {
        setStepA((current) => doneA ? current : Math.min(current + 1, stepsA.length - 1));
        setStepB((current) => doneB ? current : Math.min(current + 1, stepsB.length - 1));
      }
    }, 900 / speed);

    return () => window.clearTimeout(timeout);
  }, [isPlaying, speed, stepA, stepB, stepsA.length, stepsB.length, syncMode]);

  const seek = useCallback((progress: number) => {
    setIsPlaying(false);
    const normalized = Math.max(0, Math.min(100, progress)) / 100;
    setStepA(Math.round(normalized * Math.max(0, stepsA.length - 1)));
    setStepB(Math.round(normalized * Math.max(0, stepsB.length - 1)));
  }, [stepsA.length, stepsB.length]);

  const progress = Math.max(
    stepsA.length > 1 ? stepA / (stepsA.length - 1) : 1,
    stepsB.length > 1 ? stepB / (stepsB.length - 1) : 1,
  ) * 100;

  return {
    stepA, stepB, isPlaying, speed, syncMode, progress,
    setSpeed, setSyncMode,
    toggle: () => {
      if (stepsA.length <= 1 && stepsB.length <= 1) return;
      if (stepA >= stepsA.length - 1 && stepB >= stepsB.length - 1) reset();
      setIsPlaying((value) => !value);
    },
    next: () => {
      setIsPlaying(false);
      if (syncMode === "percentage") seek(Math.min(100, progress + 8));
      else {
        setStepA((value) => Math.min(value + 1, stepsA.length - 1));
        setStepB((value) => Math.min(value + 1, stepsB.length - 1));
      }
    },
    previous: () => {
      setIsPlaying(false);
      if (syncMode === "percentage") seek(Math.max(0, progress - 8));
      else {
        setStepA((value) => Math.max(0, value - 1));
        setStepB((value) => Math.max(0, value - 1));
      }
    },
    first: () => seek(0),
    last: () => seek(100),
    seek,
    reset,
  };
}
