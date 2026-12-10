import Link from "next/link";
import styles from "./home.module.css";

export default function Home() {
  return (
    <main className={styles.home}>
      <header className={styles.header}>
        <h1 className={styles.title}>Postman API Clients</h1>
        <form action="/api/auth/logout" method="post">
          <button className={styles.logoutButton} type="submit">Log out</button>
        </form>
      </header>
      <div className={styles.cards}>
        <section className={styles.card} aria-labelledby="elite-title">
          <h2 id="elite-title">Elite Postman</h2>
          <div className={styles.links}>
            <Link href="/elite-postman">Elite Postman</Link>
            <Link href="/flights">FlightView API</Link>
            <Link href="/database_logs">View Database Logs</Link>
          </div>
        </section>
        <section className={styles.card} aria-labelledby="xyz-title">
          <h2 id="xyz-title">XYZCar Postman</h2>
          <div className={styles.links}>
            <Link href="/xyzcar-res-module">XYZCar Postman</Link>
            <span className={styles.disabled} aria-disabled="true">
              View Database Logs
            </span>
          </div>
        </section>
        <section className={styles.card} aria-labelledby="blinkride-title">
          <h2 id="blinkride-title">BlinkRide Postman</h2>
          <div className={styles.links}>
            <Link href="/blinkride/driver-native">BR Driver Native App</Link>
            <Link href="/blinkride/io-web-portal">BR IO Web Portal</Link>
            <Link href="/blinkride/customer-app">BR Customer App</Link>
            <span className={styles.disabled} aria-disabled="true">
              View Database Logs
            </span>
          </div>
        </section>
        <section className={styles.card} aria-labelledby="gft-title">
          <h2 id="gft-title">GFT Postman</h2>
          <div className={styles.links}>
            <Link href="/gft-postman">GFT Postman</Link>
            <Link href="/gft-postman/admin-app">GFT Admin App</Link>
            <Link href="/gft-postman/gateway-connector">GFT Gateway Connector</Link>
            <span className={styles.disabled} aria-disabled="true">
              View Database Logs
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
