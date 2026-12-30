"use client";

import { useState, type PointerEvent } from "react";
import { evolve, sampleAt, steadyEnergy, type Rates, type Sample } from "@/lib/quantum";

const DURATION = 6;
const W = 640;
const H = 210;
const PAD = { left: 52, right: 8, top: 10, bottom: 30 };
const OTHER_STARTS = [0, 0.2, 0.4, 0.6, 0.8, 1];

const x = (t: number) => PAD.left + (t / DURATION) * (W - PAD.left - PAD.right);
const y = (v: number) => H - PAD.bottom - v * (H - PAD.top - PAD.bottom);

type Measure = "energy" | "entropy";
const path = (samples: Sample[], key: Measure) =>
  samples.map((s, i) => `${i ? "L" : "M"}${x(s.t).toFixed(1)} ${y(s[key]).toFixed(1)}`).join("");

type ChartProps = {
  title: string;
  measure: Measure;
  start: number;
  rates: Rates;
  time: number | null;
  onTime: (t: number | null) => void;
};

function Chart({ title, measure, start, rates, time, onTime }: ChartProps) {
  const now = time === null ? null : sampleAt(start, rates, time);
  const end = sampleAt(start, rates, DURATION);

  function track(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const t = ((((event.clientX - box.left) / box.width) * W - PAD.left) / (W - PAD.left - PAD.right)) * DURATION;
    onTime(Math.min(DURATION, Math.max(0, t)));
  }

  return (
    <figure>
      <figcaption className="flex flex-wrap justify-between gap-x-4 font-semibold">
        {title}
        <span className="font-normal text-muted tabular-nums">
          {now ? `${now[measure].toFixed(2)} at time ${now.t.toFixed(1)}` : `ends at ${end[measure].toFixed(2)}`}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title} over time, starting at ${sampleAt(start, rates, 0)[measure].toFixed(2)} and ending at ${end[measure].toFixed(2)}`}
        className="mt-2 w-full touch-pan-y"
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={(event) => event.pointerType === "mouse" && onTime(null)}
      >
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="stroke-line" />
            <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="fill-muted text-[26px] sm:text-[13px]">
              {v}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6].map((t) => (
          <text key={t} x={x(t)} y={H - 6} textAnchor={t === 6 ? "end" : "middle"} className="fill-muted text-[26px] sm:text-[13px]">
            {t}
          </text>
        ))}
        {OTHER_STARTS.map((s) => (
          <path key={s} d={path(evolve(s, rates, DURATION), measure)} fill="none" className="stroke-muted/70" strokeWidth={1.5} />
        ))}
        <path
          d={path(evolve(start, rates, DURATION), measure)}
          fill="none"
          className="stroke-accent"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {now && (
          <g>
            <line x1={x(now.t)} x2={x(now.t)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-ink/50" />
            <circle cx={x(now.t)} cy={y(now[measure])} r={6} strokeWidth={2} className="fill-accent stroke-page" />
          </g>
        )}
      </svg>
    </figure>
  );
}

export function QuantumLab() {
  const [start, setStart] = useState(0.9);
  const [loss, setLoss] = useState(0.9);
  const [gain, setGain] = useState(0.3);
  const [time, setTime] = useState<number | null>(null);
  const rates = { gain, loss };

  const controls = [
    { label: "Starting energy", value: start, set: setStart, min: 0, max: 1 },
    { label: "Loss to the environment", value: loss, set: setLoss, min: 0.2, max: 2 },
    { label: "Gain from the environment", value: gain, set: setGain, min: 0.1, max: 2 },
  ];
  const shared = { start, rates, time, onTime: setTime };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
      <div className="flex flex-col gap-6">
        {controls.map((c) => (
          <label key={c.label} className="grid gap-1 font-semibold">
            <span className="flex justify-between">
              {c.label} <span className="font-normal tabular-nums">{c.value.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={c.min}
              max={c.max}
              step={0.01}
              value={c.value}
              onChange={(e) => c.set(Number(e.target.value))}
            />
          </label>
        ))}
        <p className="mt-2 border-t border-line pt-6">
          <span className="display block text-6xl tabular-nums">{steadyEnergy(rates).toFixed(2)}</span>
          <span className="mt-2 block text-muted">
            Where the energy always settles. Changing the start doesn&apos;t move it. Changing loss or gain does.
          </span>
        </p>
      </div>
      <div className="grid gap-6">
        <label className="grid gap-1 font-semibold">
          <span>Read the charts at time {(time ?? DURATION).toFixed(1)}</span>
          <input
            type="range"
            min={0}
            max={DURATION}
            step={0.1}
            value={time ?? DURATION}
            onChange={(e) => setTime(Number(e.target.value))}
          />
        </label>
        <Chart title="Energy" measure="energy" {...shared} />
        <Chart title="Von Neumann entropy" measure="entropy" {...shared} />
        <p className="text-sm text-muted">
          The bold line is your system. Faint lines are other starting states. Time runs left to right in arbitrary units.
        </p>
      </div>
    </div>
  );
}
