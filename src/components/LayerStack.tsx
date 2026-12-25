import Image from "next/image";
import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";
import { Tilt } from "./Tilt";

const vars = (v: Record<string, number>) => v as CSSProperties;

/**
 * The project's layers as a 3D stack that scrolling pulls apart. With `labelled`,
 * wide screens tie each description to its slab and small ones list them below.
 */
export function LayerStack({
  project,
  sizes,
  labelled,
  priority,
}: {
  project: Project;
  sizes: string;
  labelled?: boolean;
  priority?: boolean;
}) {
  const { layers } = project;
  return (
    <div className={labelled ? "stack-labelled lg:pr-[19rem]" : ""}>
      <Tilt className="stack" style={vars({ "--n": layers.length })}>
        <div className="stack-floor">
          <div className="stack-scene">
            <div className="stack-shadow" />
            {layers.map((layer, i) => (
              <div
                key={layer.name}
                className={i === 0 ? "slab slab-top" : "slab"}
                style={vars({ "--i": layers.length - 1 - i })}
              >
                {i === 0 ? (
                  <Image src={project.image} alt={project.imageAlt} sizes={sizes} preload={priority} />
                ) : (
                  <span className="slab-name" aria-hidden="true">
                    {layer.name}
                  </span>
                )}
                {labelled && (
                  <span className="callout" aria-hidden="true">
                    <span>
                      <span className="layer-name">{layer.name}</span>
                      <span className="layer-detail">{layer.detail}</span>
                    </span>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </Tilt>
      {labelled && (
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:sr-only">
          {layers.map((layer) => (
            <li key={layer.name}>
              <span className="layer-name">{layer.name}</span>
              <span className="layer-detail">{layer.detail}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
