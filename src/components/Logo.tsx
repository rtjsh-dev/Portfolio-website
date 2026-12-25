/** The R from the site icon, in the current text colour. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="108 105 297 312" fill="currentColor" className={className} aria-hidden="true">
      <path d="M108 105H316A89 89 0 0 1 316 283H294.5C311 325 349 345.5 405 346V417C291 417 215 345 215 240V212H316A17.5 17.5 0 0 0 316 177H179V325H108Z" />
    </svg>
  );
}
