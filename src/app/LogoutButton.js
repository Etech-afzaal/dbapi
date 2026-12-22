"use client";

import { useRef, useState } from "react";
import styles from "./LogoutButton.module.css";

export default function LogoutButton({ className }) {
  const dialogRef = useRef(null);
  const [busy, setBusy] = useState(false);

  function openDialog() {
    setBusy(false);
    dialogRef.current.showModal();
  }

  function closeDialog() {
    dialogRef.current.close();
  }

  return (
    <>
      <button className={className} type="button" aria-haspopup="dialog" onClick={openDialog}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7M9 12h12m-4-4 4 4-4 4"/></svg>
        Log out
      </button>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="logout-title"
        aria-describedby="logout-message"
        onClick={(event) => { if (event.target === event.currentTarget) closeDialog(); }}
      >
        <form className={styles.content} action="/api/auth/logout" method="post" onSubmit={() => setBusy(true)}>
          <h2 id="logout-title">Log out?</h2>
          <p id="logout-message">You will need to sign in again to use the Postman clients.</p>
          <div className={styles.actions}>
            <button className={styles.cancel} type="button" onClick={closeDialog}>Cancel</button>
            <button className={styles.confirm} type="submit" disabled={busy}>{busy ? "Logging out…" : "Log out"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
