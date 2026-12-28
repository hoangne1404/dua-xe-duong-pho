// ───────── 数学 ─────────
const Q = new URLSearchParams(location.search);
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix: (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)] };
const M4 = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul: (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; },
  tr: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], sc: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  ax: (u, a) => { const [x, y, z] = u, c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]; },
  basis: (x, y, z, p = [0, 0, 0]) => [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1],
  p: (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]],
  d: (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]],
  about: (p, r) => M4.mul(M4.tr(...p), M4.mul(r, M4.tr(-p[0], -p[1], -p[2]))),
  inv: m => { const a = m, b = []; const s0 = a[0] * a[5] - a[1] * a[4], s1 = a[0] * a[6] - a[2] * a[4], s2 = a[0] * a[7] - a[3] * a[4], s3 = a[1] * a[6] - a[2] * a[5], s4 = a[1] * a[7] - a[3] * a[5], s5 = a[2] * a[7] - a[3] * a[6], c5 = a[10] * a[15] - a[11] * a[14], c4 = a[9] * a[15] - a[11] * a[13], c3 = a[9] * a[14] - a[10] * a[13], c2 = a[8] * a[15] - a[11] * a[12], c1 = a[8] * a[14] - a[10] * a[12], c0 = a[8] * a[13] - a[9] * a[12]; const d = 1 / (s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);
    return [(a[5] * c5 - a[6] * c4 + a[7] * c3) * d, (-a[1] * c5 + a[2] * c4 - a[3] * c3) * d, (a[13] * s5 - a[14] * s4 + a[15] * s3) * d, (-a[9] * s5 + a[10] * s4 - a[11] * s3) * d, (-a[4] * c5 + a[6] * c2 - a[7] * c1) * d, (a[0] * c5 - a[2] * c2 + a[3] * c1) * d, (-a[12] * s5 + a[14] * s2 - a[15] * s1) * d, (a[8] * s5 - a[10] * s2 + a[11] * s1) * d, (a[4] * c4 - a[5] * c2 + a[7] * c0) * d, (-a[0] * c4 + a[1] * c2 - a[3] * c0) * d, (a[12] * s4 - a[13] * s2 + a[15] * s0) * d, (-a[8] * s4 + a[9] * s2 - a[11] * s0) * d, (-a[4] * c3 + a[5] * c1 - a[6] * c0) * d, (a[0] * c3 - a[1] * c1 + a[2] * c0) * d, (-a[12] * s3 + a[13] * s1 - a[14] * s0) * d, (a[8] * s3 - a[9] * s1 + a[10] * s0) * d]; },
  look: (e, t, up = [0, 1, 0]) => { const z = v3.norm(v3.sub(e, t)), x = v3.norm(v3.cross(up, z)), y = v3.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -v3.dot(x, e), -v3.dot(y, e), -v3.dot(z, e), 1]; },
  persp: (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; },
  ortho: (r, t, n, f) => [1 / r, 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (n + f) / (n - f), 1]
};
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, rr = (a, b) => a + (b - a) * rnd();
const hsh = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

// ───────── 网格拼装 ─────────
let LODH = 1; // 网格精度倍数：影子、倒影和远处的小层用粗的
class Mesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.b = []; this.w = []; }
  get nv() { return this.p.length / 3; }
  vert(p, n, c, m) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2], m); return this.nv - 1; }
  box(ctr, h, rot, col, m, bev = .012) { if (LODH > 1.5) { const R = rot || M4.id(); for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, n = [0, 0, 0], b = this.nv; n[ax] = s; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = [0, 0, 0]; p[ax] = s * h[ax]; p[u] = i * h[u]; p[v] = j * h[v]; this.vert(v3.add(ctr, M4.d(R, p)), M4.d(R, n), col, m); } this.i.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } return this; } // 圆角盒
    bev = Math.min(bev, h[0] * .49, h[1] * .49, h[2] * .49); const R = rot || M4.id();
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, base = this.nv; const g = k => [-h[k], -h[k] + bev, h[k] - bev, h[k]], gu = g(u), gv = g(v);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = [0, 0, 0]; p[ax] = s * h[ax]; p[u] = gu[i]; p[v] = gv[j]; const q = p.map((x, k) => clamp(x, -h[k] + bev, h[k] - bev)); const n = v3.norm(v3.sub(p, q)); const w = v3.add(q, v3.mul(n, bev)); this.vert(v3.add(ctr, M4.d(R, w)), M4.d(R, n), col, m); }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = base + i * 4 + j; this.i.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } }
    return this;
  }
  lathe(pr, seg, ctr, col, m, squash = 1) { seg = Math.max(8, Math.round(seg / LODH)); // pr: [r,y][]
    const base = this.nv, N = pr.length; for (let k = 0; k < N; k++) { const a = pr[Math.max(0, k - 1)], b = pr[Math.min(N - 1, k + 1)]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; for (let s = 0; s <= seg; s++) { const t = s / seg * Math.PI * 2, c = Math.cos(t), q = Math.sin(t); this.vert([ctr[0] + pr[k][0] * c, ctr[1] + pr[k][1], ctr[2] + pr[k][0] * q * squash], [nx * c, ny, nx * q], typeof col === 'function' ? col(k / (N - 1), t) : col, m); } }
    for (let k = 0; k < N - 1; k++) for (let s = 0; s < seg; s++) { const a = base + k * (seg + 1) + s, b = a + seg + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); } return this;
  }
  tube(path, rad, seg, col, m) { seg = Math.max(4, Math.round(seg / LODH));
    const base = this.nv, N = path.length; let up = [.13, .2, .97]; for (let k = 0; k < N; k++) { const t = v3.norm(v3.sub(path[Math.min(N - 1, k + 1)], path[Math.max(0, k - 1)])); const x = v3.norm(v3.cross(up, t)), y = v3.cross(t, x); up = y; const r = typeof rad === 'number' ? rad : rad[k]; for (let s = 0; s <= seg; s++) { const a = s / seg * Math.PI * 2, n = v3.add(v3.mul(x, Math.cos(a)), v3.mul(y, Math.sin(a))); this.vert(v3.add(path[k], v3.mul(n, r)), n, col, m); } }
    for (let k = 0; k < N - 1; k++) for (let s = 0; s < seg; s++) { const a = base + k * (seg + 1) + s, b = a + seg + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); } return this;
  }
  ell(ctr, r, col, m, rot, seg = 14, bump = 0) { if (LODH > 1.5) seg = 6; const base = this.nv, R = rot || M4.id(), h = seg >> 1; for (let j = 0; j <= h; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, b = j / h * Math.PI; const n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; const k = 1 + bump * (hsh(Math.round(n[0] * 3), Math.round(n[1] * 3), Math.round(n[2] * 3) + ctr[0]) - .5); this.vert(v3.add(ctr, M4.d(R, [n[0] * r[0] * k, n[1] * r[1] * k, n[2] * r[2] * k])), v3.norm(M4.d(R, [n[0] / r[0], n[1] / r[1], n[2] / r[2]])), col, m); } for (let j = 0; j < h; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i, b = a + seg + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); } return this; }
  // 距离场 → 光滑网格（surface nets）
  sdf(f, lo, hi, h, colf, m, wf) { h *= LODH;
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1); const I = (x, y, z) => x + nx * (y + ny * z);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) { let x = 0; while (x < nx) { const d = f(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h); const k = I(x, y, z); F[k] = d; let sk = Math.min(nx - x - 1, Math.floor(Math.abs(d) * .6 / h) - 2); for (let q = 1; q <= sk; q++) F[k + q] = d; x += Math.max(1, sk + 1); } }
    const e = h * .5;
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const k = I(x, y, z); const v = [F[k], F[k + 1], F[k + nx], F[k + nx + 1], F[k + nx * ny], F[k + nx * ny + 1], F[k + nx * ny + nx], F[k + nx * ny + nx + 1]]; let ms = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) ms |= 1 << q; if (ms === 0 || ms === 255) continue;
      let sx = 0, sy = 0, sz = 0, c = 0; for (let a = 0; a < 8; a++) for (let b = 1; b < 8; b <<= 1) { if (a & b) continue; const o = a | b; if ((v[a] < 0) === (v[o] < 0)) continue; const t = v[a] / (v[a] - v[o]); sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2 & 1) + (b === 4 ? t : 0); c++; }
      const p = [lo[0] + (x + sx / c) * h, lo[1] + (y + sy / c) * h, lo[2] + (z + sz / c) * h]; const g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
      id[k] = this.vert(p, v3.norm(g), colf(p), m); if (wf) { const w = wf(p); this.b.push(...w[0]); this.w.push(...w[1]); }
    }
    const sx = 1, sy = nx, sz = nx * ny; const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? this.i.push(a, b, c, a, c, d) : this.i.push(a, c, b, a, d, c); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const k = I(x, y, z), s = F[k] < 0; if (s !== (F[k + sx] < 0)) quad(id[k], id[k - sy], id[k - sy - sz], id[k - sz], s); if (s !== (F[k + sy] < 0)) quad(id[k], id[k - sz], id[k - sx - sz], id[k - sx], s); if (s !== (F[k + sz] < 0)) quad(id[k], id[k - sx], id[k - sx - sy], id[k - sy], s); }
    return this;
  }
  rig(from, bone) { for (let k = from; k < this.nv; k++) { this.b.push(bone, 0, 0, 0); this.w.push(1, 0, 0, 0); } return this; }
}
// 距离函数
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const dEll = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const k0 = Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)), k1 = Math.sqrt(x * x / (a * a * a * a) + y * y / (b * b * b * b) + z * z / (c * c * c * c)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const dCap = (x, y, z, A, B, ra, rb) => { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2]; const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); };

// ───────── 龙（直着建：+z 向前，身体在 z<0，长 50，半径约 1）─────────
const radAt = z => { const s = clamp(-z / 50); return mix(.74, 1.12, sstep(0, .22, s)) * mix(1, .10, Math.pow(sstep(.35, 1, s), 1.15)); };
function ribbon(m, root, dir, L, w, amp, curl = [0, 0, 0], seg = 8, ph = rnd()) { // 飘带：须、鬃、火焰
  const b = m.nv; let d = v3.norm(dir), p = root.slice(); const side0 = v3.norm(v3.cross(d, Math.abs(d[1]) > .8 ? [1, 0, 0] : [0, 1, 0])); const tw = rr(-.6, .6);
  for (let k = 0; k <= seg; k++) { const t = k / seg, W = w * Math.pow(1 - t, .65) * (1 + .5 * Math.sin(t * 3.1)); const up = v3.norm(v3.cross(side0, d)); const s = v3.norm(v3.add(v3.mul(side0, Math.cos(tw + t)), v3.mul(up, Math.sin(tw + t)))); const n = v3.norm(v3.cross(d, s)); for (const q of [-1, 1]) m.vert(v3.add(p, v3.mul(s, q * W)), n, [t, ph, amp], 4); p = v3.add(p, v3.mul(d, L / seg)); d = v3.norm(v3.add(d, v3.mul(curl, 1 / seg))); }
  for (let k = 0; k < seg; k++) { const a = b + k * 2; m.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
}
function buildDragon() {
  seed = 11; const m = new Mesh();
  // 身
  { const N = 380, S = 42, b = m.nv; for (let k = 0; k <= N; k++) { const z = .5 - 50.5 * k / N, r = radAt(z); for (let s = 0; s <= S; s++) { const a = s / S * Math.PI * 2 - Math.PI, x = Math.sin(a), y = Math.cos(a); m.vert([x * r * .94, y * r * (y < 0 ? .92 : 1.06), z], v3.norm([x, y, 0]), [0, 0, 0], 1); } } for (let k = 0; k < N; k++) for (let s = 0; s < S; s++) { const a = b + k * (S + 1) + s, c = a + S + 1; m.i.push(a, a + 1, c, a + 1, c + 1, c); } }
  // 背鳍：一排向后倒的火焰
  for (let z = -.6; z > -49; z -= .62) { if(z < -3.5 && z > -7.45) continue; const r = radAt(z), h = (.75 + .35 * Math.sin(z * 2.1) + rr(-.1, .1)) * Math.pow(r, .8), b = m.nv; const y = r * 1.0; m.vert([0, y - .15, z + .34], [1, 0, 0], [.0, 0, 0], 3); m.vert([0, y - .15, z - .52], [1, 0, 0], [.0, 0, 0], 3); m.vert([.03, y + h * .55, z - .42], [1, .2, 0], [.55, 0, 0], 3); m.vert([-.02, y + h, z - .95], [1, .2, 0], [1, 0, 0], 3); m.i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  // 头：距离场
  const cap = (A, B, ra, rb) => (x, y, z) => dCap(x, y, z, A, B, ra, rb); const jawT = [0, -.80, 2.75]; const jaw = cap([0, -.42, .7], jawT, .40, .20), snout = (x, y, z) => dCap(x * .86, y * 1.12, z, [0, .22, 1.3], [0, .10, 3.15], .56, .40);
  const head = (x, y, z) => { const ax = Math.abs(x); let d = dEll(x, y, z, 0, .30, .55, .82, .78, 1.25); d = smin(d, snout(x, y, z), .35); d = smin(d, dEll(ax, y, z, .17, .42, 3.26, .25, .24, .30), .20); d = smax(d, -dEll(ax, y, z, .20, .46, 3.56, .09, .10, .14), .06);
    d = smin(d, dCap(ax, y, z, [.36, .84, 1.95], [.66, .92, .75], .13, .20), .16); d = smin(d, dEll(ax, y, z, .62, -.05, .75, .34, .42, .60), .25); d = smax(d, -dEll(ax, y, z, .66, .50, 1.52, .20, .20, .30), .12); d = smin(d, dCap(x, y, z, [0, .70, 2.5], [0, .95, 1.2], .10, .16), .22);
    const lip = .05 * Math.sin(z * 7.5) * sstep(1.2, 1.7, z); d = smax(d, -(y + .16 + lip) - (z < 1 ? 1 : 0) * 3 * sstep(1.25, .9, z), .10); d = smin(d, jaw(x * .8, y, z), .10); d = smin(d, dEll(ax, y, z, 0, -.92, 2.95, .16, .16, .20), .15); return d; };
  m.sdf(head, [-1.15, -1.25, -.9], [1.15, 1.35, 3.8], .055, () => [0, 0, 0], 2);
  { const mk = (x, y, z, h, r, dn) => { const b = m.nv, S = 6; for (let s = 0; s < S; s++) { const a = s / S * 6.283; m.vert([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [Math.cos(a), 0, Math.sin(a)], [0, 0, 0], 5); } m.vert([x * .96, y + h * dn, z - .05], [0, dn, 0], [0, 0, 0], 5); for (let s = 0; s < S; s++) m.i.push(b + s, b + (s + 1) % S, b + S); }; for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) { const z = 1.45 + k * .26; mk(s * (.50 - .035 * k), -.10, z, k === 5 ? .52 : .22, .07, -1); } for (let k = 0; k < 6; k++) { const z = 1.45 + k * .24; mk(s * (.34 - .035 * k), -.50 - .05 * k, z, k === 5 ? .40 : .18, .06, 1); } }
    m.ell([0, -.36, 2.1], [.20, .05, .95], [.7, .1, .06], 3, M4.rx(.16), 10); } // 牙与舌
  // 角、耳
  for (const s of [-1, 1]) { const H = [[.36, .95, .75], [.50, 1.65, .35], [.62, 2.35, -.35], [.92, 2.95, -1.25], [1.0, 3.55, -1.9]].map(p => [p[0] * s, p[1], p[2]]); m.tube(H, [.21, .19, .16, .12, .015], 8, [0, 0, 0], 8); m.tube([[.56 * s, 2.05, -.05], [.90 * s, 2.55, .25], [1.10 * s, 3.05, .25]], [.14, .10, .01], 7, [0, 0, 0], 8); m.tube([[.76 * s, 2.65, -.80], [.60 * s, 3.25, -.75], [.62 * s, 3.75, -1.05]], [.11, .08, .01], 6, [0, 0, 0], 8);
    ribbon(m, [.80 * s, .62, .15], [s * .9, .35, -.9], 1.15, .26, .25, [0, .2, -.4], 6);
    // 眼
    m.ell([.60 * s, .50, 1.54], [.17, .20, .23], [.60 * s, .50, 1.54], 6, null, 18);
    // 长须
    ribbon(m, [.36 * s, .30, 3.15], [s * 1.0, .55, .55], 9.5, .085, 2.3, [s * .3, -.5, -3.4], 26, s > 0 ? .2 : .7); ribbon(m, [.30 * s, .12, 3.0], [s * 1.0, -.2, .2], 4.6, .062, 1.2, [0, -.6, -2.2], 14);
    // 眉、腮、鬃
    for (let k = 0; k < 5; k++) ribbon(m, [(.52 + .05 * k) * s, .95, 1.35 - k * .16], [s * .45, .7, -.8], rr(.7, 1.2), .10, .3, [0, .1, -.9], 6);
    for (let k = 0; k < 15; k++) { const t = k / 14; ribbon(m, [s * (.80 - .1 * Math.abs(t - .5)), mix(-.55, .85, t), mix(.55, -.25, t) + rr(-.2, .2)], [s * .75, rr(-.25, .35), -.9], rr(1.8, 3.4), rr(.14, .24), .9, [s * -.4, rr(-.2, .5), -.8], 9); } }
  for (let k = 0; k < 26; k++) { const t = k / 25; ribbon(m, [rr(-.35, .35), 1.0 - .05 * t, .3 - t * 3.4], [rr(-.5, .5), .85, -.9], rr(1.8, 3.6) * (1 - .35 * t), rr(.15, .26), .9, [0, -.2, -1.0], 9); }
  for (let k = 0; k < 9; k++) ribbon(m, [rr(-.16, .16), -1.0, 2.9 - k * .14], [rr(-.2, .2), -.9, -.45], rr(.9, 1.9), .10, .5, [0, .2, -.7], 8); // 胡
  // 腿与爪
  const leg = (z0, s, sc, rear) => { const r = radAt(z0); const P = [[.55 * r, -.35 * r, 0], [1.55, -.95, -1.1], [2.05, -2.05, .15], [2.15, -2.75, .55]].map(p => [p[0] * s * sc, p[1] * sc, z0 + p[2] * sc * (rear ? .9 : 1)]); m.tube(P, [.62 * sc, .46 * sc, .28 * sc, .24 * sc], 10, [0, 0, 0], 7); m.ell(P[3], [.34 * sc, .22 * sc, .40 * sc], [0, 0, 0], 7, null, 12);
    for (const [dx, dz] of [[-.55, .75], [-.18, 1.0], [.22, .98], [.60, .70], [.05, -.85]]) { const q = v3.add(P[3], [dx * sc, -.05 * sc, dz * .55 * sc]), e = v3.add(P[3], [dx * 1.5 * sc, .10 * sc, dz * 1.15 * sc]), f = v3.add(P[3], [dx * 1.7 * sc, -.55 * sc, dz * 1.55 * sc]); m.tube([P[3], q, e], [.17 * sc, .15 * sc, .12 * sc], 7, [0, 0, 0], 7); m.tube([e, v3.add(v3.mix(e, f, .5), [0, .08 * sc, 0]), f], [.13 * sc, .10 * sc, .01], 6, [0, 0, 0], 9); }
    for (let k = 0; k < 7; k++) ribbon(m, v3.add(v3.mix(P[1], P[2], k / 7), [0, .1, -.2]), [s * .5, .35, -1], rr(1.1, 2.2) * sc, .15, .6, [0, .3, -.5], 7); };
  for (const s of [-1, 1]) { leg(-9.5, s, 1.0, false); leg(-29, s, .86, true); }
  for (let k = 0; k < 22; k++) { const a = rnd() * 6.283; ribbon(m, [0, 0, -49.6 + rr(0, 1.6)], [Math.cos(a) * .55, Math.sin(a) * .55, -1], rr(2.6, 5.2), rr(.16, .30), 1.1, [-Math.cos(a) * .4, .1, -.2], 9); } // 尾焰
  return m;
}
// ───────── 山 ─────────
function buildPeak(k, lod) { // 高 1，底半径约 1
  const J = lod ? 14 : 44, A = lod ? 16 : 46, m = new Mesh(); const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const h = (a, b) => hsh(((a % 12) + 12) % 12, b, k * 7.3); return mix(mix(h(i, j), h(i + 1, j), f), mix(h(i, j + 1), h(i + 1, j + 1), f), g); };
  const top = [.30, .18, .42, .24][k], sq = [1, .72, 1.25, .8][k], lean = [.05, .12, -.08, .1][k];
  const R = (u, h) => { const c = u * 12; let r = mix(1, top, Math.pow(h, .75)); r *= Math.pow(Math.max(0, 1 - Math.pow(h, 7)), .5) * .96 + .04; const rg = Math.abs(n2(c * 1, h * 2.2) * 2 - 1), r2 = Math.abs(n2(c * 2, h * 6 + 9) * 2 - 1); r *= .72 + .48 * rg + .18 * r2; r += .05 * Math.sin(h * 26 + 6 * n2(c, 3)) * (1 - h) * .6; const step = Math.floor(h * 5 + n2(c, 1)) / 5; r += .10 * (step - h); return Math.max(.004, r); };
  const pt = (u, h) => { const r = R(u, h), a = u * Math.PI * 2; return [Math.cos(a) * r + lean * h * h * 2, h * (1 - .06 * n2(u * 12, 5)), Math.sin(a) * r * sq]; };
  for (let j = 0; j <= J; j++) for (let i = 0; i <= A; i++) { const h = j / J, u = i / A; const p = pt(u, h), e = .012; const du = v3.sub(pt((u + e) % 1, h), pt((u - e + 1) % 1, h)), dh = v3.sub(pt(u, Math.min(1, h + e)), pt(u, Math.max(0, h - e))); du[1] *= 3; dh[1] *= 3; let n = v3.norm(v3.cross(dh, du)); if (h > .985) n = [0, 1, 0]; m.vert(p, n, [0, 0, 0], 0); }
  for (let j = 0; j < J; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; m.i.push(a, b, a + 1, a + 1, b, b + 1); }
  const tops = []; for (let q = 0; q < 60 && tops.length < 12; q++) { const u = hsh(q, k, 3), h = .55 + .43 * hsh(q, k, 5); const p = pt(u, h); tops.push([p[0] * .93, p[1], p[2] * .93]); } m.tops = tops; return m;
}
function buildPine() { seed = 77; const m = new Mesh(); m.tube([[0, -.3, 0], [.1, .5, 0], [-.05, 1.1, .05], [.12, 1.7, 0]], [.09, .075, .05, .02], 5, [.2, .13, .1], 0); for (const [x, y, z, r] of [[.55, .75, .1, .62], [-.55, 1.1, -.1, .55], [.35, 1.45, -.15, .5], [-.05, 1.8, .05, .42]]) m.ell([x, y, z], [r, r * .26, r * .8], [0, 0, 0], 0, null, 9, .5); return m; }
function buildArch() { const m = new Mesh(); const f = (x, y, z) => { const n = .16 * Math.sin(x * 5 + y * 3) * Math.sin(z * 6 + y * 4) + .10 * Math.sin(y * 13 + x * 3) + .05 * Math.sin(x * 17 + z * 11); const a = Math.atan2(y, x), r = Math.hypot(x, y * .92); const w = .30 + .14 * Math.sin(a * 2 + .6); return (Math.hypot(r - 1.42, z * .85) - w - n * .55) * .7; }; m.sdf(f, [-2.2, -.6, -.75], [2.2, 2.35, .75], .075, () => [0, 0, 0], 0); for (let k = 1; k < m.p.length; k += 3) m.p[k] = (m.p[k] + .6) / 2.9; return m; }
function buildTemple() { const m = new Mesh(), w = [.62, .10, .07], r = [.12, .13, .16]; const roof = (y, s) => { for (const q of [-1, 1]) { const b = m.nv; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) { const u = i / 3 - 1, v = j / 4; m.vert([u * s * (1 + .12 * v), y + .55 * s * Math.pow(1 - v, 1.7) + .16 * s * Math.pow(Math.abs(u), 3) * v, q * v * s * .8], v3.norm([0, .8, q * .6]), r, 0); } for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = b + i * 5 + j; m.i.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } } }; m.box([0, .1, 0], [1.1, .12, .85], null, [.7, .68, .62], 0, 0.001); for (const x of [-.8, -.27, .27, .8]) for (const z of [-.55, .55]) m.box([x, .65, z], [.06, .5, .06], null, w, 0, .001); m.box([0, .65, 0], [.7, .45, .42], null, [.85, .78, .62], 0, .001); roof(1.15, 1.15); m.box([0, 1.75, 0], [.5, .25, .35], null, w, 0, .001); roof(2.0, .75); return m; }
function buildKoi() { const m = new Mesh(); const K0 = [[-1.75, .04, .02], [-1.7, .06, .03], [-1.2, .13, .09], [-.5, .32, .24], [.2, .42, .31], [.8, .36, .28], [1.2, .20, .18], [1.38, .03, .03], [1.4, .01, .01]], pr = [], S = 16; for (let k = 1; k < 7; k++) for (let q = 0; q < 4 + (k > 5 ? 1 : 0); q++) { const t = q / 4, c = i => .5 * (2 * K0[k][i] + (K0[k + 1][i] - K0[k - 1][i]) * t + (2 * K0[k - 1][i] - 5 * K0[k][i] + 4 * K0[k + 1][i] - K0[k + 2][i]) * t * t + (3 * K0[k][i] - K0[k - 1][i] - 3 * K0[k + 1][i] + K0[k + 2][i]) * t * t * t); pr.push([c(0), Math.max(.01, c(1)), Math.max(.01, c(2))]); } const b = m.nv; for (const [z, h, w] of pr) for (let s = 0; s <= S; s++) { const a = s / S * 6.2832; m.vert([Math.sin(a) * w, Math.cos(a) * h, z], v3.norm([Math.sin(a) / w, Math.cos(a) / h, 0]), [0, 0, 0], 0); } for (let k = 0; k < pr.length - 1; k++) for (let s = 0; s < S; s++) { const a = b + k * (S + 1) + s, c = a + S + 1; m.i.push(a, a + 1, c, a + 1, c + 1, c); }
  const fin = (...P) => { const q = m.nv; P.forEach(p => m.vert(p, [1, .1, 0], [0, 0, 0], 0)); for (let k = 1; k < P.length - 1; k++) m.i.push(q, q + k, q + k + 1); }; fin([0, 0, -1.5], [0, .16, -1.72], [0, .46, -2.12], [0, .62, -2.55], [0, .36, -2.38], [0, .10, -2.10], [0, -.10, -2.10], [0, -.36, -2.38], [0, -.62, -2.55], [0, -.46, -2.12], [0, -.16, -1.72]); fin([0, .36, .5], [0, .78, -.1], [0, .55, -.6], [0, .28, -.7]); for (const s of [-1, 1]) fin([s * .22, -.15, .75], [s * .55, -.25, .58], [s * .88, -.36, .22], [s * .92, -.38, .0], [s * .74, -.34, -.08], [s * .48, -.27, .1], [s * .24, -.2, .35]); return m; }
function buildCrane() { const m = new Mesh(), W = [.97, .96, .93], B = [.08, .08, .10]; m.ell([0, 0, 0], [.13, .13, .5], W, 0, null, 10); m.tube([[0, .03, .4], [0, .08, .8], [0, .10, 1.15]], [.07, .035, .03], 6, B, 0); m.ell([0, .11, 1.2], [.045, .05, .08], [.85, .12, .08], 0, null, 8); m.tube([[0, .10, 1.25], [0, .08, 1.55]], [.02, .004], 5, [.45, .42, .3], 0); for (const x of [-.05, .05]) m.tube([[x, -.03, -.4], [x, -.03, -1.3]], [.018, .01], 4, B, 0);
  for (const s of [-1, 1]) { const b = m.nv, N = 9; for (let k = 0; k <= N; k++) { const t = k / N, x = s * (.08 + 1.75 * t), z0 = .24 - .10 * t - .25 * t * t, z1 = z0 - mix(.55, .42, t) * (1 - Math.pow(t, 6) * .8); m.vert([x, .04, z0], [0, 1, 0], W, 0); m.vert([x, .04, mix(z0, z1, .6)], [0, 1, 0], W, 0); m.vert([x, .03, z1 - (k % 2) * .05], [0, 1, 0], t > .35 ? B : W, 0); } for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const a = b + k * 3 + j; m.i.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } } return m; }

// ───────── 着色器：直接在“纸面颜色”里作画 ─────────
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);} float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.3;a*=.5;}return s;}
const vec3 INK=vec3(.085,.088,.10);
`;
// 天就是纸。远处的一切都溶进它
const SKY = `
uniform vec3 uPap,uSkyT,uSunD,uSunC,uEye; uniform float uSunA,uWash,uTime,uFog,uFlat;
vec3 sky(vec3 d,float sk){ float h=max(d.y,0.); vec3 c=mix(uPap,uSkyT,smoothstep(.02,.62,h)); vec2 q=d.xz/(h+.22); float n=fbm(q*1.1+vec2(uTime*.02,0.)); float w=smoothstep(.42,.75,n+.12*vn(q*6.)); c*=1.-uWash*w*smoothstep(.02,.25,h)*.55;
 float s=dot(d,uSunD); c=mix(c,uSunC,sk*uSunA*(smoothstep(.9925,.9929,s)*.94+.22*pow(max(s,0.),18.))); return mix(c,uPap,uFlat); } vec3 sky(vec3 d){ return sky(d,1.); }
float fogA(float dist){ return 1.-exp(-pow(dist*uFog,1.35)); }
`;
const VS_SKY = HEAD + `uniform vec3 uX,uY,uZ; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vD=uX*p.x+uY*p.y+uZ; gl_Position=vec4(p,1.,1.); }`;
const FS_SKY = HEAD + SKY + `in vec3 vD; out vec4 o; void main(){ o=vec4(sky(normalize(vD)),0.); }`;
// ── 山 ──
const VS_MT = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=5) in vec4 aI; layout(location=6) in vec4 aJ;
uniform mat4 uVP; uniform vec3 uEye; out vec3 vN,vW,vL; out vec4 vC,vJ; out float vH;
void main(){ float c=cos(aJ.x),s=sin(aJ.x); vec3 p=vec3(aP.x*aI.w,aP.y*aJ.y,aP.z*aI.w); vL=p; vN=normalize(vec3(aN.x/aI.w,aN.y/aJ.y,aN.z/aI.w)); p.xz=mat2(c,s,-s,c)*p.xz; vN.xz=mat2(c,s,-s,c)*vN.xz; vW=p+aI.xyz; vC=aC; vJ=aJ; vH=aP.y; gl_Position=uVP*vec4(vW,1.); }`;
const FS_MT = HEAD + SKY + `
in vec3 vN,vW,vL; in vec4 vC,vJ; in float vH; out vec4 o; uniform float uCol,uWaveR,uWaveA,uMt,uDark,uGold,uKind; uniform vec3 uWave;
void main(){ vec3 wd=vW-uEye; float dist=length(wd); if(uFlat<.5&&dist<46.&&dist<20.+34.*fbm(vW.xy*.07+vW.z*.05)) discard; vec3 V=wd/dist,N=normalize(vN); vec3 bg=sky(V,smoothstep(.25,.75,fogA(dist))); float nv=abs(dot(N,V));
 float wr=length(vW.xz-uWave.xz)+30.*(vn(vW.xz*.02)-.5); float wv=uWaveA*(1.-smoothstep(uWaveR-60.,uWaveR,wr)); float col=max(uCol,wv); float ring=uWaveA*exp(-pow((wr-uWaveR+20.)/26.,2.));
 float far=smoothstep(200.,900.,dist); float a=atan(vL.z,vL.x),y=vL.y; vec3 c; float t;
 if(uKind<.5){ // 皴：竖向拉长的褶皱线
  vec2 q=vec2(a*7.+vJ.z*31.,y*.018); float n1=vn(q*vec2(2.2,1.)+vn(q*3.)*.7),n2=vn(q*vec2(6.,3.1)+9.); float cr=1.-abs(n1*2.-1.),c2=1.-abs(n2*2.-1.); float near=1.-smoothstep(120.,520.,dist);
  float lit=dot(N,normalize(vec3(-.55,.6,.35)))*.5+.5; float dry=vn(vec2(a*60.,y*.35)); t=.14+.44*smoothstep(.25,1.,vH)+.50*pow(cr,5.)+.32*pow(c2,6.)*near*(.4+.6*dry)+.40*(1.-lit); t+=.22*pow(1.-nv,2.5); float moss=smoothstep(.62,.78,vn(vec2(a*26.,y*.22))*(.62+.6*max(N.y,0.)))*near; t+=.55*moss*smoothstep(.2,.5,vH);
  t=clamp(t,0.,1.); c=mix(uPap*vec3(.97,.965,.95),INK,t*.92);
  vec3 g=mix(vec3(.70,.55,.36),vec3(.24,.55,.42),smoothstep(.16,.50,vH+.12*(n1-.5))); g=mix(g,vec3(.06,.29,.52),smoothstep(.52,.86,vH+.25*(vJ.z-.5)+.1*(n1-.5))); g*=1.12-.62*t*t; g=mix(g,vec3(.04,.12,.16),.65*pow(cr,6.)); g=mix(g,vec3(.93,.72,.30),smoothstep(.50,.92,1.-nv)*.75*near+.35*pow(c2,10.)*near); vec3 dusk=mix(vec3(.52,.13,.09),vec3(.98,.66,.26),clamp(.75*lit+.35*pow(1.-nv,2.)-.35*t,0.,1.)); g=mix(g,dusk,uGold); c=mix(c,g,col);
 } else if(uKind<1.5){ t=.72+.28*vn(vL.xz*9.); c=mix(mix(uPap,INK,t),mix(vec3(.05,.24,.20),vec3(.42,.12,.07),uGold)*(.7+.6*max(N.y,0.)),col*.92); }
 else { c=mix(mix(uPap,vC.rgb,.92),INK,.25*(1.-max(N.y,0.))); }
 c=mix(c,vec3(1.,.86,.45),clamp(ring*.85,0.,1.)); c*=1.-uDark*.45;
 float mist=smoothstep(-.02,.40,(vW.y-6.)/170.+.26*(fbm(vW.xz*.012+vec2(uTime*.05,vW.y*.01))-.5)); float f=(1.-fogA(dist))*mist*uMt; if(uKind>.5) f*=1.-smoothstep(260.,420.,dist);
 if(uKind>.5&&f<.03) discard; if(uFlat>.5&&(f<.30||fbm(vW.xz*.021)*.8+.62*vH>uMt*1.7-.18)) discard; o=vec4(mix(bg,c,f),f*exp(-dist/420.)); }`;
// ── 龙：整条龙建成“直的”，在顶点里沿着脊线弯过去 ──
const SPINE = `uniform sampler2D uSp; uniform float uThick,uLen,uYaw,uPitch,uSpeedK; const float L0=50.,NR=95.;
vec4 sp(int r,float s){ float k=clamp(s,0.,1.)*NR; int i=int(min(floor(k),NR-1.)); return mix(texelFetch(uSp,ivec2(i,r),0),texelFetch(uSp,ivec2(i+1,r),0),k-float(i)); }`;
const VS_DR = HEAD + SPINE + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; uniform mat4 uVP; uniform float uTime,uSway; out vec3 vN,vW,vL; out vec4 vC; out float vS;
void main(){ vec3 p=aP,n=aN; float m=floor(aC.a+.5); vL=aP; vC=aC;
 if(m==4.){ float k=aC.r,ph=aC.g*6.283; float w=k*k*uSway; p.x+=w*aC.b*(sin(uTime*3.1+ph-k*3.4)*.55+sin(uTime*5.3+ph*2.-k*5.)*.25); p.y+=w*aC.b*(cos(uTime*2.7+ph*1.7-k*3.)*.45); }
 if(m==7.||m==9.){ float k=abs(p.x)-.7; if(k>0.){ float side=sign(p.x); p.z+=k*.35*sin(uTime*2.2+side*1.5+p.z*.2); p.y+=k*.25*sin(uTime*2.2+side*1.5+p.z*.2+1.); } }
 float hk=smoothstep(-2.,1.2,p.z); if(hk>0.){ p=(p+vec3(0.,0.,1.5))*(1.+.32*hk)-vec3(0.,0.,1.5); float a=uYaw*hk,b=uPitch*hk; float c=cos(a),s=sin(a); vec3 q=p-vec3(0.,0.,-1.5); q.xz=mat2(c,-s,s,c)*q.xz; n.xz=mat2(c,-s,s,c)*n.xz; c=cos(b);s=sin(b); q.yz=mat2(c,-s,s,c)*q.yz; n.yz=mat2(c,-s,s,c)*n.yz; p=q+vec3(0.,0.,-1.5); }
 float s=clamp(-p.z/L0,0.,1.); vS=s; vec3 P=sp(0,s).xyz,X=normalize(sp(1,s).xyz),Y=normalize(sp(2,s).xyz),T=cross(X,Y); float ex=p.z>0.?p.z:min(p.z+L0,0.); vec3 w=P+(X*p.x+Y*p.y+T*ex)*uThick; vN=X*n.x+Y*n.y+T*n.z; vW=w; gl_Position=uVP*vec4(w,1.); }`;
const FS_DR = HEAD + SKY + `
in vec3 vN,vW,vL; in vec4 vC; in float vS; out vec4 o; uniform float uDraw,uDCol,uEyeOn,uDark,uRim,uDrA,uGlow;
float scale(vec2 p,out float sh){ float r=floor(p.y); for(int j=1;j>=0;j--){ float k=r-float(j); vec2 q=vec2(fract(p.x+.5*mod(k,2.))-.5,p.y-k); float d=length(vec2(q.x/.63,q.y/1.42)); if(d<1.){ sh=clamp(1.-d,0.,1.); return smoothstep(.80,.93,d)+.35*smoothstep(.10,.0,abs(q.x))*smoothstep(.2,.6,d)*step(d,.8); } } sh=0.; return 1.; }
void main(){ float M=floor(vC.a+.5); vec3 wd=vW-uEye; float dist=length(wd); vec3 V=wd/dist,N=normalize(vN); if(dot(N,V)>0.) N=-N; float nv=-dot(N,V);
 // 自尾向头“长”出来
 float edge=(1.-uDraw)+.05*(fbm(vec2(vL.z*1.3,atan(vL.x,vL.y)*2.))-.5); float hs=vL.z>0.?-vL.z/50.:vS; float rv=(hs*.93+.07)-edge; if(uDraw<1.2&&rv<0.) discard; float wet=uDraw<1.2?exp(-max(rv,0.)*22.):0.;
 float a=atan(vL.x,vL.y),px=fwidth(vL.z)*2.; float t=0.; vec3 ink,c; float ln=0.,sh=0.; float under=smoothstep(2.05,2.45,abs(a));
 vec3 deep=vec3(.03,.20,.25),mid=vec3(.07,.44,.42),gold=vec3(.96,.74,.30);
 if(M==1.||M==7.){ float k=M==7.?3.2:1.55; float fade=1.-smoothstep(.25,.9,px*k); ln=scale(vec2(a*(M==7.?2.4:3.1),-vL.z*k),sh)*fade; float pl=under*(1.-step(6.5,M)); float bl=smoothstep(.78,.95,fract(-vL.z*1.25))*fade; ln=mix(ln,bl,pl);
  t=mix(.54-.34*smoothstep(.3,2.0,abs(a)),.04,pl)+.22*(1.-fade)*(1.-pl); t+=ln*.70; t-=.24*sh*(1.-pl)*fade; c=mix(mix(deep,mid,sh*.9+.1),mix(gold,vec3(.98,.93,.80),.6),pl); c=mix(c,gold,ln*(1.-pl)*.85); c=mix(c,vec3(.45,.20,.08),ln*pl*.7); }
 else if(M==2.){ float n=fbm(vL.xz*3.+vL.y*2.); t=.02+.30*n+.30*smoothstep(.55,1.2,vL.y)+.35*smoothstep(.9,.2,vL.z)*smoothstep(.35,.7,n); t+=.55*smoothstep(.16,.0,abs(vn(vec2(vL.z*4.,vL.y*6.)+n)-.5)*2.); t+=.5*smoothstep(.34,.20,length(vec2(vL.z-1.54,(vL.y-.50)*1.1)))*step(.4,abs(vL.x)); c=mix(deep,mid,n+.3*N.y); c=mix(c,gold,.35*smoothstep(.55,.8,n)); }
 else if(M==3.){ t=.55+.4*vC.r; c=mix(vec3(.80,.18,.09),gold,vC.r); }
 else if(M==4.){ float st=vn(vec2(vC.g*90.+vL.x*6.,vC.r*3.)); t=mix(.98,.40,fract(vC.g*7.3))-.30*st*vC.r; if(vC.b<1.15&&vC.r>.55&&st<(vC.r-.55)*1.6) discard; c=mix(vec3(.74,.14,.07),gold,.25+.6*vC.r*st); }
 else if(M==5.){ t=.04+.25*(1.-nv); c=vec3(.97,.94,.86)*(.75+.25*nv); }
 else if(M==9.){ t=.92-.3*nv; c=mix(vec3(.25,.12,.06),gold,.4*nv); }
 else if(M==8.){ t=.08+.45*smoothstep(.45,.7,vn(vL.yz*vec2(14.,3.)))+.4*smoothstep(1.4,.9,vL.y); c=mix(vec3(.72,.55,.32),gold,.5+.5*N.y); }
 else { // 眼：先是空白，点了才亮
  vec3 q=vL-vC.rgb; vec2 e=vec2(q.z,q.y)/.20; float r=length(e-vec2(.12,.02)); vec3 blank=mix(vec3(.97,.96,.93),INK,smoothstep(.80,1.05,length(e))); vec3 on=mix(vec3(1.,.80,.22),vec3(.95,.42,.05),smoothstep(.2,.8,r)); on=mix(on,vec3(.03),smoothstep(.36,.28,length((e-vec2(.12,.02))*vec2(1.7,1.)))); on=mix(on,vec3(1.),smoothstep(.17,.10,length(e-vec2(.28,.30)))); on=mix(on,INK,smoothstep(.86,1.05,length(e))); o=vec4(mix(blank,on*(1.+.3*uGlow),uEyeOn),.9); return; }
 float rim=pow(1.-nv,2.4); ink=mix(uPap*.985,INK,clamp(t+rim*.75,0.,1.)*.96); c*=.62+.55*max(dot(N,normalize(vec3(-.4,.8,.3))),0.)+.10; c=mix(c,vec3(.03,.06,.09),rim*.55); c+=vec3(1.,.72,.35)*uGlow*rim*.5; vec3 k=mix(ink,c,uDCol); float rb=clamp(ln*.62+rim*1.1+(1.-clamp(t,0.,1.))*.34,0.,1.); k=mix(k,mix(vec3(.045,.05,.07),vec3(.90,.94,.98),rb),clamp(uDark*1.7,0.,1.)*(1.-.5*uDCol)); k=mix(k,vec3(.90,.94,1.),uRim*pow(1.-nv,1.6)*.85); k=mix(k,INK,wet*.8); 
 vec3 glint=normalize(normalize(vec3(-.4,.84,.24))-V);
 float gloss=pow(max(0.,dot(N,glint)),36.)*(.21+.52*sh);
 k+=vec3(1.,.85,.54)*gloss+vec3(.01,.065,.08)*rim;
 k=mix(vec3(dot(k,vec3(.2126,.7152,.0722))),k,1.18);
 float f=1.-fogA(dist*.35); o=vec4(mix(sky(V),k,f*uDrA),uDrA*exp(-dist/420.)); if(uDrA<.02) discard; }`;
// ── 笔迹：起笔、行笔、飞白、收笔 ──
const VS_RB = HEAD + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; uniform mat4 uVP; out vec4 vQ; out vec3 vW; out float vE; void main(){ vQ=aQ; vE=aP.w; vW=aP.xyz; gl_Position=uVP*vec4(aP.xyz,1.); }`;
const FS_RB = HEAD + SKY + `in vec4 vQ; in vec3 vW; in float vE; out vec4 o; uniform float uRA,uRFog,uRScale; uniform vec3 uRC;
void main(){ float w=max(vQ.z,1e-4),v=vQ.x,U=vQ.y,E=vE; float tot=U+E,pr=U/max(tot,1e-4);
 float a1=vQ.y/uRScale; float nlow=fbm(vec2(a1*.9,v*.8+3.))-.5,nhi=vn(vec2(a1*7.,v*9.))-.5,fib=vn(vec2(a1*30.,v*4.))-.5;
 float s0=U/w+.38*v+.25*nlow,s1=E/w-.25*v+.3*nlow; float lim=1.; if(s0<1.) lim=min(lim,sqrt(max(0.,1.-(1.-s0)*(1.-s0)))); if(s1<.9) lim=min(lim,sqrt(max(0.,1.-(.9-s1)*(.9-s1)/.81)));
 float ed=smoothstep(0.,.035,lim*(.955+.10*nlow+.035*nhi+.02*fib)-abs(v)); 
 float dry=clamp(vQ.w+.42*smoothstep(.50,.98,pr)-.25*smoothstep(.12,0.,pr),0.,.85); float st=vn(vec2(v*13.+nlow*1.5,a1*.35))*.6+vn(vec2(v*34.+5.,a1*.9))*.4; float edgeDry=.22*smoothstep(.35,.95,abs(v)); float k=smoothstep(dry*.95-.10,dry*.95+.08,st+.10-edgeDry*dry*1.6+.12*(1.-dry));
 float pool=.955+.045*smoothstep(.5,.97,abs(v))-.05*fbm(vec2(a1*.8,v*1.1)); float d=length(vW-uEye); float a=ed*k*pool*uRA*mix(1.,1.-fogA(d),uRFog); if(a<.004) discard; o=vec4(uRC*a,a); }`;
// ── 雾团、光点、浪、雨、鸟 ──
const VS_BB = HEAD + `layout(location=5) in vec4 aI; layout(location=6) in vec4 aJ; uniform mat4 uVP; uniform vec3 uCX,uCY; out vec2 vU; out vec4 vJ; out vec3 vW; void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vU=p; vJ=aJ; vec3 w=aI.xyz+(uCX*p.x*aJ.x+uCY*p.y)*aI.w; vW=w; gl_Position=uVP*vec4(w,1.); }`;
const FS_BB = HEAD + SKY + `in vec2 vU; in vec4 vJ; in vec3 vW; out vec4 o; uniform float uMode,uA; uniform vec3 uC;
void main(){ float r=length(vU); vec3 wd=vW-uEye; float d=length(wd); if(uMode<.5){ if(r>1.) discard; vec2 nq=vU*1.6+vJ.y*19.+vec2(uTime*.03,0.); float n=vn(nq)*.62+vn(nq*2.6+7.)*.33; float a=smoothstep(1.,.15,r+.55*(n-.5))*vJ.z*uA; a*=smoothstep(26.,90.,d)*(1.-.7*fogA(d)); o=vec4(mix(uPap,uSkyT,.12)*a,a); }
 else if(uMode<1.5){ float pop=vJ.z; float g=exp(-r*r*7.)*.55+smoothstep(.30,.24,r)+.8*smoothstep(.05,.0,abs(r-.52-.06*sin(uTime*4.+vJ.y*9.))); if(pop>0.) g=smoothstep(.10,.0,abs(r-pop))*(1.-pop)*1.6; g*=1.-fogA(d*.6); vec3 c=mix(uC,vec3(1.,.97,.85),smoothstep(.22,.05,r)); float a=clamp(g,0.,1.)*uA; o=vec4(c*a,a*.85); }
 else { float an=atan(vU.y,vU.x); float fl=vn(vec2(an*2.5+uTime*2.,r*3.-uTime*3.))*.5; float core=smoothstep(.34,.30,r); float ha=exp(-pow(max(r-.28,0.)*(3.2-fl*2.),1.2)*1.6)*(1.-core); vec3 c=mix(vec3(1.,.55,.12),vec3(1.,.96,.82),core*(.6+.4*smoothstep(.3,.0,length(vU-vec2(-.08,.1))))); float a=clamp(core+ha*.75,0.,1.)*smoothstep(1.,.8,r)*uA; o=vec4(c*a,a*core); } }`;
const VS_LN = HEAD + `uniform mat4 uVP; uniform vec3 uEye,uCX,uCY,uVel; uniform float uTime,uMode,uBox; out vec2 vU; out float vF; void main(){ int id=gl_InstanceID; float f=float(id); vec3 h=vec3(h11(f+.3),h11(f*1.7+9.),h11(f*2.3+51.)); vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vU=p; vec3 vel=uMode<.5?vec3(-14.,-150.,5.):vec3(sin(f)*4.,-3.-3.*h.x,cos(f*1.3)*4.); vec3 q=h*uBox+vel*uTime; if(uMode>.5) q+=vec3(sin(uTime*1.3+f),cos(uTime*1.7+f*2.),sin(uTime+f*3.))*3.; q=mod(q-uEye+uBox*.5,uBox)-uBox*.5; float d=length(q); vF=smoothstep(uBox*.5,uBox*.32,d)*(uMode<.5?smoothstep(3.,12.,d):smoothstep(12.,24.,d)); vec3 c=uEye+q; vec3 w;
 if(uMode<.5){ vec3 dir=vel*.030-uVel*.012; vec3 s=normalize(cross(dir,q)); w=c+dir*p.y+s*p.x*max(.035,d*.0009); } else { float a=uTime*(1.+h.y*2.)+f; vec3 x=uCX*cos(a)+uCY*sin(a),y=(uCY*cos(a)-uCX*sin(a))*(.35+.5*abs(sin(uTime*2.+f))); w=c+(x*p.x+y*p.y)*(.22+.25*h.z)-uVel*.006*p.y; } gl_Position=uVP*vec4(w,1.); }`;
const FS_LN = HEAD + `in vec2 vU; in float vF; out vec4 o; uniform float uMode,uA; uniform vec3 uC; void main(){ float a=uMode<.5?(1.-abs(vU.x))*(1.-vU.y*vU.y)*.55:smoothstep(1.,.75,length(vU)); a*=vF*uA; o=vec4(uC*a,a*.0); o.a=a; }`;
// ── 鱼与鹤 ──
const VS_FS = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=5) in vec4 aI; layout(location=6) in vec4 aJ; uniform mat4 uVP; uniform vec3 uEye; uniform float uTime,uBird; out vec3 vN,vW,vL; out vec4 vC; out float vR;
void main(){ vec3 p=aP,n=aN; float ph=aJ.w*6.283; if(uBird<.5){ float k=smoothstep(.6,-1.6,p.z); p.x+=k*.42*sin(uTime*9.+ph+p.z*2.2); } else { float k=max(abs(p.x)-.12,0.); float fl=sin(uTime*(4.2+aJ.w)+ph); p.y+=k*k*.32*fl+k*.22*fl; p.z-=k*.10; } vec3 f=normalize(aJ.xyz),x=normalize(cross(vec3(0,1,0),f)+vec3(1e-4,0,0)),y=cross(f,x); vN=x*n.x+y*n.y+f*n.z; vL=aP; vC=aC; vR=aJ.w; vW=aI.xyz+(x*p.x+y*p.y+f*p.z)*aI.w*smoothstep(16.,48.,distance(aI.xyz,uEye)); gl_Position=uVP*vec4(vW,1.); }`;
const FS_FS = HEAD + SKY + `in vec3 vN,vW,vL; in vec4 vC; in float vR; out vec4 o; uniform float uBird,uA; void main(){ vec3 wd=vW-uEye; float d=length(wd); vec3 V=wd/d,N=normalize(vN); float nv=abs(dot(N,V)); vec3 c; if(uBird<.5){ float n=vn(vL.xz*vec2(3.,2.2)+vR*50.); c=mix(vec3(.98,.95,.90),vec3(.86,.16,.07),smoothstep(.42,.50,n+.12*(vR-.5))); c=mix(c,vec3(.98,.70,.22),step(.8,vR)); c=mix(c,INK,step(vL.z,-1.05)*.25+smoothstep(.13,.05,length(vL-vec3(sign(vL.x)*.26,.08,.95)))); } else c=vC.rgb; c=mix(c,INK,pow(1.-nv,2.)*.55); float f=(1.-fogA(d))*uA; o=vec4(mix(sky(V),c,f),f*exp(-d/420.)); }`;
// ── 收拾成一张画 ──
const VS_FULL = HEAD + `out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const FS_FIN = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uS,uPT; uniform vec2 uRes; uniform float uTime,uInv,uBlur,uVig,uGrain,uLine,uWhite,uFlash,uAsp; uniform vec2 uCtr;
void main(){ vec2 px=1./uRes; float sc=uRes.y/900.; vec4 pt=texture(uPT,uv*vec2(uAsp,1.)*1.6); vec2 u=uv+(pt.xy-.5)*px*3.2*sc; vec3 c; float A;
 if(uBlur>.01){ vec2 d=(u-uCtr); float r=length(d*vec2(uAsp,1.)); d*=uBlur*.055*smoothstep(.12,.75,r); float j=h21(gl_FragCoord.xy)-.5; vec4 s=vec4(0); for(int i=0;i<8;i++) s+=texture(uS,u-d*(float(i)+j)/8.); c=s.rgb/8.; A=s.a/8.; } else { vec4 s=texture(uS,u); c=s.rgb; A=s.a; }
 // 轮廓：深度断开的地方勾一道墨，粗细随纸纹
 float w=(1.1+1.5*pt.z)*sc; float a0=texture(uS,u+vec2(w,0)*px).a,a1=texture(uS,u-vec2(w,0)*px).a,a2=texture(uS,u+vec2(0,w)*px).a,a3=texture(uS,u-vec2(0,w)*px).a; float mx=max(max(a0,a1),max(a2,a3)),mn=min(min(a0,a1),min(a2,a3)); float e=smoothstep(.10,.34,(mx-mn)/(mx+.05))*smoothstep(.02,.22,mx)*uLine*(.45+.75*pt.w); c=mix(c,INK,clamp(e,0.,.92));
 vec3 l4=(texture(uS,u+px*4.*sc).rgb+texture(uS,u-px*4.*sc).rgb+texture(uS,u+vec2(4.,-4.)*px*sc).rgb+texture(uS,u+vec2(-4.,4.)*px*sc).rgb)*.25; c+=(c-l4)*.28; // 墨边略沉
 float lum=dot(c,vec3(.3,.59,.11)); c*=1.+uGrain*((pt.z-.5)*.16+(pt.w-.5)*.10*(1.-lum)); c=mix(c,vec3(1.,.985,.95)*(1.-lum)*1.02+.02,uInv); vec2 q=(uv-.5)*vec2(uAsp/1.6,1.); c*=1.-uVig*smoothstep(.32,.95,length(q))*.55; c=mix(c,vec3(1.,.99,.96),uFlash); c=mix(c,vec3(.955,.935,.885)*(1.+uGrain*(pt.z-.5)*.1),uWhite); o=vec4(c+(h21(gl_FragCoord.xy+uTime)-.5)/255.,1.); }`;
const FS_PT = HEAD + `in vec2 uv; out vec4 o; float tn(vec2 p,float s){ vec2 q=p*s,i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
#define H(a) h21(mod(i+a,s)+s)
 return mix(mix(H(vec2(0)),H(vec2(1,0)),f.x),mix(H(vec2(0,1)),H(vec2(1,1)),f.x),f.y); } void main(){ float a=tn(uv,24.)*.5+tn(uv,64.)*.3+tn(uv,160.)*.2,b=tn(uv+.37,24.)*.5+tn(uv+.37,64.)*.3+tn(uv+.37,160.)*.2; float f=0.; for(int k=0;k<3;k++){ vec2 q=k==0?vec2(uv.x*200.,uv.y*18.):k==1?vec2(uv.x*22.,uv.y*170.):vec2(uv.x*340.,uv.y*300.); vec2 i=floor(q),r=fract(q); r=r*r*(3.-2.*r); vec2 S=k==0?vec2(200.,18.):k==1?vec2(22.,170.):vec2(340.,300.); f+=mix(mix(h21(mod(i,S)+float(k)*7.),h21(mod(i+vec2(1,0),S)+float(k)*7.),r.x),mix(h21(mod(i+vec2(0,1),S)+float(k)*7.),h21(mod(i+1.,S)+float(k)*7.),r.x),r.y)/3.; } o=vec4(a,b,f,tn(uv,40.)*.6+tn(uv,130.)*.4); }`;

let T=0;const P={len:78,und:1};
let hist = []; const NRG = 96, SPA = new Float32Array(NRG * 12); let spT, headP = [0, 0, 0], ringP = [];
function pushHist(p, up) { const l = hist[hist.length - 1]; if (l) { const d = v3.len(v3.sub(p, l.p)); if (d < .5) return; hist.push({ p: p.slice(), up: up.slice(), d }); } else hist.push({ p: p.slice(), up: up.slice(), d: 0 }); if (hist.length > 900) hist.splice(0, 200); }
function spine(head, up) {
  const rp = [], ru = []; let i = hist.length - 1, a = { p: head, up }, acc = 0; let b = hist[i] || a, L = v3.len(v3.sub(a.p, b.p)); const step = P.len / (NRG - 1);
  for (let k = 0; k < NRG; k++) { const want = k * step; while (acc + L < want && i > 0) { acc += L; a = b; i--; b = hist[i]; L = v3.len(v3.sub(a.p, b.p)); } const t = L > 1e-5 ? (want - acc) / L : 0; rp.push(v3.mix(a.p, b.p, Math.min(t, 60))); ru.push(v3.mix(a.up, b.up, clamp(t))); }
  // 游动：横摆为主，带一点起伏
  if (P.und > .001) { const q = rp.map(p => p.slice()); for (let k = 0; k < NRG; k++) { const s = k * step, t = v3.norm(v3.sub(q[Math.max(0, k - 1)], q[Math.min(NRG - 1, k + 1)])), y = v3.norm(ru[k]), x = v3.norm(v3.cross(y, t)), e = P.und * sstep(2, 26, s); rp[k] = v3.add(q[k], v3.add(v3.mul(x, e * 4.2 * Math.sin(s * .135 - T * 4.6)), v3.mul(y, e * 1.7 * Math.sin(s * .10 - T * 3.3 + 1)))); } }
  let Y = ru[0]; for (let k = 0; k < NRG; k++) { const t = v3.norm(v3.sub(rp[Math.max(0, k - 1)], rp[Math.min(NRG - 1, k + 1)])); let y = v3.sub(ru[k], v3.mul(t, v3.dot(ru[k], t))); if (v3.len(y) < .12) y = v3.sub(Y, v3.mul(t, v3.dot(Y, t))); y = v3.norm(y); Y = y; const x = v3.norm(v3.cross(y, t)); SPA.set([...rp[k], 1], k * 4); SPA.set([...x, 0], (NRG + k) * 4); SPA.set([...y, 0], (NRG * 2 + k) * 4); }
  ringP = rp; headP = rp[0]; }
export {buildDragon,VS_DR,FS_DR,SPA};export function deform(t,p,u,reset,d){T=t;if(reset){hist=[];for(let i=100;i>0;i--)pushHist(v3.sub(p,v3.mul(d,i)),u)}pushHist(p,u);spine(p,u)}