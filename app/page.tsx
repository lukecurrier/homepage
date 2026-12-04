import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import styles from "./page.module.css";
import { profile, work, projects, education, type Entry } from "./portfolio-data";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], variable: "--font-serif" });

export const metadata: Metadata = { title: profile.name };

function Row({ entry }: { entry: Entry }) {
  return (
    <a
      className={styles.row}
      href={entry.href}
      target="blank"
      style={{ "--c": entry.color } as CSSProperties}
    >
      {entry.logo ? (
        <Image className={styles.logo} src={entry.logo} alt="" width={48} height={48} />
      ) : (
        <span className={styles.sq} aria-hidden="true" />
      )}
      <span>
        <b>{entry.title}</b>
        {entry.role && <i><span className={styles.co}> {entry.role}</span></i>}
        <span className={styles.line}>{entry.line}</span>
      </span>
      <span className={styles.dates}>{entry.dates}</span>
    </a>
  );
}

export default function Home() {
  return (
    <div className={`${sans.variable} ${serif.variable} ${styles.page}`}>
      <div className={styles.wrap}>
        <aside className={styles.aside}>
          <h1 className={styles.name}>{profile.name}</h1>
          <nav className={styles.links} aria-label="Contact">
            {profile.links.map((l) => (
              <a key={l.label} href={l.href} target="blank">
                {l.label}
              </a>
            ))}
          </nav>
        </aside>

        <main>
          <section className={styles.section}>
            <h2 className={styles.heading}>Work</h2>
            {work.map((e, i) => (
              <Row key={i} entry={e} />
            ))}
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>Projects</h2>
            {projects.map((e, i) => (
              <Row key={i} entry={e} />
            ))}
          </section>

          <section className={styles.section}>
            <h2 className={styles.heading}>Education</h2>
            <div className={styles.edu}>
              <b>{education.school}</b>
              <span>{education.detail}</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
