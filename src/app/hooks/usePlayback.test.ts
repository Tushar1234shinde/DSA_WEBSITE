import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePlayback } from "./usePlayback";

afterEach(() => vi.useRealTimers());

describe("usePlayback", () => {
  it("advances on one timer at the selected speed and reports completion once", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { result } = renderHook(() => usePlayback({ totalSteps: 3, onComplete }));

    act(() => result.current.setSpeed(4));
    act(() => result.current.togglePlayback());
    act(() => vi.advanceTimersByTime(225));
    expect(result.current.currentStep).toBe(1);
    act(() => vi.advanceTimersByTime(225));
    expect(result.current.currentStep).toBe(2);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(result.current.isPlaying).toBe(false);
  });

  it("does not award completion for a direct jump, but does for sequential stepping", () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => usePlayback({ totalSteps: 3, onComplete }));

    act(() => result.current.last());
    expect(onComplete).not.toHaveBeenCalled();
    act(() => result.current.seek(1));
    act(() => result.current.next());
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("pauses and clears pending playback when the workspace becomes hidden", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ enabled }) => usePlayback({ totalSteps: 5, enabled }),
      { initialProps: { enabled: true } },
    );
    act(() => result.current.togglePlayback());
    expect(vi.getTimerCount()).toBe(1);
    rerender({ enabled: false });
    expect(result.current.isPlaying).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.currentStep).toBe(0);
  });

  it("initializes and resets to a valid restored step", () => {
    const { result, rerender } = renderHook(
      ({ initialStep, resetKey }) => usePlayback({ totalSteps: 5, initialStep, resetKey }),
      { initialProps: { initialStep: 3, resetKey: "first" } },
    );
    expect(result.current.currentStep).toBe(3);

    rerender({ initialStep: 99, resetKey: "second" });
    expect(result.current.currentStep).toBe(4);
  });
});
