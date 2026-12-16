/* SKP whiteboard: video boards. Open the whiteboard with ?video=topic:skill (or ?video=pick to choose a skill) and it gets a
   separate board (the lesson board is kept) with the skill's title and two example questions, each on its own page with
   room to work underneath. Record it with the iPad's screen recording (with the microphone on) while you talk it through.
   Before you start, a window shows the answers and methods (for you), and lets you swap the questions. */
(function () {
  "use strict";
  const params = new URLSearchParams(location.search), VIDEO = params.get("video");
  if ((!VIDEO && !params.get("lesson")) || !window.__wb) return;
  const WB = window.__wb, D = window.LessonDeck;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CAT = window.SKP_CATALOGUE || [];
  const info = (key) => { const [t, s] = String(key).split(":"); const T = CAT.find((x) => x.id === t), k = T && T.skills.find((x) => x.id === s); return k ? { key, topic: T.title, name: k.name, grade: k.grade } : null; };
  const C = { navy: "#014D9D", blue: "#1183C4", orange: "#EF6014", ink: "#1D2445", muted: "#6B7088" };
  let skill = info(VIDEO), qs = [];

  /* ---------- a dialog (same look as the whiteboard's own) ---------- */
  const dlg = document.createElement("div"); dlg.className = "dlg"; dlg.hidden = true;
  dlg.innerHTML = `<div class="dlg-box" style="width:min(680px,100%);max-height:92dvh;overflow:auto"></div>`;
  document.body.appendChild(dlg);
  const box = dlg.firstElementChild;
  const open = (html) => { box.innerHTML = html; dlg.hidden = false; };
  const close = () => { dlg.hidden = true; };
  const style = document.createElement("style");
  style.textContent = `.vq { border: 2px solid #e4ddcc; border-radius: 12px; padding: 10px 14px; margin: 10px 0; } .vq h3 { margin: 0 0 6px; color: ${C.orange}; font-size: 1rem; }
    .vq svg { max-width: 260px; height: auto; display: block; margin: 6px 0 6px 16px; overflow: visible; } .vq .ans { background: #e8f5e3; border-radius: 8px; padding: 6px 10px; margin-top: 6px; }
    .vlist { max-height: 46dvh; overflow: auto; border: 2px solid #e4ddcc; border-radius: 12px; margin-top: 8px; }
    .vlist button { display: block; width: 100%; text-align: left; font: inherit; font-size: 15px; padding: 10px 12px; border: 0; border-bottom: 1px solid #eee; background: #fff; color: inherit; cursor: pointer; }
    .vlist button:hover { background: #f1ede3; } .vlist small { color: ${C.muted}; }
    .vtips { background: #f4f7fb; border-radius: 12px; padding: 4px 14px; margin-top: 12px; font-size: .95rem; } .vtips ol { padding-left: 1.2em; margin: 6px 0; }`;
  document.head.appendChild(style);

  /* ---------- choosing a skill ---------- */
  function picker() {
    const all = CAT.flatMap((T) => T.skills.map((k) => ({ key: `${T.id}:${k.id}`, name: k.name, topic: T.title, grade: k.grade })));
    open(`<h2>🎬 Make a video board</h2><p class="muted">Choose the skill. The board gets its title and two example questions, ready for you to record.</p>
      <input id="vSearch" placeholder="Search, e.g. long division, bearings, simplifying" autocomplete="off"><div class="vlist" id="vList"></div>
      <div class="dlg-row"><button type="button" id="vCancel">Cancel</button></div>`);
    const list = box.querySelector("#vList"), input = box.querySelector("#vSearch");
    const show = () => {
      const q = input.value.trim().toLowerCase(), hits = all.filter((x) => !q || `${x.name} ${x.topic}`.toLowerCase().includes(q)).slice(0, 60);
      list.innerHTML = hits.map((x) => `<button type="button" data-key="${esc(x.key)}">${esc(x.name)}<br><small>${esc(x.topic)} · grade ${x.grade}</small></button>`).join("") || `<p class="muted" style="padding:10px">No skills match.</p>`;
      list.querySelectorAll("button").forEach((b) => (b.onclick = () => { skill = info(b.dataset.key); history.replaceState(null, "", `?video=${encodeURIComponent(skill.key)}`); build(true); }));
    };
    input.oninput = show; show(); input.focus();
    box.querySelector("#vCancel").onclick = () => { if (skill) close(); else location.href = "../tutor/"; };
  }

  /* ---------- drawing the question pictures ---------- */
  const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  function wrap(g, text, maxW) {
    const out = [];
    for (const para of String(text).split("\n")) {
      if (!para.trim()) { out.push(""); continue; }
      let line = "";
      for (const word of para.split(/\s+/)) { const t = line ? `${line} ${word}` : word; if (g.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t; }
      out.push(line);
    }
    return out;
  }
  const pill = (g, x, y, text, colour) => { g.font = "bold 24px Arial"; const w = g.measureText(text).width + 32; g.fillStyle = colour; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, 40, 20) : g.rect(x, y, w, 40); g.fill(); g.fillStyle = "#fff"; g.fillText(text, x + 16, y + 28); };
  // One picture for a page: an optional title band (o.band = { title, sub }), optional lines of text (o.lines, e.g. "Today we will"),
  // then an optional labelled question (o.label, e.g. "Example 1") with its diagram.
  async function compose(q, o = {}) {
    const S = 2, W = WB.LW, pad = 40, cv = document.createElement("canvas"), g = cv.getContext("2d");
    const pic = q ? await D.picture(q.q) : null, img = pic && (await loadImg(pic.data));
    const logo = o.band ? await loadImg("../shared/logo.png") : null;
    const qText = q ? D.text(q.q) + (q.type === "mc" ? "\n\n" + q.options.map((op, i) => `${"ABCDEF"[i]})  ${D.text(op)}`).join("\n") : "") : "";
    g.font = "30px Arial";
    const dW = img ? Math.min(460, pic.w * 1.4) : 0, dH = img ? dW * pic.h / pic.w : 0;
    const textW = W - 2 * pad - (img ? dW + 30 : 0), lines = q ? wrap(g, qText, textW) : [], lh = 42;
    const bandH = o.band ? 150 : 0;
    g.font = "32px Arial"; const items = (o.lines || []).map((l) => wrap(g, l, W - 2 * pad - 40)), extra = items.flat();
    const extraTop = bandH + 30, extraH = extra.length ? (o.linesTitle ? 56 : 0) + extra.length * 50 + 10 : 0;
    const top = bandH + extraH + (q ? 24 : 0), qTop = top + (o.label ? 56 : 0);
    const H = q ? Math.max(qTop + lines.length * lh, qTop + dH) + 24 : bandH + extraH + 40;
    cv.width = W * S; cv.height = H * S; g.scale(S, S);
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.textBaseline = "alphabetic";
    if (o.band) {
      g.fillStyle = C.navy; g.fillRect(0, 0, W, bandH);
      g.fillStyle = C.orange; g.fillRect(0, bandH - 8, W, 8);
      let x = pad;
      if (logo) { const lh2 = 92, lw = logo.width * lh2 / logo.height; g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(pad - 8, 22, lw + 16, lh2 + 12, 12) : g.rect(pad - 8, 22, lw + 16, lh2 + 12); g.fill(); g.drawImage(logo, pad, 28, lw, lh2); x += lw + 34; }
      // The title shrinks to fit on one line.
      g.fillStyle = "#fff"; const title = String(o.band.title || "");
      let fs = 44; do { g.font = `bold ${fs}px Arial`; fs -= 2; } while (fs > 24 && g.measureText(title).width > W - x - pad);
      let name = title; while (g.measureText(name).width > W - x - pad && name.length > 10) name = name.slice(0, -2).trim() + "…";
      g.fillText(name, x, 76);
      g.font = "24px Arial"; g.fillStyle = "#cfe0f5"; g.fillText(o.band.sub || "", x, 116);
    }
    if (extra.length) {
      let y = extraTop;
      if (o.linesTitle) { g.fillStyle = C.navy; g.font = "bold 34px Arial"; g.fillText(o.linesTitle, pad, y + 34); y += 56; }
      g.font = "32px Arial";
      items.forEach((ls) => ls.forEach((l, i) => { if (!i) { g.fillStyle = C.orange; g.fillText("•", pad + 4, y + 36); } g.fillStyle = C.ink; g.fillText(l, pad + 40, y + 36); y += 50; }));
    }
    if (q) {
      if (o.label) pill(g, pad, top, o.label, o.labelColour || C.orange);
      g.fillStyle = C.ink; g.font = "30px Arial";
      lines.forEach((l, i) => g.fillText(l, pad, qTop + 30 + i * lh));
      if (img) g.drawImage(img, W - pad - dW, qTop, dW, dH);
    }
    g.strokeStyle = "#d6dbe6"; g.lineWidth = 2; g.beginPath(); g.moveTo(pad, H - 6); g.lineTo(W - pad, H - 6); g.stroke();
    return { src: cv.toDataURL("image/png"), x: 0, y: 0, w: W, h: Math.round(H) };
  }
  // Several pictures down one page, with room to work after each.
  function stack(page, ims, gap) { let y = 0; page.images = ims.map((im) => { const x = { ...im, y }; y += im.h + gap; return x; }); page.h = Math.max(page.h, y + 40); return page; }
  window.SKPBoard = { compose, stack, open, close, esc, get box() { return box; }, C };
  if (!VIDEO) return;

  /* ---------- the board ---------- */
  async function build(fresh) {
    open(`<h2>🎬 ${esc(skill.name)}</h2><p>Making the board…</p>`);
    try { await D.load(); } catch (e) { open(`<h2>🎬 Video board</h2><p>Couldn't load the questions. Check your internet connection and try again.</p><div class="dlg-row"><button type="button" class="go" onclick="location.reload()">Try again</button></div>`); return; }
    if (fresh || qs.length !== 2) { const used = new Set(); qs = [D.question(skill.key, used), D.question(skill.key, used)].filter(Boolean); }
    if (!qs.length) { open(`<h2>🎬 ${esc(skill.name)}</h2><p>No example questions could be made for this skill.</p><div class="dlg-row"><button type="button" class="go" id="vPick">Choose another skill</button></div>`); box.querySelector("#vPick").onclick = picker; return; }
    const pages = [];
    for (let i = 0; i < qs.length; i++) { const p = WB.newPage("squares"); const im = await compose(qs[i], { label: `Example ${i + 1}`, band: i === 0 ? { title: skill.name, sub: `${skill.topic} · Grade ${skill.grade}` } : null }); p.h = Math.max(p.h, im.h + 420); p.images = [im]; pages.push(p); }
    WB.setPages(pages);
    try { localStorage.setItem("skp-whiteboard-video-skill", JSON.stringify({ key: skill.key, qs: qs.map((q) => ({ q: q.q, a: D.answer(q), m: D.text(q.method || "") })) })); } catch (e) {}
    tips();
  }
  // The answers (for you, before recording) and how to record on an iPad.
  function tips() {
    let saved = null; try { saved = JSON.parse(localStorage.getItem("skp-whiteboard-video-skill") || "null"); } catch (e) {}
    const list = qs.length ? qs.map((q) => ({ q: q.q, a: D.answer(q), m: D.text(q.method || "") })) : saved && saved.key === skill.key ? saved.qs : [];
    open(`<h2>🎬 ${esc(skill.name)}</h2>
      <p class="muted">${esc(skill.topic)} · grade ${skill.grade}. Page 1 has the title and Example 1, page 2 has Example 2, with room to work underneath. Use ▶ to move between them.</p>
      ${list.map((x, i) => `<div class="vq"><h3>Example ${i + 1}</h3><div>${x.q}</div><div class="ans"><strong>Answer:</strong> ${esc(x.a)}${x.m ? `<br><span class="muted" style="white-space:pre-line">${esc(x.m)}</span>` : ""}</div></div>`).join("")}
      <div class="vtips"><p><strong>To record on the iPad</strong> (close this window first, it isn't recorded once it's closed):</p><ol>
        <li>Swipe down from the top-right corner to open Control Centre.</li>
        <li>Press and hold the ⏺ Screen Recording button, turn <strong>Microphone On</strong>, then tap Start Recording.</li>
        <li>Talk through the examples, writing on the board.</li>
        <li>To stop, tap the red recording symbol at the top of the screen. The video goes into Photos.</li></ol>
        <p class="muted">This window opens again from 💾 Save → 🎬 Video: answers and recording tips. Your lesson board is kept separately.</p></div>
      <div class="dlg-row"><button type="button" id="vOther">Another skill</button><button type="button" id="vNew">🔄 New example questions</button><button type="button" class="go" id="vGo">Ready to record ▶</button></div>`);
    box.querySelector("#vGo").onclick = close;
    box.querySelector("#vNew").onclick = () => build(true);
    box.querySelector("#vOther").onclick = picker;
  }

  const t = document.getElementById("videoTips"), n = document.getElementById("videoNew");
  if (t) { t.hidden = false; t.onclick = () => { document.getElementById("menu").hidden = true; tips(); }; }
  if (n) { n.hidden = false; n.onclick = () => { document.getElementById("menu").hidden = true; picker(); }; }
  document.title = "Video board · SKP Maths Tuition";

  // Coming back to a video board that's already made (e.g. after a reload) keeps it; otherwise make it.
  let saved = null; try { saved = JSON.parse(localStorage.getItem("skp-whiteboard-video-skill") || "null"); } catch (e) {}
  if (!skill) picker();
  else if (saved && saved.key === skill.key && WB.pages().some((p) => p.images.length)) tips();
  else build(true);
})();
