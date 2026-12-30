"use client";

import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { buildShape, type Shape } from "@/lib/shapes";

// Outline of Tabler's "chess-knight" filled icon (MIT licence).
const KNIGHT = [
  "M8.959 1.99l-.147 .028l-.115 .029a1 1 0 0 0 -.646 1.27l.749 2.245l-2.815 1.735a2 2 0 0 0 -.655 2.751l.089 .133a2 2 0 0 0 1.614 .819l1.563 -.001l-1.614 4.674a1 1 0 0 0 .945 1.327h7.961a1 1 0 0 0 1 -.978l.112 -5c0 -3.827 -1.555 -6.878 -4.67 -7.966l-2.399 -.83l-.375 -.121l-.258 -.074l-.135 -.031l-.101 -.013l-.055 -.001l-.048 .003z",
  "M18 18h-12a1 1 0 0 0 -1 1a2 2 0 0 0 2 2h10a2 2 0 0 0 1.987 -1.768l.011 -.174a1 1 0 0 0 -.998 -1.058z",
];

const SHAPES: { id: Shape; label: string; color: [number, number, number] }[] = [
  { id: "quantum", label: "Quantum physics", color: [0.25, 0.5, 1] },
  { id: "chess", label: "Chess", color: [1, 0.42, 0.27] },
  { id: "language", label: "Language models", color: [0.5, 0.68, 1] },
  { id: "port", label: "Port scheduling", color: [0.25, 0.5, 1] },
];
const MORPH_SECONDS = 1.8;
const HOLD_MS = 5500;

const VERTEX = `#version 300 es
in vec3 aFrom; in vec3 aTo; in float aSeed;
uniform float uMix, uTime, uScale, uDpr, uCalm; uniform vec2 uCenter, uAspect, uPointer; uniform vec3 uColorA, uColorB;
out vec4 vColor;
void main() {
  float m = smoothstep(0.0, 1.0, clamp(uMix * 1.5 - aSeed * 0.5, 0.0, 1.0));
  vec3 p = mix(aFrom, aTo, m);
  p += sin(3.14159 * m) * 0.55 * vec3(cos(aSeed * 40.0), sin(aSeed * 57.0), sin(aSeed * 71.0));
  p += uCalm * 0.012 * vec3(sin(uTime * 1.3 + aSeed * 90.0), cos(uTime * 1.1 + aSeed * 70.0), 0.0);
  float yaw = 0.45 + uCalm * 0.55 * sin(uTime * 0.35); float c = cos(yaw), s = sin(yaw);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  float tilt = 0.2; p = vec3(p.x, cos(tilt) * p.y - sin(tilt) * p.z, sin(tilt) * p.y + cos(tilt) * p.z);
  float depth = 1.0 / (1.0 - p.z * 0.28);
  vec2 q = uCenter + p.xy * uScale * depth * uAspect;
  vec2 away = (q - uPointer) / uAspect; float d = length(away);
  q += normalize(away + 0.0001) * uAspect * 0.16 * exp(-d * d * 32.0);
  gl_Position = vec4(q, 0.0, 1.0);
  float sparkle = step(0.93, fract(aSeed * 17.0));
  gl_PointSize = uDpr * depth * (2.1 + sparkle * 2.4);
  vColor = vec4(mix(mix(uColorA, uColorB, m), vec3(1.0), sparkle * 0.7), clamp(0.55 + 0.9 * (depth - 0.9), 0.28, 1.0) + sparkle * 0.3);
}`;
const FRAGMENT = `#version 300 es
precision mediump float; in vec4 vColor; out vec4 color;
void main() {
  float a = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5));
  color = vec4(vColor.rgb * vColor.a * a, vColor.a * a);
}`;

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error("Hero shader failed:", gl.getProgramInfoLog(program));
  return null;
}

/** Particles that rearrange themselves into the things Abhiram works on. */
export function ParticleHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const morphTo = useRef<(index: number) => void>(() => {});
  const setRunning = useRef<(running: boolean) => void>(() => {});
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { alpha: true, premultipliedAlpha: true });
    const program = gl && createProgram(gl);
    if (!canvas || !gl || !program) return;

    const count = window.innerWidth < 768 ? 7000 : 18000;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = SHAPES.map((s) => buildShape(s.id, count, KNIGHT));
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const u = Object.fromEntries(
      ["uMix", "uTime", "uScale", "uDpr", "uCalm", "uCenter", "uAspect", "uPointer", "uColorA", "uColorB"].map((n) => [n, uniform(n)]),
    );
    const attribute = (name: string, size: number, data: Float32Array) => {
      const buffer = gl.createBuffer();
      const location = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
      return buffer;
    };

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    // Start as loose dust, so the first shape assembles itself on load.
    const dust = Float32Array.from({ length: count * 3 }, () => (Math.random() - 0.5) * 5);
    const from = attribute("aFrom", 3, dust);
    const to = attribute("aTo", 3, targets[0]);
    attribute("aSeed", 1, Float32Array.from({ length: count }, Math.random));

    let previous = 0;
    let current = 0;
    // Seconds of motion so far. It stands still while paused or off screen.
    let clock = 0;
    let last = performance.now();
    let started = 0;
    let running = true;
    let frame = 0;
    let visible = true;
    const pointer = { x: 9, y: 9, toX: 9, toY: 9 };

    const draw = () => {
      pointer.x += (pointer.toX - pointer.x) * 0.14;
      pointer.y += (pointer.toY - pointer.y) * 0.14;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.uMix, still.matches || !running ? 1 : Math.min(1, (clock - started) / MORPH_SECONDS));
      gl.uniform1f(u.uTime, clock);
      gl.uniform1f(u.uCalm, still.matches ? 0 : 1);
      gl.uniform2f(u.uPointer, pointer.x, pointer.y);
      gl.uniform3fv(u.uColorA, SHAPES[previous].color);
      gl.uniform3fv(u.uColorB, SHAPES[current].color);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    const loop = (now: number) => {
      clock += (now - last) / 1000;
      last = now;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      draw();
      if (visible && running && !still.matches) frame = requestAnimationFrame(loop);
    };

    morphTo.current = (index) => {
      if (index === current) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, from);
      gl.bufferData(gl.ARRAY_BUFFER, targets[current], gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, to);
      gl.bufferData(gl.ARRAY_BUFFER, targets[index], gl.DYNAMIC_DRAW);
      previous = current;
      current = index;
      started = clock;
      restart();
    };
    setRunning.current = (next) => {
      running = next;
      restart();
    };

    const resize = new ResizeObserver(() => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio, 2);
      const phone = width < 768;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      const side = Math.min(width, height);
      gl.uniform2f(u.uAspect, side / width, side / height);
      gl.uniform2f(u.uCenter, phone ? 0 : 0.5, phone ? 0.46 : 0.2);
      gl.uniform1f(u.uScale, phone ? 0.6 : 0.68);
      gl.uniform1f(u.uDpr, dpr * (phone ? 1 : 1.25));
      restart();
      setReady(true);
    });
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.toX = ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.toY = 1 - ((event.clientY - box.top) / box.height) * 2;
      if (pointer.x > 2) Object.assign(pointer, { x: pointer.toX, y: pointer.toY });
    };

    resize.observe(canvas);
    onScreen.observe(canvas);
    window.addEventListener("pointermove", follow, { passive: true });
    still.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      onScreen.disconnect();
      window.removeEventListener("pointermove", follow);
      still.removeEventListener("change", restart);
      morphTo.current = () => {};
      setRunning.current = () => {};
    };
  }, []);

  useEffect(() => {
    morphTo.current(active);
    if (!touring || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((active + 1) % SHAPES.length), HOLD_MS);
    return () => clearTimeout(timer);
  }, [active, touring, paused]);

  // The attribute also pauses the skills strip and artwork, see globals.css.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-paused", paused);
    setRunning.current(!paused);
  }, [paused]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      <div className="flex flex-wrap items-center gap-x-5 lg:justify-end">
        <div
          role="group"
          aria-label="Choose a shape for the particles"
          onFocus={() => setTouring(false)}
          className={`flex flex-wrap gap-x-5 ${ready ? "" : "invisible"}`}
        >
          {SHAPES.map((shape, i) => (
            <button
              key={shape.id}
              type="button"
              aria-pressed={active === i}
              onClick={() => {
                setTouring(false);
                setActive(i);
              }}
              className={`relative min-h-11 cursor-pointer font-bold underline-offset-8 transition-colors hover:text-ink ${
                active === i ? "text-ink underline decoration-accent decoration-3" : "text-muted"
              }`}
            >
              {shape.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="relative flex min-h-11 cursor-pointer items-center gap-2 font-bold text-muted hover:text-ink motion-reduce:hidden"
        >
          {paused ? <IconPlayerPlayFilled aria-hidden size={16} /> : <IconPlayerPauseFilled aria-hidden size={16} />}
          {paused ? "Play motion" : "Pause motion"}
        </button>
      </div>
    </>
  );
}
