import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.wrap}>
      <p className={styles.eyebrow}>404</p>
      <h1 className={styles.title}>This specimen isn&apos;t catalogued</h1>
      <p className={styles.body}>
        The page you&apos;re looking for doesn&apos;t exist — or the link
        that brought you here was hand-edited into something Queryverse
        doesn&apos;t recognize.
      </p>
      <div className={styles.links}>
        <Link href="/">Back to the Observatory</Link>
        <Link href="/glossary">Browse the glossary</Link>
        <Link href="/compare">See the comparison matrix</Link>
      </div>
    </div>
  );
}
