import Image from "next/image";
import Link from "next/link";
import AppHeader from "./AppHeader";
import LogoutButton from "./LogoutButton";
import SiteIcon from "./SiteIcon";
import Wave from "./Wave";
import { figtree } from "./fonts";
import blinkrideLogo from "./logos/blinkride.png";
import eliteLogo from "./logos/elite-blue.png";
import gftLogo from "./logos/gft-lime.png";
import xyzcarLogo from "./logos/xyzcar-full-dark.png";
import xyzcarMark from "./logos/xyzcar.png";
import { SITE_GROUPS } from "./site-links";
import styles from "./home.module.css";

// Dark or colored versions, since the cards are light.
const LOGOS = {
  elite: eliteLogo,
  xyzcar: xyzcarLogo,
  blinkride: blinkrideLogo,
  gft: gftLogo,
};

export default function Home() {
  return (
    <div className={`${styles.home} ${figtree.className}`}>
      <AppHeader
        title="AZS Postman Client"
        tagline="Send test requests to the Elite, XYZCar, BlinkRide and GFT APIs."
      >
        <LogoutButton className={styles.logoutButton} />
      </AppHeader>
      <main className={styles.cards}>
        {SITE_GROUPS.map((card) => (
          <section key={card.id} className={`${styles.card} ${styles[card.id]}`} aria-labelledby={`${card.id}-title`}>
            <div className={styles.cardHeader}>
              <Wave className={styles.wave} />
              <Image className={styles.cardIcon} src={LOGOS[card.id]} alt="" unoptimized priority />
              {card.id === "xyzcar" && (
                <Image className={`${styles.cardIcon} ${styles.cardMark}`} src={xyzcarMark} alt="" unoptimized priority />
              )}
              <div className={styles.cardHeading}>
                <h2 id={`${card.id}-title`}>{card.title}</h2>
                <p>{card.description}</p>
              </div>
            </div>
            <div className={styles.links}>
              {card.links.map(({ href, label, icon }) =>
                href ? (
                  <Link key={label} className={styles.link} href={href}>
                    <SiteIcon name={icon} className={styles.icon} />
                    <span>{label}</span>
                    <SiteIcon name="chevron" className={`${styles.icon} ${styles.chevron}`} />
                  </Link>
                ) : (
                  <span key={label} className={`${styles.link} ${styles.disabled}`} aria-disabled="true">
                    <SiteIcon name={icon} className={styles.icon} />
                    <span>{label}</span>
                  </span>
                ),
              )}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
