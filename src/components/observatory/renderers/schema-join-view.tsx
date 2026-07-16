import { joinBook } from "@/lib/simulation/relational";
import styles from "./schema-join-view.module.css";

interface SchemaJoinViewProps {
  isbn: string;
}

const BOX_WIDTH = 168;
const BOX_HEIGHT = 64;

export function SchemaJoinView({ isbn }: SchemaJoinViewProps) {
  const joined = joinBook(isbn);
  if (!joined) {
    return <p>No book found for this ISBN.</p>;
  }

  const { book, authors, genres } = joined;
  const authorY = 24;
  const bookY = 160;
  const genreY = 296;
  const centerX = 260;

  return (
    <figure className={styles.figure}>
      <svg
        viewBox="0 0 520 360"
        role="img"
        aria-label={`Relational join diagram for "${book.title}"`}
        aria-describedby={`schema-desc-${isbn}`}
        className={styles.diagram}
      >
        <title id={`schema-title-${isbn}`}>
          Relational join diagram for &quot;{book.title}&quot;
        </title>
        <desc id={`schema-desc-${isbn}`}>
          The books table joins through book_authors to {authors.length} author
          {authors.length === 1 ? "" : "s"}, and through book_genres to {genres.length}{" "}
          genre{genres.length === 1 ? "" : "s"}.
        </desc>

        {authors.map((author, index) => {
          const x = 20 + index * (BOX_WIDTH + 20);
          return (
            <g key={author.id}>
              <line
                x1={x + BOX_WIDTH / 2}
                y1={authorY + BOX_HEIGHT}
                x2={centerX}
                y2={bookY}
                className={styles.edge}
              />
              <rect x={x} y={authorY} width={BOX_WIDTH} height={BOX_HEIGHT} className={styles.authorBox} />
              <text x={x + BOX_WIDTH / 2} y={authorY + 24} textAnchor="middle" className={styles.boxLabel}>
                authors
              </text>
              <text x={x + BOX_WIDTH / 2} y={authorY + 44} textAnchor="middle" className={styles.boxValue}>
                {author.name}
              </text>
            </g>
          );
        })}

        <rect x={centerX - BOX_WIDTH / 2} y={bookY} width={BOX_WIDTH} height={BOX_HEIGHT} className={styles.bookBox} />
        <text x={centerX} y={bookY + 24} textAnchor="middle" className={styles.boxLabel}>
          books
        </text>
        <text x={centerX} y={bookY + 44} textAnchor="middle" className={styles.boxValueStrong}>
          {book.title.length > 22 ? `${book.title.slice(0, 22)}…` : book.title}
        </text>

        {genres.map((genre, index) => {
          const x = 20 + index * (BOX_WIDTH + 20);
          return (
            <g key={genre.id}>
              <line x1={centerX} y1={bookY + BOX_HEIGHT} x2={x + BOX_WIDTH / 2} y2={genreY} className={styles.edge} />
              <rect x={x} y={genreY} width={BOX_WIDTH} height={BOX_HEIGHT} className={styles.genreBox} />
              <text x={x + BOX_WIDTH / 2} y={genreY + 24} textAnchor="middle" className={styles.boxLabel}>
                genres
              </text>
              <text x={x + BOX_WIDTH / 2} y={genreY + 44} textAnchor="middle" className={styles.boxValue}>
                {genre.name}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className={styles.caption}>
        <span className="visually-hidden">Text equivalent of the diagram: </span>
        &quot;{book.title}&quot; joins to author{authors.length === 1 ? "" : "s"}{" "}
        {authors.map((a) => a.name).join(", ")} and genre{genres.length === 1 ? "" : "s"}{" "}
        {genres.map((g) => g.name).join(", ")} through the book_authors and book_genres junction tables.
      </figcaption>

      <pre className={styles.code} tabIndex={0}>
        <code>{`SELECT b.title, a.name AS author, g.name AS genre
FROM books b
JOIN book_authors ba ON ba.isbn = b.isbn
JOIN authors a ON a.id = ba.author_id
JOIN book_genres bg ON bg.isbn = b.isbn
JOIN genres g ON g.id = bg.genre_id
WHERE b.isbn = '${isbn}';`}</code>
      </pre>
    </figure>
  );
}
