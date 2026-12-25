import { Camera, Geometry, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";
import { FACE, STRAP_REPEAT, drawFaces, pause, readPalette } from "./faces";
import { Lanyard, type Layout, type Vec } from "./physics";
import { band, lathe, slab } from "./shapes";
import { createStretch } from "./stretch";

/*
  Sizes below are in card widths, so 1 is the full width of the card.
  Heights run down from the end of the strap, where the card hangs.
*/
const HEIGHT = FACE.height / FACE.width;
const DEPTH = 0.02;
const SLOT = { fromTop: 0.082, halfWidth: 0.085, halfHeight: 0.017 };
const SLOT_Y = -0.25;
const ARM = -SLOT_Y - SLOT.fromTop + HEIGHT / 2;
const STRAP_WIDTH = 0.135;
const WALL = 0.3;
const FOV = 24;
const ROWS = 72;
const AWAKE_MS = 15000;

const studio = /* glsl */ `
  float panel(vec2 p, vec2 centre, vec2 size, float blur) {
    vec2 d = abs(p - centre) - size;
    return (1.0 - smoothstep(0.0, blur, d.x)) * (1.0 - smoothstep(0.0, blur, d.y));
  }
  // Two soft lights: a window at the upper left and a tall strip on the right.
  float studio(vec3 r) {
    if (r.z < -0.2) return 0.0;
    return panel(r.xy, vec2(-0.52, 0.3), vec2(0.13, 0.5), 0.2) + 0.7 * panel(r.xy, vec2(0.56, 0.0), vec2(0.05, 0.7), 0.16);
  }
`;

const solidVertex = /* glsl */ `#version 300 es
  in vec3 position;
  in vec3 normal;
  in vec2 uv;
  in float face;
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  out vec3 vNormal;
  out vec3 vWorld;
  out vec3 vLocal;
  out vec2 vUv;
  out float vFace;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = mat3(modelMatrix) * normal;
    vWorld = world.xyz;
    vLocal = position;
    vUv = uv;
    vFace = face;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const cardFragment = /* glsl */ `#version 300 es
  precision highp float;
  in vec3 vNormal;
  in vec3 vWorld;
  in vec3 vLocal;
  in vec2 vUv;
  in float vFace;
  uniform sampler2D tFront;
  uniform sampler2D tBack;
  uniform vec3 cameraPosition;
  uniform vec3 uColor;
  uniform vec4 uSlot;
  out vec4 color;
  ${studio}
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(cameraPosition - vWorld);
    vec3 r = reflect(-v, n);

    vec3 base = uColor * 0.86;
    if (vFace < 0.5) base = texture(tFront, vUv).rgb;
    else if (vFace < 1.5) base = texture(tBack, vUv).rgb;

    // The punched slot, with a little shade around it.
    vec2 q = abs(vLocal.xy - uSlot.xy) - vec2(uSlot.z - uSlot.w, 0.0);
    float d = length(max(q, 0.0)) - uSlot.w;
    float alpha = smoothstep(0.0, fwidth(d) * 1.2, d);
    if (alpha < 0.01) discard;
    base *= 0.8 + 0.2 * smoothstep(0.0, 0.012, d);

    float light = 0.56 + 0.58 * max(dot(n, normalize(vec3(-0.35, 0.55, 0.76))), 0.0);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    // Glare is laid over the print, not added to it, or the blue washes out.
    vec3 lit = mix(base * light, vec3(1.0), min(studio(r) * (0.1 + 0.6 * rim), 0.8));
    color = vec4(lit * alpha, alpha);
  }
`;

const metalFragment = /* glsl */ `#version 300 es
  precision highp float;
  in vec3 vNormal;
  in vec3 vWorld;
  in vec3 vLocal;
  uniform mat4 modelMatrix;
  uniform vec3 cameraPosition;
  out vec4 color;
  ${studio}
  void main() {
    // Flat faces bulge a little, the way pressed metal does, so light rolls across them.
    vec3 n = normalize(normalize(vNormal) + normalize(modelMatrix[0].xyz) * vLocal.x * 7.0);
    vec3 v = normalize(cameraPosition - vWorld);
    vec3 r = reflect(-v, n);
    vec3 c = mix(vec3(0.42, 0.45, 0.55), vec3(0.93, 0.95, 0.99), smoothstep(-0.8, 0.7, r.y - 0.75 * r.x));
    c *= 1.0 - 0.3 * exp(-pow((r.y - 0.5 * r.x + 0.3) * 4.0, 2.0));
    color = vec4(min(c + studio(r) * 0.4, 1.0), 1.0);
  }
`;

const strapVertex = /* glsl */ `#version 300 es
  in vec3 position;
  in vec3 normal;
  in vec2 uv;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform vec3 uShift;
  out vec3 vNormal;
  out vec3 vWorld;
  out vec2 vUv;
  void main() {
    vNormal = normal;
    vWorld = position + uShift;
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const strapFragment = /* glsl */ `#version 300 es
  precision highp float;
  in vec3 vNormal;
  in vec3 vWorld;
  in vec2 vUv;
  uniform sampler2D tStrap;
  uniform vec3 cameraPosition;
  uniform float uShadow;
  out vec4 color;
  void main() {
    if (uShadow > 0.0) {
      // Fades out toward the clip, where the card's own shadow takes over.
      float a = uShadow * pow(sin(vUv.x * 3.14159), 1.5) * smoothstep(0.0, 1.6, abs(vUv.y));
      color = vec4(0.02 * a, 0.02 * a, 0.05 * a, a);
      return;
    }
    vec3 n = normalize(vNormal);
    vec3 v = normalize(cameraPosition - vWorld);
    float front = sign(dot(n, v));
    n *= front;
    // The canvas holds one repeat, lying on its side.
    vec2 at = vec2(-vUv.y / ${STRAP_REPEAT.toFixed(4)}, front > 0.0 ? vUv.x : 1.0 - vUv.x);
    vec3 base = texture(tStrap, at).rgb;
    float light = 0.5 + 0.62 * max(dot(n, normalize(vec3(-0.35, 0.4, 0.85))), 0.0);
    color = vec4(base * light, 1.0);
  }
`;

const shadowVertex = /* glsl */ `#version 300 es
  in vec3 position;
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  out vec2 vLocal;
  void main() {
    vLocal = position.xy;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }
`;

const shadowFragment = /* glsl */ `#version 300 es
  precision highp float;
  in vec2 vLocal;
  uniform vec2 uHalf;
  uniform float uStrength;
  out vec4 color;
  void main() {
    vec2 q = abs(vLocal) - uHalf + 0.12;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.12;
    float a = 1.0 - smoothstep(-0.16, 0.2, d);
    a *= a * uStrength;
    color = vec4(0.02 * a, 0.02 * a, 0.05 * a, a);
  }
`;

/** Takes #rrggbb, and #rgb too because the build shortens colours. */
const hexToRgb = (hex: string) => {
  const long = hex.length < 7 ? hex.replace(/[^#]/g, "$&$&") : hex;
  return [1, 3, 5].map((i) => parseInt(long.slice(i, i + 2), 16) / 255);
};
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vec): Vec => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const mix = (a: Vec, ka: number, b: Vec, kb: number): Vec => [
  a[0] * ka + b[0] * kb,
  a[1] * ka + b[1] * kb,
  a[2] * ka + b[2] * kb,
];

export type IdCard = { flip: () => void; destroy: () => void };

/**
 * Draws the card where `slot` sits in the layout, hanging from above the page.
 * `stage` is the area the card can be dragged around in.
 */
export async function createIdCard(
  canvas: HTMLCanvasElement,
  {
    slot,
    stage,
    photo,
    qr,
  }: {
    slot: HTMLElement;
    stage: HTMLElement;
    photo: string;
    qr: string;
  },
): Promise<IdCard> {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(devicePixelRatio, 2);
  const renderer = new Renderer({
    canvas,
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    dpr,
    powerPreference: "low-power",
  });
  const gl = renderer.gl;
  if (!renderer.isWebgl2) throw new Error("WebGL2 unavailable");
  // Setup is split into short tasks, so the page stays responsive on slow phones.
  await pause();
  // Most questions put to WebGL freeze the page until the graphics chip has caught
  // up. This one doesn't, so ask it until the chip is free, then carry on.
  const caughtUp = async () => {
    const gl2 = gl as unknown as WebGL2RenderingContext;
    const fence = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl2.flush();
    const since = performance.now();
    do await pause(8);
    while (fence && gl2.getSyncParameter(fence, gl2.SYNC_STATUS) !== gl2.SIGNALED && performance.now() - since < 1500);
    gl2.deleteSync(fence);
  };
  let palette = readPalette();
  const faces = await drawFaces(photo, qr, slot.clientWidth, dpr, palette);

  const upload = async (image: HTMLCanvasElement, repeat = false) => {
    await pause();
    const texture = new Texture(gl, {
      image,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      anisotropy: 8,
      wrapS: repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE,
    });
    texture.update();
    return texture;
  };
  const front = await upload(faces.front);
  const back = await upload(faces.back);
  const strap = await upload(faces.strap, true);
  await caughtUp();
  const material = (vertex: string, fragment: string, uniforms: Record<string, unknown>, flat = false) => {
    const program = new Program(gl, {
      vertex,
      fragment,
      cullFace: false,
      transparent: true,
      depthTest: !flat,
      depthWrite: !flat,
      uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return program;
  };

  const strapPoints = new Float32Array(ROWS * 2 * 3);
  const strapNormals = new Float32Array(ROWS * 2 * 3);
  const strapUvs = new Float32Array(ROWS * 2 * 2);
  const strapIndex = new Uint16Array((ROWS - 1) * 6);
  for (let i = 0; i < ROWS - 1; i++) strapIndex.set([0, 1, 2, 2, 1, 3].map((k) => k + i * 2), i * 6);
  const strapGeometry = new Geometry(gl, {
    position: { size: 3, data: strapPoints, usage: gl.DYNAMIC_DRAW },
    normal: { size: 3, data: strapNormals, usage: gl.DYNAMIC_DRAW },
    uv: { size: 2, data: strapUvs, usage: gl.DYNAMIC_DRAW },
    index: { data: strapIndex },
  });

  // Drawn in this order, shadows first.
  const scene = new Transform();
  const add = (geometry: Geometry, program: Program) => {
    const mesh = new Mesh(gl, { geometry, program });
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    mesh.setParent(scene);
    return mesh;
  };
  const metal = material(solidVertex, metalFragment, {});
  await pause();
  const shadow = add(
    new Plane(gl, { width: 2, height: 2.6 }),
    material(shadowVertex, shadowFragment, { uHalf: [0.5, HEIGHT / 2], uStrength: 0 }, true),
  );
  await pause();
  const strapShadow = add(
    strapGeometry,
    material(strapVertex, strapFragment, { tStrap: strap, uShift: [0, 0, 0], uShadow: 0 }, true),
  );
  await pause();
  add(
    strapGeometry,
    material(strapVertex, strapFragment, { tStrap: strap, uShift: [0, 0, 0], uShadow: 0 }),
  );
  await pause();
  const crimp = add(slab(gl, { width: 0.162, height: 0.062, depth: 0.03, radius: 0.018, bevel: 0.01 }), metal);
  const clip = [
    add(
      lathe(gl, [
        [0, -0.03],
        [0.018, -0.032],
        [0.018, -0.066],
        [0.027, -0.07],
        [0.03, -0.08],
        [0.027, -0.09],
        [0, -0.094],
      ]),
      metal,
    ),
    add(band(gl, { width: 0.078, thickness: 0.013, top: -0.088, bottom: SLOT_Y - 0.004, radius: 0.026 }), metal),
  ];
  await pause();
  const card = add(
    slab(gl, { width: 1, height: HEIGHT, depth: DEPTH, radius: 0.062, bevel: 0.006 }),
    material(solidVertex, cardFragment, {
      tFront: front,
      tBack: back,
      uColor: hexToRgb(palette.card),
      uSlot: [0, HEIGHT / 2 - SLOT.fromTop, SLOT.halfWidth, SLOT.halfHeight],
    }),
  );

  await pause();

  const camera = new Camera(gl, { fov: FOV });
  const lanyard = new Lanyard();
  let width = 1;
  let height = 1;
  let size = 1;
  let distance = 1;
  let placed = "";
  let droppedAt = 0;
  let checkedAt = 0;
  let frame = 0;
  let last = 0;
  let lastInput = performance.now();
  let visible = true;
  let destroyed = false;

  /** The card's axes and centre in the current frame, used for drawing and for hit tests. */
  let right: Vec = [1, 0, 0];
  let up: Vec = [0, 1, 0];
  let out: Vec = [0, 0, 1];
  let centre: Vec = [0, 0, 0];

  /** Outline of the card on screen, to see how far it reaches into a line of text. */
  const edge = (top: number, bottom: number) => {
    const corners = [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ].map(([a, b]) => {
      const p = mix(centre, 1, mix(right, (a * size) / 2, up, (b * HEIGHT * size) / 2), 1);
      const near = distance / (distance - p[2]);
      return [width / 2 + p[0] * near, height / 2 - p[1] * near];
    });
    let least = Infinity;
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = corners[i];
      const [x2, y2] = corners[(i + 1) % 4];
      for (let k = 0; k <= 16; k++) {
        const y = y1 + ((y2 - y1) * k) / 16;
        if (y >= top && y <= bottom) least = Math.min(least, x1 + ((x2 - x1) * k) / 16);
      }
    }
    return least;
  };
  const stretch = createStretch(stage);

  function layout() {
    const box = canvas.getBoundingClientRect();
    const target = slot.getBoundingClientRect();
    if (!box.width || !target.width) return;
    // Observers also report when nothing has moved, and that must not reset the card.
    const spot = [box.width, box.height, target.left - box.left, target.top - box.top, target.width].join();
    if (spot === placed) return;
    const sameSize = placed !== "" && box.width === width && box.height === height && target.width === size;
    width = box.width;
    height = box.height;
    size = target.width;
    renderer.setSize(width, height);
    // Leave the displayed size to the stylesheet.
    canvas.style.width = canvas.style.height = "";
    // One unit is one CSS pixel at z = 0, so the card lands exactly on its slot.
    distance = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.z = distance;
    camera.perspective({ aspect: width / height, near: distance * 0.2, far: distance * 2 });

    const x = target.left + target.width / 2 - box.left - width / 2;
    const y = height / 2 - (target.top + target.height / 2 - box.top);
    const end = y + ARM * size;
    const top = Math.max(height / 2 + size * 0.5, end + size * 0.9);
    const next: Layout = { anchor: { x, y: top }, strap: top - end, arm: ARM * size };
    droppedAt ||= performance.now();
    if (still) lanyard.rest(next);
    else if (sameSize) lanyard.move(next);
    // A change of size while the card is falling is the page settling, so start the fall again.
    else if (performance.now() - droppedAt < 800) lanyard.drop(next);
    else lanyard.rest(next);
    placed = spot;
    stretch.measure();
    request();
  }

  const place = (mesh: Mesh, r: Vec, u: Vec, n: Vec, p: Vec, scale = size) => {
    mesh.matrix.set(
      r[0] * scale, r[1] * scale, r[2] * scale, 0,
      u[0] * scale, u[1] * scale, u[2] * scale, 0,
      n[0] * scale, n[1] * scale, n[2] * scale, 0,
      p[0], p[1], p[2], 1,
    );
    mesh.worldMatrixNeedsUpdate = true;
  };

  function pose() {
    const end = lanyard.nodes[lanyard.nodes.length - 1];
    const lean = Math.tan(lanyard.pitch);
    up = unit(mix(mix(end, 1, lanyard.card, -1), 1 / (ARM * size), [0, 0, 1], lean));
    const across = unit(cross(up, [0, 0, 1]));
    const ahead = cross(across, up);
    const c = Math.cos(lanyard.turn);
    const s = Math.sin(lanyard.turn);
    right = mix(across, c, ahead, -s);
    out = mix(across, s, ahead, c);
    centre = mix(end, 1, up, -ARM * size);

    place(card, right, up, out, centre);
    for (const part of clip) place(part, right, up, out, end);

    // The clip swivels, so the strap only takes up part of the turn.
    const twist = 0.12 + s * 0.45;
    const strapRight = mix(across, Math.cos(twist), ahead, -Math.sin(twist));
    place(crimp, strapRight, up, cross(strapRight, up), end);
    drawStrap(twist);

    const dark = document.documentElement.classList.contains("dark");
    const drop: Vec = [size * 0.07, -size * 0.11, -size * WALL];
    shadow.program.uniforms.uHalf.value = [0.5 * Math.abs(c) + 0.03, HEIGHT / 2];
    shadow.program.uniforms.uStrength.value = dark ? 0.6 : 0.26;
    place(shadow, across, up, ahead, [centre[0] + drop[0], centre[1] + drop[1], drop[2]]);
    strapShadow.program.uniforms.uShift.value = [drop[0], drop[1], drop[2]];
    strapShadow.program.uniforms.uShadow.value = dark ? 0.4 : 0.16;
  }

  /** A smooth ribbon through the strap's points. */
  function drawStrap(twist: number) {
    const { nodes } = lanyard;
    const half = (STRAP_WIDTH * size) / 2;
    const spans = nodes.length - 1;
    // Measured up from the clip, so the pattern stays put while the strap bends.
    let run = 0;
    let previous: Vec | null = null;
    for (let row = ROWS - 1; row >= 0; row--) {
      const along = row / (ROWS - 1);
      const i = Math.min(spans - 1, Math.floor(along * spans));
      const t = along * spans - i;
      const a = nodes[Math.max(0, i - 1)];
      const b = nodes[i];
      const c = nodes[i + 1];
      const d = nodes[Math.min(spans, i + 2)];
      const p: Vec = [0, 0, 0];
      const tangent: Vec = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const m = (c[k] - a[k]) / 2;
        const n = (d[k] - b[k]) / 2;
        const e = c[k] - b[k];
        p[k] = b[k] + t * (m + t * (3 * e - 2 * m - n + t * (m + n - 2 * e)));
        tangent[k] = m + t * (2 * (3 * e - 2 * m - n) + 3 * t * (m + n - 2 * e));
      }
      if (previous) run += Math.hypot(p[0] - previous[0], p[1] - previous[1], p[2] - previous[2]);
      previous = p;

      const along1 = unit(tangent);
      const angle = twist * along * along;
      // Flat to the viewer whichever way it runs, then twisted by the card's turn.
      const flat = unit(cross([0, 0, 1], along1));
      const side = mix(flat, Math.cos(angle), cross(along1, flat), -Math.sin(angle));
      const normal = cross(along1, side);
      const at = row * 2;
      for (let edge = 0; edge < 2; edge++) {
        const reach = edge ? half : -half;
        strapPoints.set([p[0] + side[0] * reach, p[1] + side[1] * reach, p[2] + side[2] * reach], (at + edge) * 3);
        strapNormals.set(normal, (at + edge) * 3);
        strapUvs.set([edge, run / (half * 2)], (at + edge) * 2);
      }
    }
    for (const name of ["position", "normal", "uv"]) strapGeometry.attributes[name].needsUpdate = true;
  }

  function draw(now: number) {
    frame = 0;
    if (destroyed || !visible || !placed) return;
    // Text above or beside the card can push its slot around without resizing it.
    if (now - checkedAt > 200) {
      checkedAt = now;
      layout();
    }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    if (!still) {
      const awake = now - lastInput < AWAKE_MS;
      lanyard.breeze += ((awake ? 1 : 0) - lanyard.breeze) * (1 - Math.exp(-dt / 0.8));
      lanyard.advance(dt);
    }
    pose();
    const pushing = stretch.frame(edge, dt, still);
    renderer.render({ scene, camera, sort: false, frustumCull: false });
    if (!still && (lanyard.isHeld || lanyard.breeze > 0.01 || lanyard.energy > 0.03 || pushing)) request();
    else last = 0;
  }
  const request = () => {
    if (!frame && !destroyed && visible) frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    lastInput = performance.now();
    if (!still) request();
  };

  /** Where the pointer's line of sight meets the plane through `on` facing `facing`. */
  function pointAt(e: PointerEvent, on: Vec, facing: Vec): Vec | null {
    const box = canvas.getBoundingClientRect();
    const ray: Vec = [e.clientX - box.left - width / 2, height / 2 - (e.clientY - box.top), -distance];
    const eye: Vec = [0, 0, distance];
    const slope = dot(ray, facing);
    if (Math.abs(slope) < distance * 0.05) return null;
    const t = dot(mix(on, 1, eye, -1), facing) / slope;
    return mix(eye, 1, ray, t);
  }
  function hits(e: PointerEvent) {
    const p = pointAt(e, centre, out);
    if (!p) return false;
    const offset = mix(p, 1, centre, -1);
    return Math.abs(dot(offset, right)) < size / 2 && Math.abs(dot(offset, up)) < (HEIGHT * size) / 2;
  }

  let grab: { id: number; offset: Vec; x: number; y: number; moved: boolean; at: number } | null = null;
  const FACING: Vec = [0, 0, 1];
  const forward = () => size * 0.12;

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || !hits(e)) return;
    if (e.pointerType === "mouse") e.preventDefault();
    const p = pointAt(e, [0, 0, forward()], FACING)!;
    grab = {
      id: e.pointerId,
      offset: mix(p, 1, lanyard.card, -1),
      x: e.clientX,
      y: e.clientY,
      moved: false,
      at: performance.now(),
    };
    stage.setPointerCapture(e.pointerId);
    wake();
  };
  const onMove = (e: PointerEvent) => {
    wake();
    if (grab && e.pointerId === grab.id) {
      if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return;
      grab.moved = true;
      if (still) return;
      stage.style.cursor = "grabbing";
      lanyard.lean.x = lanyard.lean.y = 0;
      const p = pointAt(e, [0, 0, forward()], FACING)!;
      const target = mix(p, 1, grab.offset, -1);
      lanyard.hold([target[0], target[1], forward()]);
      return;
    }
    if (e.pointerType !== "mouse") return;
    stage.style.cursor = hits(e) ? (still ? "pointer" : "grab") : "";
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left - width / 2 - centre[0];
    const y = height / 2 - (e.clientY - box.top) - centre[1];
    lanyard.lean.x = Math.max(-1, Math.min(1, x / (size * 1.6)));
    lanyard.lean.y = Math.max(-1, Math.min(1, y / (size * 1.6)));
  };
  const onUp = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    const tapped = e.type === "pointerup" && !grab.moved && performance.now() - grab.at < 500;
    grab = null;
    stage.style.cursor = "";
    lanyard.release();
    if (tapped) flip();
    wake();
  };
  const onLeave = () => {
    lanyard.lean.x = lanyard.lean.y = 0;
  };

  function flip() {
    lanyard.flip();
    if (still) lanyard.turn = lanyard.side * Math.PI;
    lastInput = performance.now();
    request();
  }

  const abort = new AbortController();
  const listen = { signal: abort.signal };
  stage.addEventListener("pointerdown", onDown, listen);
  stage.addEventListener("pointermove", onMove, listen);
  stage.addEventListener("pointerup", onUp, listen);
  stage.addEventListener("pointercancel", onUp, listen);
  stage.addEventListener("pointerleave", onLeave, listen);
  addEventListener("scroll", wake, { passive: true, signal: abort.signal });
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  resize.observe(slot);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (visible) request();
  });
  seen.observe(canvas);
  document.fonts.ready.then(() => {
    if (destroyed) return;
    layout();
    stretch.measure();
    request();
  });
  // Night and day use opposite cards, so print a new one when the theme changes.
  const repaint = async () => {
    const next = readPalette();
    if (next.card === palette.card) return request();
    palette = next;
    const printed = await drawFaces(photo, qr, slot.clientWidth, dpr, next);
    if (destroyed || palette !== next) return;
    front.image = printed.front;
    back.image = printed.back;
    strap.image = printed.strap;
    front.needsUpdate = back.needsUpdate = strap.needsUpdate = true;
    card.program.uniforms.uColor.value = hexToRgb(next.card);
    request();
  };
  const theme = new MutationObserver(repaint);
  theme.observe(document.documentElement, { attributeFilter: ["class"] });
  layout();

  return {
    flip,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      abort.abort();
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
      stage.style.cursor = "";
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
