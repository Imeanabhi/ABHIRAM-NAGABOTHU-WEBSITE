"use client";

import { useEffect, useState } from "react";
import { tokenize, windowCount } from "@/lib/tokens";

const SAMPLE = "The model reads a few words, guesses the next one, then slides forward and guesses again.";

export function TokenLab() {
  const [text, setText] = useState(SAMPLE);
  const [size, setSize] = useState(4);
  const [position, setPosition] = useState(0);
  const tokens = tokenize(text);
  const windows = windowCount(tokens.length, size);
  const start = Math.min(position, Math.max(0, windows - 1));
  const context = tokens.slice(start, start + size);
  const target = tokens[start + size];

  // Screen readers hear the result once typing or sliding stops.
  const summary = target ? `Given ${context.map((t) => t.text).join(" ")}, predict ${target.text}.` : "Not enough words yet.";
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(summary), 900);
    return () => clearTimeout(timer);
  }, [summary]);

  return (
    <div className="rounded-panel bg-surface p-5 sm:p-10">
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr_1fr] lg:items-end">
        <label className="grid gap-2 font-semibold">
          Your text
          <input
            value={text}
            maxLength={160}
            onChange={(e) => setText(e.target.value)}
            className="min-h-11 w-full rounded-ui border border-muted bg-page px-3 font-normal"
          />
        </label>
        <label className="grid gap-2 font-semibold">
          <span>Context size: {size}</span>
          <input type="range" min={2} max={8} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </label>
        <label className="grid gap-2 font-semibold">
          <span>Slide the window</span>
          <input
            type="range"
            min={0}
            max={Math.max(0, windows - 1)}
            value={start}
            disabled={windows < 2}
            aria-valuetext={`Window ${start + 1} of ${Math.max(1, windows)}`}
            onChange={(e) => setPosition(Number(e.target.value))}
          />
        </label>
      </div>

      <ol aria-label="Tokens and their ids" className="mt-8 flex flex-wrap gap-x-1.5 gap-y-3">
        {tokens.map((token, i) => {
          const inside = windows > 0 && i >= start && i < start + size;
          const next = windows > 0 && i === start + size;
          return (
            <li
              key={i}
              className={`max-w-full rounded-ui px-3 wrap-anywhere py-2 text-center transition-colors duration-200 ${
                next ? "bg-accent text-on-accent" : inside ? "bg-ink text-page" : "bg-page"
              }`}
            >
              <span className="block text-lg leading-tight font-bold md:text-2xl">{token.text}</span>
              <span className="text-sm tabular-nums">{token.id}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 min-h-20 border-t border-line pt-5 wrap-anywhere">
        <p role="status" className="sr-only">
          {announced}
        </p>
        {target ? (
          <p className="max-w-[60ch] text-lg leading-relaxed">
            Given <strong>{context.map((t) => t.text).join(" ")}</strong>, the model should predict{" "}
            <strong className="text-accent">{target.text}</strong>. This text gives it {windows} training{" "}
            {windows === 1 ? "example" : "examples"} at this size.
          </p>
        ) : (
          <p className="text-lg">Type at least {size + 1} words to make a training example.</p>
        )}
      </div>
    </div>
  );
}
