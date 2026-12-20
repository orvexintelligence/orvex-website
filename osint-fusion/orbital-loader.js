// The planet behind the page: where it stands in each section, the entity lenses that circle it,
// and the light it casts on the glass panels. The page works without it.
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const canvas = $("#orvex3d"), home = $("#analyze"), intro = $(".intro"), searchBar = $("#console"), type = $("#entityType");
const lenses = $$(".lens"), small = matchMedia("(max-width: 760px)"), still = matchMedia("(prefers-reduced-motion: reduce)");
let globe = null, ring = 0, tick = 0;

// The lenses drive the native select, so the existing validation and field logic stay the only source of truth.
const chosen = () => Math.max(0, lenses.findIndex(b => b.dataset.type === type.value));
function showChoice() {
  lenses.forEach(b => b.setAttribute("aria-pressed", b.dataset.type === type.value));
  place();
}
lenses.forEach(b => b.addEventListener("click", () => {
  if (type.value !== b.dataset.type) { type.value = b.dataset.type; type.dispatchEvent(new Event("change", { bubbles: true })); }
  if (!small.matches) $("#entityInput").focus({ preventScroll: true });
}));

// Poses are fractions of the viewport: centre x, centre y, radius over height.
const POSES = {
  wide: {
    home: { x: .675, y: .445, r: .305, dim: 1, spin: .05, scan: 0 }, scan: { x: .68, y: .5, r: .39, dim: 1, spin: .05, scan: 1 },
    report: { x: .97, y: .1, r: .5, dim: .62, spin: .025, scan: 0 }, pricing: { x: .5, y: 1.06, r: .68, dim: 1, spin: .03, scan: 0 }
  },
  small: {
    home: { x: .5, y: .405, r: .165, dim: 1, spin: .05, scan: 0 }, scan: { x: .5, y: .3, r: .2, dim: 1, spin: .05, scan: 1 },
    report: { x: .86, y: .1, r: .17, dim: .75, spin: .03, scan: 0 }, pricing: { x: .5, y: 1.02, r: .36, dim: .9, spin: .03, scan: 0 }
  }
};
const poses = () => small.matches ? POSES.small : POSES.wide;
const pageTop = el => el.getBoundingClientRect().top + scrollY;

// On the home screen the planet scrolls with the page; on a phone it takes the room left between title and search.
function homePose() {
  const p = { ...poses().home };
  if (small.matches) {
    const top = pageTop(intro) + intro.offsetHeight, end = pageTop(home) + searchBar.offsetTop;
    const r = Math.max(52, Math.min(150, (end - top - 70) / 1.74));
    p.r = r / innerHeight; p.y = (top + 14 + r) / innerHeight;
  } else {
    p.r = Math.min(p.r, .205 * innerWidth / innerHeight);
    if (innerWidth < 1000) { p.x = .5; p.y = .55; }
  }
  p.y -= scrollY / innerHeight;
  return p;
}
const live = () => document.body.classList.contains("has-live-report");
function section() {
  const mid = innerHeight * .5;
  return ["analyze", "cases", "sources", "pricing", "legal"].filter(id => {
    const el = document.getElementById(id);
    return (live() || !["cases", "sources"].includes(id)) && el.offsetHeight && el.getBoundingClientRect().top < mid;
  }).pop() || "analyze";
}
function place(now = false) {
  document.body.classList.toggle("scrolled", scrollY > 60);
  const at = section(), scanning = document.body.dataset.state === "scan";
  document.body.classList.toggle("away", at !== "analyze");
  for (const item of $$(".nav-item")) {
    const here = item.dataset.target === at || (at === "sources" && item.dataset.target === "cases" && item.closest(".dock"));
    if (here) item.setAttribute("aria-current", "true"); else item.removeAttribute("aria-current");
  }
  const p = scanning ? poses().scan : at === "analyze" ? homePose() : poses()[["cases", "sources"].includes(at) ? "report" : "pricing"];
  if (globe) return globe.go(p, now === true);
  const g = { x: p.x * innerWidth, y: p.y * innerHeight, r: p.r * innerHeight, px: 0, py: 0, t: 0 };
  for (const k of ["x", "y", "r"]) document.body.style.setProperty("--planet-" + k, g[k] + "px");
  ring = chosen() / lenses.length * 2 * Math.PI;
  tick = 0; follow(g);
}
function follow(g) {
  if (document.body.dataset.state !== "scan" && scrollY < innerHeight) {
    const step = 2 * Math.PI / lenses.length, phone = small.matches, top = home.getBoundingClientRect().top;
    let turn = chosen() * step - ring; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    ring += still.matches ? turn : turn * .06;
    lenses.forEach((b, i) => {
      const a = i * step - ring + (phone ? 0 : .12) + Math.sin(g.t * .22) * .05, z = Math.cos(a), scale = phone ? .86 + z * .16 : .84 + z * .18;
      const x = g.x + Math.sin(a) * g.r * (phone ? 1.02 : 1.42) + g.px * z * 16;
      const y = g.y - top + g.r * (phone ? .12 : .2) + z * g.r * (phone ? .62 : .5) + Math.sin(g.t * .9 + i * 1.7) * 5 + g.py * z * 10;
      const half = b.offsetWidth / 2, kept = Math.min(innerWidth - half - 10, Math.max(half + 10, x));
      b.style.transform = `translate(${(kept - half).toFixed(1)}px,${(y - 25).toFixed(1)}px) scale(${scale.toFixed(3)})`;
      b.style.zIndex = Math.round(z * 10) + 20; b.style.opacity = (.9 + .1 * z).toFixed(2);
    });
  }
  // Each panel's bright edge faces the planet.
  if (tick++ % 4) return;
  for (const el of $$(".glass")) {
    const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
    el.style.setProperty("--a", (Math.atan2(r.left + r.width / 2 - g.x, g.y - r.top - r.height / 2) * 57.2958).toFixed(0) + "deg");
  }
}

// Dossier panes: one at a time on a phone, all together on a wide screen.
const tabs = $$(".tabs button");
function pane(name) {
  tabs.forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === name));
  $$("[data-pane]").forEach(p => p.classList.toggle("on", p.dataset.pane === name));
}
tabs.forEach(b => b.addEventListener("click", () => {
  pane(b.dataset.tab);
  const start = pageTop($(".grid")) - $(".tabs").offsetHeight - 78;
  if (scrollY > start) scrollTo({ top: start, behavior: "instant" });
}));

addEventListener("scroll", () => place(), { passive: true });
addEventListener("resize", () => place());
for (const name of ["fusion-stage", "fusion-language", "fusion-report"]) addEventListener(name, () => place());
type.addEventListener("change", showChoice);
type.tabIndex = -1; type.setAttribute("aria-hidden", "true"); // The lenses say the same thing, so it is announced once.
document.body.classList.add("lenses-ready");
new ResizeObserver(() => place()).observe(searchBar);
document.fonts?.ready.then(() => place());
pane("map");
showChoice();

function withoutWebgl() { globe = null; document.body.classList.add("no-webgl"); place(); }
canvas.addEventListener("webglcontextlost", withoutWebgl);
if (!window.WebGL2RenderingContext) withoutWebgl();
else import("./three-scene.js?v=8").then(({ createGlobe }) => {
  globe = createGlobe(canvas, { phone: small.matches });
  globe.each(follow);
  place(true);
}).catch(withoutWebgl);
