import type { Metadata } from "next";
import { Provenance } from "../_shared/Provenance";
import { Hero } from "./Hero";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Mood 2: The Date. Meridian",
};

export default function Page() {
  return (
    <main className={styles.page}>
      <Hero />
      <Provenance mood={2} />
    </main>
  );
}
