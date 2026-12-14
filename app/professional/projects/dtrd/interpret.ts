import type { Result } from "./simulate";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const list = (xs: string[]) =>
  xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`;

/** Plain-English reading of a batch of runs. */
export function summarize(res: Result, labels: string[]): string[] {
  const n = res.runs.length;
  const wins = new Map<number, number>();
  const mixed: number[][] = [];
  for (const run of res.runs) {
    const f = run.history[run.history.length - 1];
    const top = f.indexOf(Math.max(...f));
    if (f[top] >= 0.9) wins.set(top, (wins.get(top) ?? 0) + 1);
    else mixed.push(f);
  }
  const ranked = [...wins.entries()].sort((a, b) => b[1] - a[1]);
  const out: string[] = [];

  if (ranked.length === 1 && mixed.length === 0) {
    const name = labels[ranked[0][0]];
    out.push(n === 1 ? `${name} took over.` : `${name} took over in all ${n} runs, whatever the starting mix.`);
  } else if (ranked.length > 0) {
    out.push(`${list(ranked.map(([i, c]) => `${labels[i]} took over in ${c} of ${n} runs`))}.`);
    if (mixed.length === 0)
      out.push("When different starting points end in different places, the game has more than one stable outcome, and where you begin decides where you end up.");
  }
  if (mixed.length > 0) {
    const avg = labels.map((_, i) => mixed.reduce((s, f) => s + f[i], 0) / mixed.length);
    const parts = avg.map((v, i) => [v, i] as const).filter(([v]) => v >= 0.05).sort((a, b) => b[0] - a[0]).map(([v, i]) => `${labels[i]} ${pct(v)}`);
    out.push(`No strategy took over ${mixed.length === n ? "in any run" : `in the other ${mixed.length} run${mixed.length === 1 ? "" : "s"}`}; the population settled into a mix (${parts.join(", ")}).`);
  }

  const unsettled = res.runs.filter((r) => !r.stable && !r.broke).length;
  const broke = res.runs.filter((r) => r.broke).length;
  if (broke) out.push(`${broke} run${broke === 1 ? "" : "s"} stopped early because the average payoff wasn't positive.`);
  if (unsettled) out.push(`${unsettled} run${unsettled === 1 ? "" : "s"} hadn't fully settled by the generation limit.`);
  if (!broke && !unsettled) out.push(`Runs settled in about ${Math.round(res.runs.reduce((s, r) => s + r.gens, 0) / n)} generations on average.`);
  return out;
}
