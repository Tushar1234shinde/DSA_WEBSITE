import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ThemeProvider, useTheme } from "./ThemeContext";

function ThemeControl() {
  const { theme, toggleTheme } = useTheme();
  return <button type="button" onClick={toggleTheme}>Theme: {theme}</button>;
}

describe("ThemeProvider", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("light", "dark");
  });

  it("defaults to dark and remains stable without interaction", () => {
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    expect(screen.getByRole("button").textContent).toContain("Theme: dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("dsa-theme")).toBe("dark");

    // A re-render caused by unrelated browser work must not toggle the theme.
    fireEvent(window, new Event("focus"));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("light")).toBe(false);
  });

  it("uses the saved value and performs one explicit effective change per toggle", () => {
    localStorage.setItem("dsa-theme", "light");
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    const control = screen.getByRole("button");
    expect(control.textContent).toContain("Theme: light");
    fireEvent.click(control);
    expect(control.textContent).toContain("Theme: dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("dsa-theme")).toBe("dark");
  });

  it("honours a legacy learning-progress preference only when no theme key exists", () => {
    localStorage.setItem("dsa-learning-progress", JSON.stringify({ preferences: { theme: "light" } }));
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    expect(screen.getByRole("button").textContent).toContain("Theme: light");
    expect(localStorage.getItem("dsa-theme")).toBe("light");
  });

  it("accepts a different-tab setting without writing an opposing value", () => {
    localStorage.setItem("dsa-theme", "dark");
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    fireEvent(window, new StorageEvent("storage", { key: "dsa-theme", newValue: "light" }));
    expect(screen.getByRole("button").textContent).toContain("Theme: light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem("dsa-theme")).toBe("light");
  });
});
