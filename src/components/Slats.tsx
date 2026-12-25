"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Slide } from "@/lib/slide";

const third = (n: number) => ((n % 3) + 3) % 3;

/** "a 1x, b 2x" as a CSS image-set. */
const imageSet = ({ src, srcSet }: Slide) => {
  const parts = srcSet.split(", ").filter(Boolean);
  if (!parts.length) return `url("${src}")`;
  return `image-set(${parts.map((part) => part.replace(/^(\S+) (\S+)$/, 'url("$1") $2')).join(", ")})`;
};

/** Where one slat's strip of the picture sits, in widths of the whole billboard. */
function strip(slide: Slide, i: number, count: number, aspect: number, fit: "cover" | "contain"): CSSProperties {
  const ratio = slide.aspect / aspect;
  const scale = fit === "cover" ? Math.max(1, ratio) : Math.min(1, ratio);
  const size = (n: number) => `${(n * 100).toFixed(3)}cqi`;
  return {
    backgroundImage: imageSet(slide),
    backgroundSize: `${size(scale)} auto`,
    backgroundPosition: `${size((1 - scale) / 2 - i / count)} ${size((1 / aspect - scale / slide.aspect) / 2)}`,
  };
}

/**
 * A billboard of three-sided slats. Each slat only ever needs three pictures:
 * the one facing out, and the next one on whichever side it turns to.
 */
export function Slats({
  slides,
  active,
  aspect,
  label,
  fit = "cover",
  count = 12,
}: {
  slides: Slide[];
  active: number;
  aspect: number;
  label: string;
  fit?: "cover" | "contain";
  count?: number;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [{ turn, sides }, setBoard] = useState(() => ({ turn: 0, sides: [active, -1, -1] }));

  // Pictures load when the billboard is about to be seen.
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && (setNear(true), seen.disconnect()), {
      rootMargin: "60% 0px",
    });
    if (row.current) seen.observe(row.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    let stale = false;
    const show = () => {
      if (stale) return;
      setBoard((board) => {
        const showing = board.sides[third(board.turn)];
        if (showing === active) return board;
        const turn = board.turn + (active > showing ? 1 : -1);
        const sides = [...board.sides];
        sides[third(turn)] = active;
        return { turn, sides };
      });
    };
    // Turn once the next picture is ready, so an empty side never comes round.
    const picture = new Image();
    picture.srcset = slides[active].srcSet;
    picture.src = slides[active].src;
    picture.decode().then(show, show);
    return () => {
      stale = true;
    };
  }, [active, slides]);

  return (
    <div className="slats" role="img" aria-label={label}>
      <div ref={row} className="slats-row" style={{ "--n": count, "--aspect": aspect, "--turn": turn } as CSSProperties}>
        {near && (
          // The whole picture, laid behind the slats once they have settled, so no gaps show between them.
          <div
            key={turn}
            className="slats-back"
            style={strip(slides[sides[third(turn)]], 0, count, aspect, fit)}
          />
        )}
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="slat" style={{ "--i": i } as CSSProperties}>
            {sides.map((slide, k) => (
              <div
                key={k}
                className="slat-face"
                data-front={third(turn) === k || undefined}
                style={
                  { "--k": k, ...(near && slide >= 0 && strip(slides[slide], i, count, aspect, fit)) } as CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
