import Image from "next/image";
import Link from "next/link";
import Wave from "./Wave";
import { figtree } from "./fonts";
import blinkrideLogo from "./logos/blinkride.png";
import eliteLogo from "./logos/elite.png";
import gftLogo from "./logos/gft-lime.png";
import techHorizonLogo from "./logos/techhorizon.svg";
import techHorizonMark from "./logos/techhorizon-mark.svg";
import xyzcarLogo from "./logos/xyzcar-full.png";
import xyzcarMark from "./logos/xyzcar.png";
import styles from "./AppHeader.module.css";

// Shown straight on the dark header, without the color tile of the home page cards.
const CLIENT_LOGOS = {
  elite: eliteLogo,
  xyzcar: xyzcarLogo,
  blinkride: blinkrideLogo,
  gft: gftLogo,
};

// Shared page header. `children` is the control on the right (logout or menu).
// Inner pages pass `inner` (the logo links to the home page) and `clientId` (show
// that client's logo instead of TechHorizon).
export default function AppHeader({ title, tagline, inner = false, clientId, children }) {
  const logo = clientId ? (
    <>
      <Image className={`${styles.clientLogo} ${styles[clientId] || ""}`} src={CLIENT_LOGOS[clientId]} alt="" unoptimized priority />
      {clientId === "xyzcar" && (
        <Image className={`${styles.clientLogo} ${styles.xyzcarMark}`} src={xyzcarMark} alt="" unoptimized priority />
      )}
    </>
  ) : (
    <>
      <Image className={styles.brandLogo} src={techHorizonLogo} alt="TechHorizon" unoptimized priority />
      <Image className={styles.brandMark} src={techHorizonMark} alt="TechHorizon" unoptimized priority />
    </>
  );

  return (
    <header className={`${styles.header} ${figtree.className}`}>
      <Wave className={styles.wave} />
      <div className={styles.inner}>
        <div className={styles.brand}>
          {inner ? (
            <Link className={styles.homeLink} href="/" aria-label="Go to home page" title="Go to home page">
              {logo}
            </Link>
          ) : logo}
        </div>
        <div className={styles.heading}>
          <h1>{title}</h1>
          <p>{tagline}</p>
        </div>
        <div className={styles.control}>{children}</div>
      </div>
    </header>
  );
}
