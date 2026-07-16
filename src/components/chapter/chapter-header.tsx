import styles from "./chapter-header.module.css";

interface ChapterHeaderProps {
  eyebrow: string;
  title: string;
  tagline: string;
  summary: string;
}

export function ChapterHeader({ eyebrow, title, tagline, summary }: ChapterHeaderProps) {
  return (
    <header className={styles.header}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.tagline}>{tagline}</p>
      <p className={styles.summary}>{summary}</p>
    </header>
  );
}
