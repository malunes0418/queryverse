import type { DatabaseFamily } from "@/lib/content/types";
import {
  toDocument,
  toGraphNeighborhood,
  toKeyValueEntry,
  toWideColumnRows,
} from "@/lib/simulation/nosql-projections";
import { bookGenres } from "@/lib/scenarios/book-discovery";
import styles from "./nosql-switcher-view.module.css";

interface NosqlSwitcherViewProps {
  family: DatabaseFamily;
  isbn: string;
}

export function NosqlSwitcherView({ family, isbn }: NosqlSwitcherViewProps) {
  switch (family) {
    case "document":
      return <DocumentView isbn={isbn} />;
    case "key-value":
      return <KeyValueView isbn={isbn} />;
    case "wide-column":
      return <WideColumnView isbn={isbn} />;
    case "graph":
      return <GraphView isbn={isbn} />;
    default:
      return null;
  }
}

function DocumentView({ isbn }: { isbn: string }) {
  const doc = toDocument(isbn);
  if (!doc) return <p>No document found.</p>;
  return (
    <figure className={styles.figure}>
      <pre className={styles.jsonBlock} tabIndex={0}>
        <code>{JSON.stringify(doc, null, 2)}</code>
      </pre>
      <figcaption className={styles.caption}>
        One self-contained document holds the book, its authors, and its genres —
        everything a single read needs, with no join.
      </figcaption>
    </figure>
  );
}

function KeyValueView({ isbn }: { isbn: string }) {
  const genreId = bookGenres.find((row) => row.isbn === isbn)?.genreId;
  const entry = toKeyValueEntry(isbn);
  return (
    <figure className={styles.figure}>
      <svg viewBox="0 0 480 140" role="img" aria-labelledby={`kv-title-${isbn}`} className={styles.kvDiagram}>
        <title id={`kv-title-${isbn}`}>Key-value lookup diagram</title>
        <rect x={20} y={40} width={200} height={56} className={styles.keyBox} />
        <text x={120} y={62} textAnchor="middle" className={styles.boxLabel}>
          KEY
        </text>
        <text x={120} y={82} textAnchor="middle" className={styles.boxValue}>
          {entry?.key ?? `book:${isbn}`}
        </text>

        <path d="M225 68 L255 68" className={styles.arrow} markerEnd="url(#arrowhead)" />
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" className={styles.arrowHead} />
          </marker>
        </defs>

        <rect x={260} y={20} width={200} height={96} className={styles.valueBox} />
        <text x={360} y={44} textAnchor="middle" className={styles.boxLabel}>
          OPAQUE VALUE
        </text>
        <text x={360} y={68} textAnchor="middle" className={styles.boxValueSmall}>
          (no query language reaches inside)
        </text>
      </svg>
      <figcaption className={styles.caption}>
        Text equivalent: the key <code>{entry?.key ?? `book:${isbn}`}</code> maps to
        the opaque value <code>{entry?.value}</code>. The store cannot filter by
        genre {genreId ? `("${genreId}" here)` : ""} — that logic lives entirely in
        application code.
      </figcaption>
    </figure>
  );
}

function WideColumnView({ isbn }: { isbn: string }) {
  const genreId = bookGenres.find((row) => row.isbn === isbn)?.genreId ?? "ge-mystery";
  const rows = toWideColumnRows(genreId);
  return (
    <figure className={styles.figure}>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Wide-column rows, scrollable">
        <table className={styles.table}>
          <caption className={styles.tableCaption}>
            Partition <code>{genreId}</code>, rows clustered by rating (descending)
          </caption>
          <thead>
            <tr>
              <th scope="col">Clustering key</th>
              <th scope="col">title</th>
              <th scope="col">rating_avg</th>
              <th scope="col">published_year</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.clusteringKey}>
                <td>
                  <code>{row.clusteringKey}</code>
                </td>
                <td>{row.columns.title}</td>
                <td>{row.columns.rating_avg}</td>
                <td>{row.columns.published_year}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className={styles.caption}>
        The partition key ({genreId}) decides which node holds this data; the
        clustering key keeps rows pre-sorted so no separate sort step is needed.
      </figcaption>
    </figure>
  );
}

function GraphView({ isbn }: { isbn: string }) {
  const graph = toGraphNeighborhood(isbn);
  if (!graph) return <p>No graph neighborhood found.</p>;

  const bookNode = graph.nodes.find((n) => n.kind === "Book");
  const authorNodes = graph.nodes.filter((n) => n.kind === "Author");
  const genreNodes = graph.nodes.filter((n) => n.kind === "Genre");
  const centerX = 240;
  const centerY = 160;

  const authorPositions = authorNodes.map((node, index) => {
    const angle = Math.PI + (index + 1) * (Math.PI / (authorNodes.length + 1));
    return { node, x: centerX + Math.cos(angle) * 160, y: centerY + Math.sin(angle) * 120 };
  });
  const genrePositions = genreNodes.map((node, index) => {
    const angle = (index + 1) * (Math.PI / (genreNodes.length + 1));
    return { node, x: centerX + Math.cos(angle) * 160, y: centerY + Math.sin(angle) * 120 };
  });

  return (
    <figure className={styles.figure}>
      <svg
        viewBox="0 0 480 320"
        role="img"
        aria-labelledby={`graph-title-${isbn}`}
        aria-describedby={`graph-desc-${isbn}`}
        className={styles.graphDiagram}
      >
        <title id={`graph-title-${isbn}`}>Graph neighborhood for &quot;{bookNode?.label}&quot;</title>
        <desc id={`graph-desc-${isbn}`}>
          The book node connects via WROTE edges to {authorNodes.length} authors and via
          HAS_GENRE edges to {genreNodes.length} genres.
        </desc>

        {authorPositions.map(({ node, x, y }) => (
          <line key={`edge-${node.id}`} x1={centerX} y1={centerY} x2={x} y2={y} className={styles.wroteEdge} />
        ))}
        {genrePositions.map(({ node, x, y }) => (
          <line key={`edge-${node.id}`} x1={centerX} y1={centerY} x2={x} y2={y} className={styles.genreEdge} />
        ))}

        {authorPositions.map(({ node, x, y }) => (
          <g key={node.id}>
            <circle cx={x} cy={y} r={34} className={styles.authorNode} />
            <text x={x} y={y + 4} textAnchor="middle" className={styles.nodeLabel}>
              {node.label.split(" ")[0]}
            </text>
          </g>
        ))}
        {genrePositions.map(({ node, x, y }) => (
          <g key={node.id}>
            <circle cx={x} cy={y} r={30} className={styles.genreNode} />
            <text x={x} y={y + 4} textAnchor="middle" className={styles.nodeLabel}>
              {node.label}
            </text>
          </g>
        ))}

        <circle cx={centerX} cy={centerY} r={44} className={styles.bookNode} />
        <text x={centerX} y={centerY + 4} textAnchor="middle" className={styles.bookNodeLabel}>
          Book
        </text>
      </svg>
      <figcaption className={styles.caption}>
        Text equivalent: (Book)-[WROTE]-{"{"}
        {authorNodes.map((n) => n.label).join(", ")}
        {"}"}, (Book)-[HAS_GENRE]-{"{"}
        {genreNodes.map((n) => n.label).join(", ")}
        {"}"}. Every edge is a direct pointer the engine can follow without a scan.
      </figcaption>
    </figure>
  );
}
