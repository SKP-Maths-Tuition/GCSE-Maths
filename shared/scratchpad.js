/* A small whiteboard for working out, under each practice question.
   Works with a finger, a stylus or Apple Pencil (once a pen is used, resting your hand doesn't draw).
   The working stays with each question while the practice is open; nothing is sent anywhere. */
(function () {
  "use strict";
  const LW = 800;                       // drawing units across the pad
  const SIZES = { small: 300, big: 560 };
  const PREF = "skp-working-out";
  const css = `
  .wo { margin: 14px 0 4px; }
  .wo-toggle { font-size: .95rem; }
  .wo-pad { margin-top: 10px; border: 2px solid var(--line); border-radius: 14px; overflow: hidden; background: var(--card); }
  .wo-bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; padding: 6px 8px; border-bottom: 1px solid var(--line); }
  .wo-bar button { min-height: 38px; padding: 4px 10px; font-size: .9rem; }
  .wo-bar button.on { background: var(--navy); color: #fff; border-color: var(--navy); }
  .wo-bar .sw { width: 30px; min-width: 30px; height: 30px; min-height: 30px; padding: 0; border-radius: 50%; border: 3px solid transparent; }
  .wo-bar .sw.on { border-color: var(--text); box-shadow: 0 0 0 2px var(--card) inset; }
  .wo-bar .grow { flex: 1; }
  .wo-note { margin: 0; padding: 6px 10px; font-size: .85rem; color: var(--muted); border-top: 1px solid var(--line); }
  .wo canvas { display: block; width: 100%; touch-action: none; cursor: crosshair; background: #fff; }
  @media print { .wo { display: none !important; } }`;
  const COLOURS = ["#1d2445", "#1183c4", "#d62828"];
  const store = new Map();               // question key -> { s: strokes, label }
  let penSeen = false, persistKey = null, saveTimer = null;
  const persist = () => {
    if (!persistKey) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(persistKey, JSON.stringify([...store.entries()].filter(([, v]) => v.s.length))); } catch (e) {} if (window.Scratchpad.onchange) window.Scratchpad.onchange(); }, 300);
  };

  function grid(c, h) {
    c.fillStyle = "#fff"; c.fillRect(0, 0, LW, h);
    c.strokeStyle = "#dbe7f2"; c.lineWidth = 1;
    for (let x = 25; x < LW; x += 25) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 25; y < h; y += 25) { c.beginPath(); c.moveTo(0, y); c.lineTo(LW, y); c.stroke(); }
  }
  function line(c, s) {
    const p = s.p; c.strokeStyle = s.c; c.fillStyle = s.c; c.lineCap = "round"; c.lineJoin = "round";
    const w = (pr) => s.w * (0.5 + pr);
    if (p.length === 1) { c.beginPath(); c.arc(p[0][0], p[0][1], w(p[0][2]) / 2, 0, 7); c.fill(); return; }
    for (let i = 1; i < p.length; i++) { c.lineWidth = w((p[i - 1][2] + p[i][2]) / 2); c.beginPath(); c.moveTo(p[i - 1][0], p[i - 1][1]); c.lineTo(p[i][0], p[i][1]); c.stroke(); }
  }

  function mount(where, key, label, note) {
    if (!document.getElementById("wo-style")) { const st = document.createElement("style"); st.id = "wo-style"; st.textContent = css; document.head.appendChild(st); }
    let pref = {}; try { pref = JSON.parse(localStorage.getItem(PREF) || "{}"); } catch (e) {}
    const savePref = () => { try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch (e) {} };
    const box = document.createElement("div"); box.className = "wo no-print";
    box.innerHTML = `<button type="button" class="wo-toggle" aria-expanded="false">✏️ Working out</button>
      <div class="wo-pad" hidden>
        <div class="wo-bar">
          <button type="button" data-t="pen" class="on">✏️ Pen</button>
          ${COLOURS.map((c, i) => `<button type="button" class="sw${i ? "" : " on"}" data-c="${c}" style="background:${c}" aria-label="Pen colour"></button>`).join("")}
          <button type="button" data-t="rub">🧽 Rubber</button>
          <span class="grow"></span>
          <button type="button" data-a="undo" aria-label="Undo">↶</button>
          <button type="button" data-a="clear">Clear</button>
          <button type="button" data-a="size">⤢ Bigger</button>
          <button type="button" data-a="hide" aria-label="Hide working out">✕</button>
        </div>
        <canvas aria-label="Working-out area. Draw here with your finger or a pen."></canvas>
        ${note ? `<p class="wo-note">${note}</p>` : ""}
      </div>`;
    where.appendChild(box);
    const pad = box.querySelector(".wo-pad"), toggle = box.querySelector(".wo-toggle"), cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
    if (!store.has(key)) store.set(key, { s: [], label: label || "" });
    const entry = store.get(key); if (label) entry.label = label;
    let strokes = entry.s, tool = "pen", colour = COLOURS[0], cur = null, k = 1;
    const H = () => SIZES[pref.big ? "big" : "small"];

    function fit() {
      const w = cv.clientWidth || pad.clientWidth; if (!w) return;
      const h = Math.round((w * H()) / LW), dpr = window.devicePixelRatio || 1;
      cv.style.height = h + "px"; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      k = w / LW; ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); redraw();
      box.querySelector('[data-a="size"]').textContent = pref.big ? "⤡ Smaller" : "⤢ Bigger";
    }
    function redraw() { grid(ctx, H()); strokes.forEach((s) => line(ctx, s)); }
    function show(open) {
      pad.hidden = !open; toggle.hidden = open; toggle.setAttribute("aria-expanded", String(open));
      pref.open = open; savePref(); if (open) fit();
    }
    toggle.onclick = () => show(true);
    box.querySelector(".wo-bar").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.t) { tool = b.dataset.t; box.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x === b)); }
      if (b.dataset.c) { colour = b.dataset.c; tool = "pen"; box.querySelectorAll("[data-c]").forEach((x) => x.classList.toggle("on", x === b)); box.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", x.dataset.t === "pen")); }
      if (b.dataset.a === "undo") { strokes.pop(); redraw(); persist(); }
      if (b.dataset.a === "clear") { if (b.dataset.sure) { strokes.length = 0; redraw(); persist(); b.textContent = "Clear"; delete b.dataset.sure; } else { b.dataset.sure = "1"; b.textContent = "Tap again"; setTimeout(() => { b.textContent = "Clear"; delete b.dataset.sure; }, 2500); } }
      if (b.dataset.a === "size") { pref.big = !pref.big; savePref(); fit(); }
      if (b.dataset.a === "hide") show(false);
    });

    const pt = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / k) * 10) / 10, Math.round(((e.clientY - r.top) / k) * 10) / 10, e.pointerType === "pen" ? (e.pressure || .5) : .5]; };
    const rubAt = (q) => {
      const r = 12, before = strokes.length;
      for (let i = strokes.length - 1; i >= 0; i--) if (strokes[i].p.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r + strokes[i].w)) strokes.splice(i, 1);
      if (strokes.length !== before) redraw();
    };
    cv.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "pen") penSeen = true;
      if (e.pointerType === "touch" && penSeen) return;       // resting hand while using a pen
      if (cur) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      const q = pt(e);
      if (tool === "rub") { cur = { id: e.pointerId, rub: true }; rubAt(q); return; }
      cur = { id: e.pointerId, s: { c: colour, w: 2.6, p: [q] } }; strokes.push(cur.s); line(ctx, cur.s);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!cur || cur.id !== e.pointerId) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (evs.length ? evs : [e])) {
        const q = pt(ev);
        if (cur.rub) { rubAt(q); continue; }
        const p = cur.s.p, l = p[p.length - 1];
        if (Math.hypot(q[0] - l[0], q[1] - l[1]) < .8) continue;
        p.push(q); line(ctx, { ...cur.s, p: [l, q] });
      }
    });
    const end = (e) => { if (cur && cur.id === e.pointerId) { cur = null; persist(); } };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    // Stop the page scrolling or zooming while writing on the pad (Safari).
    for (const ev of ["touchstart", "touchmove"]) cv.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    const onResize = () => { if (!document.body.contains(box)) return window.removeEventListener("resize", onResize); if (!pad.hidden) fit(); };
    window.addEventListener("resize", onResize);

    show(!!pref.open);
    return box;
  }
  // Keep this practice's working out on the device, so it's still there after "Carry on".
  function useStorage(k) {
    persistKey = k; store.clear();
    try { (JSON.parse(localStorage.getItem(k) || "[]") || []).forEach(([key, v]) => store.set(key, v)); } catch (e) {}
  }
  function forget() { store.clear(); if (persistKey) { try { localStorage.removeItem(persistKey); } catch (e) {} } }
  // Pictures of each question's working out: [{ key, label, image }] (JPEG data URLs).
  function images(max) {
    const out = [];
    for (const [key, v] of store) {
      if (!v.s.length || out.length >= (max || 40)) continue;
      let y1 = 0; v.s.forEach((st) => st.p.forEach((q) => (y1 = Math.max(y1, q[1]))));
      const head = 46, h = Math.min(SIZES.big, Math.max(160, Math.ceil(y1 + 30)));
      const c = document.createElement("canvas"); c.width = LW; c.height = h + head;
      const x = c.getContext("2d");
      x.fillStyle = "#014d9d"; x.fillRect(0, 0, LW, head);
      x.fillStyle = "#fff"; x.font = "bold 18px Verdana, sans-serif"; x.textBaseline = "middle";
      let t = v.label || ""; while (t && x.measureText(t).width > LW - 24) t = t.slice(0, -2);
      if (t !== (v.label || "")) t = t.replace(/\s*\S*$/, "") + "…";
      x.fillText(t, 12, head / 2);
      x.save(); x.translate(0, head); grid(x, h); v.s.forEach((st) => line(x, st)); x.restore();
      out.push({ key, label: v.label, image: c.toDataURL("image/jpeg", .8) });
    }
    return out;
  }
  window.Scratchpad = { mount, forget, useStorage, images, has: () => [...store.values()].some((v) => v.s.length) };
})();
