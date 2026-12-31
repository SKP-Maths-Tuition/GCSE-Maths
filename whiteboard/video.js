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
      <div class="dlg-row"><button type="button" id="vOther">Another skill</button><button type="button" id="vNew">🔄 New example questions</button><button type="button" id="vThumb">🖼 YouTube thumbnail</button><button type="button" class="go" id="vGo">Ready to record ▶</button></div>`);
    box.querySelector("#vGo").onclick = close;
    box.querySelector("#vNew").onclick = () => build(true);
    box.querySelector("#vOther").onclick = picker;
    box.querySelector("#vThumb").onclick = thumbDialog;
  }

  /* ---------- YouTube thumbnail: 1280 × 720 (YouTube's size), SKP colours, the skill name and an example ---------- */
  async function thumbnail(ex) {
    await D.load();
    const q = ex || qs[0] || D.question(skill.key, new Set());
    const W = 1280, H = 720, cv = document.createElement("canvas"), g = cv.getContext("2d");
    cv.width = W; cv.height = H;
    const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, C.navy); grad.addColorStop(1, "#0a2a5c");
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // faint squared paper
    g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 1; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    // logo
    const logo = await loadImg("../shared/logo.png");
    if (logo) { const lh = 110, lw = logo.width * lh / logo.height; g.fillStyle = "#fff"; rr(48, 40, lw + 28, lh + 20, 18); g.fill(); g.drawImage(logo, 62, 50, lw, lh); }
    // the example on a white card (right)
    const cardX = 760, cardY = 150, cardW = 470, cardH = 430;
    g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = "#fff"; rr(cardX, cardY, cardW, cardH, 24); g.fill(); g.restore();
    g.fillStyle = C.orange; rr(cardX + 24, cardY + 22, 150, 44, 22); g.fill();
    g.fillStyle = "#fff"; g.font = "bold 24px Arial"; g.textBaseline = "middle"; g.fillText("Example", cardX + 50, cardY + 45);
    const pic = q ? await D.picture(q.q) : null, img = pic && (await loadImg(pic.data));
    g.textBaseline = "alphabetic";
    if (img) {
      const s2 = Math.min((cardW - 60) / pic.w, (cardH - 110) / pic.h), dw = pic.w * s2, dh = pic.h * s2;
      g.drawImage(img, cardX + (cardW - dw) / 2, cardY + 84 + (cardH - 110 - dh) / 2, dw, dh);
    } else if (q) {
      g.fillStyle = C.ink; let fs = 40, lines;
      const txt = D.text(q.q).replace(/\s+/g, " ").trim();
      do { g.font = `${fs}px Arial`; lines = wrap(g, txt, cardW - 60); fs -= 2; } while (fs > 22 && lines.length * fs * 1.3 > cardH - 120);
      lines = lines.slice(0, 8); const lh2 = (fs + 2) * 1.3, y0 = cardY + 84 + Math.max(0, (cardH - 110 - lines.length * lh2) / 2) + fs;
      lines.forEach((l, i) => g.fillText(l, cardX + 30, y0 + i * lh2));
    }
    // skill name (left), as big as fits in 3 lines, with the grade and topic under it; all between the logo and the band
    let fs = 92, lines;
    do { g.font = `bold ${fs}px Arial`; lines = wrap(g, skill.name, 650); fs -= 4; } while (fs > 44 && (lines.length > 3 || lines.length * fs * 1.12 > 300));
    fs += 4; g.font = `bold ${fs}px Arial`; lines = lines.slice(0, 3);
    const lh = fs * 1.12, blockH = lines.length * lh + 42 + 54, areaTop = 190, areaBot = H - 76 - 30;
    const top = areaTop + Math.max(0, (areaBot - areaTop - blockH) / 2) + fs * 0.85;
    g.fillStyle = "#fff"; lines.forEach((l, i) => g.fillText(l, 56, top + i * lh));
    const after = top + (lines.length - 1) * lh + 48;
    g.font = "bold 30px Arial"; const gl = `GRADE ${skill.grade}`, gw = g.measureText(gl).width + 44;
    g.fillStyle = C.orange; rr(56, after, gw, 54, 27); g.fill(); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(gl, 78, after + 28);
    // the topic shrinks (or is shortened) to stay left of the example card
    const room = cardX - 40 - (56 + gw + 22); let tf = 30, topic = skill.topic;
    do { g.font = `${tf}px Arial`; tf -= 2; } while (tf > 20 && g.measureText(topic).width > room);
    while (g.measureText(topic).width > room && topic.length > 6) topic = topic.slice(0, -2).trim() + "…";
    g.fillStyle = "#cfe0f5"; g.fillText(topic, 56 + gw + 22, after + 28); g.textBaseline = "alphabetic";
    // bottom band
    g.fillStyle = C.orange; g.fillRect(0, H - 76, W, 76);
    g.fillStyle = "#fff"; g.font = "bold 32px Arial"; g.textBaseline = "middle"; g.fillText("SKP Maths Tuition", 56, H - 38);
    g.font = "28px Arial"; const tag = "Step-by-step explainer ▶"; g.fillText(tag, W - 56 - g.measureText(tag).width, H - 38);
    return cv.toDataURL("image/png");
  }
  async function thumbDialog() {
    open(`<h2>🖼 YouTube thumbnail</h2><p>Making the thumbnail…</p>`);
    let src; try { src = await thumbnail(); } catch (e) { open(`<h2>🖼 YouTube thumbnail</h2><p>Couldn't make the thumbnail. Check your internet connection and try again.</p><div class="dlg-row"><button type="button" id="vBack">Back</button></div>`); box.querySelector("#vBack").onclick = () => (params.get("thumb") ? (location.href = "../tutor/") : tips()); return; }
    const file = `${skill.name.replace(/[^\w ,()-]+/g, "").trim()} thumbnail.png`;
    open(`<h2>🖼 YouTube thumbnail</h2><img src="${src}" alt="Thumbnail for ${esc(skill.name)}" style="width:100%;border-radius:10px;display:block">
      <div class="vtips"><p><strong>To use it:</strong> press <strong>⬇️ Save the picture</strong> (on the iPad, choose <strong>Save Image</strong> to put it in Photos), or press and hold the picture and choose <strong>Save to Photos</strong>. When you upload the video to YouTube, choose <strong>Thumbnail → Upload file</strong> and pick it. (YouTube only allows your own thumbnails once your account is verified with a phone number.)</p></div>
      <div class="dlg-row"><button type="button" id="vBack">${params.get("thumb") ? "← Back to the portal" : "Back"}</button><button type="button" id="vThumbNew">🔄 Different example</button><button type="button" class="go" id="vDl">⬇️ Save the picture</button></div><p class="note" id="vDlMsg"></p>`);
    box.querySelector("#vBack").onclick = () => (params.get("thumb") ? (location.href = "../tutor/") : WB.pages().some((p) => p.images.length) ? tips() : build(true));
    // Saving: on an iPad (and phones) this opens the share sheet (Save Image → Photos, or Save to Files), because
    // download links often don't work there. Elsewhere it downloads; if neither works, the picture opens in a new tab.
    box.querySelector("#vDl").onclick = async () => {
      const msg = box.querySelector("#vDlMsg");
      try {
        const blob = await (await fetch(src)).blob(), f = new File([blob], file, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          try { await navigator.share({ files: [f], title: file }); msg.textContent = "Choose Save Image to put it in Photos, or Save to Files."; return; }
          catch (e) { if (e && e.name === "AbortError") return; }
        }
        const url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        msg.textContent = "Downloaded. If nothing appeared, press and hold the picture above and choose Save to Photos.";
      } catch (e) {
        const w = window.open(); if (w) { w.document.write(`<title>${esc(file)}</title><img src="${src}" style="max-width:100%">`); msg.textContent = "The picture opened in a new tab: press and hold it and choose Save to Photos."; }
        else msg.textContent = "Press and hold the picture above and choose Save to Photos.";
      }
    };
    box.querySelector("#vThumbNew").onclick = async () => { qs = []; const used = new Set(); qs = [D.question(skill.key, used)].filter(Boolean); thumbDialog(); };
  }

  const t = document.getElementById("videoTips"), n = document.getElementById("videoNew");
  if (t) { t.hidden = false; t.onclick = () => { document.getElementById("menu").hidden = true; tips(); }; }
  if (n) { n.hidden = false; n.onclick = () => { document.getElementById("menu").hidden = true; picker(); }; }
  document.title = "Video board · SKP Maths Tuition";

  // Coming back to a video board that's already made (e.g. after a reload) keeps it; otherwise make it.
  let saved = null; try { saved = JSON.parse(localStorage.getItem("skp-whiteboard-video-skill") || "null"); } catch (e) {}
  if (!skill) picker();
  else if (params.get("thumb")) thumbDialog();   // from the portal's Videos tab: just the thumbnail, the board is left as it is
  else if (saved && saved.key === skill.key && WB.pages().some((p) => p.images.length)) tips();
  else build(true);
})();
