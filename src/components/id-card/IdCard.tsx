"use client";

import { RotateCw } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import portrait from "@/assets/rajesh-thapa.webp";
import { site } from "@/content/site";
import type { IdCard as Engine } from "./engine";

/**
 * A 3D ID card hanging from the top of the page. It needs a positioned parent
 * marked `data-stage`. Without WebGL or JavaScript it is a flat card instead.
 */
export function IdCard({ qr }: { qr: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      try {
        const { createIdCard } = await import("./engine");
        const stage = canvas.current?.closest<HTMLElement>("[data-stage]");
        if (cancelled || !canvas.current || !slot.current || !stage) return;
        const made = await createIdCard(canvas.current, {
          slot: slot.current,
          stage,
          photo: portrait.src,
          qr,
        });
        if (cancelled) return made.destroy();
        engine.current = made;
        stage.dataset.stage = "ready";
      } catch {
        if (!cancelled) setFlat(true);
      }
    };
    start();
    return () => {
      cancelled = true;
      engine.current?.destroy();
      engine.current = null;
    };
  }, [qr]);

  return (
    <>
      <div className="card-place">
        <div ref={slot} className="card-slot">
          {flat && <FlatCard />}
          <noscript>
            <FlatCard />
          </noscript>
        </div>
        {!flat && (
          <button type="button" onClick={() => engine.current?.flip()} className="card-flip">
            <RotateCw className="size-5" aria-hidden="true" />
            <span>
              Flip<span className="sr-only"> the card</span>
            </span>
          </button>
        )}
      </div>
      {!flat && <canvas ref={canvas} className="card-canvas" aria-hidden="true" />}
    </>
  );
}

function FlatCard() {
  return (
    <div className="card-flat">
      <Image src={portrait} alt={`${site.name} in a dark suit and white shirt`} sizes="320px" />
      <p className="item-title">{site.name}</p>
      <p>{site.role}</p>
    </div>
  );
}
