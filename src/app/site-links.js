// Every client and its pages. Used by the home page cards and the header menu.
// An entry without href has no page yet and is shown as disabled.
export const SITE_GROUPS = [
  {
    id: "elite",
    title: "Elite Postman",
    description: "Test ride bookings, VIP profiles and flight data.",
    links: [
      { href: "/elite-postman", label: "Elite Postman", icon: "box" },
      { href: "/flights", label: "FlightView API", icon: "plane" },
      { href: "/database_logs", label: "View Database Logs", icon: "database" },
    ],
  },
  {
    id: "xyzcar",
    title: "XYZCar Postman",
    description: "Test car reservations, profiles and access rights.",
    links: [
      { href: "/xyzcar-res-module", label: "XYZCar Postman", icon: "box" },
      { label: "View Database Logs", icon: "database" }, // no page yet
    ],
  },
  {
    id: "blinkride",
    title: "BlinkRide Postman",
    description: "Test trips, bids, driver and customer accounts.",
    links: [
      { href: "/blinkride/driver-native", label: "BR Driver Native App", icon: "phone" },
      { href: "/blinkride/io-web-portal", label: "BR IO Web Portal", icon: "monitor" },
      { href: "/blinkride/customer-app", label: "BR Customer App", icon: "people" },
      { label: "View Database Logs", icon: "database" }, // no page yet
    ],
  },
  {
    id: "gft",
    title: "GFT Postman",
    description: "Test gold orders, wallets, inventory and messages.",
    links: [
      { href: "/gft-postman", label: "GFT Postman", icon: "box" },
      { href: "/gft-postman/admin-app", label: "GFT Admin App", icon: "phone" },
      { href: "/gft-postman/gateway-connector", label: "GFT Gateway Connector", icon: "plug" },
      { label: "View Database Logs", icon: "database" }, // no page yet
    ],
  },
];

// The client a page belongs to; sub-pages such as /database_logs/12 count too.
export function findGroup(pathname) {
  return SITE_GROUPS.find((group) =>
    group.links.some(({ href }) => href && (pathname === href || pathname.startsWith(`${href}/`))),
  );
}
