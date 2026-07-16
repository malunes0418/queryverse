import {
  approximateKnn,
  bookVectors,
  embedBook,
  embedQueryText,
  exactKnn,
  projectToPlane,
} from "@/lib/simulation/vector";
import { books } from "@/lib/scenarios/book-discovery";
import styles from "./vector-similarity-field.module.css";

interface VectorSimilarityFieldProps {
  isbn: string;
  queryText: string;
  probeClusters: number;
}

const VIEW_SIZE = 340;
const CENTER = VIEW_SIZE / 2;
const SCALE = 120;

export function VectorSimilarityField({ isbn, queryText, probeClusters }: VectorSimilarityFieldProps) {
  const trimmed = queryText.trim();
  const queryVector = trimmed.length > 0 ? embedQueryText(trimmed) : embedBook(isbn);
  const exact = exactKnn(queryVector, bookVectors, 5);
  const approx = approximateKnn(queryVector, bookVectors, 5, probeClusters);
  const approxIsbns = new Set(approx.matches.map((m) => m.isbn));
  const queryPoint = projectToPlane(queryVector);

  const titleById = new Map(books.map((b) => [b.isbn, b.title] as const));

  return (
    <div className={styles.wrap}>
      <figure className={styles.figure}>
        <svg
          viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
          role="img"
          aria-labelledby="vector-field-title"
          aria-describedby="vector-field-desc"
          className={styles.diagram}
        >
          <title id="vector-field-title">Vector similarity field</title>
          <desc id="vector-field-desc">
            A 2D projection of every book&apos;s embedding, with the current query
            marked. The full ranked list appears as text below the diagram.
          </desc>

          <circle cx={CENTER} cy={CENTER} r={SCALE} className={styles.guideCircle} />
          <line x1={20} y1={CENTER} x2={VIEW_SIZE - 20} y2={CENTER} className={styles.guideLine} />
          <line x1={CENTER} y1={20} x2={CENTER} y2={VIEW_SIZE - 20} className={styles.guideLine} />

          {books.map((book) => {
            const vector = bookVectors.get(book.isbn);
            if (!vector) return null;
            const point = projectToPlane(vector);
            const cx = CENTER + point.x * SCALE;
            const cy = CENTER + point.y * SCALE;
            const isTopMatch = exact.slice(0, 3).some((m) => m.isbn === book.isbn);
            const wasProbed = approxIsbns.has(book.isbn);
            return (
              <g key={book.isbn}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isTopMatch ? 8 : 5}
                  className={isTopMatch ? styles.pointTop : wasProbed ? styles.pointProbed : styles.pointDim}
                />
              </g>
            );
          })}

          <circle
            cx={CENTER + queryPoint.x * SCALE}
            cy={CENTER + queryPoint.y * SCALE}
            r={10}
            className={styles.queryPoint}
          />
          <text
            x={CENTER + queryPoint.x * SCALE}
            y={CENTER + queryPoint.y * SCALE - 16}
            textAnchor="middle"
            className={styles.queryLabel}
          >
            query
          </text>
        </svg>
        <figcaption className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDotTop} aria-hidden="true" /> top-3 exact match
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDotProbed} aria-hidden="true" /> visited by ANN probe
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDotQuery} aria-hidden="true" /> query position
          </span>
        </figcaption>
      </figure>

      <div className={styles.results}>
        <h4 className={styles.resultsHeading}>Exact k-NN (all {books.length} compared)</h4>
        <ol className={styles.resultsList}>
          {exact.map((match) => (
            <li key={match.isbn}>
              {titleById.get(match.isbn)}{" "}
              <span className={styles.score}>cos={match.score.toFixed(3)}</span>
            </li>
          ))}
        </ol>

        <h4 className={styles.resultsHeading}>
          Approximate (probed {approx.visitedCount} of {approx.totalCount})
        </h4>
        <ol className={styles.resultsList}>
          {approx.matches.map((match) => (
            <li key={match.isbn}>
              {titleById.get(match.isbn)}{" "}
              <span className={styles.score}>cos={match.score.toFixed(3)}</span>
            </li>
          ))}
        </ol>
        {approx.matches[0]?.isbn !== exact[0]?.isbn ? (
          <p className={styles.recallNote} role="status">
            Recall note: with only {probeClusters} cluster{probeClusters === 1 ? "" : "s"} probed, the
            approximate search missed the true nearest neighbor.
          </p>
        ) : null}
      </div>
    </div>
  );
}
