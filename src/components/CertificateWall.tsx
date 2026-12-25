"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import type { Slide } from "@/lib/slide";
import { PageTitle } from "./PageTitle";
import { Slats } from "./Slats";

type Item = { title: string; issuer: string; issued: string; link: string; slide: Slide };

/** The list on one side, and a billboard that turns to whichever certificate is chosen. */
export function CertificateWall({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  const [slides] = useState(() => items.map((item) => item.slide));
  const step = (by: number) => setActive((i) => (i + by + items.length) % items.length);
  const current = items[active];

  return (
    <div className="certificates grid-12 items-start gap-y-10">
      <div className="title-column lg:col-span-5!">
        <PageTitle>Certificates</PageTitle>
      </div>
      <div className="certificate lg:col-span-7! lg:col-start-6! lg:row-span-2 lg:row-start-1">
        <Slats
          slides={slides}
          active={active}
          aspect={1.415}
          fit="contain"
          label={`${current.title} certificate from ${current.issuer}, awarded to Rajesh Thapa`}
        />
        <div className="mt-4 flex items-center gap-5">
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => step(-1)} className="button w-13 px-0" aria-label="Previous certificate">
              <ArrowLeft className="size-5" />
            </button>
            <button type="button" onClick={() => step(1)} className="button w-13 px-0" aria-label="Next certificate">
              <ArrowRight className="size-5" />
            </button>
          </div>
          <p className="min-w-0 font-semibold" aria-live="polite">
            {current.title}
          </p>
        </div>
      </div>

      <div className="lg:col-span-4!">
        <p className="lead">Courses, workshops and one internship. Choose any of them to open the original.</p>
        <ul className="mt-8">
          {items.map((item, i) => (
            <li
              key={item.title}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
            >
              <a
                href={item.link}
                target="_blank"
                rel="noopener"
                data-active={i === active || undefined}
                className="block border-t border-rule py-4 transition-[padding,background-color] duration-200 data-active:border-accent data-active:bg-surface data-active:px-4"
              >
                <h2 className="item-title">{item.title}</h2>
                <p className="mt-1 text-muted">{[item.issuer, item.issued].filter(Boolean).join(", ")}</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
