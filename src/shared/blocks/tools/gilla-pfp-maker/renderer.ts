/**
 * Gilla PFP rendering engine.
 *
 * Pure Canvas 2D, no React and no third-party dependency. The character is a
 * set of ellipsoids, capsules and polygons in a small 3D model space. Every
 * frame rotates those primitives with the camera, projects them to a 1000 x 1000
 * unit square and paints them back to front. That square is also the unit the
 * caller scales to any export size, so 512 px and 2048 px share one code path.
 */

import {
  GILLA_POSES,
  type GillaEyewearId,
  type GillaFaceId,
  type GillaLightingId,
  type GillaLookState,
  type GillaNeckId,
  type GillaPoseDef,
  type GillaRingStyle,
} from './presets';

type Vec3 = readonly [number, number, number];
type Vec2 = readonly [number, number];
/** Row-major 3x3 matrix. */
type Mat3 = readonly [number, number, number, number, number, number, number, number, number];
type Ctx = CanvasRenderingContext2D;
/** The body leans with the pose; the head also tilts on the neck. */
type Space = 'body' | 'head';
type HandKind = NonNullable<GillaPoseDef['leftHand']>;

interface Light {
  /** Direction the key light travels from, in canvas space (y down). */
  dir: Vec2;
  hi: number;
  sh: number;
  /** Optional coloured rim lights on the left and/or right edge. */
  rim?: { left?: string; right?: string };
}

interface Point {
  x: number;
  y: number;
  /** Model to canvas scale at this point, perspective included. */
  s: number;
}

export interface GillaBackground {
  source: CanvasImageSource;
  width: number;
  height: number;
}

const TAU = Math.PI * 2;
const rad = (deg: number) => (deg * Math.PI) / 180;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const FACE = '#32333a';
const CHEST = '#8b8c95';
const MUZZLE = '#9b9ca5';
const MOUTH = '#1c1c21';
const TOOTH = '#f8f8f4';
const SCLERA = '#f1f1ec';
const PERSPECTIVE = 2600;
/** Two rings of offset copies form the die-cut sticker outline. */
const OUTLINE_RADII = [14, 7] as const;
const FLAT = { hi: 0.1, sh: 0.12 } as const;
const UPPER_ARM = 112;
const FOREARM = 112;

const LIGHTS: Record<GillaLightingId, Light> = {
  studio: { dir: [-0.5, -0.75], hi: 0.26, sh: 0.3 },
  day: { dir: [-0.4, -0.85], hi: 0.4, sh: 0.17 },
  sunset: { dir: [-0.85, -0.35], hi: 0.38, sh: 0.44, rim: { left: '#ff7a3d' } },
  ice: { dir: [0.45, -0.75], hi: 0.34, sh: 0.36, rim: { right: '#7fe9ff' } },
  neon: { dir: [-0.2, -0.6], hi: 0.2, sh: 0.52, rim: { left: '#ff3fd8', right: '#25e6ff' } },
  flashlight: { dir: [-0.5, -0.6], hi: 0.5, sh: 0.64 },
};

const RING_COLORS: Record<Exclude<GillaRingStyle, 'none' | 'neon'>, string> = {
  lime: '#dbf957',
  white: '#ffffff',
  gold: '#ffc233',
  black: '#101015',
};

const MOUTH_SIZE: Record<GillaFaceId, Vec2> = {
  calm: [0, 0],
  talking: [46, 36],
  open: [30, 22],
  scream: [52, 48],
  shocked: [22, 24],
  'big-eyes': [26, 16],
  smirk: [0, 0],
  angry: [0, 0],
};

/* ---------- colour ---------- */

function rgb(hex: string): Vec3 {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
}
function toHex(c: Vec3): string {
  return `#${c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
}
function lighten(hex: string, t: number) {
  const c = rgb(hex);
  return toHex([c[0] + (255 - c[0]) * t, c[1] + (255 - c[1]) * t, c[2] + (255 - c[2]) * t]);
}
function darken(hex: string, t: number) {
  const c = rgb(hex);
  return toHex([c[0] * (1 - t), c[1] * (1 - t), c[2] * (1 - t)]);
}
function rgba(hex: string, a: number) {
  const c = rgb(hex);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

/* ---------- 3x3 math ---------- */

const rotX = (d: number): Mat3 => {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [1, 0, 0, 0, c, -s, 0, s, c];
};
const rotY = (d: number): Mat3 => {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
const rotZ = (d: number): Mat3 => {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
const mul = (a: Mat3, b: Mat3): Mat3 => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
  a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
  a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
  a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
  a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
  a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
  a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
];
const apply = (m: Mat3, v: Vec3): Vec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];

/**
 * Orthographic shadow of an ellipsoid. `m` maps model space to view space and
 * the result is the canvas ellipse of that ellipsoid: its semi-axes and the
 * angle of the longer axis. The shadow of a shape matrix C = R·diag(r²)·Rᵀ is
 * the ellipse with shape matrix C's x/y block, so the axes are the square roots
 * of that block's eigenvalues. Canvas y points down, so the x/y term flips sign.
 */
function ellipsoidShadow(m: Mat3, r: Vec3) {
  const cols: Vec3[] = [
    [m[0] * r[0], m[3] * r[0], m[6] * r[0]],
    [m[1] * r[1], m[4] * r[1], m[7] * r[1]],
    [m[2] * r[2], m[5] * r[2], m[8] * r[2]],
  ];
  const dot = (i: number, j: number) => cols[0][i] * cols[0][j] + cols[1][i] * cols[1][j] + cols[2][i] * cols[2][j];
  const c00 = dot(0, 0);
  const c01 = -dot(0, 1);
  const c11 = dot(1, 1);
  const half = (c00 - c11) / 2;
  const root = Math.sqrt(half * half + c01 * c01);
  const mean = (c00 + c11) / 2;
  return {
    theta: 0.5 * Math.atan2(2 * c01, c00 - c11),
    a: Math.sqrt(Math.max(mean + root, 0)),
    b: Math.sqrt(Math.max(mean - root, 0)),
  };
}

/* ---------- 2D paint helpers ---------- */

function paintBlob(
  ctx: Ctx,
  light: Light,
  x: number,
  y: number,
  a: number,
  b: number,
  theta: number,
  color: string,
  shading?: { hi: number; sh: number }
) {
  if (a < 0.6 || b < 0.6) return;
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, theta, 0, TAU);
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const d1 = light.dir[0] * ct + light.dir[1] * st;
  const d2 = -light.dir[0] * st + light.dir[1] * ct;
  const hx = x + ct * d1 * a * 0.5 - st * d2 * b * 0.5;
  const hy = y + st * d1 * a * 0.5 + ct * d2 * b * 0.5;
  const g = ctx.createRadialGradient(hx, hy, 0, x, y, Math.max(a, b) * 1.25);
  g.addColorStop(0, lighten(color, shading?.hi ?? light.hi));
  g.addColorStop(0.55, color);
  g.addColorStop(1, darken(color, shading?.sh ?? light.sh));
  ctx.fillStyle = g;
  ctx.fill();
  if (!light.rim) return;
  ctx.save();
  ctx.clip();
  const rg = ctx.createLinearGradient(x - a, y, x + a, y);
  if (light.rim.left) {
    rg.addColorStop(0, rgba(light.rim.left, 0.55));
    rg.addColorStop(0.45, rgba(light.rim.left, 0));
  }
  if (light.rim.right) {
    rg.addColorStop(0.55, rgba(light.rim.right, 0));
    rg.addColorStop(1, rgba(light.rim.right, 0.55));
  }
  ctx.fillStyle = rg;
  ctx.fillRect(x - a - 2, y - b - 2, a * 2 + 4, b * 2 + 4);
  ctx.restore();
}

function paintCapsule(ctx: Ctx, light: Light, a: Vec2, b: Vec2, r: number, color: string) {
  if (r < 0.5) return;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (nx * light.dir[0] + ny * light.dir[1] < 0) {
    nx = -nx;
    ny = -ny;
  }
  const off = r * 0.42;
  ctx.lineCap = 'round';
  ctx.strokeStyle = darken(color, light.sh * 0.9);
  ctx.lineWidth = r * 2;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
  ctx.strokeStyle = lighten(color, light.hi * 0.9);
  ctx.lineWidth = r;
  ctx.beginPath();
  ctx.moveTo(a[0] + nx * off, a[1] + ny * off);
  ctx.lineTo(b[0] + nx * off, b[1] + ny * off);
  ctx.stroke();
}

function paintPoly(ctx: Ctx, points: Vec2[], color: string) {
  if (points.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function paintStar(ctx: Ctx, x: number, y: number, r: number, color: string, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const s = i % 2 === 0 ? r : r * inner;
    ctx.lineTo(x + Math.cos(angle) * s, y + Math.sin(angle) * s);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function paintHeart(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A fist or an open hand, drawn in 2D around a projected wrist point. */
function paintHand(ctx: Ctx, light: Light, at: Point, angle: number, kind: HandKind, color: string, side: number) {
  const { x, y, s } = at;
  const r = 44 * s;
  const flat = { hi: light.hi * 0.8, sh: light.sh * 0.8 };
  const finger = (fa: number, length: number, width: number) =>
    paintCapsule(
      ctx,
      light,
      [x + Math.cos(fa) * r * 0.2, y + Math.sin(fa) * r * 0.2],
      [x + Math.cos(fa) * length, y + Math.sin(fa) * length],
      width * s,
      color
    );
  const tip = (fa: number, length: number) =>
    paintBlob(ctx, light, x + Math.cos(fa) * length, y + Math.sin(fa) * length, 11 * s, 11 * s, 0, lighten(color, 0.12), flat);

  if (kind === 'open') {
    for (let i = -1; i <= 1; i++) finger(angle + i * 0.32, r * 1.38, 11);
    finger(angle + side * 1.25, r * 1.05, 12);
    paintBlob(ctx, light, x, y, r * 0.95, r * 0.95, 0, color, flat);
    for (let i = -1; i <= 1; i++) tip(angle + i * 0.32, r * 1.38);
    return;
  }
  if (kind === 'peace') {
    finger(angle - 0.18, r * 1.6, 11);
    finger(angle + 0.18, r * 1.6, 11);
  }
  if (kind === 'point') finger(angle, r * 1.65, 11);
  paintBlob(ctx, light, x, y, r, r, 0, color, flat);
  // Knuckle creases make a folded fist read at small sizes.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * r * 0.38, y - r * 0.1);
    ctx.lineTo(x + i * r * 0.38 + r * 0.05, y + r * 0.35);
    ctx.stroke();
  }
  if (kind === 'thumb') {
    paintCapsule(ctx, light, [x - side * r * 0.15, y - r * 0.2], [x - side * r * 0.25, y - r * 1.25], 12 * s, color);
    paintBlob(ctx, light, x - side * r * 0.25, y - r * 1.25, 13 * s, 13 * s, 0, color, flat);
  }
}

/* ---------- scene ---------- */

interface Frame {
  light: Light;
  pose: GillaPoseDef;
  /** Vertical bob of the idle animation, in canvas units. */
  lift: number;
  blink: boolean;
}

interface Scene {
  blob(order: number, local: Vec3, radii: Vec3, color: string, space: Space, shading?: { hi: number; sh: number }, localRot?: Mat3): void;
  capsule(order: number, a: Vec3, b: Vec3, r: number, color: string, space: Space): void;
  poly(order: number, local: Vec3[], color: string, space: Space): void;
  custom(order: number, space: Space, paint: (ctx: Ctx, at: (p: Vec3) => Point) => void): void;
}

/**
 * Collects the primitives of one frame. Pose angles roll the body and head in
 * model space; the camera then turns both and projects them to the square.
 */
function createScene(ctx: Ctx, frame: Frame, look: GillaLookState): { scene: Scene; paint: () => void } {
  const { pose } = frame;
  const k = 1.12 * look.zoom;
  // The camera orbits the chest and keeps the head centre fixed near the top third.
  const headHeight = 620 - 430;
  const anchorY = 418 + headHeight * k;
  const pivot: Vec3 = [0, 430, 0];
  const camera = mul(rotY(look.turn), rotX(-look.tilt));
  const bodyMatrix = mul(camera, rotZ(pose.bodyLean));
  const headMatrix = mul(bodyMatrix, rotZ(pose.headTilt));
  const roll = (deg: number, centerY: number, p: Vec3): Vec3 => {
    const r = apply(rotZ(deg), [p[0], p[1] - centerY, p[2]]);
    return [r[0], r[1] + centerY, r[2]];
  };
  const toModel = (p: Vec3, space: Space): Vec3 =>
    roll(pose.bodyLean, 260, space === 'head' ? roll(pose.headTilt, 500, p) : p);
  const project = (model: Vec3): Point => {
    const v = apply(camera, [model[0] - pivot[0], model[1] - pivot[1], model[2] - pivot[2]]);
    const p = PERSPECTIVE / (PERSPECTIVE - v[2] * k);
    return { x: 500 + v[0] * k * p, y: anchorY - v[1] * k * p - frame.lift, s: p * k };
  };
  const matrixOf = (space: Space) => (space === 'head' ? headMatrix : bodyMatrix);
  const items: { order: number; paint: () => void }[] = [];

  const scene: Scene = {
    blob(order, local, radii, color, space, shading, localRot) {
      const m = localRot ? mul(matrixOf(space), localRot) : matrixOf(space);
      const pt = project(toModel(local, space));
      const e = ellipsoidShadow(m, radii);
      items.push({
        order,
        paint: () => paintBlob(ctx, frame.light, pt.x, pt.y, e.a * pt.s, e.b * pt.s, e.theta, color, shading),
      });
    },
    capsule(order, a, b, r, color, space) {
      const pa = project(toModel(a, space));
      const pb = project(toModel(b, space));
      items.push({
        order,
        paint: () => paintCapsule(ctx, frame.light, [pa.x, pa.y], [pb.x, pb.y], r * ((pa.s + pb.s) / 2), color),
      });
    },
    poly(order, local, color, space) {
      const pts = local.map((p) => project(toModel(p, space)));
      items.push({ order, paint: () => paintPoly(ctx, pts.map((p) => [p.x, p.y] as Vec2), color) });
    },
    custom(order, space, paint) {
      items.push({ order, paint: () => paint(ctx, (p) => project(toModel(p, space))) });
    },
  };
  return {
    scene,
    paint() {
      items.sort((a, b) => a.order - b.order);
      for (const item of items) item.paint();
    },
  };
}

/* ---------- character parts ---------- */

function addBackAccessories(scene: Scene, look: GillaLookState) {
  if (look.wings === 'angel' || look.wings === 'bat') {
    const angel = look.wings === 'angel';
    for (const side of [-1, 1]) {
      scene.poly(0, [
        [side * 120, 520, -80],
        [side * 330, 660, -60],
        [side * 372, 560, -60],
        [side * 350, 450, -60],
        [side * 260, 356, -70],
        [side * 130, 392, -80],
      ], angel ? '#f7f7f4' : '#23222b', 'body');
      scene.poly(0.01, [
        [side * 200, 470, -70],
        [side * 350, 450, -60],
        [side * 260, 356, -70],
        [side * 140, 400, -78],
      ], angel ? '#cfd0d6' : '#0f0f14', 'body');
    }
  }
  if (look.wings === 'jetpack') {
    for (const side of [-1, 1]) {
      scene.blob(0, [side * 84, 420, -118], [44, 125, 40], '#a5a7b0', 'body');
      scene.blob(0.01, [side * 84, 474, -114], [30, 22, 26], look.neckColor, 'body', FLAT);
      scene.custom(0, 'body', (ctx, at) => {
        const a = at([side * 84, 300, -114]);
        const b = at([side * 84, 196, -114]);
        ctx.beginPath();
        ctx.moveTo(a.x - 26 * a.s, a.y);
        ctx.lineTo(a.x + 26 * a.s, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.closePath();
        ctx.fillStyle = '#ff9a3d';
        ctx.fill();
      });
    }
  }
}

function addTorso(scene: Scene, fur: string) {
  scene.blob(1, [0, 300, 0], [158, 175, 118], fur, 'body');
  scene.blob(1.01, [0, 318, 84], [92, 112, 48], CHEST, 'body', { hi: 0.16, sh: 0.24 });
  for (const side of [-1, 1]) scene.blob(1.02, [side * 142, 452, 6], [54, 50, 46], fur, 'body');
}

function addNeckwear(scene: Scene, neck: GillaNeckId, color: string) {
  if (neck === 'banana-chain') {
    scene.custom(2, 'body', (ctx, at) => {
      const l = at([-112, 488, 60]);
      const m = at([0, 424, 104]);
      const r = at([112, 488, 60]);
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.quadraticCurveTo(m.x, m.y + 46 * m.s, r.x, r.y);
      ctx.strokeStyle = '#ffc233';
      ctx.lineWidth = 9 * m.s;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m.x, m.y + 6 * m.s, 30 * m.s, 0.25, Math.PI - 0.25);
      ctx.strokeStyle = '#ffe239';
      ctx.lineWidth = 15 * m.s;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
  }
  if (neck === 'scarf') {
    scene.blob(2, [0, 494, 34], [152, 42, 116], color, 'body');
    scene.blob(2.01, [66, 418, 96], [36, 76, 22], darken(color, 0.12), 'body', undefined, rotZ(-14));
    scene.blob(2.02, [-152, 500, 30], [28, 34, 30], darken(color, 0.2), 'body');
  }
  if (neck === 'bandana') {
    scene.poly(2, [[-128, 508, 46], [128, 508, 46], [0, 352, 96]], color, 'body');
    scene.poly(2.01, [[-128, 508, 46], [10, 508, 80], [-40, 440, 92]], darken(color, 0.14), 'body');
    scene.blob(2.02, [134, 510, 38], [24, 26, 22], darken(color, 0.16), 'body');
  }
  if (neck === 'bow-tie') {
    scene.poly(2, [[-14, 470, 96], [-112, 512, 74], [-112, 430, 74]], color, 'body');
    scene.poly(2, [[14, 470, 96], [112, 512, 74], [112, 430, 74]], color, 'body');
    scene.blob(2.01, [0, 470, 100], [20, 20, 16], darken(color, 0.18), 'body', FLAT);
  }
  if (neck === 'necktie') {
    scene.poly(2, [[-22, 484, 96], [22, 484, 96], [0, 442, 100]], darken(color, 0.15), 'body');
    scene.poly(2, [[-20, 448, 98], [20, 448, 98], [28, 310, 78], [0, 274, 78], [-28, 310, 78]], color, 'body');
  }
}

interface Arm {
  elbow: Vec3;
  hand: Vec3;
  kind: HandKind;
  side: number;
  /** Held in front of the chest or face, so it paints over the head. */
  front: boolean;
}

function addArms(scene: Scene, pose: GillaPoseDef, fur: string): Arm[] {
  const arms: Arm[] = [];
  // Pose angles are mirrored for the right arm so both limbs share one convention:
  // 0 hangs down, 90 points outward, 180 points straight up.
  const dir = (deg: number, side: number): Vec2 => [side * Math.sin(rad(deg)), -Math.cos(rad(deg))];
  for (const side of [-1, 1] as const) {
    const isLeft = side === -1;
    const sign = isLeft ? 1 : -1;
    const shoulderAngle = sign * (isLeft ? pose.leftShoulder : pose.rightShoulder);
    const foreAngle = shoulderAngle + sign * (isLeft ? pose.leftElbow : pose.rightElbow);
    const zElbow = isLeft ? (pose.zElbow?.left ?? 0) : (pose.zElbow?.right ?? 0);
    const zHand = isLeft ? (pose.zHand?.left ?? 0) : (pose.zHand?.right ?? 0);
    const shoulder: Vec3 = [side * 142, 452, 8];
    const d1 = dir(shoulderAngle, side);
    const elbow: Vec3 = [shoulder[0] + d1[0] * UPPER_ARM, shoulder[1] + d1[1] * UPPER_ARM, 8 + zElbow];
    const d2 = dir(foreAngle, side);
    const hand: Vec3 = [elbow[0] + d2[0] * FOREARM, elbow[1] + d2[1] * FOREARM, 8 + zElbow + zHand];
    const front = zElbow + zHand > 40 || (shoulderAngle > 95 && foreAngle > 150);
    scene.capsule(front ? 3.5 : 3, shoulder, elbow, 40, fur, 'body');
    scene.capsule(front ? 3.5 : 3, elbow, hand, 34, fur, 'body');
    arms.push({ elbow, hand, kind: isLeft ? pose.leftHand : pose.rightHand, side, front });
  }
  return arms;
}

function addHands(scene: Scene, arms: Arm[], fur: string, light: Light) {
  for (const arm of arms) {
    scene.custom(arm.front ? 3.51 : 3.01, 'body', (ctx, at) => {
      const elbow = at(arm.elbow);
      const hand = at(arm.hand);
      const angle = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
      paintHand(ctx, light, hand, angle, arm.kind, fur, arm.side);
    });
  }
  if (arms.length === 2 && arms.every((arm) => arm.kind === 'heart')) {
    scene.custom(3.52, 'body', (ctx, at) => {
      const a = at(arms[0].hand);
      const b = at(arms[1].hand);
      paintHeart(ctx, (a.x + b.x) / 2, (a.y + b.y) / 2 - 46 * a.s, 52 * a.s, '#ff4766');
    });
  }
}

function addHead(scene: Scene, look: GillaLookState, blink: boolean) {
  const fur = look.furHex;
  const furDark = darken(fur, 0.22);
  scene.blob(4, [0, 620, 10], [165, 155, 145], fur, 'head');
  for (const side of [-1, 1]) scene.blob(4.01, [side * 150, 646, 24], [30, 32, 26], furDark, 'head');
  scene.blob(4.05, [0, 602, 96], [130, 128, 70], FACE, 'head', { hi: 0.14, sh: 0.2 });
  scene.blob(4.1, [0, 556, 150], [94, 68, 34], MUZZLE, 'head', { hi: 0.18, sh: 0.2 });
  if (look.mouthTrait === 'puffed-cheeks' || look.mouthTrait === 'both') {
    for (const side of [-1, 1]) scene.blob(4.12, [side * 66, 548, 166], [34, 30, 14], lighten(MUZZLE, 0.22), 'head', FLAT);
  }
  for (const side of [-1, 1]) scene.blob(4.15, [side * 22, 586, 182], [8, 6, 3], '#4a4b53', 'head', FLAT);

  const face = look.face;
  const [mw, mh] = MOUTH_SIZE[face];
  if (mw > 0) {
    scene.blob(4.2, [0, 538, 180], [mw, mh, 6], MOUTH, 'head', FLAT);
    if (face === 'talking' || face === 'scream') scene.blob(4.22, [0, 522, 184], [mw * 0.6, mh * 0.42, 4], '#d6556b', 'head', FLAT);
    if (face === 'scream') {
      scene.poly(4.23, [[-mw * 0.7, 562, 186], [mw * 0.7, 562, 186], [mw * 0.7, 550, 186], [-mw * 0.7, 550, 186]], TOOTH, 'head');
    }
  } else if (face === 'smirk') {
    scene.custom(4.2, 'head', (ctx, at) => {
      const a = at([-34, 534, 182]);
      const b = at([40, 546, 182]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, b.y + 12 * a.s, b.x, b.y);
      ctx.strokeStyle = MOUTH;
      ctx.lineWidth = 6 * a.s;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
  } else {
    const y = face === 'angry' ? 526 : 536;
    scene.capsule(4.2, [-30, y, 182], [30, y, 182], 4, MOUTH, 'head');
  }
  if (look.mouthTrait === 'buck-teeth' || look.mouthTrait === 'both') {
    for (const side of [-1, 1]) {
      scene.poly(4.24, [[side * 3, 550, 188], [side * 19, 550, 188], [side * 19, 530, 188], [side * 3, 530, 188]], TOOTH, 'head');
    }
  }
  if (face === 'angry') {
    for (const side of [-1, 1]) scene.capsule(4.3, [side * 28, 676, 158], [side * 96, 698, 150], 6, MOUTH, 'head');
  }

  const eyeScale = face === 'big-eyes' ? 1.35 : 1;
  const glow = look.eyeStyle === 'glow';
  for (const side of [-1, 1]) {
    const ex = look.eyeStyle === 'crossed' ? side * 34 : side * 62;
    scene.blob(4.4, [ex, 648, 142], [29 * eyeScale, 33 * eyeScale * (blink ? 0.12 : 1), 8], glow ? darken(look.eyeColor, 0.3) : SCLERA, 'head', FLAT);
    if (blink) continue;
    if (look.eyeStyle === 'starry') {
      scene.custom(4.42, 'head', (ctx, at) => {
        const p = at([ex, 648, 152]);
        paintStar(ctx, p.x, p.y, 26 * eyeScale * p.s, '#ffd93b', 0.5);
      });
    } else if (glow) {
      scene.custom(4.42, 'head', (ctx, at) => {
        const p = at([ex, 648, 152]);
        ctx.save();
        ctx.shadowColor = look.eyeColor;
        ctx.shadowBlur = 26 * p.s;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 15 * p.s, 17 * p.s, 0, 0, TAU);
        ctx.fillStyle = look.eyeColor;
        ctx.fill();
        ctx.restore();
      });
    } else {
      const shift = look.eyeStyle === 'crossed' ? -side * 9 : 0;
      scene.blob(4.42, [ex + shift, 648, 150], [15 * eyeScale, 17 * eyeScale, 5], look.eyeColor, 'head', FLAT);
      scene.blob(4.44, [ex + shift - 5, 641, 154], [4.5, 4.5, 2], '#ffffff', 'head', FLAT);
    }
  }
  if (face === 'smirk') scene.capsule(4.46, [34, 700, 150], [96, 708, 146], 6, MOUTH, 'head');

  const lip = look.lip;
  if (lip === 'pacifier') {
    scene.blob(4.5, [0, 538, 190], [30, 30, 6], look.lipColor, 'head', FLAT);
    scene.blob(4.51, [0, 538, 196], [13, 13, 4], lighten(look.lipColor, 0.35), 'head', FLAT);
  }
  if (lip === 'tongue') {
    scene.blob(4.5, [0, 516, 186], [22, 34, 6], '#e2576d', 'head', FLAT);
    scene.capsule(4.51, [0, 528, 190], [0, 504, 190], 1.6, '#b83a50', 'head');
  }
  if (lip === 'toothpick') scene.capsule(4.5, [-6, 536, 188], [74, 570, 188], 3.5, '#d9b98a', 'head');
  if (lip === 'banana') {
    scene.custom(4.5, 'head', (ctx, at) => {
      const p = at([0, 536, 190]);
      ctx.beginPath();
      ctx.arc(p.x - 10 * p.s, p.y - 10 * p.s, 58 * p.s, -0.25, 0.85);
      ctx.strokeStyle = '#ffe239';
      ctx.lineWidth = 20 * p.s;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
  }
}

function addEyewear(scene: Scene, eyewear: GillaEyewearId) {
  const glass = '#17171c';
  if (eyewear === 'shades' || eyewear === 'iced-shades' || eyewear === 'vr-headset') {
    const headset = eyewear === 'vr-headset';
    scene.blob(4.8, [0, 648, 150], [128, headset ? 58 : 40, 16], headset ? SCLERA : glass, 'head', FLAT);
    if (eyewear === 'iced-shades') {
      for (const side of [-1, 1]) {
        scene.poly(4.81, [[side * 22, 668, 168], [side * 98, 668, 160], [side * 98, 636, 160], [side * 22, 636, 168]], '#e6e7ec', 'head');
      }
      for (const [x, y, r] of [[-84, 662, 5], [-46, 646, 3.5], [50, 662, 4], [86, 644, 5]] as const) {
        scene.custom(4.82, 'head', (ctx, at) => {
          const p = at([x, y, 170]);
          paintStar(ctx, p.x, p.y, r * p.s, '#ffffff', 0.35);
        });
      }
    }
    if (headset) scene.capsule(4.81, [-165, 648, 40], [165, 648, 40], 7, '#2b2b31', 'head');
  }
  if (eyewear === 'round-glasses' || eyewear === 'star-glasses') {
    for (const side of [-1, 1]) {
      scene.custom(4.8, 'head', (ctx, at) => {
        const c = at([side * 62, 648, 156]);
        if (eyewear === 'star-glasses') {
          paintStar(ctx, c.x, c.y, 46 * c.s, '#ffb02e', 0.5);
          return;
        }
        ctx.beginPath();
        ctx.arc(c.x, c.y, 36 * c.s, 0, TAU);
        ctx.fillStyle = 'rgba(159,232,255,0.18)';
        ctx.fill();
        ctx.strokeStyle = '#1c1c21';
        ctx.lineWidth = 6 * c.s;
        ctx.stroke();
      });
    }
    scene.capsule(4.8, [-26, 650, 156], [26, 650, 156], 5, '#1c1c21', 'head');
  }
  if (eyewear === 'ski-mask') {
    scene.blob(4.8, [0, 650, 136], [132, 46, 34], '#39d5ff', 'head', { hi: 0.24, sh: 0.26 });
    for (const side of [-1, 1]) scene.blob(4.81, [side * 62, 648, 168], [34, 20, 4], '#0f1014', 'head', FLAT);
  }
}

function addHat(scene: Scene, look: GillaLookState) {
  const hc = look.hatColor;
  const hd = darken(hc, 0.22);
  /** A flattened ellipsoid across the top of the head; hats use it for brims and bands. */
  const brim = (order: number, y: number, rx: number, ry: number, color: string, flat = false) =>
    scene.blob(order, [0, y, 10], [rx, ry, rx * 0.86], color, 'head', flat ? FLAT : undefined);
  const furDark = darken(look.furHex, 0.22);

  switch (look.hat) {
    case 'none':
      for (const [x, ry] of [[-52, 22], [0, 24], [52, 22]] as const) {
        scene.blob(5, [x, 766 - Math.abs(x) * 0.2, 44], [30, ry, 18], furDark, 'head');
      }
      break;
    case 'propeller':
      scene.blob(5, [0, 746, 10], [114, 74, 102], hc, 'head');
      brim(5.01, 742, 118, 20, hd, true);
      scene.capsule(5.02, [0, 806, 10], [0, 846, 10], 6, '#6b6c75', 'head');
      // Two crossed blades read as a propeller from any camera angle.
      scene.capsule(5.03, [-86, 856, 10], [86, 856, 10], 11, '#ff4766', 'head');
      scene.capsule(5.04, [-34, 856, -62], [34, 856, 78], 11, '#ff4766', 'head');
      scene.blob(5.05, [0, 856, 10], [13, 13, 13], '#ffc233', 'head', FLAT);
      break;
    case 'crown':
      for (const [x, h] of [[-92, 70], [-46, 96], [0, 112], [46, 96], [92, 70]] as const) {
        scene.poly(5, [[x - 24, 758, 58], [x + 24, 758, 58], [x, 758 + h, 30]], hc, 'head');
      }
      brim(5.01, 752, 108, 44, hc);
      for (const x of [-62, 0, 62]) scene.blob(5.02, [x, 752, 104], [9, 9, 4], '#ff4766', 'head', FLAT);
      break;
    case 'wizard':
      scene.poly(5, [[-112, 746, 20], [112, 746, 20], [58, 900, 10], [150, 1002, 0]], hc, 'head');
      brim(5.01, 742, 158, 22, hd);
      for (const [x, y, r] of [[-40, 806, 13], [34, 872, 10], [-6, 930, 8]] as const) {
        scene.custom(5.02, 'head', (ctx, at) => {
          const p = at([x, y, 64]);
          paintStar(ctx, p.x, p.y, r * p.s, '#ffe239', 0.5);
        });
      }
      break;
    case 'beanie':
      scene.blob(5, [0, 742, 10], [136, 88, 118], hc, 'head');
      brim(5.01, 704, 142, 30, hd, true);
      scene.blob(5.02, [0, 834, 10], [24, 24, 22], TOOTH, 'head', FLAT);
      break;
    case 'top-hat':
      scene.blob(5, [0, 846, 10], [100, 112, 92], hc, 'head');
      brim(5.01, 738, 162, 20, hd);
      brim(5.02, 766, 104, 20, hd, true);
      break;
    case 'cowboy':
      scene.blob(5, [0, 776, 10], [104, 56, 94], hc, 'head');
      brim(5.01, 738, 188, 20, hc);
      brim(5.02, 752, 108, 12, hd, true);
      break;
    case 'bucket':
      scene.blob(5, [0, 768, 10], [112, 54, 98], hc, 'head');
      brim(5.01, 728, 150, 18, hd);
      break;
    case 'santa':
      brim(5, 712, 146, 32, TOOTH);
      scene.poly(5.01, [[-134, 718, 30], [134, 718, 30], [112, 846, -10], [10, 906, -40], [-70, 870, -30]], hc, 'head');
      scene.blob(5.02, [118, 872, -14], [30, 30, 26], TOOTH, 'head', FLAT);
      break;
    case 'antlers':
      for (const side of [-1, 1]) {
        scene.capsule(5, [side * 96, 744, 10], [side * 132, 842, 6], 13, '#8e5a39', 'head');
        scene.capsule(5.01, [side * 118, 796, 8], [side * 168, 850, 4], 10, '#a56d46', 'head');
        scene.capsule(5.01, [side * 128, 836, 6], [side * 100, 898, 0], 9, '#a56d46', 'head');
      }
      break;
    case 'headphones':
      scene.custom(5, 'head', (ctx, at) => {
        const c = at([0, 640, 10]);
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 172 * c.s, 190 * c.s, 0, Math.PI * 1.12, Math.PI * 1.88);
        ctx.strokeStyle = hd;
        ctx.lineWidth = 16 * c.s;
        ctx.stroke();
      });
      for (const side of [-1, 1]) scene.blob(5.01, [side * 158, 640, 10], [34, 54, 48], hc, 'head');
      break;
    case 'party':
      scene.poly(5, [[-86, 736, 30], [86, 736, 30], [18, 934, -6]], hc, 'head');
      scene.poly(5.01, [[-64, 776, 26], [-40, 786, 26], [40, 800, 4], [64, 810, 4]], lighten(hc, 0.3), 'head');
      scene.poly(5.01, [[-36, 836, 16], [-20, 842, 16], [26, 858, 0], [42, 864, 0]], lighten(hc, 0.3), 'head');
      scene.blob(5.02, [18, 940, -6], [18, 18, 16], '#ff4766', 'head', FLAT);
      break;
    case 'bunny':
      for (const side of [-1, 1]) {
        scene.blob(5, [side * 58, 856, 0], [34, 118, 22], TOOTH, 'head', undefined, rotZ(side * -10));
        scene.blob(5.01, [side * 58, 862, 20], [18, 92, 6], '#ff9ec0', 'head', FLAT, rotZ(side * -10));
      }
      break;
    case 'cat-ears':
      for (const side of [-1, 1]) {
        scene.poly(5, [[side * 52, 742, 40], [side * 142, 740, 10], [side * 126, 846, -10]], hc, 'head');
        scene.poly(5.01, [[side * 76, 754, 44], [side * 128, 752, 20], [side * 120, 816, 0]], '#ff9ec0', 'head');
      }
      break;
    case 'viking':
      scene.blob(5, [0, 742, 10], [152, 86, 132], '#a5a7b0', 'head');
      brim(5.01, 710, 160, 18, '#d7d8de', true);
      for (const side of [-1, 1]) {
        scene.capsule(5.02, [side * 138, 746, 10], [side * 196, 820, 4], 17, TOOTH, 'head');
        scene.capsule(5.03, [side * 184, 796, 6], [side * 226, 858, 2], 10, TOOTH, 'head');
      }
      break;
    case 'halo':
      scene.custom(5, 'head', (ctx, at) => {
        const c = at([0, 872, 10]);
        ctx.save();
        ctx.shadowColor = '#ffe27a';
        ctx.shadowBlur = 22 * c.s;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 98 * c.s, 24 * c.s, 0, 0, TAU);
        ctx.strokeStyle = '#ffd23b';
        ctx.lineWidth = 13 * c.s;
        ctx.stroke();
        ctx.restore();
      });
      break;
  }
}

function buildCharacter(ctx: Ctx, look: GillaLookState, frame: Frame) {
  const { scene, paint } = createScene(ctx, frame, look);
  const fur = look.furHex;
  addBackAccessories(scene, look);
  addTorso(scene, fur);
  addNeckwear(scene, look.neck, look.neckColor);
  const arms = addArms(scene, frame.pose, fur);
  addHands(scene, arms, fur, frame.light);
  addHead(scene, look, frame.blink);
  addEyewear(scene, look.eyewear);
  addHat(scene, look);
  paint();
}

/* ---------- background, frame and composition ---------- */

function framePath(ctx: Ctx, circle: boolean) {
  ctx.beginPath();
  if (circle) ctx.arc(500, 500, 500, 0, TAU);
  else ctx.rect(0, 0, 1000, 1000);
}

function paintBackground(ctx: Ctx, look: GillaLookState, background: GillaBackground | null) {
  if (background) {
    // Cover-fit the uploaded photo into the square.
    const scale = Math.max(1000 / background.width, 1000 / background.height);
    const w = background.width * scale;
    const h = background.height * scale;
    ctx.drawImage(background.source, (1000 - w) / 2, (1000 - h) / 2, w, h);
    return;
  }
  if (look.transparentBg) return;
  const bg = look.bgHex;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1000, 1000);
  const light = lighten(bg, 0.13);
  const dark = darken(bg, 0.12);
  switch (look.pattern) {
    case 'glow': {
      const g = ctx.createRadialGradient(500, 430, 20, 500, 500, 720);
      g.addColorStop(0, lighten(bg, 0.3));
      g.addColorStop(1, bg);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1000, 1000);
      break;
    }
    case 'rays':
      ctx.fillStyle = light;
      for (let i = 0; i < 16; i += 2) {
        const a0 = (i / 16) * TAU;
        const a1 = ((i + 1) / 16) * TAU;
        ctx.beginPath();
        ctx.moveTo(500, 430);
        ctx.lineTo(500 + Math.cos(a0) * 1500, 430 + Math.sin(a0) * 1500);
        ctx.lineTo(500 + Math.cos(a1) * 1500, 430 + Math.sin(a1) * 1500);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case 'dots':
      ctx.fillStyle = dark;
      for (let y = 0; y < 11; y++) {
        for (let x = 0; x < 11; x++) {
          ctx.beginPath();
          ctx.arc(x * 110 + (y % 2 ? 55 : 0), y * 110, 26, 0, TAU);
          ctx.fill();
        }
      }
      break;
    case 'stripes':
      ctx.strokeStyle = dark;
      ctx.lineWidth = 46;
      for (let i = -20; i < 30; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 112 - 500, 1100);
        ctx.lineTo(i * 112 + 500, -100);
        ctx.stroke();
      }
      break;
    case 'checks':
      ctx.fillStyle = dark;
      for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2 === 0) ctx.fillRect(x * 100, y * 100, 100, 100);
      break;
    case 'bunker':
      ctx.fillStyle = '#2a2a31';
      ctx.fillRect(0, 0, 1000, 1000);
      ctx.strokeStyle = '#44444d';
      ctx.lineWidth = 3;
      for (let i = 0; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 100, 0);
        ctx.lineTo(i * 100, 1000);
        ctx.moveTo(0, i * 100);
        ctx.lineTo(1000, i * 100);
        ctx.stroke();
      }
      break;
    case 'forest':
      ctx.fillStyle = dark;
      for (let i = 0; i < 46; i++) {
        const x = ((i * 397) % 1040) - 20;
        const y = ((i * 613) % 1040) - 20;
        ctx.beginPath();
        ctx.ellipse(x, y, 54, 24, i, 0, TAU);
        ctx.fill();
      }
      break;
    default:
      break;
  }
  if (look.lighting === 'flashlight') {
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(0, 0, 1000, 1000);
    const sx = look.lightX * 1000;
    const sy = look.lightY * 1000;
    const g = ctx.createRadialGradient(sx, sy, 30, sx, sy, 720);
    g.addColorStop(0, 'rgba(255,244,214,0.5)');
    g.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1000, 1000);
  }
}

function paintRing(ctx: Ctx, ring: GillaRingStyle) {
  if (ring === 'none') return;
  if (ring === 'neon') {
    const g = ctx.createLinearGradient(0, 0, 1000, 1000);
    g.addColorStop(0, '#ff3fd8');
    g.addColorStop(1, '#25e6ff');
    ctx.strokeStyle = g;
  } else {
    ctx.strokeStyle = RING_COLORS[ring];
  }
  ctx.beginPath();
  ctx.arc(500, 500, 486, 0, TAU);
  ctx.lineWidth = 28;
  ctx.stroke();
}

function paintChecker(ctx: Ctx) {
  ctx.fillStyle = '#e9e9ec';
  ctx.fillRect(0, 0, 1000, 1000);
  ctx.fillStyle = '#cfcfd5';
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) if ((x + y) % 2 === 0) ctx.fillRect(x * 40, y * 40, 40, 40);
}

/**
 * Reused scratch canvases for the sticker outline, so exports do not allocate
 * per frame: one holds the character, the other its white silhouette.
 */
const scratch: { character?: HTMLCanvasElement; silhouette?: HTMLCanvasElement } = {};
function getScratchCanvases(px: number) {
  if (typeof document === 'undefined') return null;
  if (!scratch.character || scratch.character.width !== px) {
    scratch.character = document.createElement('canvas');
    scratch.silhouette = document.createElement('canvas');
    scratch.character.width = scratch.character.height = px;
    scratch.silhouette!.width = scratch.silhouette!.height = px;
  }
  return { character: scratch.character, silhouette: scratch.silhouette! };
}

export interface GillaRenderOptions {
  /** Side length in CSS pixels, before the pixel ratio is applied. */
  size: number;
  dpr?: number;
  /** Seconds; drives the idle bob and blink. 0 is the still export pose. */
  time?: number;
  idle?: boolean;
  /** Show a checkerboard behind a transparent background (preview only). */
  checker?: boolean;
  background?: GillaBackground | null;
}

export function renderGilla(canvas: HTMLCanvasElement, look: GillaLookState, options: GillaRenderOptions) {
  const px = Math.max(1, Math.round(options.size * (options.dpr ?? 1)));
  if (canvas.width !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const unit = px / 1000;
  const setUnit = (target: Ctx) => target.setTransform(unit, 0, 0, unit, 0, 0);
  setUnit(ctx);
  ctx.clearRect(0, 0, 1000, 1000);

  const t = options.time ?? 0;
  const idle = options.idle ?? false;
  const light: Light = { ...LIGHTS[look.lighting] };
  if (look.lighting === 'flashlight') {
    // The beam follows the pointer: aim from the head anchor toward it.
    const dx = (look.lightX - 0.5) * 1.7;
    const dy = look.lightY * 1.7 - 0.9;
    const len = Math.hypot(dx, dy) || 1;
    light.dir = [dx / len, dy / len];
  }
  const blinkPhase = (t % 4.2) / 0.13;
  const frame: Frame = {
    light,
    pose: GILLA_POSES.find((item) => item.id === look.pose) ?? GILLA_POSES[0],
    lift: idle ? Math.sin(t * 2.1) * 5 : 0,
    blink: idle && blinkPhase < 1,
  };

  ctx.save();
  framePath(ctx, look.frame === 'circle');
  ctx.clip();
  if (options.checker && look.transparentBg && !options.background) paintChecker(ctx);
  else paintBackground(ctx, look, options.background ?? null);

  const canvases = look.stickerOutline ? getScratchCanvases(px) : null;
  const lctx = canvases?.character.getContext('2d') ?? null;
  const sctx = canvases?.silhouette.getContext('2d') ?? null;
  if (canvases && lctx && sctx) {
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.clearRect(0, 0, px, px);
    setUnit(lctx);
    lctx.save();
    framePath(lctx, look.frame === 'circle');
    lctx.clip();
    buildCharacter(lctx, look, frame);
    lctx.restore();
    // Flatten the character to white, keeping its alpha as the die-cut shape.
    sctx.clearRect(0, 0, px, px);
    sctx.drawImage(canvases.character, 0, 0);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, px, px);
    sctx.globalCompositeOperation = 'source-over';
    ctx.save();
    for (const radius of OUTLINE_RADII) {
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * TAU;
        ctx.setTransform(1, 0, 0, 1, Math.cos(angle) * radius * unit, Math.sin(angle) * radius * unit);
        ctx.drawImage(canvases.silhouette, 0, 0);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(canvases.character, 0, 0);
    ctx.restore();
  } else {
    buildCharacter(ctx, look, frame);
  }
  ctx.restore();

  if (look.frame === 'circle') paintRing(ctx, look.ring);
}
