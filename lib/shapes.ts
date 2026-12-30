// Point clouds for the hero. Each function returns x, y, z triples that fit
// roughly inside a unit sphere.

export type Shape = "quantum" | "chess" | "language" | "port";

const TAU = Math.PI * 2;
const random = (min: number, max: number) => min + Math.random() * (max - min);

type Point = [number, number, number];

function cloud(count: number, point: (i: number) => Point): Float32Array {
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) data.set(point(i), i * 3);
  return data;
}

/** A Bloch sphere with a state spiralling down to its resting point. */
function quantum(count: number) {
  return cloud(count, (i) => {
    const kind = i / count;
    if (kind < 0.5) {
      const y = 1 - 2 * Math.random();
      const a = random(0, TAU);
      const r = Math.sqrt(1 - y * y);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    }
    const a = random(0, TAU);
    if (kind < 0.6) return [Math.cos(a), random(-0.01, 0.01), Math.sin(a)];
    if (kind < 0.68) return [Math.cos(a), Math.sin(a), random(-0.01, 0.01)];
    const t = Math.random();
    const turn = t * TAU * 5;
    const r = 0.9 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88));
    const jitter = () => random(-0.018, 0.018);
    return [r * Math.cos(turn) + jitter(), 0.92 - t * 1.5 + jitter(), r * Math.sin(turn) + jitter()];
  });
}

/** Fills an icon path (24 x 24 units) with points and gives it some depth. */
function chess(count: number, iconPaths: string[]) {
  const size = 240;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return quantum(count);
  ctx.scale(size / 24, size / 24);
  for (const path of iconPaths) ctx.fill(new Path2D(path));
  const { data } = ctx.getImageData(0, 0, size, size);
  const filled = (x: number, y: number) => data[(y * size + x) * 4 + 3] > 128;
  const inside: [number, number][] = [];
  const edge: [number, number][] = [];
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      if (!filled(x, y)) continue;
      inside.push([x, y]);
      if (!filled(x - 2, y) || !filled(x + 2, y) || !filled(x, y - 2) || !filled(x, y + 2)) edge.push([x, y]);
    }
  }
  if (!inside.length) return quantum(count);
  return cloud(count, (i) => {
    const onEdge = i % 5 < 2;
    const from = onEdge ? edge : inside;
    const [x, y] = from[Math.floor(Math.random() * from.length)];
    const z = onEdge ? random(-0.2, 0.2) : Math.random() < 0.5 ? -0.2 : 0.2;
    return [(x / size - 0.5) * 2.5, (0.5 - y / size) * 2.5, z];
  });
}

/** A layered neural network. */
function language(count: number) {
  const layers = [5, 7, 7, 4];
  const nodes: Point[][] = layers.map((n, layer) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU + layer * 0.5;
      const r = n === 4 ? 0.45 : 0.78;
      return [(layer / (layers.length - 1)) * 2 - 1, r * Math.sin(a), r * Math.cos(a)];
    }),
  );
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  return cloud(count, (i) => {
    if (i / count < 0.42) {
      const [x, y, z] = pick(pick(nodes));
      const u = random(-1, 1);
      const a = random(0, TAU);
      const r = 0.085 * Math.sqrt(1 - u * u);
      return [x + r * Math.cos(a), y + 0.085 * u, z + r * Math.sin(a)];
    }
    const layer = Math.floor(Math.random() * (layers.length - 1));
    const a = pick(nodes[layer]);
    const b = pick(nodes[layer + 1]);
    const t = Math.random();
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  });
}

/** A loaded container ship on moving water. */
function port(count: number) {
  const stacks = [2, 3, 4, 3, 4, 2];
  const boxes = stacks.flatMap((height, col) => Array.from({ length: height }, (_, row) => [col, row] as const));
  return cloud(count, (i) => {
    const kind = i / count;
    if (kind < 0.2) {
      const x = random(-1.25, 1.25);
      const z = random(-0.75, 0.75);
      return [x, -0.62 + 0.045 * Math.sin(x * 9 + z * 5), z];
    }
    if (kind < 0.42) {
      const y = Math.random();
      const half = 0.86 + y * 0.2;
      const x = random(-half, half);
      const width = 0.26 * Math.min(1, (half - Math.abs(x)) * 5);
      return [x, -0.6 + y * 0.34, Math.random() < 0.5 ? -width : width];
    }
    if (kind < 0.5) {
      const face = Math.random() < 0.5 ? -0.22 : 0.22;
      return [random(0.7, 0.9), random(-0.25, 0.62), face];
    }
    const [col, row] = boxes[Math.floor(Math.random() * boxes.length)];
    const u = random(0, 1);
    const v = random(0, 1);
    const side = Math.random();
    const w = 0.225;
    const h = 0.17;
    const x = -0.86 + col * 0.25;
    const y = -0.24 + row * 0.2;
    if (side < 0.7) return [x + u * w, y + v * h, side < 0.35 ? -0.24 : 0.24];
    if (side < 0.85) return [x + u * w, y + h, random(-0.24, 0.24)];
    return [x + (side < 0.925 ? 0 : w), y + v * h, random(-0.24, 0.24)];
  });
}

export function buildShape(shape: Shape, count: number, knightPaths: string[]): Float32Array {
  if (shape === "chess") return chess(count, knightPaths);
  return { quantum, language, port }[shape](count);
}
