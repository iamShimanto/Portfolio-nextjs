function hash(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function push(target: Float32Array, index: number, x: number, y: number, z: number) {
  const o = index * 3;
  target[o] = x;
  target[o + 1] = y;
  target[o + 2] = z;
}

export type Formations = {
  hero: Float32Array;
  globe: Float32Array;
  lattice: Float32Array;
  wave: Float32Array;
  focus: Float32Array;
  seed: Float32Array;
  scale: Float32Array;
};

export function buildFormations(count: number): Formations {
  const hero = new Float32Array(count * 3);
  const globe = new Float32Array(count * 3);
  const lattice = new Float32Array(count * 3);
  const wave = new Float32Array(count * 3);
  const focus = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const scale = new Float32Array(count);

  const side = Math.ceil(Math.cbrt(count));
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const s = hash(i, 1);
    const t = hash(i, 2);
    const u = hash(i, 3);
    seed[i] = s;
    scale[i] = 0.55 + hash(i, 4) * 1.15;

    // Hero: orbital torus with a denser inner core.
    if (i % 7 === 0) {
      const r = 0.55 + s * 0.35;
      const theta = t * Math.PI * 2;
      const phi = Math.acos(2 * u - 1);
      push(
        hero,
        i,
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.82,
        r * Math.sin(phi) * Math.sin(theta),
      );
    } else {
      const ring = 1.55 + (s - 0.5) * 0.42;
      const tube = 0.28 + u * 0.22;
      const a = t * Math.PI * 2;
      const b = hash(i, 5) * Math.PI * 2;
      push(
        hero,
        i,
        (ring + tube * Math.cos(b)) * Math.cos(a),
        tube * Math.sin(b) * 0.85,
        (ring + tube * Math.cos(b)) * Math.sin(a),
      );
    }

    // About: globe-like constellation with a few latitude bands.
    const y = 1 - (i / Math.max(count - 1, 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const band = i % 11 === 0 ? 0.08 : 0;
    const gr = 2.15 + band;
    push(globe, i, Math.cos(theta) * radius * gr, y * gr, Math.sin(theta) * radius * gr);

    // Skills: neural lattice.
    const ix = i % side;
    const iy = Math.floor(i / side) % side;
    const iz = Math.floor(i / (side * side));
    const span = 4.8;
    push(
      lattice,
      i,
      (ix / Math.max(side - 1, 1) - 0.5) * span + (s - 0.5) * 0.04,
      (iy / Math.max(side - 1, 1) - 0.5) * span * 0.78 + (t - 0.5) * 0.04,
      (iz / Math.max(side - 1, 1) - 0.5) * span * 0.62 + (u - 0.5) * 0.04,
    );

    // Projects: wide wave grid.
    const cols = Math.ceil(Math.sqrt(count * 1.6));
    const gx = i % cols;
    const gz = Math.floor(i / cols);
    const rows = Math.ceil(count / cols);
    const x = (gx / Math.max(cols - 1, 1) - 0.5) * 7.2;
    const z = (gz / Math.max(rows - 1, 1) - 0.5) * 4.4;
    const wy = Math.sin(x * 1.35) * 0.72 + Math.cos(z * 1.55) * 0.38;
    push(wave, i, x, wy, z);

    // Contact: focused convergence.
    if (i % 4 === 0) {
      const a = t * Math.PI * 2;
      const rr = 1.15 + (s - 0.5) * 0.08;
      push(focus, i, Math.cos(a) * rr, (u - 0.5) * 0.08, Math.sin(a) * rr);
    } else {
      const r = 0.22 + s * 0.55;
      const phi = Math.acos(2 * u - 1);
      const th = t * Math.PI * 2;
      push(
        focus,
        i,
        r * Math.sin(phi) * Math.cos(th),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(th),
      );
    }
  }

  return { hero, globe, lattice, wave, focus, seed, scale };
}
