// Home screen navigator: the landing page's wafer, driven by process-step buttons instead of scroll.
import { DB, hrefOf } from "../core/store.js";
import { esc, plural } from "../core/util.js";
import { createScene } from "../landing/scene.js";
import { STEPS, PHASES, KEYS, HERO, SWEEP, stepProcesses } from "../landing/process.js";
const START = 3;

function panel(i) {
  const s = STEPS[i], ps = stepProcesses(s, DB.processes), models = new Set(ps.flatMap(p => p.model_ids));
  const makers = new Map();
  DB.models.forEach(m => { if (models.has(m.id)) makers.set(m.company_id, (makers.get(m.company_id) || 0) + 1); });
  const top = [...makers].filter(([id]) => id).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const name = id => DB.companies.find(c => c.id === id)?.name || id;
  return `<h2>${esc(s.t)}</h2><p>${esc(s.d)}</p>
    <ul class="wn-makers">${top.map(([id, n]) => `<li><a href="${hrefOf(id)}">${esc(name(id))}</a><span>${plural(n, "model")}</span></li>`).join("")}</ul>
    <a class="btn primary" href="${hrefOf(ps[0].id)}">See ${models.size} ${esc(s.u)}</a>`;
}
export const waferNav = () => `<div class="wn" data-wafer-nav>
  <div class="wn-stage"><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas><div class="wn-disc" aria-hidden="true"></div></div>
  <div class="wn-panel" aria-live="polite">${panel(START)}</div>
  <div class="wn-steps">${PHASES.map((ph, at) => `<div role="group" aria-label="${esc(ph)}"><span aria-hidden="true">${esc(ph)}</span><div>${STEPS.map((s, i) => (s.at || 0) === at ? `<button type="button" data-wn="${i}" aria-pressed="${i === START}">${esc(s.short)}</button>` : "").join("")}</div></div>`).join("")}</div></div>`;

export function mountWaferNav(app) {
  const root = app.querySelector("[data-wafer-nav]"); if (!root) return;
  const canvas = root.querySelector("canvas"), stage = root.querySelector(".wn-stage"), hero = root.closest(".hx"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = createScene(...root.querySelectorAll("canvas"), () => ({ w: stage.clientWidth, h: stage.clientHeight }), root.querySelector(".wn-disc"));
  root.classList.toggle("no-gl", !scene.gl);
  let step = START, from = { ...HERO }, now = { ...HERO }, t0 = 0, spin = -.35, last = 0, raf = 0, shown = true;
  const DUR = 1300, ease = t => 1 - (1 - t) ** 3;
  const draw = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; scene.draw({ ...now, x: w / 2, y: h / 2, size: Math.min(w, h) * .47, spin, tiltX: -.42, tiltY: .16, shot: step === 2 && now.print > 0 && now.print < 1 ? 1 : 0 }); };
  const settle = k => { const to = KEYS[step]; Object.keys(to).forEach(p => (now[p] = from[p] + (to[p] - from[p]) * (SWEEP.has(p) ? k : ease(k)))); };
  const tick = t => {
    raf = 0;
    if (!canvas.isConnected) { seen.disconnect(); size.disconnect(); document.removeEventListener("visibilitychange", wake); scene.dispose(); return; }
    if (!shown || document.hidden) return;
    const dt = Math.min(64, t - last || 16); last = t; spin += dt * .00004;
    if (t0) { const k = Math.min(1, (t - t0) / DUR); settle(k); if (k === 1) t0 = 0; }
    draw(); scene.pace(dt); wake();
  };
  function wake() { if (raf ) return; if (calm.matches) { t0 = 0; settle(1); draw(); return; } raf = requestAnimationFrame(tick); }
  const seen = new IntersectionObserver(([e]) => { shown = e.isIntersecting; last = 0; wake(); }); seen.observe(stage);
  const size = new ResizeObserver(() => { scene.resize(); draw(); }); size.observe(stage);
  document.addEventListener("visibilitychange", wake);
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-wn]"); if (!b || +b.dataset.wn === step) return;
    step = +b.dataset.wn;
    root.querySelectorAll("[data-wn]").forEach(x => x.setAttribute("aria-pressed", x === b));
    root.querySelector(".wn-panel").innerHTML = panel(step);
    hero?.classList.toggle("is-litho", step === 2);
    // each step replays from the end of the one before it
    from = { ...(KEYS[step - 1] || now) };
    t0 = performance.now(); wake();
  });
  wake();
}
