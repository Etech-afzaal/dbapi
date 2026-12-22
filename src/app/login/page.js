"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.authenticated) {
        setError(result.message || "Those credentials weren’t recognized. Check them and try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("We couldn’t reach the sign-in service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <section className={styles.shell}>
        <div className={styles.formSide}>
          <div className={styles.formIntro}><h2>Sign in</h2><p>Enter your account details to continue.</p></div>
          <form className={styles.form} onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <div className={styles.inputWrap}><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2"/><path d="m3 5 7 5 7-5"/></svg><input id="email" name="email" type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div className={styles.passwordLabel}><label htmlFor="password">Password</label></div>
            <div className={styles.inputWrap}><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3.5" y="8" width="13" height="9" rx="2"/><path d="M6.5 8V6a3.5 3.5 0 1 1 7 0v2m-3.5 4v2"/></svg><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button className={styles.passwordToggle} type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}><svg viewBox="0 0 20 20" aria-hidden="true">{showPassword ? <><path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z"/><circle cx="10" cy="10" r="2"/><path d="m3 3 14 14"/></> : <><path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z"/><circle cx="10" cy="10" r="2"/></>}</svg></button></div>
            {error && <div className={styles.error} role="alert">{error}</div>}
            <button className={styles.submit} type="submit" disabled={busy}>{busy ? <><span className={styles.spinner} /> Signing you in…</> : <>Sign in <svg className={styles.submitIcon} viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10h13m-5-5 5 5-5 5"/></svg></>}</button>
          </form>
        </div>
      </section>
    </main>
  );
}
