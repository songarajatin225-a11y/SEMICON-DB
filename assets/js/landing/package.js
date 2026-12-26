// The second half of the story, from die to finished chip, drawn on a 2D canvas in parallel projection.
// Like the wafer, it is a pure function of its inputs: attach, stack, bond, mold, finish and final each run from 0 to 1.
const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t;
const GOLD = "#D9A93A", ELEV = .62, SUB = .1, DIE = .56, T = .085, N = 7;   // substrate half-width is 1
const BLOCKS = [[.04, .05, .34, .4], [.42, .05, .54, .18], [.42, .27, .25, .34], [.71, .27, .25, .34], [.04, .49, .34, .46], [.42, .65, .16, .3], [.62, .65, .34, .3]];

export function createPackage(canvas, box) {
  const g = canvas.getContext("2d");
  let k = 1, X = 0, Y = 0, S = 1, ca = 1, sa = 0;
  const se = Math.sin(ELEV), ce = Math.cos(ELEV);
  const pt = (x, y, z) => [X + (x * ca - y * sa) * S, Y + ((x * sa + y * ca) * se - z * ce) * S];
  const poly = (ps, fill, line) => { g.beginPath(); ps.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } };
  // the four sides, as [normal, first corner, second corner]; a side faces the viewer when its rotated normal points down the screen
  const SIDES = [[1, 0, 1, -1, 1, 1], [0, 1, 1, 1, -1, 1], [-1, 0, -1, 1, -1, -1], [0, -1, -1, -1, 1, -1]];
  const near = s => s[0] * sa + s[1] * ca > 0;
  function block(cx, cy, w, z0, z1, side, top, line) {
    SIDES.filter(near).forEach(s => {
      const p = [s[2] * w + cx, s[3] * w + cy], q = [s[4] * w + cx, s[5] * w + cy];
      poly([pt(...p, z0), pt(...q, z0), pt(...q, z1), pt(...p, z1)], side[s[0] ? 0 : 1], line);
    });
    poly([pt(cx - w, cy - w, z1), pt(cx + w, cy - w, z1), pt(cx + w, cy + w, z1), pt(cx - w, cy + w, z1)], top, line);
  }
  // draws in the unit square of a horizontal face
  function onFace(cx, cy, w, z, f) {
    const [ox, oy] = pt(cx - w, cy - w, z), [ax, ay] = pt(cx + w, cy - w, z), [bx, by] = pt(cx - w, cy + w, z);
    g.save(); g.transform(ax - ox, ay - oy, bx - ox, by - oy, ox, oy); f(); g.restore();
  }
  function die(cx, cy, w, z, sheen) {
    block(cx, cy, w, z, z + T, ["#5d6b72", "#46535a"], "#8fa3ab");
    onFace(cx, cy, w, z + T, () => {
      const c = g.createLinearGradient(-.3 + sheen, 0, .9 + sheen, 1);
      ["#6f93c4", "#8fc7b5", "#e3cf9a", "#c9b6d8", "#7fa8b8"].forEach((h, i) => c.addColorStop(i / 4, h));
      g.fillStyle = c; g.fillRect(0, 0, 1, 1);
      BLOCKS.forEach(([x, y, a, b], i) => { g.fillStyle = `rgba(20,40,60,${.1 + .07 * (i % 3)})`; g.fillRect(x, y, a, b); });
      g.fillStyle = "rgba(255,255,255,.3)"; for (let i = 0; i < 9; i++) g.fillRect(.44 + i * .055, .08, .022, .12);
    });
  }
  function wires(cx, cy, z, bond, front) {
    SIDES.forEach((s, i) => {
      if (near(s) !== front) return;
      for (let j = 0; j < N; j++) {
        const f = clamp(bond * 4 * N - i * N - j); if (!f) continue;
        const u = (j / (N - 1) - .5) * 1.7, at = r => [cx + s[0] * r + s[1] * u * DIE * (r > DIE ? 1.25 : 1), cy + s[1] * r - s[0] * u * DIE * (r > DIE ? 1.25 : 1)];
        const a = pt(...at(DIE * .93), z + T), c = pt(...at(.6), z + T + .3), d = pt(...at(.86), z);
        g.beginPath(); g.moveTo(...a);
        for (let n = 1; n <= 10; n++) { const t = n / 10 * f, q = 1 - t; g.lineTo(q * q * a[0] + 2 * q * t * c[0] + t * t * d[0], q * q * a[1] + 2 * q * t * c[1] + t * t * d[1]); }
        g.strokeStyle = GOLD; g.lineWidth = Math.max(1.2, S * .012); g.stroke();
      }
    });
  }
  function unit(cx, cy, v, main, alpha) {
    g.globalAlpha = alpha;
    const top = SUB, H = .5, lift = main ? .16 * v.finish : 0;
    const z = q => q + lift;
    if (main && v.finish > 0) {
      const r = .088, pin = -.7 + .7 * clamp(v.final * 1.6);
      for (let n = 0; n < 64; n++) {
        const [i, j] = sa > 0 ? [n >> 3, n & 7] : [7 - (n >> 3), n & 7], x = cx - .9 + i * .257, y = cy - .9 + j * .257, [px, py] = pt(x, y, z(-r));
        if (v.final > 0) { const [, a] = pt(x, y, z(-r * 2) + pin * .8), [, b] = pt(x, y, z(-.62) + pin * .8); g.globalAlpha = alpha * clamp(v.final * 3); g.fillStyle = GOLD; g.fillRect(px - S * .012, a, S * .024, b - a); }
        g.globalAlpha = alpha * v.finish; g.beginPath(); g.arc(px, py, r * S, 0, 7); g.fillStyle = "#aeb8bd"; g.fill(); g.beginPath(); g.arc(px - r * S * .3, py - r * S * .3, r * S * .35, 0, 7); g.fillStyle = "#eef2f3"; g.fill();
      }
      g.globalAlpha = alpha;
    }
    block(cx, cy, 1, z(0), z(top), ["#0d5a52", "#0a4640"], "#14776c", "rgba(255,255,255,.12)");
    if (v.mold < 1) {
      g.fillStyle = GOLD;
      onFace(cx, cy, 1, z(top), () => { for (let j = 0; j < N; j++) { const u = .5 + (j / (N - 1) - .5) * 1.7 * DIE * 1.25 * .5 - .016; [[u, .055], [u, .913]].forEach(([a, b]) => { g.fillRect(a, b, .032, .032); g.fillRect(b, a, .032, .032); }); } });
      const drop = main ? (1 - clamp((v.attach - .35) / .65)) : 0;
      wires(cx, cy, z(top), v.bond, false);
      if (!main || v.attach > .15) { if (main) g.globalAlpha = alpha * clamp((v.attach - .15) * 5); die(cx, cy, DIE, z(top) + drop * drop * 1.5, v.sheen); g.globalAlpha = alpha; }
      // stacked dies come down one after the other
      [0, 1].forEach(n => { const a = clamp(v.stack * 1.7 - n * .7); if (!a) return; g.globalAlpha = alpha * clamp(a * 4); die(cx, cy, DIE * (.76 - n * .2), z(top) + T * (n + 1) + (1 - a) ** 2 * 1.1, v.sheen + .15 * (n + 1)); g.globalAlpha = alpha; });
      wires(cx, cy, z(top), v.bond, true);
    }
    if (v.mold > 0) {
      g.globalAlpha = alpha * mix(.8, 1, clamp(v.mold * 2 - 1));
      block(cx, cy, .97, z(top), z(top) + H * v.mold, ["#2a3236", "#1b2225"], "#3a4449", "rgba(255,255,255,.16)");
      g.globalAlpha = alpha;
      if (main && v.finish > 0) onFace(cx, cy, .97, z(top) + H, () => {
        g.beginPath(); g.rect(0, 0, clamp(v.finish * 1.3 - .3), 1); g.clip();
        g.fillStyle = "#dfe6e8"; g.textAlign = "center"; g.textBaseline = "middle";
        g.save(); g.translate(.5, .5); g.scale(.01, .01); g.font = "700 12.5px system-ui,sans-serif"; g.fillText("SEMINEXUS", 0, 0); g.restore();
      });
      if (main && v.finish > 0) onFace(cx, cy, .97, z(top) + H, () => { g.beginPath(); g.arc(.1, .9, .028, 0, 7); g.fillStyle = v.final > .75 ? "#19c3ab" : "#dfe6e8"; g.globalAlpha = alpha * v.finish; g.fill(); });
    }
    g.globalAlpha = 1;
  }
  const size = () => { const { w, h } = box(); k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k)); };
  size();
  return {
    resize: size,
    clear() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); },
    draw(v) {
      this.clear(); g.setTransform(k, 0, 0, k, 0, 0);
      // while the units share one strip the view is wide; it moves in once they are cut apart
      const yaw = .72 + (v.yaw || 0), wide = 1 - v.finish; ca = Math.cos(yaw); sa = Math.sin(yaw);
      S = v.size * mix(.66, .52, wide); X = v.x; Y = v.y + S * .12;
      const seen = clamp(v.attach * 2.4), [sx, sy] = pt(0, 0, -.55 * v.finish - .05);
      g.save(); g.translate(sx, sy + S * .1); g.scale(1.75 * S, 1.05 * S); g.globalAlpha = seen; const sh = g.createRadialGradient(0, 0, .3, 0, 0, 1); sh.addColorStop(0, "rgba(6,20,24,.24)"); sh.addColorStop(1, "rgba(6,20,24,0)"); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
      const gap = 2.03 + v.finish * 1.2, w = { ...v, sheen: .25 * Math.sin(yaw * 3) };
      if (wide > 0) unit(0, -gap, w, false, seen * wide);
      unit(0, 0, w, true, seen);
      if (wide > 0) {
        unit(0, gap, w, false, seen * wide);
        // the strip runs on past the view: fade both ends
        const a = pt(0, -gap * 1.5, 0), b = pt(0, gap * 1.5, 0), f = g.createLinearGradient(...a, ...b);
        [[0, 1], [.33, .12], [.4, 0], [.6, 0], [.67, .12], [1, 1]].forEach(([o, c]) => f.addColorStop(o, `rgba(0,0,0,${c * wide})`));
        g.globalCompositeOperation = "destination-out"; g.fillStyle = f; g.fillRect(0, 0, canvas.width / k, canvas.height / k); g.globalCompositeOperation = "source-over";
      }
    },
  };
}
