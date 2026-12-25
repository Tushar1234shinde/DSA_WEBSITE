import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createPredictionQuestion } from "../data/predictQuestions";
import { generateVisualizationSteps } from "../data/visualization";
import { LearningMode } from "./LearningMode";

describe("Predict Mode", () => {
  const algorithm = "Bubble Sort";
  const sessionId = "quiz-session";
  const steps = generateVisualizationSteps(algorithm, [5, 2]);
  const questionStep = steps.findIndex((step) => createPredictionQuestion(algorithm, step, sessionId, 0) !== null);
  const question = createPredictionQuestion(algorithm, steps[questionStep], sessionId, questionStep)!;

  function renderLearningMode(overrides: Partial<React.ComponentProps<typeof LearningMode>> = {}) {
    const onQuizAttempt = vi.fn();
    const onQuizComplete = vi.fn();
    const props: React.ComponentProps<typeof LearningMode> = {
      algorithm,
      steps,
      currentStep: questionStep,
      isPlaying: false,
      onNext: vi.fn(),
      onTogglePlayback: vi.fn(),
      sessionId,
      category: "Sorting Algorithms",
      onQuizAttempt,
      preferredMode: "Predict",
      onModeChange: vi.fn(),
      onQuizComplete,
      savedAttempts: [],
      onRetry: vi.fn(),
      playbackCompletionVersion: 0,
      ...overrides,
    };
    return { ...render(<LearningMode {...props} />), onQuizAttempt, onQuizComplete, props };
  }

  it("scores one answer once and restores the session score without duplicate credit", () => {
    const first = renderLearningMode();
    expect(screen.queryByText(question.explanation)).toBeNull();
    const answerButtons = screen.getAllByRole("button").filter((button) => /^[A-D]\. /.test(button.textContent ?? ""));
    fireEvent.click(answerButtons[question.correctIndex]);
    expect(first.onQuizAttempt).toHaveBeenCalledTimes(1);
    expect(first.onQuizAttempt.mock.calls[0][0]).toMatchObject({
      id: `${sessionId}:${questionStep}`,
      correct: true,
      skipped: false,
    });

    const savedAttempt = first.onQuizAttempt.mock.calls[0][0];
    first.unmount();
    const second = renderLearningMode({ savedAttempts: [savedAttempt] });
    const restoredAnswer = screen.getAllByRole("button").find((button) => /^[A-D]\. /.test(button.textContent ?? ""));
    expect(restoredAnswer).toBeDefined();
    fireEvent.click(restoredAnswer!);
    expect(second.onQuizAttempt).not.toHaveBeenCalled();
  });

  it("records a skipped question once without exposing the answer beforehand", () => {
    const result = renderLearningMode();
    expect(screen.queryByText(question.explanation)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Skip question/ }));
    fireEvent.click(screen.getByRole("button", { name: /Skip question/ }));

    expect(result.onQuizAttempt).toHaveBeenCalledTimes(1);
    expect(result.onQuizAttempt.mock.calls[0][0]).toMatchObject({ correct: false, skipped: true });
    expect(screen.getAllByText("1", { selector: "strong" }).length).toBeGreaterThan(0);
  });

  it("shows accurate feedback after an incorrect answer", () => {
    const result = renderLearningMode();
    const answerButtons = screen.getAllByRole("button").filter((button) => /^[A-D]\. /.test(button.textContent ?? ""));
    fireEvent.click(answerButtons[(question.correctIndex + 1) % answerButtons.length]);

    expect(within(screen.getByRole("status")).getByText("Incorrect")).toBeDefined();
    expect(screen.getByText(question.explanation)).toBeDefined();
    expect(result.onQuizAttempt.mock.calls[0][0]).toMatchObject({ correct: false, skipped: false });
  });

  it("does not present direct timeline seeking to the final step as quiz completion", () => {
    const savedAttempt = {
      id: `${sessionId}:${questionStep}`,
      algorithm,
      category: "Sorting Algorithms",
      correct: true,
      skipped: false,
      date: new Date().toISOString(),
    };
    const result = renderLearningMode({ savedAttempts: [savedAttempt] });

    result.rerender(<LearningMode {...result.props} currentStep={steps.length - 1} />);
    expect(screen.queryByText("Session results")).toBeNull();
    result.rerender(<LearningMode {...result.props} currentStep={steps.length - 1} playbackCompletionVersion={1} />);
    expect(screen.getByText("Session results")).toBeDefined();
    expect(screen.getByRole("dialog", { name: "Session results" })).toBeDefined();
    expect(result.onQuizComplete).toHaveBeenCalledTimes(1);
  });
});
