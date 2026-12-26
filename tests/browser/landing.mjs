#!/usr/bin/env node
// Landing page checks: shown at the bare address, loads no records, hands over to the passcode screen, respects reduced motion.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { unlock } from "./unlock.mjs";
const base = process.argv[2] || "http://localhost:8765/";
const pw = process.env.PLAYWRIGHT_PATH || path.join(execSync("npm root -g").toString().trim(), "playwright");
const { chromium } = createRequire(import.meta.url)(pw);
const exe = ["/opt/pw-browsers/chromium", process.env.CHROMIUM_PATH].find(p => p && fs.existsSync(p));
const b = await chromium.launch(exe ? { executablePath: exe } : {});
let pass = 0, fail = 0; const t = (name, ok, got) => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  — got ${got}`}`); };
const errs = [];
const open = async (o, unlocked) => { const p = await b.newPage(o); p.on("pageerror", e => errs.push(e.message)); if (unlocked) await unlock(p); p.fetched = []; p.on("request", r => p.fetched.push(r.url())); await p.goto(base); await p.waitForSelector(".lp h1"); return p; };
const wide = { viewport: { width: 1300, height: 820 } }, phone = { viewport: { width: 390, height: 800 } };

let p = await open(wide);
t("bare address shows the landing page", (await p.getAttribute(".lp h1", "aria-label")) === "The machines behind every chip", "other heading");
t("passcode screen waits until asked for", !(await p.$(".gate")), "gate shown");
t("app shell is not rendered behind it", (await p.$eval(".hdr", e => getComputedStyle(e).display)) === "none", "header displayed");
t("landing page credits the creator", (await p.textContent(".lp-foot")).includes("Created by Jatin Songara"), "no credit");
const L = JSON.parse(fs.readFileSync(new URL("../../data/landing.json", import.meta.url), "utf8")), meta = JSON.parse(fs.readFileSync(new URL("../../data/meta.json", import.meta.url), "utf8"));
t("landing counts match the database", ["companies", "models", "facilities", "sources", "relationships"].every(k => L.counts[k] === meta.counts[k]), JSON.stringify(L.counts));
t("wafer canvas or its fallback is drawn", await p.evaluate(() => { const c = document.querySelector(".lp canvas"); return c.width > 300 || document.querySelector(".lp.no-gl") != null; }), "neither");
await p.click(".lp-rail button[data-step='2']", { force: true }); await p.waitForFunction(() => document.querySelectorAll(".lp-step")[2].classList.contains("on") && document.querySelector(".lp").classList.contains("is-litho"), null, { timeout: 8000 }).catch(() => {});
t("scrolling to lithography turns the light amber", await p.evaluate(() => document.querySelector(".lp").classList.contains("is-litho")), "not amber");
await p.click(".lp-pause"); t("marquee can be paused", (await p.$eval(".lp-track", e => getComputedStyle(e).animationPlayState)) === "paused", "running");
await p.click(".lp-nav [data-enter]"); await p.waitForSelector(".gate input");
t("Enter opens the passcode screen", await p.evaluate(() => document.activeElement?.id === "gate-code" && document.querySelector(".lp").inert), "no focus or page still active");
await p.keyboard.press("Escape");
t("Escape returns to the landing page and its button", !(await p.$(".gate")) && await p.evaluate(() => document.activeElement?.matches(".lp-nav [data-enter]")), "focus lost");
t("no records are downloaded while locked", !p.fetched.some(u => /data\/(?!landing)\w+\.json/.test(u)), p.fetched.filter(u => /data\//.test(u)).join());
await p.close();

p = await open(wide, true);
await p.click(".lp-hero [data-enter]"); await p.waitForSelector("main h1", { timeout: 20000 }); await p.waitForSelector("footer.foot");
t("an unlocked visitor goes straight in", !(await p.$(".lp")) && !(await p.$(".gate")) && new URL(p.url()).hash === "#/" && await p.isVisible(".hdr"), p.url());
await p.goBack(); await p.waitForSelector(".lp h1", { timeout: 15000 }).catch(() => {});
t("Back from the app returns to the landing page", !!(await p.$(".lp h1")), p.url());
await p.close();

p = await open({ ...phone, reducedMotion: "reduce" });
t("phone: no sideways scrolling", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow");
t("reduced motion: nothing animates", await p.evaluate(() => document.getAnimations().length === 0), "animations running");
await p.close(); await b.close();
t("no page errors", errs.length === 0, errs.join(" | "));
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
