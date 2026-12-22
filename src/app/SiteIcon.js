const ICONS = {
  box: <path d="m12 2.5 8.5 4.75v9.5L12 21.5l-8.5-4.75v-9.5L12 2.5ZM3.5 7.25 12 12l8.5-4.75M12 12v9.5" />,
  plane: <path d="M20.7 3.3c-.9-.9-2.4-.7-3.3.2L14 7 5 5 3.5 6.5l7 4L7 14l-3-.5L2.5 15 6.5 17.5 9 21.5l1.5-1.5L10 17l3.5-3.5 4 7L19 19l-2-9 3.5-3.4c.9-.9 1.1-2.4.2-3.3Z" />,
  database: <><ellipse cx="12" cy="5.5" rx="8" ry="3" /><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 10c0 1.7 3.6 3 8 3s8-1.3 8-3M4 14.5c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  phone: <><rect x="6" y="2.5" width="12" height="19" rx="2" /><path d="M11 18h2" /></>,
  monitor: <><rect x="2.5" y="4" width="19" height="13" rx="1.5" /><path d="M12 17v3.5M8 20.5h8" /></>,
  people: <><circle cx="12" cy="9" r="3" /><path d="M6.5 20v-1.5a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4V20h-11Z" /><circle cx="5" cy="7" r="2" /><circle cx="19" cy="7" r="2" /><path d="M2 15v-.5A3 3 0 0 1 5 11.5h1M22 15v-.5a3 3 0 0 0-3-3h-1" /></>,
  plug: <path d="m13 5 6 6-2.5 2.5a4.24 4.24 0 0 1-6-6L13 5Zm2 2 3.5-3.5M17 9l3.5-3.5M10.5 13.5 3 21" />,
  chevron: <path d="m9 5 7 7-7 7" />,
};

// Page icons shared by the home page cards and the tabs. Names are the `icon` values
// in site-links.js; size, color and stroke come from the caller's CSS.
export default function SiteIcon({ name, className }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>;
}
