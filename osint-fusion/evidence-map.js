"use strict";
// Evidence map: each entity floats above a lit floor and a stem marks where it stands.
// Position, height and distance are layout only; they carry no score, weight or location.
function evidenceMapLayout(nodes, edges) {
  const places = new Map(), leaves = new Map();
  const visible = new Set(nodes.map(n => n.id));
  const links = edges.filter(e => visible.has(e.from) && visible.has(e.to));
  const hubs = nodes.filter(n => links.some(e => e.from === n.id) || !links.some(e => e.to === n.id));
  for (const hub of hubs) leaves.set(hub.id, []);
  for (const n of nodes) {
    if (leaves.has(n.id)) continue;
    leaves.get(links.find(e => e.to === n.id && leaves.has(e.from)).from).push(n);
  }
  const single = hubs.length === 1, gap = hubs.length > 3 ? 1.9 : 2.7;
  hubs.forEach((hub, i) => {
    const x = (i - (hubs.length - 1) / 2) * gap, around = leaves.get(hub.id);
    places.set(hub.id, [x, 1.75, 0]);
    around.forEach((n, j) => {
      // The back centre stays free: a node there would sit behind its own hub.
      const a = -Math.PI / 2 + (j + .5) * 2 * Math.PI / around.length;
      const wide = around.length > 8 && j % 2 ? 1.5 : 1;
      places.set(n.id, [x + Math.cos(a) * (single ? 2.1 : 1.15) * wide, .6 + .1 * Math.sin(a), Math.sin(a) * 1.7 * wide]);
    });
  });
  return { places, hubs: hubs.map(h => h.id) };
}

function evidenceMap(host, { nodes, edges, caption, onSelect }) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const { places, hubs } = evidenceMapLayout(nodes, edges);
  const reach = Math.max(1.2, ...[...places.values()].map(p => Math.abs(p[0])));
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const items = nodes.map(n => {
    const el = document.createElement("button"), small = document.createElement("small"), name = document.createElement("span");
    el.type = "button"; el.className = "node"; el.dataset.node = n.id; el.title = n.label;
    small.textContent = caption(n.kind); name.textContent = n.label;
    el.append(small, name);
    el.onclick = () => select(n.id);
    host.append(el);
    return { id: n.id, el, at: places.get(n.id), box: null, shift: [0, 0], drift: null };
  });
  const byId = new Map(items.map(o => [o.id, o]));
  let selected = null, yaw = .05, zoom = 1, drag = null, frame = 0, seen = true, dirty = true, alive = true;
  let w = 0, h = 0;

  function project([x, y, z], angle) {
    const focal = Math.min(h * 1.5, (w / 2 - Math.min(64, w * .16)) * 6.2 / reach) * zoom, tilt = .46;
    const a = x * Math.cos(angle) + z * Math.sin(angle), b = z * Math.cos(angle) - x * Math.sin(angle), up = y - .45;
    const depth = b * Math.cos(tilt) + up * Math.sin(tilt), k = focal / Math.max(1.5, 6.2 - depth);
    return [w / 2 + a * k, h / 2 - (up * Math.cos(tilt) - b * Math.sin(tilt)) * k - 30, k, depth];
  }
  const within = (v, size, full) => Math.min(full - size / 2 - 8, Math.max(size / 2 + 8, v));
  // Labels that would cover each other move apart; on a crowded map the ones that still do not fit
  // fold into a point, which keeps its name and stays selectable.
  function settle() {
    dirty = false;
    for (const o of items) if (!o.box) { o.el.classList.remove("dot"); o.box = [o.el.offsetWidth, o.el.offsetHeight]; }
    const marks = items.map(o => {
      const q = project(o.at, yaw);
      return { o, q, x: within(q[0], o.box[0], w), y: within(q[1], o.box[1], h), rank: o.id === selected ? 9 : hubs.includes(o.id) ? 8 : q[3] };
    });
    if (marks.length <= 24) for (let round = 0; round < 80; round++) {
      let moved = false;
      for (let i = 0; i < marks.length; i++) for (let j = i + 1; j < marks.length; j++) {
        const a = marks[i], b = marks[j];
        const px = (a.o.box[0] + b.o.box[0]) / 2 + 8 - Math.abs(a.x - b.x), py = (a.o.box[1] + b.o.box[1]) / 2 + 8 - Math.abs(a.y - b.y);
        if (px <= 0 || py <= 0) continue;
        moved = true;
        if (px < py) { const d = (a.x < b.x ? -px : px) * .3; a.x = within(a.x + d, a.o.box[0], w); b.x = within(b.x - d, b.o.box[0], w); }
        else { const d = (a.y < b.y ? -py : py) * .3; a.y = within(a.y + d, a.o.box[1], h); b.y = within(b.y - d, b.o.box[1], h); }
      }
      if (!moved) break;
    }
    const placed = [];
    for (const m of marks.sort((a, b) => b.rank - a.rank)) {
      const [bw, bh] = m.o.box, r = [m.x - bw / 2, m.y - bh / 2, m.x + bw / 2, m.y + bh / 2];
      const covered = placed.some(p => r[0] < p[2] + 3 && r[2] > p[0] - 3 && r[1] < p[3] + 2 && r[3] > p[1] - 2);
      m.o.el.classList.toggle("dot", covered);
      m.o.shift = covered ? [0, 0] : [m.x - m.q[0], m.y - m.q[1]];
      if (!covered) placed.push(r);
    }
  }

  function paint(now) {
    frame = 0;
    if (!alive || !seen || document.hidden || !w) return;
    if (dirty) settle();
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.lineWidth = 1;
    const angle = yaw + (still.matches ? 0 : Math.sin(now / 5200) * .045), P = p => project(p, angle), floor = Math.max(1.6, reach / 2.1);
    const glow = P([0, 0, 0]), light = ctx.createRadialGradient(0, 0, 0, 0, 0, glow[2] * 1.9 * floor);
    light.addColorStop(0, "rgba(70,190,255,.32)"); light.addColorStop(1, "rgba(30,90,220,0)");
    ctx.save(); ctx.translate(glow[0], glow[1]); ctx.scale(1, .45); ctx.fillStyle = light; ctx.fillRect(-w, -h * 3, w * 2, h * 6); ctx.restore();
    for (let ring = 1; ring <= 4; ring++) {
      const r = ring * .5 * floor; ctx.beginPath();
      for (let i = 0; i <= 90; i++) { const a = i / 90 * 2 * Math.PI, q = P([Math.cos(a) * r, 0, Math.sin(a) * r]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      ctx.strokeStyle = `rgba(110,190,255,${.34 - ring * .065})`; ctx.stroke();
    }
    ctx.strokeStyle = "rgba(110,190,255,.07)";
    for (let i = 0; i < 24; i++) {
      const a = i / 12 * Math.PI, q = P([Math.cos(a) * .5 * floor, 0, Math.sin(a) * .5 * floor]), e = P([Math.cos(a) * 2 * floor, 0, Math.sin(a) * 2 * floor]);
      ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
    }
    for (const o of items) {
      // The label eases to its free place; its stem and its relations follow it.
      o.drift = o.drift && !still.matches ? o.drift.map((v, i) => v + (o.shift[i] - v) * .16) : [...o.shift];
      const dot = o.el.classList.contains("dot"), width = dot ? 28 : o.box[0], height = dot ? 28 : o.box[1], q = o.now = P(o.at);
      q[0] = within(q[0] + o.drift[0], width, w); q[1] = within(q[1] + o.drift[1], height, h);
      const foot = P([o.at[0], 0, o.at[2]]), stem = ctx.createLinearGradient(0, q[1], 0, foot[1]);
      stem.addColorStop(0, "rgba(126,240,255,.75)"); stem.addColorStop(1, "rgba(126,240,255,.08)");
      ctx.strokeStyle = stem; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(foot[0], foot[1]); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(foot[0], foot[1], q[2] * .14, q[2] * .065, 0, 0, 7);
      ctx.fillStyle = "rgba(95,220,255,.28)"; ctx.fill(); ctx.strokeStyle = "rgba(126,240,255,.6)"; ctx.stroke();
      const scale = Math.min(1.08, Math.max(.9, .96 + q[3] * .05));
      o.el.style.transform = `translate(${(q[0] - width / 2).toFixed(1)}px,${(q[1] - height / 2).toFixed(1)}px) scale(${scale.toFixed(3)})`;
      o.el.style.zIndex = o.id === selected ? 99 : Math.round(q[3] * 10) + 50;
    }
    for (const e of edges) {
      const from = byId.get(e.from)?.now, to = byId.get(e.to)?.now;
      if (!from || !to) continue;
      const hot = e.from === selected || e.to === selected, cx = (from[0] + to[0]) / 2, cy = Math.min(from[1], to[1]) - 26;
      ctx.lineWidth = hot ? 2 : 1.2; ctx.strokeStyle = hot ? "rgba(126,240,255,.95)" : "rgba(110,170,240,.5)";
      ctx.setLineDash(e.basis === "declared" ? [6, 6] : []);
      ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo(cx, cy, to[0], to[1]); ctx.stroke(); ctx.setLineDash([]);
      if (still.matches || !hot || e.basis === "declared") continue;
      const t = (now / 2600 + to[0] / 97) % 1, u = 1 - t;
      ctx.beginPath(); ctx.arc(u * u * to[0] + 2 * t * u * cx + t * t * from[0], u * u * to[1] + 2 * t * u * cy + t * t * from[1], 2.6, 0, 7);
      ctx.fillStyle = "#e9feff"; ctx.fill();
    }
    if (!still.matches) schedule();
  }
  const schedule = () => { if (!frame && alive) frame = requestAnimationFrame(paint); };
  const refresh = () => { dirty = true; schedule(); };
  function select(id) {
    selected = id;
    for (const o of items) o.el.setAttribute("aria-pressed", o.id === id);
    refresh();
    onSelect(id);
  }
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; schedule(); });
  const size = new ResizeObserver(() => {
    if (host.clientWidth === w && host.clientHeight === h) return;
    w = host.clientWidth; h = host.clientHeight;
    for (const o of items) o.box = null;
    refresh();
  });
  watch.observe(host); size.observe(host);
  document.addEventListener("visibilitychange", schedule); still.addEventListener("change", schedule);
  document.fonts?.ready.then(() => { for (const o of items) o.box = null; refresh(); });
  host.onpointerdown = e => { if (!e.target.closest("button")) { drag = [e.clientX, yaw]; host.setPointerCapture(e.pointerId); } };
  host.onpointermove = e => { if (drag) { yaw = drag[1] - (e.clientX - drag[0]) * .006; refresh(); } };
  host.onpointerup = host.onpointercancel = () => { drag = null; };
  return {
    select,
    zoom(step) { zoom = step ? Math.min(1.8, Math.max(.6, zoom + step)) : 1; if (!step) yaw = .05; refresh(); },
    destroy() {
      alive = false; cancelAnimationFrame(frame); watch.disconnect(); size.disconnect();
      document.removeEventListener("visibilitychange", schedule); still.removeEventListener("change", schedule);
      host.onpointerdown = host.onpointermove = host.onpointerup = host.onpointercancel = null;
      host.replaceChildren();
    }
  };
}
if (typeof module === "object" && module.exports) module.exports = { evidenceMapLayout };
