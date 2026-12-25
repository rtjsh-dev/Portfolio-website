import Link from "next/link";
import { nav, site, socials } from "@/content/site";

export function Footer() {
  return (
    <footer className="wrap mt-(--section) pb-28">
      <div className="grid-12 gap-y-6 border-t-2 border-ink pt-6">
        <p className="lg:col-span-4!">
          <strong>{site.name}</strong>
          <br />
          {site.role}, {site.place}
        </p>
        <ul className="-ml-2 flex flex-wrap lg:col-span-4! lg:ml-0">
          {nav.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="inline-flex min-h-11 items-center px-2 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="-ml-2 flex flex-wrap lg:col-span-4! lg:ml-0">
          {socials.map(({ label, href }) => (
            <li key={href}>
              <a href={href} rel="me noopener" className="inline-flex min-h-11 items-center px-2 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
