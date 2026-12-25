import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { generateVisualizationSteps } from "../data/visualization";
import { useComparisonPlayback } from "./useComparisonPlayback";

describe("useComparisonPlayback", () => {
  it("clamps step-synchronized playback independently for unequal trace lengths", () => {
    const short = generateVisualizationSteps("Bubble Sort", [2, 1]);
    const long = generateVisualizationSteps("Merge Sort", [5, 4, 3, 2, 1]);
    const { result } = renderHook(() => useComparisonPlayback(short, long));

    act(() => result.current.next());
    expect(result.current.stepA).toBe(1);
    expect(result.current.stepB).toBe(1);
    act(() => result.current.last());
    expect(result.current.stepA).toBe(short.length - 1);
    expect(result.current.stepB).toBe(long.length - 1);
    expect(result.current.progress).toBe(100);
  });

  it("seeks both traces to the same approximate percentage and pauses", () => {
    const a = generateVisualizationSteps("Bubble Sort", [5, 4, 3, 2, 1]);
    const b = generateVisualizationSteps("Merge Sort", [5, 4, 3, 2, 1]);
    const { result } = renderHook(() => useComparisonPlayback(a, b));

    act(() => result.current.setSyncMode("percentage"));
    act(() => result.current.seek(50));
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.stepA).toBe(Math.round(0.5 * (a.length - 1)));
    expect(result.current.stepB).toBe(Math.round(0.5 * (b.length - 1)));
  });
});
