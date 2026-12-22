export default function Wave({ className }) {
  return (
    <svg className={className} viewBox="0 0 220 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 100C95 80 90 15 220 0v100Z" />
      <path d="M85 100C130 75 135 20 220 8v92Z" />
    </svg>
  );
}
