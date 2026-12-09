'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './WaterWheel.module.css';

export type WheelItem = { name: string; href: string; img: string };

const MIN_CARDS = 14; // tile short lists so the wheel always closes into a full circle
const GAP = 16; // px between neighbouring cards at their inner edge
const OFFSET = 0.62; // where the front card sits across the viewport (0 to 1)
const AUTO_SPEED = 2.5; // deg/sec the wheel drifts on its own (positive = scrolling down)
const RELAX = 3.2; // how quickly a user flick settles back to the drift (higher = sooner)
const TILT_MIN = 2; // each hover turns the card's frame by a random angle of TILT_MIN to TILT_MAX degrees,
const TILT_MAX = 5; // clockwise or counter-clockwise at random
const FADE = 0.08; // how much cards dim per card-width from the front (0 = no dimming)
const MIN_OPACITY = 0.7; // dimming never goes below this
const DEG = 180 / Math.PI;

const wrap = (a: number) => ((((a % 360) + 540) % 360) - 180); // shortest signed angle

type Props = {
  items: WheelItem[];
  /** false: cards turn with the wheel like paddles. true: they stay upright like Ferris wheel cabins. */
  upright?: boolean;
};

export default function WaterWheel({ items, upright = false }: Props) {
  const list = useMemo(() => {
    if (!items.length) return [];
    let out = items;
    while (out.length < MIN_CARDS) out = [...out, ...items];
    return out;
  }, [items]);
  const n = list.length;
  const step = 360 / n;

  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Animation state lives in a ref so the rAF loop never causes a React render.
  const s = useRef({
    angle: 0,
    vel: 0, // deg/sec
    dragging: false,
    moved: 0,
    lastY: 0,
    lastT: 0,
    active: 0,
    hovered: -1,
    hover: 0, // 0..1, eased; how much the drift is paused
    tilts: [] as number[], // current eased tilt of each card, in degrees
    tiltGoal: 0, // random tilt chosen for the card currently hovered
    R: 0,
    cx: 0,
    cy: 0,
  });
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(-1);

  const setHover = useCallback((i: number) => {
    const st = s.current;
    // A fresh random tilt each time a card is hovered (not re-rolled by focus on the same card).
    if (i >= 0 && st.hovered !== i) {
      const size = TILT_MIN + Math.random() * (TILT_MAX - TILT_MIN);
      st.tiltGoal = Math.random() < 0.5 ? -size : size;
    }
    st.hovered = i;
    setHovered(i);
  }, []);

  useEffect(() => {
    if (!n) return;
    const stage = stageRef.current!;
    const ring = ringRef.current!;
    const st = s.current;
    const maxVel = step * 18;
    const auto = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : AUTO_SPEED;
    st.tilts = Array(n).fill(0);

    const layout = () => {
      const W = Math.max(150, Math.min(innerWidth * 0.4, innerHeight * 0.5, 440));
      const H = W * 0.8; // landscape 5:4
      // Radius chosen so the cards' inner edges clear each other (they are paddles, not tangent tiles).
      st.R = ((H + GAP) * n) / (2 * Math.PI) + W / 2;
      // Wheel centre sits off-screen to the left; the rim arcs through the viewport.
      st.cx = innerWidth * (innerWidth < 700 ? 0.5 : OFFSET) - st.R;
      st.cy = innerHeight / 2;
      stage.style.setProperty('--w', `${W}px`);
      if (!upright) {
        cardRefs.current.forEach((c, i) => {
          if (c) c.style.transform = `rotate(${i * step}deg) translateX(${st.R}px) rotate(${st.tilts[i]}deg)`;
        });
      }
      stage.dataset.ready = '1';
    };
    layout();

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // Hovering a card eases the drift to a stop so it is easy to click.
      st.hover += ((st.hovered >= 0 ? 1 : 0) - st.hover) * (1 - Math.exp(-dt * 7));

      if (!st.dragging) {
        // Whatever speed the user left us at relaxes smoothly back to the drift.
        // A flick upward goes negative, slows through zero, then resumes downward.
        const cruise = auto * (1 - st.hover);
        st.vel += (cruise - st.vel) * (1 - Math.exp(-dt * RELAX));
        st.angle += st.vel * dt;
      }

      ring.style.transform = `translate(${st.cx}px, ${st.cy}px) rotate(${-st.angle}deg)`;

      let best = 0;
      let bd = 999;
      cardRefs.current.forEach((c, i) => {
        if (!c) return;
        const d = Math.abs(wrap(i * step - st.angle));
        c.style.opacity = String(Math.max(MIN_OPACITY, 1 - (d / step) * FADE));

        // The hovered card's frame eases into a small tilt about its own centre.
        const goal = i === st.hovered ? st.tiltGoal : 0;
        const prev = st.tilts[i];
        let tilt = prev + (goal - prev) * (1 - Math.exp(-dt * 10));
        if (Math.abs(goal - tilt) < 0.01) tilt = goal;
        st.tilts[i] = tilt;

        if (upright) {
          c.style.transform = `rotate(${i * step}deg) translateX(${st.R}px) rotate(${st.angle - i * step + tilt}deg)`;
        } else if (tilt !== prev) {
          c.style.transform = `rotate(${i * step}deg) translateX(${st.R}px) rotate(${tilt}deg)`;
        }
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best !== st.active) {
        st.active = best;
        setActive(best);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Scrolling down moves the rim upward, so the angle increases.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      st.vel = Math.max(-maxVel, Math.min(maxVel, st.vel + d * step * 0.0324));
    };
    const onDown = (e: PointerEvent) => {
      st.dragging = true;
      st.moved = 0;
      st.lastY = e.clientY;
      st.lastT = e.timeStamp;
      st.vel = 0;
      stage.classList.add(styles.drag);
    };
    const onMove = (e: PointerEvent) => {
      if (!st.dragging) return;
      const dy = e.clientY - st.lastY;
      const dts = Math.max((e.timeStamp - st.lastT) / 1000, 0.008);
      st.lastY = e.clientY;
      st.lastT = e.timeStamp;
      st.moved += Math.abs(dy);
      const da = (-dy / st.R) * DEG; // the rim follows the finger 1:1
      st.angle += da;
      st.vel = Math.max(-maxVel, Math.min(maxVel, st.vel * 0.6 + (da / dts) * 0.4));
    };
    const onUp = (e: PointerEvent) => {
      if (!st.dragging) return;
      st.dragging = false;
      stage.classList.remove(styles.drag);
      if (e.timeStamp - st.lastT > 80) st.vel = 0; // held still before releasing: no fling
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') st.vel += step * 3.5;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') st.vel -= step * 3.5;
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    addEventListener('keydown', onKey);
    addEventListener('resize', layout);

    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      removeEventListener('keydown', onKey);
      removeEventListener('resize', layout);
    };
  }, [n, step, upright]);

  if (!n) return null;

  const shown = hovered >= 0 ? hovered : active;
  const base = shown % items.length;

  return (
    <>
      <div ref={stageRef} className={styles.stage}>
        <div ref={ringRef} className={styles.ring}>
          {list.map((it, i) => (
            <Link
              key={`${it.href}-${i}`}
              href={it.href}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={styles.card}
              draggable={false}
              aria-label={it.name}
              // Every card is a real link; only a drag cancels the click.
              onClick={(e) => {
                if (s.current.moved > 6) e.preventDefault();
              }}
              onPointerEnter={(e) => e.pointerType !== 'touch' && setHover(i)}
              onPointerLeave={() => setHover(-1)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(-1)}
            >
              <Image src={it.img} alt={it.name} fill sizes="440px" draggable={false} priority={i < 3} />
            </Link>
          ))}
        </div>
      </div>
      <div className={styles.caption} aria-live="polite">
        <b>{list[shown]?.name}</b>
        <small>
          {base + 1} of {items.length}
        </small>
      </div>
    </>
  );
}
