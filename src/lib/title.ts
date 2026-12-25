import type { CSSProperties } from "react";

/** Lengths the stylesheet needs to size titles so they fit, down to the longest word, which can't wrap. */
export const titleSize = (...titles: string[]) =>
  ({
    "--len": Math.max(...titles.map((title) => title.length)),
    "--word": Math.max(...titles.flatMap((title) => title.split(" ")).map((word) => word.length)),
  }) as CSSProperties;
