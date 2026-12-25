import { useCallback, useEffect, useRef, useState } from "react";

interface UsePlaybackOptions {
  totalSteps: number;
  initialSpeed?: number;
  initialStep?: number;
  enabled?: boolean;
  onComplete?: () => void;
  resetKey?: string | number;
}

export function usePlayback({ totalSteps, initialSpeed = 1, initialStep = 0, enabled = true, onComplete, resetKey }: UsePlaybackOptions) {
  const [currentStep, setCurrentStep] = useState(() => Math.max(0, Math.min(initialStep, Math.max(0, totalSteps - 1))));
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const completionNotified = useRef(false);

  useEffect(() => {
    setCurrentStep(Math.max(0, Math.min(initialStep, Math.max(0, totalSteps - 1))));
    setIsPlaying(false);
    completionNotified.current = false;
  }, [initialStep, resetKey, totalSteps]);

  useEffect(() => {
    if (!enabled) {
      setIsPlaying(false);
      return;
    }
    if (!isPlaying) return;
    if (totalSteps <= 1) {
      setIsPlaying(false);
      return;
    }
    if (currentStep >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      setCurrentStep((previous) => {
        const nextStep = Math.min(previous + 1, totalSteps - 1);
        return nextStep;
      });
    }, 900 / speed);

    return () => window.clearTimeout(timeout);
  }, [currentStep, enabled, isPlaying, onComplete, speed, totalSteps]);

  useEffect(() => {
    if (!enabled || !isPlaying || totalSteps <= 1 || currentStep < totalSteps - 1) return;
    setIsPlaying(false);
    if (!completionNotified.current) {
      completionNotified.current = true;
      onComplete?.();
    }
  }, [currentStep, enabled, isPlaying, onComplete, totalSteps]);

  const seek = useCallback((step: number) => {
    setIsPlaying(false);
    const nextStep = Math.max(0, Math.min(step, Math.max(0, totalSteps - 1)));
    if (nextStep < totalSteps - 1) completionNotified.current = false;
    setCurrentStep(nextStep);
  }, [totalSteps]);

  const previous = useCallback(() => seek(currentStep - 1), [currentStep, seek]);
  const next = useCallback(() => {
    const nextStep = Math.min(currentStep + 1, Math.max(0, totalSteps - 1));
    if (enabled && nextStep === totalSteps - 1 && currentStep < nextStep && !completionNotified.current) {
      completionNotified.current = true;
      onComplete?.();
    }
    seek(currentStep + 1);
  }, [currentStep, enabled, onComplete, seek, totalSteps]);
  const restart = useCallback(() => seek(0), [seek]);
  const first = useCallback(() => seek(0), [seek]);
  const last = useCallback(() => seek(totalSteps - 1), [seek, totalSteps]);

  const togglePlayback = useCallback(() => {
    if (!enabled) return;
    if (totalSteps <= 1) return;
    if (currentStep >= totalSteps - 1) {
      completionNotified.current = false;
      setCurrentStep(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((previousValue) => !previousValue);
  }, [currentStep, enabled, totalSteps]);

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && document.fullscreenElement) {
        document.exitFullscreen?.();
        return;
      }
      const element = event.target as HTMLElement | null;
      if (event.ctrlKey || event.metaKey || event.altKey
        || element?.closest("input, textarea, select, button, a, [contenteditable='true'], [role='textbox'], [role='button'], [role='slider']")) return;

      if (event.code === "Space") {
        event.preventDefault();
        togglePlayback();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        previous();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key.toLowerCase() === "r") {
        restart();
      } else if (event.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) document.querySelector<HTMLElement>("[data-visualization-canvas]")?.requestFullscreen?.();
        else document.exitFullscreen?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, togglePlayback, previous, next, restart]);

  return {
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    seek,
    previous,
    next,
    restart,
    first,
    last,
    togglePlayback,
  };
}
