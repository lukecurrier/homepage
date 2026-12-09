'use client';

import { useEffect, useState } from 'react';
import styles from './TypewriterName.module.css';

type Props = {
  text: string;
  /** CSS variable names such as "--font-serif". Each must be defined on <html> (see fonts.ts). */
  fonts: string[];
  /** Milliseconds the finished name stays on screen before it is deleted. */
  hold?: number;
  className?: string;
};

const TYPE_MIN = 60; // ms between typed characters (random between min and max)
const TYPE_MAX = 130;
const REPEAT_DELAY = 420; // ms between the first backspace and the key starting to repeat
const REPEAT_RATE = 50; // ms per character once the key is repeating
const EMPTY_PAUSE = 500; // ms the empty line blinks before the next font starts typing

export default function TypewriterName({ text, fonts, hold = 3000, className }: Props) {
  const [count, setCount] = useState(0); // characters currently shown
  const [font, setFont] = useState(fonts[0]);
  const [busy, setBusy] = useState(false); // true while typing or deleting: the cursor stays solid

  useEffect(() => {
    // Reduced motion: show the whole name, no typing, no blinking.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(text.length);
      return;
    }

    let dead = false;
    const timers = new Set<number>();
    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          res();
        }, ms);
        timers.add(id);
      });
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = (not?: string) => {
      const pool = fonts.filter((f) => f !== not);
      return pool[Math.floor(Math.random() * pool.length)] ?? fonts[0];
    };
    // Make sure the font file is in before typing starts, so letters never swap mid-word.
    const ready = async (v: string) => {
      const family = getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      if (!family) return;
      await Promise.race([document.fonts.load(`500 44px ${family}`).catch(() => {}), sleep(1500)]);
    };

    (async () => {
      setCount(0);
      let current = pick();
      while (!dead) {
        await ready(current);
        if (dead) return;
        setFont(current);
        await sleep(300);

        // type
        setBusy(true);
        for (let i = 1; i <= text.length; i++) {
          if (dead) return;
          setCount(i);
          await sleep(rand(TYPE_MIN, TYPE_MAX));
        }
        setBusy(false);
        await sleep(hold);
        if (dead) return;

        // hold backspace: one deletion, a beat, then the key repeats
        setBusy(true);
        for (let i = text.length - 1; i >= 0; i--) {
          if (dead) return;
          setCount(i);
          await sleep(i === text.length - 1 ? REPEAT_DELAY : REPEAT_RATE);
        }
        setBusy(false);
        await sleep(EMPTY_PAUSE);
        current = pick(current);
      }
    })();

    return () => {
      dead = true;
      timers.forEach((id) => clearTimeout(id));
    };
  }, [text, fonts, hold]);

  return (
    <h2 className={className}>
      {/* Real text for screen readers, search engines and copy/paste. */}
      <span className={styles.sr}>{text}</span>
      <span className={styles.heading} aria-hidden="true" style={{ fontFamily: `var(${font}), serif` }}>
        {text.slice(0, count)}
        <span className={`${styles.cursor} ${busy ? styles.solid : ''}`} />
      </span>
    </h2>
  );
}
