"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./replicator.module.css";
import { PRESETS } from "./presets";
import { summarize } from "./interpret";
import { simulate, type Params, type Result } from "./simulate";

const COLORS = ["#ff5d73", "#ffb347", "#ffd93d", "#4cd9a0", "#35c2e8", "#5b7cff", "#a56bff", "#ff6bd6"];
const MAX_N = 8;
const INITIAL = "Full Ultimatum";
const DEFAULTS: Params = { mu: 0, r: 0, runs: 10, maxgen: 1000, start: "random", custom: "", shift: true };

const toCells = (m: number[][]) => m.map((row) => row.map(String));
const labelsFor = (n: number, l?: string[]) => Array.from({ length: n }, (_, i) => l?.[i] ?? `S${i + 1}`);
const ease = (t: number) => 1 - (1 - t) ** 3;
type Sim = Result & { labels: string[]; animate: boolean };

export default function Replicator() {
  const init = PRESETS[INITIAL];
  const [preset, setPreset] = useState<string | null>(INITIAL);
  const [cells, setCells] = useState(() => toCells(init.m));
  const [labels, setLabels] = useState(() => labelsFor(init.m.length, init.l));
  const [params, setParams] = useState<Params>(DEFAULTS);
  const [sim, setSim] = useState<Sim | null>(null);
  const [sel, setSel] = useState(0);
  const [gen, setGen] = useState<number | null>(0); // generation being shown; null = final
  const [dirty, setDirty] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<(p: number) => void>(() => {});
  const metaRef = useRef({ pl: 0, pw: 1, G: 1 });
  const progRef = useRef(1);
  const hovRef = useRef<number | null>(null);
  const animatedRef = useRef<Sim | null>(null);
  const N = cells.length;
  const info = preset ? PRESETS[preset] : null;

  /** animate=true only when the person presses "Run simulation". */
  const run = useCallback(
    (animate: boolean, c = cells, l = labels, p = params) => {
      const M = c.map((row) => row.map((v) => Number(v) || 0));
      setSim({ ...simulate(M, p), labels: l.slice(), animate });
      setSel(0);
      setGen(animate ? 0 : null);
      setDirty(false);
      hovRef.current = null;
    },
    [cells, labels, params],
  );

  // First run happens on the client only (random starts would mismatch during hydration). Static, no animation.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => run(false), []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!sim || !cv) return;
    const h = sim.runs[sel].history;
    const G = h.length - 1;
    const n = sim.mean.length;

    const draw = (p: number) => {
      const dpr = window.devicePixelRatio || 1;
      const W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
      const x = cv.getContext("2d")!;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      const fg = getComputedStyle(cv).color;
      const pl = 38, pr = 14, pt = 12, pb = 26, pw = W - pl - pr, ph = H - pt - pb;
      const X = (g: number) => pl + (g / G) * pw;
      const Y = (v: number) => pt + (1 - v) * ph;
      metaRef.current = { pl, pw, G };

      x.font = "11px system-ui, sans-serif";
      x.fillStyle = fg; x.strokeStyle = fg; x.lineWidth = 0.5;
      for (let t = 0; t <= 4; t++) {
        const y = Y(t / 4);
        x.globalAlpha = 0.15; x.beginPath(); x.moveTo(pl, y); x.lineTo(W - pr, y); x.stroke();
        x.globalAlpha = 0.55; x.textAlign = "right"; x.fillText(`${t * 25}%`, pl - 6, y + 4);
      }
      x.textAlign = "center";
      const ticks = G <= 8 ? Array.from({ length: G + 1 }, (_, i) => i) : [0, 1, 2, 3, 4].map((t) => Math.round((G * t) / 4));
      ticks.forEach((g) => x.fillText(String(g), X(g), H - 8));
      x.globalAlpha = 1;

      const R = G * Math.min(1, Math.max(0, p)), fl = Math.floor(R);
      const pts = h.slice(0, fl + 1);
      if (R > fl && fl < G) {
        const f = R - fl;
        pts.push(h[fl].map((v, i) => v + (h[fl + 1][i] - v) * f));
      }
      const xs = pts.map((_, i) => (i <= fl ? X(i) : X(R)));
      const cum = pts.map((q) => { let s = 0; return [0, ...q.map((v) => (s += v))]; });

      for (let k = 0; k < n; k++) {
        const top = () => pts.forEach((_, i) => { const px = xs[i], py = Y(cum[i][k + 1]); i ? x.lineTo(px, py) : x.moveTo(px, py); });
        x.beginPath(); top();
        for (let i = pts.length - 1; i >= 0; i--) x.lineTo(xs[i], Y(cum[i][k]));
        x.closePath();
        const g = x.createLinearGradient(0, pt, 0, pt + ph);
        g.addColorStop(0, COLORS[k]); g.addColorStop(1, COLORS[k] + "bb");
        x.fillStyle = g; x.fill();
        x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1; x.beginPath(); top(); x.stroke();
      }

      const hov = hovRef.current;
      if (hov !== null && progRef.current >= 1) {
        const hx = X(hov), right = hx > W - 60;
        x.strokeStyle = fg; x.fillStyle = fg; x.globalAlpha = 0.7; x.lineWidth = 1;
        x.beginPath(); x.moveTo(hx, pt); x.lineTo(hx, pt + ph); x.stroke();
        x.globalAlpha = 1; x.textAlign = right ? "right" : "left";
        x.fillText(`gen ${hov}`, hx + (right ? -6 : 6), pt + 12);
      }
    };
    drawRef.current = draw;

    // The sweep plays once per simulation, and only if it came from the Run button.
    // Switching run pills or resizing just redraws the finished chart.
    const shouldAnimate = sim.animate && animatedRef.current !== sim;
    animatedRef.current = sim;

    let raf = 0;
    if (shouldAnimate) {
      const t0 = performance.now();
      progRef.current = 0;
      const tick = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - t0) / 1900));
        progRef.current = t;
        draw(ease(t));
        setGen(t < 1 ? Math.round(ease(t) * G) : null);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } else {
      progRef.current = 1;
      draw(1);
    }
    const ro = new ResizeObserver(() => draw(ease(progRef.current)));
    ro.observe(cv);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [sim, sel]);

  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!sim || progRef.current < 1) return;
    const m = metaRef.current, b = e.currentTarget.getBoundingClientRect();
    const g = Math.max(0, Math.min(m.G, Math.round(((e.clientX - b.left - m.pl) / m.pw) * m.G)));
    hovRef.current = g;
    drawRef.current(1);
    setGen(g);
  };
  const onLeave = () => {
    hovRef.current = null;
    if (!sim || progRef.current < 1) return;
    drawRef.current(1);
    setGen(null);
  };

  const touch = () => setDirty(true);
  const set = <K extends keyof Params>(k: K, v: Params[K]) => { setParams((p) => ({ ...p, [k]: v })); touch(); };
  const pickPreset = (name: string) => {
    const { m, l } = PRESETS[name];
    const c = toCells(m), lb = labelsFor(m.length, l);
    setPreset(name); setCells(c); setLabels(lb);
    run(false, c, lb);
  };
  const resize = (n: number) => {
    n = Math.max(2, Math.min(MAX_N, n));
    if (n === N) return;
    setCells((c) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => c[i]?.[j] ?? "0")));
    setLabels((l) => labelsFor(n, l));
    setPreset(null); touch();
  };
  const randomize = () => {
    setCells(Array.from({ length: N }, () => Array.from({ length: N }, () => (Math.round(Math.random() * 100) / 10).toString())));
    setPreset(null); touch();
  };

  const cur = sim?.runs[sel];
  const shown = cur ? cur.history[Math.min(gen ?? cur.history.length - 1, cur.history.length - 1)] : [];
  const status = !cur ? "" : cur.broke
    ? `Run ${sel + 1}: stopped early (average payoff was not positive; try shifting payoffs).`
    : cur.stable
      ? `Run ${sel + 1} settled after ${cur.gens} generation${cur.gens === 1 ? "" : "s"}.`
      : `Run ${sel + 1} hit the ${cur.gens}-generation limit without fully settling.`;

  const runButton = (
    <button className={`${styles.btn} ${styles.primary}`} onClick={() => run(true)}>Run simulation</button>
  );

  return (
      <div className={styles.layout}>
        <div className={styles.left}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Discrete-Time Replicator Dynamics</h1>
        <p className={styles.lead}>
          A compact simulator for evolutionary game theory. Imagine a large population where each actor plays a fixed
          strategy in some game, and reproduces depending on how well they do. Over multiple generations, 
          strategies that earn higher payoffs become more common; the ones that earn less die out.
        </p>
        <details className={styles.details}>
          <summary>How to read the chart</summary>
          <ul>
            <li>Each colored band is a strategy. Its thickness is the share of the population using it.</li>
            <li>Time moves from left to right. One step is one generation, in which strategies that did well gain share in the population.</li>
            <li>Each run starts from a different random mix. The numbered buttons switch between runs, and “Mean” is each strategy&rsquo;s final share averaged over all runs.</li>
            <li>A run has settled when no strategy&rsquo;s share is changing by more than 0.001% per generation.</li>
          </ul>
        </details>
        <details className={styles.details}>
          <summary>What is this?</summary>
          <ul>
            <li>At Northeastern, I studied computer science and philosophy, with a focus on game theory, logic, and applied AI. 
              This put me in a unique position to aid researchers in the philosophy dept with their work by creating programs they couldn't build themselves.
            </li>
            <li>
              I created this program alongside{' '}
              <u><a href="https://cssh.northeastern.edu/faculty/rory-smead/" target="blank">
              Prof. Rory Smead
              </a></u> to aid him in his research on spite and its persistence in repeated games.
            </li>
            <li>It ended up being a fun way to figure out how to show non-game theorists one of the more interesting parts of the field, so I built it out for more general use.</li>
            <li>
              The original repo is{' '}
              <u><a href="https://github.com/lukecurrier/GameTheory" target="_blank" rel="noopener noreferrer">
                here
              </a></u>.
            </li>
          </ul>
        </details>
      </header>

      <section className={styles.row}>
        <div className={styles.lab}>Game</div>
        <div>
          <div className={styles.tools}>
            Strategies
            <button className={styles.btn} onClick={() => resize(N - 1)} aria-label="Fewer strategies">−</button>
            <span className={styles.n}>{N}</span>
            <button className={styles.btn} onClick={() => resize(N + 1)} aria-label="More strategies">+</button>
            <button className={styles.btn} onClick={randomize}>Randomize</button>
          </div>
          <div className={styles.mwrap}>
            <table className={styles.matrix}>
              <thead>
                <tr>
                  <th />
                  {labels.map((l, j) => (
                    <th key={j}><span className={styles.sw} style={{ background: COLORS[j] }} />{l}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cells.map((row, i) => (
                  <tr key={i}>
                    <td className={styles.rl}>
                      <input
                        value={labels[i]}
                        style={{ borderLeft: `3px solid ${COLORS[i]}` }}
                        onChange={(e) => { setLabels((l) => l.map((x, k) => (k === i ? e.target.value : x))); touch(); }}
                        aria-label={`Name of strategy ${i + 1}`}
                      />
                    </td>
                    {row.map((v, j) => (
                      <td key={j}>
                        <input
                          type="number" step="any" value={v}
                          aria-label={`Payoff of ${labels[i]} against ${labels[j]}`}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCells((c) => c.map((r, a) => (a === i ? r.map((x, b) => (b === j ? val : x)) : r)));
                            setPreset(null); touch();
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <select
            className={styles.select}
            value={preset ?? ""}
            onChange={(e) => e.target.value && pickPreset(e.target.value)}
            aria-label="Choose a game"
          >
            {Object.keys(PRESETS).map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          <div className={styles.blurb}>
            {info ? (
              <>
                <p>{info.blurb}</p>
              </>
            ) : (
              <p>Your own game. Each cell is the payoff the row strategy earns against the column strategy; higher is better for the row.</p>
            )}
          </div>
        </div>
      </section>

      <section className={`${styles.row} ${styles.ordParams}`}>
        <div className={styles.lab}>Parameters</div>
        <div className={styles.params}>
          <label>Mutation (μ)
            <input type="number" min={0} max={1} step={0.01} value={params.mu} onChange={(e) => set("mu", Number(e.target.value))} />
            <small>How often a strategy is swapped for a random one each generation. 0 means never.</small>
          </label>
          <label>Correlation (r)
            <input type="number" min={0} max={1} step={0.01} value={params.r} onChange={(e) => set("r", Number(e.target.value))} />
            <small>How likely players are to meet their own kind. 0 means everyone mixes at random.</small>
          </label>
          <label>Runs
            <input type="number" min={1} max={50} value={params.runs} onChange={(e) => set("runs", Number(e.target.value))} />
            <small>How many random starting populations to try.</small>
          </label>
          <label>Max generations
            <input type="number" min={10} max={5000} value={params.maxgen} onChange={(e) => set("maxgen", Number(e.target.value))} />
            <small>Stop here if a run hasn&rsquo;t settled.</small>
          </label>
          <label>Starting mix
            <select value={params.start} onChange={(e) => set("start", e.target.value as Params["start"])}>
              <option value="random">Random</option>
              <option value="uniform">Uniform</option>
              <option value="custom">Custom</option>
            </select>
            <small>Where each run begins.</small>
          </label>
          {params.start === "custom" && (
            <label>Proportions
              <input type="text" placeholder="0.3, 0.7" value={params.custom} onChange={(e) => set("custom", e.target.value)} />
              <small>One share per strategy.</small>
            </label>
          )}
          <label className={styles.check}>
            <input type="checkbox" checked={params.shift} onChange={(e) => set("shift", e.target.checked)} />
            Shift payoffs so the minimum is 0 (needed when a matrix has negatives)
          </label>
        </div>
      </section>
        </div>
      <section className={styles.right}>
        <div className={styles.lab}>Evolution</div>
        <div>
          <div className={styles.tools}>
            {runButton}
            {sim && sim.runs.length > 1 && (
              <div className={styles.runs}>
                {sim.runs.map((_, k) => (
                  <button 
                    key={k} 
                    className={`${styles.chip} ${k === sel ? styles.on : ""}`} 
                    onClick={() => { hovRef.current = null; setGen(null); setSel(k); }}
                  >
                    {k + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className={styles.canvas} onMouseMove={onMove} onMouseLeave={onLeave} role="img" aria-label="Stacked area chart of strategy proportions over generations" />
          <div className={styles.status}>
            {status}
            {dirty && <span className={styles.dirty}> Settings changed. Press Run simulation to update.</span>}
          </div>
          {sim && (
            <>
              <div className={styles.lgh}><span>Strategy</span><span /><span>Share</span><span>Mean</span></div>
              <div>
                {sim.labels.map((l, i) => (
                  <div key={i} className={styles.lg}>
                    <span><span className={styles.sw} style={{ background: COLORS[i] }} />{l}</span>
                    <span className={styles.bar}><i style={{ background: COLORS[i], width: `${(shown[i] ?? 0) * 100}%` }} /></span>
                    <span className={styles.v}>{((shown[i] ?? 0) * 100).toFixed(1)}%</span>
                    <span className={styles.mean}>{(sim.mean[i] * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
              <div className={styles.summary}>
                <div className={styles.sumLab}>What happened</div>
                {summarize(sim, sim.labels).map((s, i) => <p key={i}>{s}</p>)}
              </div>
            </>
          )}
          <div className={styles.note}>Hover the chart to read off the population at any generation.</div>
        </div>
      </section>
      </div>
  );
}
