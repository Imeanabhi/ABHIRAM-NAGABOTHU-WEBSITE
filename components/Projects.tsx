"use client";

import { IconArrowUpRight } from "@tabler/icons-react";
import { useState } from "react";
import { flushSync } from "react-dom";
import { Artwork } from "@/components/Artwork";
import { categories, links, projects, type Category } from "@/lib/content";

type Filter = Category | "All";

export function Projects() {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = projects.filter((p) => filter === "All" || p.category === filter);

  function pick(next: Filter) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) return setFilter(next);
    document.startViewTransition(() => flushSync(() => setFilter(next)));
  }

  return (
    <>
      <div role="group" aria-label="Filter projects" className="mt-8 flex flex-wrap gap-2">
        {(["All", ...categories] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => pick(c)}
            className={`btn ${filter === c ? "bg-ink text-page" : ""}`}
          >
            {c}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {shown.length} projects shown
      </p>
      <ul className="mt-10 grid gap-5 md:grid-cols-6">
        {shown.map((p, i) => {
          const wide = i < 2;
          const last = i === shown.length - 1;
          // Two lead tiles, then rows of three. A leftover tile fills its row.
          const alone = last && i >= 2 && (i - 2) % 3 === 0;
          const pair = i >= 2 && (shown.length - 2) % 3 === 2 && i >= shown.length - 2;
          const oddOne = last && i >= 2 && i % 2 === 0;
          const span = `${oddOne ? "md:col-span-6" : "md:col-span-3"} ${
            alone ? "lg:col-span-6" : wide || pair ? "lg:col-span-3" : "lg:col-span-2"
          }`;
          return (
            <li
              key={p.name}
              style={{ viewTransitionName: `project-${projects.indexOf(p)}` }}
              className={`art-card relative flex flex-col overflow-hidden rounded-panel bg-surface outline-offset-4 outline-ink has-[a:focus-visible]:outline-3 ${span}`}
            >
              <div className={`tone-${p.tone}`}>
                <Artwork art={p.art} className={alone ? "h-52 md:h-64" : wide || pair ? "h-52 md:h-80" : "h-52"} />
              </div>
              <div className={`flex flex-1 flex-col p-6 ${wide ? "md:p-8" : ""}`}>
              <h3 className={wide ? "h3" : "text-2xl leading-tight font-extrabold tracking-tight"}>
                {p.repo ? (
                  <a
                    href={`${links.github}/${p.repo}`}
                    className="group flex items-start justify-between gap-4 after:absolute after:inset-0 outline-none"
                  >
                    {p.name}
                    <IconArrowUpRight
                      aria-hidden
                      className="shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                    />
                  </a>
                ) : (
                  p.name
                )}
              </h3>
              <p className="mt-3 mb-6 max-w-[52ch] leading-relaxed text-muted">{p.summary}</p>
              <p className="mt-auto font-bold">{p.tech}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
