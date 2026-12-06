import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useDarkMode } from "./use-dark-mode";

function renderHook(callback: typeof useDarkMode) {
  const result = { current: { isDark: false, toggle: () => {} } };
  function Probe() {
    result.current = callback();
    return null;
  }
  const root = createRoot(document.createElement("div"));
  act(() => root.render(createElement(Probe)));
  cleanups.push(() => act(() => root.unmount()));
  return { result };
}

const cleanups: Array<() => void> = [];

describe("site appearance", () => {
  afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("defaults to bright mode without a saved preference", () => {
    const { result } = renderHook(() => useDarkMode());
    expect(result.current.isDark).toBe(false);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("bwf-theme")).toBe("light");
  });

  it("preserves an explicitly saved dark preference", () => {
    localStorage.setItem("bwf-theme", "dark");
    const { result } = renderHook(() => useDarkMode());
    expect(result.current.isDark).toBe(true);
  });

  it("allows switching from bright to dark", () => {
    const { result } = renderHook(() => useDarkMode());
    act(() => result.current.toggle());
    expect(result.current.isDark).toBe(true);
    expect(localStorage.getItem("bwf-theme")).toBe("dark");
  });
});