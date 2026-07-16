"use client";

import { useEffect } from "react";
import Link from "next/link";
import styles from "./not-found.module.css";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={styles.wrap}>
      <p className={styles.eyebrow}>Error</p>
      <h1 className={styles.title}>Something in the Observatory broke</h1>
      <p className={styles.body}>
        This is a static, client-side simulation — an error here is a bug in
        Queryverse, not a sign of a live database going down. Try again, or
        head back to the home page.
      </p>
      <div className={styles.links}>
        <button type="button" onClick={reset}>
          Try again
        </button>
        <Link href="/">Back to the Observatory</Link>
      </div>
    </div>
  );
}
