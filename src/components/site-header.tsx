import Link from "next/link";
import styles from "./site-header.module.css";

const primaryNav = [
  { href: "/relational", label: "Relational" },
  { href: "/nosql", label: "NoSQL" },
  { href: "/vector", label: "Vector" },
  { href: "/compare", label: "Compare" },
  { href: "/playground", label: "Playground" },
  { href: "/glossary", label: "Glossary" },
] as const;

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.wordmark} aria-label="Queryverse home">
          <span className={styles.mark} aria-hidden="true">
            Q
          </span>
          <span>Queryverse</span>
        </Link>
        <nav aria-label="Primary" className={styles.nav}>
          <ul className={styles.navList}>
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
