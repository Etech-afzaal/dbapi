"use client";

import { usePathname } from "next/navigation";
import AppHeader from "./AppHeader";
import SiteMenu from "./SiteMenu";
import { findGroup } from "./site-links";
import styles from "./PageShell.module.css";

// Header and page frame for every page except the home and login pages.
export default function PageShell({ title, tagline, children }) {
  const clientId = findGroup(usePathname())?.id;

  return (
    <>
      <AppHeader title={title} tagline={tagline} inner clientId={clientId}>
        <SiteMenu />
      </AppHeader>
      <main className={styles.main}>{children}</main>
    </>
  );
}
