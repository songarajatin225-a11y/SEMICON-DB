// Entry point. The bare address shows the public landing page; record links (#/…) go straight to the passcode screen.
// The app, and its data download, starts only once the visitor is unlocked.
import { ensureUnlocked } from "./gate.js";
const root = document.documentElement;
if (root.classList.contains("landing")) {
  try {
    const { showLanding } = await import("./landing/landing.js");
    await showLanding(ensureUnlocked);
  } catch (err) { console.error(err); root.classList.remove("landing"); await ensureUnlocked(); }
  if (!/^#\//.test(location.hash)) history.pushState(null, "", "#/");
} else await ensureUnlocked();
await import("./main.js");
// Browser Back from the app to the bare address shows the landing page again.
addEventListener("hashchange", () => { if (!location.hash) location.reload(); });
