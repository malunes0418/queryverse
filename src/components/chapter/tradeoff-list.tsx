import type { Tradeoff } from "@/lib/content/types";
import styles from "./tradeoff-list.module.css";

interface TradeoffListProps {
  tradeoffs: Tradeoff[];
}

export function TradeoffList({ tradeoffs }: TradeoffListProps) {
  return (
    <dl className={styles.list}>
      {tradeoffs.map((tradeoff) => (
        <div key={tradeoff.id} className={styles.entry}>
          <dt className={styles.label}>{tradeoff.label}</dt>
          <dd className={styles.body}>
            <div className={styles.columns}>
              <div>
                <span className={styles.columnLabel}>Gains</span>
                <ul className={styles.itemList}>
                  {tradeoff.gains.map((gain) => (
                    <li key={gain}>{gain}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className={styles.columnLabel}>Costs</span>
                <ul className={styles.itemList}>
                  {tradeoff.costs.map((cost) => (
                    <li key={cost}>{cost}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className={styles.caveat}>
              <span className={styles.caveatLabel}>Caveat —</span> {tradeoff.caveat}
            </p>
          </dd>
        </div>
      ))}
    </dl>
  );
}
