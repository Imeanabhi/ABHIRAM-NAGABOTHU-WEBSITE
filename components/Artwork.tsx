import { IconChessKnightFilled } from "@tabler/icons-react";
import type { CSSProperties, ReactNode } from "react";
import type { Art } from "@/lib/content";

// Drawings on a 400 x 240 board, coloured by the surrounding tone. Parts marked
// "shift" move by (dx, dy) when the card is hovered. Computed coordinates are
// rounded so the server and browser render identical markup.

const by = (dx: string, dy = "0") => ({ "--dx": dx, "--dy": dy }) as CSSProperties;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const line = { fill: "none", className: "stroke-ink", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const tree: [number, number, number?][] = [
  [200, 45], [120, 110, 0], [280, 110, 0], [75, 185, 1], [160, 185, 1], [240, 185, 2], [325, 185, 2],
];
const scatter = [[60, 190], [95, 165], [110, 195], [140, 140], [165, 165], [190, 120], [215, 145], [245, 95], [265, 120], [300, 75], [320, 100], [345, 50]];
const settling = range(13).map((n) => {
  const spread = n / 6 - 1;
  return range(41)
    .map((i) => {
      const u = i / 40;
      const y = 120 + Math.exp(-3.6 * u) * (spread * 80 + 34 * Math.sin(u * 22 + n * 2.4));
      return `${i ? "L" : "M"}${i * 10} ${y.toFixed(1)}`;
    })
    .join("");
});

const drawings: Record<Art, ReactNode> = {
  smooth: (
    <>
      <path {...line} d="M-10 120 20 50 45 185 72 65 98 170 122 80 145 150 165 120" />
      <path {...line} className="shift stroke-accent" style={by("0", "-14px")} strokeWidth={11} d="M165 120C205 40 245 40 285 120S365 200 415 110" />
    </>
  ),
  diff: (
    <>
      {[[150, 0], [230, 1], [190, 1], [110, 2], [250, 1], [140, 0]].map(([width, kind], i) => (
        <g key={i} className={kind === 1 ? "shift" : ""} style={by("22px")}>
          <rect x={90} y={24 + i * 34} width={width} height={20} rx={10} className={kind === 1 ? "fill-ink" : "fill-surface"} />
          {kind > 0 && <path {...line} strokeWidth={5} d={kind === 1 ? `M50 ${34 + i * 34}h18m-9-9v18` : `M50 ${34 + i * 34}h18`} />}
        </g>
      ))}
    </>
  ),
  tokens: (
    <>
      {range(24).map((i) => (
        <rect key={i} x={24 + (i % 8) * 45} y={48 + Math.floor(i / 8) * 50} width={37} height={40} rx={9} className="fill-surface" />
      ))}
      <g className="shift" style={by("45px")}>
        <rect x={62} y={91} width={188} height={54} rx={14} className="fill-ink" />
        <rect x={249} y={98} width={37} height={40} rx={9} className="fill-accent" />
      </g>
    </>
  ),
  port: (
    <>
      {[[40, 170, 0], [130, 170, 1], [220, 170, 2], [85, 118, 2], [175, 118, 0]].map(([x, y, c], i) => (
        <g key={i}>
          <rect x={x} y={y} width={84} height={46} rx={5} className={["fill-ink", "fill-surface", "fill-muted"][c]} />
          <path d={`M${x + 21} ${y + 9}v28m21-28v28m21-28v28`} className="stroke-page" strokeWidth={3} />
        </g>
      ))}
      <path {...line} strokeWidth={8} d="M345 216V22H190M345 60 300 22" />
      <g className="shift" style={by("0", "26px")}>
        <path {...line} strokeWidth={4} d="M218-10V52" />
        <rect x={176} y={50} width={84} height={42} rx={5} className="fill-surface" />
      </g>
    </>
  ),
  chess: (
    <>
      {range(24).map((i) => (
        <rect key={i} x={(i % 6) * 68 - 4} y={Math.floor(i / 6) * 62 - 4} width={68} height={62} className={(i + Math.floor(i / 6)) % 2 ? "fill-surface" : "fill-line/50"} />
      ))}
      <g className="shift" style={by("68px", "-14px")}>
        <IconChessKnightFilled x={96} y={26} width={184} height={184} className="text-ink" />
      </g>
    </>
  ),
  timetable: (
    <>
      {range(20).map((i) => (
        <rect key={i} x={30 + (i % 5) * 70} y={26 + Math.floor(i / 5) * 49} width={62} height={41} rx={7} className="fill-surface" />
      ))}
      <rect x={30} y={75} width={62} height={90} rx={7} className="fill-ink" />
      <rect x={170} y={26} width={62} height={90} rx={7} className="fill-muted" />
      <rect x={240} y={124} width={62} height={90} rx={7} className="shift fill-accent" style={by("70px", "-49px")} />
    </>
  ),
  tree: (
    <>
      {tree.map(([x, y, parent], i) =>
        parent === undefined ? null : <path key={i} {...line} strokeWidth={5} d={`M${tree[parent][0]} ${tree[parent][1]}L${x} ${y}`} />,
      )}
      {tree.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i ? 21 : 27} className={[0, 2, 5].includes(i) ? "fill-accent" : "fill-ink"} />
      ))}
    </>
  ),
  database: (
    <>
      {[2, 1, 0].map((i) => (
        <g key={i} className={i === 0 ? "shift" : ""} style={by("0", "-16px")}>
          <path d={`M110 ${60 + i * 52}v34a90 26 0 0 0 180 0v-34z`} className={i === 1 ? "fill-accent" : "fill-ink"} />
          <ellipse cx={200} cy={60 + i * 52} rx={90} ry={26} className="fill-surface stroke-page" strokeWidth={5} />
        </g>
      ))}
    </>
  ),
  pulse: (
    <>
      <rect x={166} y={22} width={68} height={196} rx={14} className="shift fill-surface" style={by("0", "-6px")} />
      <rect x={102} y={86} width={196} height={68} rx={14} className="shift fill-surface" style={by("0", "-6px")} />
      <path {...line} strokeWidth={9} d="M-10 125H110L140 80 175 190 215 45 245 125H410" />
    </>
  ),
  regression: (
    <>
      <path {...line} strokeWidth={4} d="M35 20V215H375" />
      {scatter.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={9} strokeWidth={5} className="shift fill-page stroke-ink" style={by("0", `${Math.round((215 - 0.52 * x - y) * 0.5)}px`)} />
      ))}
      <path {...line} className="stroke-accent" strokeWidth={8} d="M45 200 365 40" />
    </>
  ),
  settle: (
    <>
      {settling.map((d, i) => (
        <path key={i} d={d} fill="none" className={i === 9 ? "stroke-accent" : "stroke-ink/50"} strokeWidth={i === 9 ? 6 : 1.8} />
      ))}
    </>
  ),
  loop: (
    <>
      <path d="M130-10V130a70 70 0 0 0 140 0V-10" fill="none" className="stroke-surface" strokeWidth={48} />
      <path d="M130-10V130a70 70 0 0 0 140 0V-10" fill="none" className="flow stroke-accent" strokeWidth={13} strokeLinecap="round" strokeDasharray="2 26" />
      {[[60, 70], [45, 130], [70, 190], [200, 50], [200, 100], [345, 80], [330, 145], [350, 200]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={7} className="shift fill-ink" style={by(x < 200 ? "14px" : "-14px")} />
      ))}
    </>
  ),
};

export function Artwork({ art, className = "" }: { art: Art; className?: string }) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden className={`block w-full ${className}`}>
      {drawings[art]}
    </svg>
  );
}
