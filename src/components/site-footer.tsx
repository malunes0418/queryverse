import Link from "next/link";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.colophon}>
          Queryverse is a static teaching atlas. Every simulation runs
          entirely in your browser against fixed, deterministic data — no
          live databases, accounts, or tracking.
        </p>
        <nav aria-label="Footer">
          <ul className={styles.links}>
            <li>
              <Link href="/glossary">Glossary</Link>
            </li>
            <li>
              <Link href="/compare">Sources &amp; citations</Link>
            </li>
            <li>
              <a href="https://github.com/malunes0418/queryverse">GitHub</a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
