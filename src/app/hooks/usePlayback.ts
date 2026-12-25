import { useCallback, useEffect, useState } from "react";

interface UsePlaybackOptions {
  totalSteps: number;
  initialSpeed?: number;
  enabled?: boolean;
  onComplete?: () => void;
}

export function usePlayback({ totalSteps, initialSpeed = 1, enabled = true, onComplete }: UsePlaybackOptions) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);

  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, [totalSteps]);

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
        if (nextStep === totalSteps - 1) onComplete?.();
        return nextStep;
      });
    }, 900 / speed);

    return () => window.clearTimeout(timeout);
  }, [currentStep, enabled, isPlaying, onComplete, speed, totalSteps]);

  const seek = useCallback((step: number) => {
    setIsPlaying(false);
    setCurrentStep(Math.max(0, Math.min(step, totalSteps - 1)));
  }, [totalSteps]);

  const previous = useCallback(() => seek(currentStep - 1), [currentStep, seek]);
  const next = useCallback(() => {
    if (enabled && currentStep + 1 === totalSteps - 1) onComplete?.();
    seek(currentStep + 1);
  }, [currentStep, enabled, onComplete, seek, totalSteps]);
  const restart = useCallback(() => seek(0), [seek]);
  const first = useCallback(() => seek(0), [seek]);
  const last = useCallback(() => seek(totalSteps - 1), [seek, totalSteps]);

  const togglePlayback = useCallback(() => {
    if (!enabled) return;
    if (totalSteps <= 1) return;
    if (currentStep >= totalSteps - 1) {
      setCurrentStep(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((previousValue) => !previousValue);
  }, [currentStep, enabled, totalSteps]);

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement | null;
      if (element?.matches("input, textarea, select, [contenteditable='true']")) return;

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
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      } else if (event.key === "Escape" && document.fullscreenElement) {
        document.exitFullscreen?.();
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
