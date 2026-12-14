import type { Metadata } from "next";
import Replicator from "./Replicator";
import styles from "./replicator.module.css";

export const metadata: Metadata = {
  title: "Replicator Dynamics",
  description: "Evolve strategies in classic games under replicator dynamics.",
};

export default function Page() {
  return (
    <main className={styles.root}>
      <Replicator />
    </main>
  );
}
