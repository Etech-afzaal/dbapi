"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageShell from "../../PageShell";
import styles from "../page.module.css";

const LogDetailsPage = ({ params }) => {
  const [logData, setLogData] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("selectedLogDetails");

    if (saved) {
      const parsed = JSON.parse(saved);

      if (String(parsed.row?.[0]) === String(params.logId)) {
        setLogData(parsed);
      }
    }
  }, [params.logId]);

  const beautifyJson = (value) => {
    if (!value) return "-";

    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return String(value);
    }
  };

  const formatValue = (value, columnKey) => {
    if (value === null || value === undefined || value === "") return "-";

    if (columnKey === "PARAMS" || columnKey === "RESPONSE") {
      return beautifyJson(value);
    }

    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }

    return String(value);
  };

  if (!logData) {
    return (
      <PageShell title="Log Details" tagline="Full request and response for one log entry">
        <div className={styles.container}>
          <Link href="/database_logs">← Back to Logs</Link>
          <p>No log data found. Please go back and select a row again.</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={`Log Details #${params.logId}`} tagline="Full request and response for one log entry">
    <div className={styles.container}>
      <Link href="/database_logs">← Back to Logs</Link>

      <div className={styles.detailsGrid}>
        {logData.columns.map((column) => (
          <div key={column.key} className={styles.detailCard}>
            <strong>{column.label}</strong>
            <pre>{formatValue(logData.row[column.index], column.key)}</pre>
          </div>
        ))}
      </div>
    </div>
    </PageShell>
  );
};

export default LogDetailsPage;
