// A two-level system coupled to its environment, solved from the Lindblad
// master equation with jump operators sqrt(loss)*sigma- and sqrt(gain)*sigma+.

export type Rates = { gain: number; loss: number };
export type Sample = { t: number; energy: number; entropy: number };

/** Excited-state population after a long time. It does not depend on the start. */
export const steadyEnergy = ({ gain, loss }: Rates) => gain / (gain + loss);

const plogp = (p: number) => (p <= 1e-12 ? 0 : -p * Math.log2(p));

/** Starts from a pure state whose excited-state population is `start`. */
export function sampleAt(start: number, rates: Rates, t: number): Sample {
  const total = rates.gain + rates.loss;
  const steady = steadyEnergy(rates);
  const energy = steady + (start - steady) * Math.exp(-total * t);
  const coherence = Math.sqrt(start * (1 - start)) * Math.exp((-total * t) / 2);
  const radius = Math.min(1, Math.hypot(2 * energy - 1, 2 * coherence));
  const entropy = plogp((1 + radius) / 2) + plogp((1 - radius) / 2);
  return { t, energy, entropy };
}

export function evolve(start: number, rates: Rates, duration: number, steps = 80): Sample[] {
  return Array.from({ length: steps + 1 }, (_, i) => sampleAt(start, rates, (duration * i) / steps));
}
