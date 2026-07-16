import styles from "./hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-label="Introduction">
      <p className={styles.kicker}>An interactive atlas of databases</p>
      <h1 className={styles.title}>
        One book.
        <br />
        Six ways to store it.
      </h1>
      <p className={styles.thesis}>
        Every database claim you&apos;ve read — &quot;NoSQL scales better,&quot;
        &quot;SQL can&apos;t do X,&quot; &quot;just use a vector database&quot; — depends
        entirely on the shape of your workload. Queryverse runs the same small
        book-discovery catalog through relational, document, key-value,
        wide-column, graph, and vector models so you can watch the trade-offs
        happen, not just read about them.
      </p>
      <div className={styles.ctaRow}>
        <a href="#observatory" className={styles.primaryCta}>
          Open the Observatory ↓
        </a>
        <a href="#scenario-chooser" className={styles.secondaryCta}>
          Or start from a real workload
        </a>
      </div>
    </section>
  );
}
