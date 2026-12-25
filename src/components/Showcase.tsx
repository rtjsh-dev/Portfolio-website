"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import type { Slide } from "@/lib/slide";
import { titleSize } from "@/lib/title";
import { Slats } from "./Slats";

export type ShowcaseItem = {
  slug: string;
  title: string;
  kind: string;
  year: string;
  summary: string;
  live: string;
  source: string;
  imageAlt: string;
  slide: Slide;
};

/** Projects scroll past a billboard that turns to show the one being read. */
export function Showcase({ items }: { items: ShowcaseItem[] }) {
  const steps = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [slides] = useState(() => items.map((item) => item.slide));
  const current = items[active];

  useEffect(() => {
    if (!steps.current) return;
    const articles = [...steps.current.children];
    // A line across the screen, lower on phones where the billboard covers the top.
    const line = matchMedia("(min-width: 1024px)").matches ? "-50% 0px -50%" : "-68% 0px -32%";
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(articles.indexOf(entry.target));
      },
      { rootMargin: line },
    );
    articles.forEach((article) => reading.observe(article));
    return () => reading.disconnect();
  }, []);

  return (
    <div className="show">
      <div className="show-stage">
        <ViewTransition name={`shot-${current.slug}`} share="morph" default="none">
          <Link href={`/projects/${current.slug}`} tabIndex={-1} className="block">
            <Slats slides={slides} active={active} aspect={2} label={current.imageAlt} />
          </Link>
        </ViewTransition>
      </div>
      <div ref={steps} className="show-steps" style={titleSize(...items.map((item) => item.title))}>
        {items.map((item) => (
          <article key={item.slug} className="show-step title-column">
            <h3 className="section-title">
              <Link href={`/projects/${item.slug}`} className="hover:text-accent">
                {item.title}
              </Link>
            </h3>
            <p className="mt-5 max-w-sm">{item.summary}</p>
            <p className="mt-2 text-muted">
              {item.kind}, {item.year}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5">
              <Link href={`/projects/${item.slug}`} className="link py-2">
                How it works<span className="sr-only">: {item.title}</span>
              </Link>
              <a href={item.live} className="link py-2" rel="noopener">
                Live site<span className="sr-only">: {item.title}</span>
              </a>
              <a href={item.source} className="link py-2" rel="noopener">
                Source<span className="sr-only">: {item.title}</span>
              </a>
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
