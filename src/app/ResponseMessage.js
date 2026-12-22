import styles from "./ResponseMessage.module.css";

// Outcome of the last request, shown beside the response status label.
// `result` is "success", "error" or "" (nothing to show).
export default function ResponseMessage({ result }) {
  return (
    <span className={`${styles.message} ${result ? styles[result] : ""}`} role="status">
      {result && (
        <>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={result === "success" ? "m4 10.5 4 4 8-9" : "m5 5 10 10M15 5 5 15"} />
          </svg>
          {result === "success" ? "API response received successfully." : "Request failed. See the response below."}
        </>
      )}
    </span>
  );
}
