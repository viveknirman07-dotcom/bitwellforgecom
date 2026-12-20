import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HalftoneWave from "./HalftoneWave";

let reduced = false;
let intersect: (entries: { isIntersecting: boolean }[]) => void;
let callbacks: Map<number, FrameRequestCallback>;
let next: number;
let draw: ReturnType<typeof vi.fn>;

beforeEach(() => {
  reduced = false;
  next = 0;
  callbacks = new Map();
  draw = vi.fn();
  const gl = new Proxy({ drawArrays: draw }, {
    get(target, key) {
      if (key in target) return target[key as keyof typeof target];
      if (key === "getShaderParameter" || key === "getProgramParameter") return () => true;
      if (String(key).startsWith("create")) return () => ({});
      if (String(key).startsWith("get")) return () => 0;
      return /^[A-Z_]+$/.test(String(key)) ? 1 : vi.fn();
    },
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(gl as unknown as WebGLRenderingContext);
  vi.spyOn(window, "matchMedia").mockImplementation(() => ({
    get matches() { return reduced; }, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  } as unknown as MediaQueryList));
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: typeof intersect) { intersect = callback; }
    observe() {} disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callbacks.set(++next, callback); return next; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => callbacks.delete(id));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("living wave motion safeguards", () => {
  it("renders still artwork without scheduling animation for reduced motion", () => {
    reduced = true;
    render(<HalftoneWave />);
    expect(draw).toHaveBeenCalled();
    expect(callbacks.size).toBe(0);
  });
  it("stops offscreen and resumes one scheduler when visible", () => {
    const view = render(<HalftoneWave />);
    expect(callbacks.size).toBe(1);
    intersect([{ isIntersecting: false }]);
    expect(callbacks.size).toBe(0);
    intersect([{ isIntersecting: true }]);
    expect(callbacks.size).toBe(1);
    view.unmount();
    expect(callbacks.size).toBe(0);
  });
  it("does not draw a queued frame after reduced motion becomes enabled", () => {
    render(<HalftoneWave />);
    const callback = [...callbacks.values()][0];
    draw.mockClear();
    reduced = true;
    callback(100);
    expect(draw).not.toHaveBeenCalled();
  });
});
