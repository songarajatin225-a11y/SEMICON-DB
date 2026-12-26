// Entry point. The landing page and the app are one flow: the landing page is what a visitor sees at the bare address and whenever
// the site is locked; the passcode card opens on top of it, and the app (with its data) loads behind it only after that.
import { ensureUnlocked, isUnlocked } from "./gate.js";
const root = document.documentElement, route = () => (/^#\//.test(location.hash) ? location.hash : null);
const openApp = async to => {
  if ((to || "#/") !== location.hash) history.pushState(null, "", to || "#/");
  await (await import("./main.js")).ready;
};
if (!route() || !isUnlocked()) {
  try {
    root.classList.add("landing");
    const { showLanding } = await import("./landing/landing.js");
    await showLanding({ unlock: ensureUnlocked, openApp, target: route() });
  } catch (err) { console.error(err); root.classList.remove("landing"); await ensureUnlocked(); await openApp(route()); }
} else { await ensureUnlocked(); await openApp(route()); }
// Browser Back from the app to the bare address shows the landing page again.
addEventListener("hashchange", () => { if (!location.hash) location.reload(); });
// A page restored from the browser's back cache must not show records after Lock.
addEventListener("pageshow", e => { if (e.persisted && !isUnlocked()) location.reload(); });
