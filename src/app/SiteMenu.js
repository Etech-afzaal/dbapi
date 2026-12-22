"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE_GROUPS } from "./site-links";
import styles from "./SiteMenu.module.css";

export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event) {
      if (!menuRef.current.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.menu} ref={menuRef}>
      <button
        ref={buttonRef}
        className={styles.toggle}
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>
      <nav id="site-menu" className={styles.panel} aria-label="All pages" hidden={!open}>
        <ul className={styles.groups}>
          {SITE_GROUPS.map((group) => (
            <li key={group.id} className={styles[group.id]}>
              <span className={styles.groupTitle} id={`menu-${group.id}`}>{group.title}</span>
              <ul className={styles.pages} aria-labelledby={`menu-${group.id}`}>
                {group.links.map(({ href, label }) => (
                  <li key={label}>
                    {href ? (
                      <Link
                        className={styles.link}
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                        onClick={() => setOpen(false)}
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className={`${styles.link} ${styles.disabled}`} aria-disabled="true">{label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
