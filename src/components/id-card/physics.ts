/**
 * A card on a strap, in CSS pixels with y pointing up.
 *
 * The strap is a chain of points that can go slack but not stretch. The card is
 * one heavy point a fixed distance below the end of the strap, and the line
 * between the two gives its lean. Its turn about that line is a separate spring.
 */
const NODES = 14;
const STEP = 1 / 120;
const ITERATIONS = 14;

export type Vec = [x: number, y: number, z: number];

export type Layout = {
  /** Where the strap is fixed, above the top of the page. */
  anchor: { x: number; y: number };
  /** Length of the strap. */
  strap: number;
  /** From the end of the strap to the card's centre. */
  arm: number;
};

const length = (x: number, y: number, z: number) => Math.hypot(x, y, z) || 1e-6;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export class Lanyard {
  /** Strap points from the anchor down. The last one is where the card hangs. */
  readonly nodes: Vec[] = Array.from({ length: NODES }, () => [0, 0, 0]);
  readonly card: Vec = [0, 0, 0];
  turn = 0;
  pitch = 0;

  /** Which side should face out: even for the front, odd for the back. */
  side = 0;
  /** Pointer hover, -1 to 1 on each axis. */
  lean = { x: 0, y: 0 };
  /** 0 to 1. Fades out when nobody is around, so the page can stop drawing. */
  breeze = 1;

  private before: Vec[] = Array.from({ length: NODES }, () => [0, 0, 0]);
  private cardBefore: Vec = [0, 0, 0];
  private turnSpeed = 0;
  private pitchSpeed = 0;
  private lift = 0;
  private liftSpeed = 0;
  private held: Vec | null = null;
  private time = 0;
  private spare = 0;
  private layout: Layout = { anchor: { x: 0, y: 0 }, strap: 1, arm: 1 };

  /** Hang straight down and still. */
  rest(layout: Layout) {
    this.layout = layout;
    const { anchor, strap, arm } = layout;
    this.nodes.forEach((p, i) => {
      p[0] = anchor.x;
      p[1] = anchor.y - (strap * i) / (NODES - 1);
      p[2] = 0;
      this.before[i] = [...p];
    });
    this.card[0] = anchor.x;
    this.card[1] = anchor.y - strap - arm;
    this.card[2] = 0;
    this.cardBefore = [...this.card];
    this.turn = this.side * Math.PI;
    this.pitch = this.turnSpeed = this.pitchSpeed = this.lift = this.liftSpeed = 0;
  }

  /** The page shifted around the card. Follow it without disturbing the swing. */
  move(layout: Layout) {
    const dx = layout.anchor.x - this.layout.anchor.x;
    const dy = layout.anchor.y - this.layout.anchor.y;
    for (const p of [...this.nodes, ...this.before, this.card, this.cardBefore]) {
      p[0] += dx;
      p[1] += dy;
    }
    this.layout = layout;
  }

  /** Start above the page, swung to one side, and drop in. */
  drop(layout: Layout) {
    this.rest(layout);
    const { anchor, strap, arm } = layout;
    const angle = 0.3;
    const swing = (p: Vec) => {
      const reach = anchor.y - p[1];
      p[0] = anchor.x + Math.sin(angle) * reach;
      p[1] = anchor.y - Math.cos(angle) * reach;
    };
    this.nodes.forEach(swing);
    swing(this.card);
    this.lift = strap + arm * 2;
    this.nodes.forEach((p, i) => {
      p[1] += this.lift;
      this.before[i] = [...p];
    });
    this.card[1] += this.lift;
    this.cardBefore = [...this.card];
    this.turn = this.side * Math.PI - 2.2;
  }

  flip() {
    this.side += 1;
    this.turnSpeed += 5;
    this.cardBefore[0] += this.layout.arm * 0.006;
  }

  hold(point: Vec) {
    const { anchor, strap, arm } = this.layout;
    const dx = point[0] - anchor.x;
    const dy = point[1] - anchor.y;
    const reach = (strap + arm) * 1.02;
    const d = length(dx, dy, 0);
    const k = d > reach ? reach / d : 1;
    this.held = [anchor.x + dx * k, anchor.y + dy * k, point[2]];
  }

  release() {
    if (!this.held) return;
    this.held = null;
    // A hard throw spins the card, and it settles on whichever side comes round.
    const speed = (this.card[0] - this.cardBefore[0]) / STEP / this.layout.arm;
    this.turnSpeed += clamp(speed * 1.5, -16, 16);
    this.side = Math.round((this.turn + this.turnSpeed * 0.3) / Math.PI);
  }

  get isHeld() {
    return this.held !== null;
  }

  get energy() {
    const drift = (a: Vec, b: Vec) => length(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    return (
      drift(this.card, this.cardBefore) / STEP / 40 +
      Math.abs(this.turnSpeed) +
      Math.abs(this.pitchSpeed) +
      Math.abs(this.liftSpeed) / 40 +
      Math.abs(this.turnTarget() - this.turn)
    );
  }

  advance(seconds: number) {
    this.spare = Math.min(this.spare + seconds, 0.1);
    while (this.spare >= STEP) {
      this.step();
      this.spare -= STEP;
    }
  }

  private turnTarget() {
    return this.side * Math.PI + this.lean.x * 0.42;
  }

  private step() {
    const { anchor, strap, arm } = this.layout;
    const { nodes, before, card, cardBefore, held } = this;
    this.time += STEP;

    // The drop is a spring on the anchor, so the strap arrives taut and bounces.
    this.liftSpeed += (-this.lift * 18 - this.liftSpeed * 5.4) * STEP;
    this.lift += this.liftSpeed * STEP;

    const gravity = (strap + arm) * 13;
    const drag = Math.exp(-0.85 * STEP);
    const gust =
      this.breeze * (Math.sin(this.time * 0.9) + 0.6 * Math.sin(this.time * 1.7 + 1)) * (strap + arm) * 0.055;

    const move = (p: Vec, q: Vec, ax: number, ay: number) => {
      const accel = [ax, ay, -p[2] * 60];
      for (let k = 0; k < 3; k++) {
        const velocity = (p[k] - q[k]) * (k === 2 ? drag * 0.97 : drag);
        q[k] = p[k];
        p[k] += velocity + accel[k] * STEP * STEP;
      }
    };
    for (let i = 1; i < NODES; i++) move(nodes[i], before[i], gust, -gravity);
    if (held) {
      for (let k = 0; k < 3; k++) {
        cardBefore[k] = card[k];
        card[k] += (held[k] - card[k]) * 0.22;
      }
    } else {
      move(card, cardBefore, gust, -gravity);
    }

    const end = nodes[NODES - 1];
    if (held) {
      // A hand keeps the card upright even when the strap is slack.
      end[0] += (card[0] - end[0]) * 0.05;
      end[1] += (card[1] + arm - end[1]) * 0.12;
    }

    const segment = strap / (NODES - 1);
    for (let n = 0; n < ITERATIONS; n++) {
      nodes[0][0] = anchor.x;
      nodes[0][1] = anchor.y + this.lift;
      nodes[0][2] = 0;
      for (let i = 0; i < NODES - 1; i++) link(nodes[i], nodes[i + 1], segment, i === 0 ? 0 : 1, 1, true);
      link(end, card, arm, 1, held ? 0 : 0.08, false);
    }

    const sideways = clamp((card[0] - cardBefore[0]) / STEP / arm, -4, 4);
    const turnGust = this.breeze * Math.sin(this.time * 0.7 + 2) * 0.1;
    this.turnSpeed += ((this.turnTarget() + sideways * 0.16 + turnGust - this.turn) * 34 - this.turnSpeed * 4.6) * STEP;
    this.turn += this.turnSpeed * STEP;
    const vertical = clamp((card[1] - cardBefore[1]) / STEP / arm, -4, 4);
    this.pitchSpeed += ((this.lean.y * 0.22 - vertical * 0.09 - this.pitch) * 60 - this.pitchSpeed * 7) * STEP;
    this.pitch += this.pitchSpeed * STEP;
  }
}

/** Pull two points to a set distance. Light points move more than heavy ones. */
function link(a: Vec, b: Vec, want: number, lightA: number, lightB: number, canSlacken: boolean) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const d = length(dx, dy, dz);
  if (canSlacken && d < want) return;
  const k = (d - want) / d / (lightA + lightB || 1);
  a[0] += dx * k * lightA;
  a[1] += dy * k * lightA;
  a[2] += dz * k * lightA;
  b[0] -= dx * k * lightB;
  b[1] -= dy * k * lightB;
  b[2] -= dz * k * lightB;
}
