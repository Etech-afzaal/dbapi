"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteIcon from "./SiteIcon";
import styles from "./DashboardNav.module.css";

const eliteItems = [
  { href: "/elite-postman", label: "Elite Postman", icon: "box" },
  { href: "/flights", label: "FlightView API", icon: "plane" },
  { href: "/database_logs", label: "View Database Logs", icon: "database" },
];

const xyzItems = [
  { href: "/xyzcar-res-module", label: "XYZCar Postman", icon: "box" },
  { label: "View Database Logs", icon: "database" },
];

const blinkRideItems = [
  { href: "/blinkride/driver-native", label: "BR Driver Native App", icon: "phone" },
  { href: "/blinkride/io-web-portal", label: "BR IO Web Portal", icon: "monitor" },
  { href: "/blinkride/customer-app", label: "BR Customer App", icon: "people" },
];

const gftItems = [
  { href: "/gft-postman", label: "GFT Postman", icon: "box" },
  { href: "/gft-postman/admin-app", label: "GFT Admin App", icon: "phone" },
  { href: "/gft-postman/gateway-connector", label: "GFT Gateway Connector", icon: "plug" },
  { label: "View Database Logs", icon: "database" },
];

export default function DashboardNav() {
  const pathname = usePathname();
  const items = pathname.startsWith("/blinkride/")
    ? blinkRideItems
    : pathname.startsWith("/gft-postman")
      ? gftItems
    : pathname.startsWith("/xyzcar-")
      ? xyzItems
      : eliteItems;

  return (
    <nav className={styles.navigation} aria-label="Main navigation">
      {items.map(({ href, label, icon }) => {
        if (!href) {
          return (
            <span key={label} className={`${styles.link} ${styles.disabled}`} aria-disabled="true">
              <SiteIcon name={icon} />
              <span>{label}</span>
            </span>
          );
        }
        const active = pathname === href;
        return (
          <Link
            key={href}
            className={`${styles.link} ${active ? styles.active : ""}`}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            <SiteIcon name={icon} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
