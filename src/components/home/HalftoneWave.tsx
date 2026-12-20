import { useEffect, useRef, useState } from "react";

// Each grid cell is one circle. Its radius is sampled from a continuously
// evolving ribbon field: there is no translated bitmap or finite loop.
const vertexSource = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;
const fragmentSource = `
precision highp float;
uniform vec2 resolution;
uniform float pixelRatio;
uniform float time;
void main() {
  float spacing = max(4.0, resolution.x / pixelRatio / 155.0) * pixelRatio;
  vec2 cell = (floor(gl_FragCoord.xy / spacing) + 0.5) * spacing;
  vec2 p = cell / resolution;
  float phase = p.x * 10.2;
  float center = 0.53 + 0.115 * sin(phase - 0.24 * time)
    + 0.032 * sin(phase * 1.8 + 0.17 * time);
  float breadth = 0.067 + 0.017 * sin(phase * 0.73 + 0.19 * time);
  float d = (p.y - center) / breadth;
  float ribbon = exp(-d * d * 0.8);
  float trailing = exp(-pow((p.y - center + 0.12) / 0.11, 2.0)) * 0.31;
  float structure = 0.64 + 0.36 * sin(p.x * 33.0 + p.y * 24.0 + time * 0.13);
  float density = clamp(ribbon + trailing * structure, 0.0, 1.0);
  float radius = spacing * 0.42 * pow(density, 1.45);
  float distanceToDot = length(gl_FragCoord.xy - cell);
  float ink = (1.0 - smoothstep(max(0.0, radius - 0.55), radius + 0.55, distanceToDot))
    * smoothstep(0.075, 0.19, radius);
  gl_FragColor = vec4(vec3(1.0 - ink), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

/** Caller owns placement and dimensions; this artwork never alters surrounding content. */
export default function HalftoneWave({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution");
    const ratio = gl.getUniformLocation(program, "pixelRatio");
    const clock = gl.getUniformLocation(program, "time");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let lastDraw = 0;
    let lost = false;

    const draw = () => {
      if (lost) return;
      gl.uniform1f(clock, preference.matches ? 0 : elapsed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const tick = (now: number) => {
      if (lost || !visible || document.hidden || preference.matches) {
        previous = 0;
        return;
      }
      if (previous) elapsed += Math.min((now - previous) / 1000, 0.1);
      previous = now;
      // 30 fps is sufficient for slow editorial motion; the field runs entirely on the GPU.
      if (now - lastDraw >= 1000 / 30) { draw(); lastDraw = now; }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!lost && visible && !document.hidden && !preference.matches) frame = requestAnimationFrame(tick);
      else if (!lost && preference.matches) draw();
    };
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * dpr));
      canvas.height = Math.max(1, Math.round(bounds.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(ratio, dpr);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    intersection.observe(canvas);
    const contextLost = (event: Event) => { event.preventDefault(); lost = true; sync(); };
    const contextRestored = () => setGeneration(value => value + 1);
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("webglcontextrestored", contextRestored);
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    resize();
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, [generation]);

  return <canvas ref={canvasRef} role="img" aria-label="Continuously flowing black halftone waves on white" className={`block w-full h-full ${className}`} />;
}
