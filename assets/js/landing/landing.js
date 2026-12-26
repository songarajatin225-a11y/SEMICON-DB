// Public landing page, shown at the bare site address before the passcode screen.
// It loads only aggregate counts (data/landing.json); no records are downloaded until the visitor is unlocked.
import { createScene } from "./scene.js";
import { STEPS, KEYS, HERO, SWEEP } from "./process.js";

const STATUS = [["ANNOUNCED", "Announced"], ["PLANNED", "Planned"], ["UNDER_CONSTRUCTION", "Under construction"], ["EQUIPMENT_INSTALLATION", "Tools going in"], ["PILOT", "Pilot"], ["PRODUCTION", "In production"]];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n = x => Number(x).toLocaleString("en-GB");
const LOGO = `<svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="currentColor"/><g fill="var(--lp-bg)"><rect x="8" y="8" width="7" height="7" rx="1"/><rect x="17" y="8" width="7" height="7" rx="1" opacity=".65"/><rect x="8" y="17" width="7" height="7" rx="1" opacity=".65"/><rect x="17" y="17" width="7" height="7" rx="1"/></g></svg>`;
const words = s => s.split(" ").map((w, i) => `<span class="lp-w"><span style="--i:${i}">${w}</span></span>`).join(" ");

function markup(L) {
  const c = L.counts, date = new Date(L.evidence_as_of + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const site = Object.fromEntries(L.sites.map(s => [s.status, s.n])), top = Math.max(...STATUS.map(([k]) => site[k] || 0), 1);
  const items = L.groups.map(g => `<li>${esc(g)}</li>`).join("");
  return `
  <div class="lp-back" aria-hidden="true"><div class="lp-amber"></div><div class="lp-disc"></div><canvas></canvas><canvas></canvas></div>
  <header class="lp-nav"><span class="lp-brand">${LOGO}SEMINEXUS</span>
    <nav aria-label="Page"><button type="button" data-to="story">Process</button><button type="button" data-to="inside">What’s inside</button></nav>
    <button type="button" class="lp-theme" data-theme-toggle aria-label="Switch colour theme"><svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg></button>
    <button type="button" class="lp-btn sm" data-enter>Enter</button></header>
  <main>
    <section class="lp-hero"><div class="lp-copy">
      <h1 aria-label="The machines behind every chip"><span aria-hidden="true">${words("The machines behind every chip")}</span></h1>
      <p>SEMINEXUS maps ${n(c.companies)} equipment companies, the ${n(c.models)} models they build and ${n(c.facilities)} manufacturing sites. Every fact links to its source.</p>
      <div class="lp-cta"><button type="button" class="lp-btn" data-enter>Enter the database</button><button type="button" class="lp-link" data-to="story">Follow a wafer</button></div>
    </div></section>

    <section class="lp-story" id="lp-story" aria-label="From bare silicon to a tested chip"><div class="lp-pin">
      <div class="lp-steps">${STEPS.map((s, i) => `<article class="lp-step${i ? "" : " on"}"><h2>${s.t}</h2><p>${s.d}</p><button type="button" class="lp-count" data-enter="#/processes/${L.steps[s.k].id}"><b>${n(L.steps[s.k].n)}</b> ${s.u} <span aria-hidden="true">→</span></button></article>`).join("")}</div>
      <ol class="lp-rail">${STEPS.map((s, i) => `<li><button type="button" data-step="${i}"${i ? "" : ' aria-current="step"'} aria-label="${s.t}"><i></i></button></li>`).join("")}</ol>
    </div></section>

    <div class="lp-solid">
      <div class="lp-marquee" role="group" aria-label="Equipment groups covered"><div class="lp-belt"><div class="lp-track"><ul>${items}</ul><ul aria-hidden="true">${items}</ul></div></div><button type="button" class="lp-pause" aria-pressed="false">Pause</button></div>
      <section class="lp-inside" id="lp-inside"><h2 class="lp-h">Built so you can check it</h2>
        <div class="lp-bento">
          <article class="lp-card evidence" data-seen><h3>From claim to source</h3>
            <ol class="lp-chain"><li><small>Claim</small>TSMC plans a 2 nm fab in Brazos County, Texas</li><li><small>Status</small>Announced, 17 December 2026</li><li><small>Source</small>Focus Taiwan, numbered and linked</li><li><small>Not found</small>Production date, so it is left blank</li></ol></article>
          <article class="lp-card sites" data-seen><h3>${n(c.facilities)} sites in ${n(c.facility_countries)} countries</h3><p>Each site’s stage is its latest dated milestone, never a guess.</p>
            <ul class="lp-bars">${STATUS.map(([k, l], i) => `<li><b>${site[k] || 0}</b><i style="--h:${((site[k] || 0) / top).toFixed(3)};--i:${i}"></i><span>${l}</span></li>`).join("")}</ul><button type="button" class="lp-go" data-enter="#/facilities">Browse sites</button></article>
          <article class="lp-card graph" data-seen><h3>${n(c.relationships)} connections</h3><p>Go from a company to its tools, the steps they perform and the fabs that need them.</p>
            <svg viewBox="0 0 320 120" role="img" aria-label="Company, model, process and fab linked in a chain"><path pathLength="1" d="M40 78 C70 78 82 34 118 34 S170 84 202 84 S252 40 282 40"/><g><circle cx="40" cy="78" r="8"/><circle cx="118" cy="34" r="8"/><circle cx="202" cy="84" r="8"/><circle cx="282" cy="40" r="8"/></g><g class="t"><text x="40" y="104">Company</text><text x="118" y="16">Model</text><text x="202" y="110">Process</text><text x="282" y="22">Fab</text></g></svg><button type="button" class="lp-go" data-enter="#/companies">Browse companies</button></article>
          <article class="lp-card policy"><h3>${n(c.programs)} policy programmes</h3><p>Chip acts, tax credits and export controls, linked to the sites that name them.</p><button type="button" class="lp-go" data-enter="#/intelligence/policy">Read the programmes</button></article>
          <article class="lp-card clash"><h3>${n(c.conflicts)} open conflicts</h3><p>When sources disagree, both figures stay visible until one is settled.</p><button type="button" class="lp-go" data-enter="#/quality?tab=conflicts">See the conflicts</button></article>
        </div></section>
    </div>

    <section class="lp-end"><h2>Start with any machine</h2><p>${n(c.sources)} numbered sources, current to ${date}.</p><button type="button" class="lp-btn" data-enter>Enter the database</button></section>
  </main>
  <footer class="lp-foot"><span>Created by <b>Jatin Songara</b></span><span>Access is by passcode</span></footer>`;
}

const loadCss = () => new Promise(res => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = new URL("../../css/landing.css", import.meta.url).href; l.onload = l.onerror = () => res(l); document.head.appendChild(l); });

// Shows the page and resolves once the visitor is in the app. `unlock({ onBack })` resolves true when unlocked, false when they went back.
// `openApp(route)` loads the app behind the page. `target` is the record link the visitor arrived with, if any: the passcode card then opens at once.
export async function showLanding({ unlock, openApp, target = null }) {
  const [L, css] = await Promise.all([fetch("data/landing.json").then(r => { if (!r.ok) throw new Error("landing.json " + r.status); return r.json(); }), loadCss()]);
  const root = document.documentElement, lp = document.createElement("div");
  lp.className = "lp"; lp.innerHTML = markup(L); document.body.appendChild(lp);
  const $ = s => lp.querySelector(s), $$ = s => [...lp.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = createScene(...$$("canvas"), () => ({ w: innerWidth, h: innerHeight }), $(".lp-disc")); lp.classList.toggle("no-gl", !scene.gl);
  const story = $(".lp-story"), end = $(".lp-end"), solid = $(".lp-solid"), steps = $$(".lp-step"), ticks = $$(".lp-rail button"), amber = $(".lp-amber"), copy = $(".lp-copy");
  let alive = true, raf = 0, last = 0, spin = -.35, y = scrollY, px = 0, py = 0, tx = 0, ty = 0, step = 0, geo;

  const measure = () => { const top = e => e.getBoundingClientRect().top + scrollY; geo = { w: innerWidth, h: innerHeight, story: top(story), len: story.offsetHeight - innerHeight, solid: top(solid), end: top(end), copy: top(copy) + copy.offsetHeight }; };
  function state() {
    const { w, h } = geo, small = w < 820, into = clamp(y / Math.max(1, geo.story)), run = clamp((y - geo.story) / geo.len) * STEPS.length;
    const i = Math.min(STEPS.length - 1, Math.floor(run)), f = clamp((run - i) / .72), from = i ? KEYS[i - 1] : KEYS[0], to = KEYS[i];
    let s = Object.fromEntries(Object.keys(HERO).map(k => [k, mix(from[k], to[k], calm.matches ? 1 : SWEEP.has(k) ? f : ease(clamp(f * 1.6)))]));
    if (into < 1) Object.keys(HERO).forEach(k => (s[k] = mix(HERO[k], KEYS[0][k], ease(into))));
    const a = small ? { x: .5 * w, y: Math.max(.93 * h, geo.copy + .62 * w), size: .62 * w } : { x: .8 * w, y: .55 * h, size: Math.min(.6 * h, .37 * w) };
    const b = small ? { x: .5 * w, y: .36 * h, size: Math.min(.41 * w, .25 * h) } : { x: .67 * w, y: .51 * h, size: Math.min(.4 * h, .27 * w) };
    const t = ease(into); let pos = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), size: mix(a.size, b.size, t) };
    if (y > geo.solid) { s = { ...HERO }; pos = { x: .5 * w, y: h * 1.02, size: Math.min(.52 * h, .62 * w) }; }
    return { ...s, ...pos, shot: i === 2 && into === 1 && f > 0 && f < 1 && !calm.matches ? 1 : 0, i };
  }
  function paint() {
    const s = state();
    if (s.i !== step) { steps[step].classList.remove("on"); ticks[step].removeAttribute("aria-current"); step = s.i; steps[step].classList.add("on"); ticks[step].setAttribute("aria-current", "step"); }
    amber.style.opacity = s.amber; lp.classList.toggle("is-litho", s.amber > .5);
    scene.draw({ ...s, spin, tiltX: -.42 + ty * .1, tiltY: .16 + tx * .14 });
  }
  const covered = () => y > geo.solid && y + geo.h < geo.end;   // an opaque section hides the wafer completely
  function frame(now) {
    raf = 0; if (!alive) return;
    const dt = Math.min(64, now - last || 16); last = now;
    const k = 1 - Math.exp(-dt / 90); y = Math.abs(scrollY - y) > geo.h * 2 ? scrollY : mix(y, scrollY, k); tx = mix(tx, px, k * .5); ty = mix(ty, py, k * .5); spin += dt * .00004;
    if (!covered()) { paint(); scene.pace(dt); }
    wake();
  }
  function wake() { if (raf || !alive || document.hidden) return; if (calm.matches) { y = scrollY; paint(); return; } raf = requestAnimationFrame(frame); }

  const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { signal: ac.signal, ...o });
  on(window, "scroll", () => { lp.classList.toggle("scrolled", scrollY > 24); if (calm.matches) wake(); }, { passive: true });
  on(window, "resize", () => { measure(); scene.resize(); wake(); });
  on(document, "visibilitychange", () => { last = 0; wake(); });
  on(calm, "change", wake);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) on(window, "pointermove", e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } }), { threshold: .35 });
  $$("[data-seen]").forEach(e => seen.observe(e));
  const go = top => scrollTo({ top, behavior: calm.matches ? "auto" : "smooth" });

  measure(); root.classList.add("lp-ready"); wake();
  document.fonts?.ready.then(() => { if (alive) { measure(); wake(); } });

  return new Promise(resolve => {
    const close = () => { alive = false; cancelAnimationFrame(raf); ac.abort(); seen.disconnect(); scene.dispose(); lp.remove(); css.remove(); root.classList.remove("landing", "lp-ready"); scrollTo(0, 0); document.querySelector("#app h1")?.focus({ preventScroll: true }); };
    const enter = async (from, route) => {
      if (lp.inert) return;
      lp.inert = true;
      if (!(await unlock({ onBack: true }))) { lp.inert = false; if (/^#\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); (from || $(".lp-hero [data-enter]")).focus({ preventScroll: true }); return; }
      lp.insertAdjacentHTML("beforeend", `<div class="lp-opening" role="status">Opening the database…</div>`);
      await openApp(route);
      // cross-fade from the page to the app where the browser can; otherwise swap
      if (document.startViewTransition && !calm.matches) await document.startViewTransition(close).updateCallbackDone.catch(() => {}); else close();
      resolve();
    };
    on(lp, "click", e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.matches("[data-enter]")) enter(t, t.dataset.enter || "#/");
      else if (t.matches("[data-theme-toggle]")) { const dark = (root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark", next = dark ? "light" : "dark"; root.setAttribute("data-theme", next); try { localStorage.setItem("semicondb:theme", JSON.stringify(next)); } catch { /* storage blocked */ } }
      else if (t.dataset.to) { measure(); go(t.dataset.to === "story" ? geo.story + 2 : $("#lp-" + t.dataset.to).getBoundingClientRect().top + scrollY - 60); }
      else if (t.dataset.step) { measure(); go(geo.story + geo.len * ((+t.dataset.step + .6) / STEPS.length)); }
      else if (t.matches(".lp-pause")) { const p = lp.classList.toggle("paused"); t.setAttribute("aria-pressed", p); t.textContent = p ? "Play" : "Pause"; }
    });
    // a record link pasted while the landing page is open asks for the passcode, then opens that record
    on(window, "hashchange", () => { if (/^#\//.test(location.hash)) enter(null, location.hash); });
    if (target) enter(null, target);
  });
}
