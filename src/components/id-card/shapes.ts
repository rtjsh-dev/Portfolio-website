import { Geometry, type OGLRenderingContext } from "ogl";

type Point = [number, number];

class Builder {
  position: number[] = [];
  normal: number[] = [];
  uv: number[] = [];
  /** 0 for the front of the card, 1 for the back, 2 for its edge. */
  face: number[] = [];
  index: number[] = [];

  vertex(p: number[], n: number[], uv: Point = [0, 0], face = 2) {
    this.position.push(...p);
    this.normal.push(...n);
    this.uv.push(...uv);
    this.face.push(face);
    return this.position.length / 3 - 1;
  }

  /** Join two rings of `count` vertices each. */
  bridge(a: number, b: number, count: number) {
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      this.index.push(a + i, b + i, a + j, a + j, b + i, b + j);
    }
  }

  build(gl: OGLRenderingContext) {
    return new Geometry(gl, {
      position: { size: 3, data: new Float32Array(this.position) },
      normal: { size: 3, data: new Float32Array(this.normal) },
      uv: { size: 2, data: new Float32Array(this.uv) },
      face: { size: 1, data: new Float32Array(this.face) },
      index: { data: new Uint16Array(this.index) },
    });
  }
}

/** Points and outward directions around a rounded rectangle. */
function outline(width: number, height: number, radius: number) {
  const points: { p: Point; n: Point }[] = [];
  const steps = 12;
  const corners: [number, number, number][] = [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ];
  for (const [sx, sy, quarter] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((quarter + i / steps) * Math.PI) / 2;
      const n: Point = [Math.cos(a), Math.sin(a)];
      points.push({
        n,
        p: [sx * (width / 2 - radius) + n[0] * radius, sy * (height / 2 - radius) + n[1] * radius],
      });
    }
  }
  return points;
}

/** A slab with rounded corners and a soft bevel. */
export function slab(
  gl: OGLRenderingContext,
  { width, height, depth, radius, bevel }: { width: number; height: number; depth: number; radius: number; bevel: number },
) {
  const b = new Builder();
  const ring = outline(width, height, radius);
  const count = ring.length;
  const inset = ({ p, n }: { p: Point; n: Point }, by: number): Point => [p[0] - n[0] * by, p[1] - n[1] * by];

  for (const side of [1, -1]) {
    const face = side > 0 ? 0 : 1;
    const uv = ([x, y]: Point): Point => [0.5 + (side * x) / width, 0.5 + y / height];
    const centre = b.vertex([0, 0, (side * depth) / 2], [0, 0, side], [0.5, 0.5], face);
    const first = centre + 1;
    for (const point of ring) {
      const p = inset(point, bevel);
      b.vertex([...p, (side * depth) / 2], [0, 0, side], uv(p), face);
    }
    for (let i = 0; i < count; i++) b.index.push(centre, first + i, first + ((i + 1) % count));
  }

  const rings: [by: number, z: number, tilt: number][] = [];
  const curve = 4;
  for (let i = 0; i <= curve; i++) {
    const a = ((i / curve) * Math.PI) / 2;
    rings.push([bevel * (1 - Math.sin(a)), depth / 2 - bevel * (1 - Math.cos(a)), Math.PI / 2 - a]);
  }
  for (const [by, z, tilt] of [...rings].reverse()) rings.push([by, -z, -tilt]);
  let previous = -1;
  for (const [by, z, tilt] of rings) {
    const start = b.position.length / 3;
    for (const point of ring) {
      const c = Math.cos(tilt);
      b.vertex([...inset(point, by), z], [point.n[0] * c, point.n[1] * c, Math.sin(tilt)]);
    }
    if (previous >= 0) b.bridge(previous, start, count);
    previous = start;
  }
  return b.build(gl);
}

/** A turned part: `profile` is radius and height from top to bottom. */
export function lathe(gl: OGLRenderingContext, profile: Point[]) {
  const b = new Builder();
  const sides = 28;
  let previous = -1;
  profile.forEach(([r, y], i) => {
    const [r0, y0] = profile[Math.max(0, i - 1)];
    const [r1, y1] = profile[Math.min(profile.length - 1, i + 1)];
    const l = Math.hypot(r1 - r0, y1 - y0) || 1;
    const n: Point = [(y0 - y1) / l, (r1 - r0) / l];
    const start = b.position.length / 3;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      b.vertex([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * n[0], n[1], Math.sin(a) * n[0]]);
    }
    if (previous >= 0) b.bridge(previous, start, sides);
    previous = start;
  });
  return b.build(gl);
}

/** A flat metal band bent into a closed loop, seen edge-on from the side. It threads the card's slot. */
export function band(
  gl: OGLRenderingContext,
  { width, thickness, top, bottom, radius }: { width: number; thickness: number; top: number; bottom: number; radius: number },
) {
  const b = new Builder();
  const path: { y: number; z: number; ny: number; nz: number }[] = [];
  const steps = 14;
  for (const [cy, from] of [
    [top - radius, 0],
    [bottom + radius, Math.PI],
  ]) {
    for (let i = 0; i <= steps; i++) {
      const a = from + (i / steps) * Math.PI;
      path.push({ y: cy + Math.sin(a) * radius, z: Math.cos(a) * radius, ny: Math.sin(a), nz: Math.cos(a) });
    }
  }
  // Rounded cross-section: across the band, then through its thickness.
  const section = outline(width, thickness, thickness * 0.49);
  let first = -1;
  let previous = -1;
  for (const { y, z, ny, nz } of path) {
    const start = b.position.length / 3;
    for (const { p, n } of section) {
      b.vertex([p[0], y + ny * p[1], z + nz * p[1]], [n[0], ny * n[1], nz * n[1]]);
    }
    if (previous >= 0) b.bridge(previous, start, section.length);
    else first = start;
    previous = start;
  }
  b.bridge(previous, first, section.length);
  return b.build(gl);
}
