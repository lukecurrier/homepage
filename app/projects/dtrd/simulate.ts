export type Matrix = number[][];
export type StartMode = "random" | "uniform" | "custom";

export interface Params {
  mu: number;
  r: number;
  runs: number;
  maxgen: number;
  start: StartMode;
  custom: string;
  /** Shift payoffs so the minimum is 0 (needed when a matrix has negatives). */
  shift: boolean;
}

export interface Run {
  history: number[][]; // history[g][strategy]
  gens: number;
  stable: boolean;
  broke: boolean;
}

export interface Result {
  runs: Run[];
  mean: number[]; // mean final proportions across runs
}

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);

function randFill(n: number): number[] {
  let y: number[] = [];
  let x = 0;
  while (x === 0) {
    y = Array.from({ length: n }, () => -Math.log(1 - Math.random()));
    x = sum(y);
  }
  return y.map((v) => v / x);
}

function startPop(n: number, mode: StartMode, custom: string): number[] {
  if (mode === "random") return randFill(n);
  if (mode === "custom") {
    const p = custom.split(/[,\s]+/).filter(Boolean).map(Number);
    if (p.length === n && p.every((v) => v >= 0) && sum(p) > 0) {
      const s = sum(p);
      return p.map((v) => v / s);
    }
  }
  return Array(n).fill(1 / n);
}

/** One generation of discrete replicator dynamics with mutation and correlation. */
function step(pop: number[], A: Matrix, mu: number, r: number): number[] | null {
  const n = pop.length;
  const fit = A.map(
    (row, i) => r * A[i][i] + (1 - r) * row.reduce((s, a, j) => s + a * pop[j], 0),
  );
  const ave = fit.reduce((s, f, i) => s + f * pop[i], 0);
  if (!(ave > 0)) return null;
  const next = pop.map((p, i) => Math.max(0, p * ((1 - mu) * fit[i] / ave) + mu / n));
  const s = sum(next);
  return s > 0 ? next.map((v) => v / s) : null;
}

export function simulate(M: Matrix, p: Params): Result {
  const n = M.length;
  const runs = Math.max(1, Math.min(50, Math.round(p.runs) || 10));
  const maxgen = Math.max(10, Math.min(5000, Math.round(p.maxgen) || 1000));
  const mu = Math.min(1, Math.max(0, p.mu));
  const r = Math.min(1, Math.max(0, p.r));
  let A = M;
  if (p.shift) {
    const mn = Math.min(...M.flat());
    if (mn < 0) A = M.map((row) => row.map((v) => v - mn));
  }

  const out: Run[] = [];
  const mean = Array(n).fill(0);
  for (let k = 0; k < runs; k++) {
    let pop = startPop(n, p.start, p.custom);
    const history = [pop];
    let gens = 0;
    let stable = false;
    let broke = false;
    while (!stable && gens < maxgen) {
      const next = step(pop, A, mu, r);
      if (!next) {
        broke = true;
        break;
      }
      stable = next.every((v, i) => Math.abs(v - pop[i]) < 1e-5);
      pop = next;
      history.push(pop);
      gens++;
    }
    if (history.length < 2) history.push(history[0]);
    out.push({ history, gens, stable, broke });
    pop.forEach((v, i) => (mean[i] += v / runs));
  }
  return { runs: out, mean };
}
