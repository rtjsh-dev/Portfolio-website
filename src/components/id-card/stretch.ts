/** The leftmost edge of the card between two heights, in pixels, or Infinity when it isn't there. */
export type Edge = (top: number, bottom: number) => number;

const STOPS = [62, 75, 87.5, 100, 112.5, 125];
const GAP = 28;

/**
 * Lets the card push the name around. Each line marked `data-stretch` is set as
 * wide as the space beside the card allows: it gives way at once and springs back
 * when there is room. Lines that aren't blocks, as on phones, are left alone. Returns a function to call on every frame, which says
 * whether anything is still moving.
 */
export function createStretch(stage: HTMLElement) {
  const lines = [...stage.querySelectorAll<HTMLElement>("[data-stretch]")].map((el) => ({
    el,
    /** Width at each stop, as a multiple of the font size. */
    widths: [] as number[],
    left: 0,
    top: 0,
    bottom: 0,
    room: 0,
    size: 1,
    width: 0,
    speed: 0,
    set: 0,
  }));

  const at = (widths: number[], width: number) => {
    let i = 1;
    while (i < STOPS.length - 1 && widths[i] < width) i++;
    const t = (width - widths[i - 1]) / (widths[i] - widths[i - 1]);
    return STOPS[i - 1] + Math.min(1, Math.max(0, t)) * (STOPS[i] - STOPS[i - 1]);
  };

  /** Read positions. Call when the page changes size or the font arrives. */
  function measure() {
    const box = stage.getBoundingClientRect();
    const button = stage.querySelector(".card-flip")?.getBoundingClientRect();
    for (const line of lines) {
      const { el } = line;
      if (getComputedStyle(el).display !== "block") {
        el.style.removeProperty("font-stretch");
        el.style.removeProperty("--squash");
        line.widths = [];
        line.width = line.set = line.speed = 0;
        continue;
      }
      line.size = parseFloat(getComputedStyle(el).fontSize);
      if (!line.widths.length) {
        const before = el.style.fontStretch;
        line.widths = STOPS.map((stop) => {
          el.style.fontStretch = `${stop}%`;
          return el.getBoundingClientRect().width / line.size;
        });
        el.style.fontStretch = before;
      }
      const at = el.getBoundingClientRect();
      const row = el.closest(".wrap")!;
      const style = getComputedStyle(row);
      line.left = at.left - box.left;
      // Capitals and the round of the letters, without the empty space above and below.
      line.top = at.top - box.top + at.height * 0.1;
      line.bottom = at.bottom - box.top;
      let end = row.getBoundingClientRect().right - parseFloat(style.paddingRight);
      // The button under the card stays put, so a line beside it stops there.
      if (button && button.top < at.bottom && button.bottom > at.top && button.left > at.left) {
        end = Math.min(end, button.left);
      }
      line.room = end - at.left;
      line.width ||= at.width;
    }
  }

  function frame(edge: Edge, dt: number, instant: boolean) {
    let moving = false;
    for (const line of lines) {
      const { widths, size } = line;
      if (!widths.length) continue;
      const least = widths[0] * size;
      const most = Math.max(least, Math.min(widths[widths.length - 1] * size, line.room));
      const free = Math.min(most, edge(line.top, line.bottom) - GAP - line.left);
      const target = Math.max(least, free);
      if (instant || line.width > target) {
        // Pushed: nothing to spring against, so keep up with the card.
        line.speed = instant ? 0 : Math.min(0, line.speed);
        line.width = instant ? target : Math.max(target, line.width - Math.max(1, (line.width - target) * Math.min(1, dt * 26)));
      } else {
        line.speed += ((target - line.width) * 90 - line.speed * 13) * dt;
        line.width = Math.min(most, line.width + line.speed * dt);
      }
      if (Math.abs(target - line.width) > 0.5) moving = true;
      const next = at(widths, line.width / size);
      if (Math.abs(next - line.set) > 0.12) {
        line.set = next;
        line.el.style.fontStretch = `${next.toFixed(2)}%`;
        line.el.style.setProperty("--squash", Math.max(0, (100 - next) / 38).toFixed(2));
      }
    }
    return moving;
  }

  return { measure, frame };
}
