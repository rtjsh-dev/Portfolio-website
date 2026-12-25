import type { CSSProperties } from "react";
import { tools, work } from "@/content/site";

/** Tools and where each was used. Used in one place is set at 62% width, used in all of them at 125%. */
export function Tools() {
  const wide = (uses: number) => `${(62 + ((uses - 1) / (work.length - 1)) * 63).toFixed(1)}%`;
  return (
    <dl>
      {tools.map(({ name, usedIn }) => (
        <div key={name} className="tool grid-12 items-baseline gap-y-1">
          <dt className="tool-name md:col-span-7!" style={{ "--wide": wide(usedIn.length) } as CSSProperties}>
            {name}
          </dt>
          <dd className="text-muted md:col-span-5!">
            {work
              .filter(({ id }) => usedIn.includes(id))
              .map(({ label }) => label)
              .join(", ")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
