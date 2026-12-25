import { expertise } from "@/content/expertise";

/** Each technology's logo and name, in a ruled grid. */
export function Expertise() {
  return (
    <ul className="expertise">
      {expertise.map(({ name, logo }) => (
        <li key={name}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={logo} />
          </svg>
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}
