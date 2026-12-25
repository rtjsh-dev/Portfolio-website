import type { CSSProperties } from "react";
import { site, type TimelineItem } from "@/content/site";

const vars = (v: Record<string, string>) => v as CSSProperties;

/** "2025-06" as 2025.42, so months can be placed along the timeline. */
const decimal = (date: string) => {
  const [year, month] = date.split("-").map(Number);
  return year + (month - 1) / 12;
};

/** The end of a month, so a role that ended in December fills that month. */
const end = (date: string) => decimal(date) + 1 / 12;

/** Roles drawn against the years, so the overlaps show. */
export function Roles({ items }: { items: TimelineItem[] }) {
  const now = decimal(site.updated);
  const first = Math.floor(Math.min(...items.map((item) => decimal(item.from))));
  const last = Math.max(now, ...items.map((item) => (item.to ? end(item.to) : now)));
  const percent = (years: number) => `${((years / (last - first)) * 100).toFixed(3)}%`;
  const years = Array.from({ length: Math.ceil(last - first) }, (_, i) => first + i);

  return (
    <div style={vars({ "--year": percent(1), "--now": percent(now - first) })}>
      <div className="grid-12 max-lg:hidden" aria-hidden="true">
        <div className="years lg:col-span-8! lg:col-start-5!">
          {years.map((year) => (
            <span key={year} style={vars({ "--at": percent(year - first) })}>
              {year}
            </span>
          ))}
        </div>
      </div>
      <ul>
        {items.map((item) => {
          const from = decimal(item.from);
          const to = item.to ? end(item.to) : now;
          return (
            <li key={item.title} className="grid-12 gap-y-4 pb-12 lg:pb-0">
              <div className="lg:col-span-4! lg:pb-12">
                <h3 className="item-title">{item.title}</h3>
                <p className="mt-1">
                  {item.org}, <span className="whitespace-nowrap">{item.period}</span>
                </p>
                {item.description && <p className="mt-2 max-w-md text-muted">{item.description}</p>}
              </div>
              <div
                className="span lg:col-span-8! lg:col-start-5!"
                style={vars({
                  "--from": percent(from - first),
                  "--for": percent(Math.min(to, now) - from),
                  "--left": percent(Math.max(to - now, 0)),
                })}
                aria-hidden="true"
              >
                <div className="span-bar" />
                {to > now && <div className="span-ahead" />}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
