/* SKP skills grid: every skill (rows, grouped by topic) by grade (columns), coloured red / amber / green from the
   student's latest score on that skill. Used on the student's page (tap a box to practise that skill) and in the tutor
   portal (tap a box to set that skill as a task). Needs shared/catalogue.js (window.SKP_CATALOGUE).

   SKPGrid.html(results, o) → HTML.  o: { id, mode: "student" | "tutor", range, show, programme, name }
   SKPGrid.wire(root, o)     → wires the filters (and, for the tutor, the task buttons: o.onTask(keys) → Promise). */
(function () {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STORE = "skp-skills-grid";
  const prefs = (mode) => { try { return (JSON.parse(localStorage.getItem(STORE) || "{}") || {})[mode] || {}; } catch (e) { return {}; } };
  const savePrefs = (mode, p) => { try { const all = JSON.parse(localStorage.getItem(STORE) || "{}") || {}; all[mode] = { ...(all[mode] || {}), ...p }; localStorage.setItem(STORE, JSON.stringify(all)); } catch (e) {} };
  const RANGES = { f: [1, 5, "Foundation (grades 1–5)"], h: [3, 9, "Higher (grades 3–9)"], all: [1, 9, "All grades"] };
  // Green: all right last time. Amber: at least half right. Red: less than half. None: not tried yet.
  const rag = (k) => (!k ? "none" : k.right === k.total ? "green" : k.right / k.total >= 0.5 ? "amber" : "red");
  const skillUrl = (root, key) => `${root}skills/?s=${encodeURIComponent(key)}`;
  const setId = (key) => `sk-${key.replace(":", "-")}`;

  // Latest score per skill ("topic:skill" → { right, total, date }).
  function picture(results) {
    const map = new Map();
    (results || []).slice().sort((a, b) => new Date(a.finished) - new Date(b.finished)).forEach((r) => (r.skills || []).forEach((k) => {
      const key = String(k.id).includes(":") ? String(k.id) : `${r.topic}:${k.id}`;
      if (k.total) map.set(key, { right: k.right, total: k.total, date: r.finished });
    }));
    return map;
  }
  function defaultRange(o, results) {
    const f = window.SKPProgramme && o.programme && SKPProgramme.find(o.programme);
    if (f && f.P.course === "ks4") return f.unit.route === "Higher" ? "h" : "f";
    return (results || []).some((r) => (r.skills || []).some((k) => k.grade > 5)) ? "all" : "f";
  }

  function html(results, o) {
    const CAT = window.SKP_CATALOGUE || []; if (!CAT.length) return "";
    const tutor = o.mode === "tutor", root = o.root || "../", pr = prefs(o.mode);
    const range = RANGES[o.range || pr.range] ? o.range || pr.range : defaultRange(o, results), show = o.show || pr.show || (tutor ? "work" : "all");
    const pic = picture(results), [lo, hi] = RANGES[range], grades = []; for (let g = lo; g <= hi; g++) grades.push(g);
    const counts = { red: 0, amber: 0, green: 0, none: 0 }, work = [];
    const topics = CAT.map((T) => {
      const rows = T.skills.filter((s) => s.grade >= lo && s.grade <= hi).map((s) => { const key = `${T.id}:${s.id}`, k = pic.get(key); return { T, s, key, k, c: rag(k) }; });
      rows.forEach((x) => { counts[x.c]++; if (x.c === "red" || x.c === "amber") work.push(x); });
      const shown = rows.filter((x) => show === "all" || (show === "work" ? x.c === "red" || x.c === "amber" : x.c !== "none"));
      return { T, rows, shown };
    }).filter((x) => x.shown.length);
    const cell = (x) => {
      const lab = x.k ? `${x.k.right}/${x.k.total}` : "–", tip = x.k ? `Last time ${x.k.right} out of ${x.k.total}` : "Not tried yet";
      if (tutor) { const set = (o.pending || []).includes(x.key);
        return `<button type="button" class="rag ${x.c} grid-task" data-key="${esc(x.key)}" data-name="${esc(x.s.name)}" ${set ? "disabled" : ""} title="${tip}. ${set ? "Already set as a task" : "Tap to set this skill as a task"}">${set ? "📌 " : x.c === "green" ? "✓ " : ""}${x.c === "none" ? "–" : lab}</button>`; }
      return x.c === "green" ? `<span class="rag green" title="${tip}: secure">✓ ${lab}</span>`
        : `<a class="rag ${x.c}" href="${skillUrl(root, x.key)}" title="${tip}. Tap to practise this skill">${x.c === "none" ? "Try" : lab} →</a>`;
    };
    const table = (t) => `<div class="grid-wrap"><table class="grid"><thead><tr><th class="sk">Skill</th>${grades.map((g) => `<th>${g}</th>`).join("")}</tr></thead><tbody>
      ${t.shown.map((x) => `<tr><td class="sk">${esc(x.s.name)}${o.videos && o.videos.has(x.key) ? ` <button type="button" class="vid-mini" data-key="${esc(x.key)}" data-name="${esc(x.s.name)}" title="Watch the video and practise" aria-label="Watch the explainer video for ${esc(x.s.name)} and practise">🎬</button>` : ""}</td>${grades.map((g) => `<td>${g === x.s.grade ? cell(x) : ""}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const dots = (rows) => ["red", "amber", "green"].map((c) => [c, rows.filter((x) => x.c === c).length]).map(([c, n]) => (n ? `<span class="dot ${c}">${n}</span>` : "")).join("");
    const tried = counts.red + counts.amber + counts.green, who = tutor ? esc(o.name || "They") : "you";
    const reds = work.filter((x) => x.c === "red" && !(o.pending || []).includes(x.key)).sort((a, b) => a.s.grade - b.s.grade).slice(0, 5);
    return `<div class="card skills-grid" id="${o.id || "gridCard"}"><h2>🟩 ${tutor ? "Skills grid" : "My skills grid"}</h2>
      <p class="muted">Every skill, by grade, coloured from ${tutor ? "their" : "your"} <strong>latest</strong> score on each one.${tutor ? " Tap a box to set that skill as a task (6 questions) or make a video board for it. 📌 means it's already set." : ` <span class="no-print">Tap a red, amber or grey box to practise just that skill (6 questions).${o.videos && o.videos.size ? " 🎬 plays the explainer video." : ""}</span>`}</p>
      <div class="grid-key"><span class="rag green">✓ All right</span><span class="rag amber">Half or more</span><span class="rag red">Less than half</span><span class="rag none">Not tried</span></div>
      <p><strong>${tried}</strong> of ${tried + counts.none} skills tried: <span class="dot green">${counts.green}</span> secure, <span class="dot amber">${counts.amber}</span> amber, <span class="dot red">${counts.red}</span> red.</p>
      <div class="row no-print grid-opts">
        <label>Grades <select class="grid-range">${Object.entries(RANGES).map(([k, v]) => `<option value="${k}" ${k === range ? "selected" : ""}>${v[2]}</option>`).join("")}</select></label>
        <label>Show <select class="grid-show"><option value="all" ${show === "all" ? "selected" : ""}>All skills</option><option value="work" ${show === "work" ? "selected" : ""}>Just red and amber</option><option value="tried" ${show === "tried" ? "selected" : ""}>Skills ${tutor ? "they've" : "I've"} tried</option></select></label>
        <button type="button" class="grid-open">Open all</button>
        ${tutor && reds.length ? `<button type="button" class="primary grid-reds" data-keys="${esc(reds.map((x) => x.key).join(","))}" data-names="${esc(reds.map((x) => x.s.name).join("|"))}">📌 Set ${reds.length === 1 ? "the red skill" : `the ${reds.length} lowest-grade red skills`} as tasks</button>` : ""}</div>
      ${!tutor && o.onWorksheet && work.length ? `<p class="no-print"><button type="button" class="grid-ws">📝 Worksheet on my red and amber skills</button> <span class="muted">(up to 4, lowest grades first; answers at the end)</span></p>` : ""}
    ${tutor ? `<div class="grid-task-box" hidden></div>` : ""}
      ${topics.length ? topics.map((t) => `<details class="grid-topic" ${t.shown.some((x) => x.c === "red" || x.c === "amber") ? "open" : ""}><summary><strong>${esc(t.T.title)}</strong> ${dots(t.rows)}</summary>${table(t)}</details>`).join("")
        : `<p>${show === "work" ? `No red or amber skills${tutor ? "" : " here"}. 🎉` : "Nothing to show yet."}</p>`}
    </div>`;
  }

  function wire(rootEl, results, o) {
    const box = rootEl.querySelector(`#${o.id || "gridCard"}`); if (!box) return;
    // Redraw everything under the heading (the heading stays, e.g. with the portal's fold button).
    const redraw = () => { const tmp = document.createElement("div"); tmp.innerHTML = html(results, o); const fresh = tmp.firstElementChild;
      [...box.children].slice(1).forEach((c) => c.remove()); [...fresh.children].slice(1).forEach((c) => box.appendChild(c)); wire(rootEl, results, o); };
    box.querySelector(".grid-range").onchange = (e) => { savePrefs(o.mode, { range: e.target.value }); redraw(); };
    box.querySelector(".grid-show").onchange = (e) => { savePrefs(o.mode, { show: e.target.value }); redraw(); };
    const op = box.querySelector(".grid-open");
    op.onclick = () => { const all = [...box.querySelectorAll("details.grid-topic")], open = !all.every((x) => x.open); all.forEach((x) => (x.open = open)); op.textContent = open ? "Close all" : "Open all"; };
    // 🎬 opens the skill's page: the video, with practice questions underneath.
    box.querySelectorAll(".vid-mini").forEach((b) => (b.onclick = () => { location.href = skillUrl(o.root || "../", b.dataset.key); }));
    const ws = box.querySelector(".grid-ws");
    if (ws) ws.onclick = () => { const keys = [...box.querySelectorAll("table.grid a.rag.red, table.grid a.rag.amber")].map((a) => decodeURIComponent((a.href.split("s=")[1] || ""))).filter(Boolean);
      const grade = (k) => { const [t, s] = k.split(":"), T = (window.SKP_CATALOGUE || []).find((x) => x.id === t), sk = T && T.skills.find((x) => x.id === s); return sk ? sk.grade : 9; };
      const pick = [...new Set(keys)].sort((a, b) => grade(a) - grade(b)).slice(0, 4);
      if (pick.length) o.onWorksheet(pick).catch((e) => alert(e.message || e)); };
    if (o.mode !== "tutor" || !o.onTask) return;
    // Setting tasks: one skill (tap a box), or the lowest-grade red skills.
    const tb = box.querySelector(".grid-task-box");
    const ask = (items, anchor) => {
      tb.hidden = false;
      tb.innerHTML = `<p><strong>Set as ${items.length === 1 ? "a task" : `${items.length} tasks`}:</strong> ${items.map((x) => esc(x.name)).join(", ")} <span class="muted">(6 questions each)</span></p>
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label>Due <input type="date" class="gt-due" style="width:auto;margin:0 0 0 4px"></label>
        <select class="gt-fb" style="width:auto;margin:0" aria-label="Feedback"><option value="each">Feedback after each question</option><option value="end">Feedback at the end only</option></select>
        <input class="gt-note" maxlength="300" placeholder="Note for the student (optional)" style="flex:1;min-width:180px;margin:0">
        <button type="button" class="primary gt-go">📌 Set ${items.length === 1 ? "task" : "tasks"}</button>${items.length === 1 ? `<a class="button" href="${o.root || "../"}whiteboard/?video=${encodeURIComponent(items[0].key)}">🎬 Make a video board</a>` : ""}<button type="button" class="linkish gt-cancel">Cancel</button></div><p class="note gt-msg"></p>`;
      if (anchor && tb.scrollIntoView) tb.scrollIntoView({ block: "nearest", behavior: "smooth" });
      tb.querySelector(".gt-cancel").onclick = () => { tb.hidden = true; };
      tb.querySelector(".gt-go").onclick = async (e) => {
        e.target.disabled = true; tb.querySelector(".gt-msg").textContent = "Setting…";
        try { await o.onTask(items.map((x) => ({ set: setId(x.key), key: x.key, name: x.name })), { due: tb.querySelector(".gt-due").value, note: tb.querySelector(".gt-note").value.trim(), feedback: tb.querySelector(".gt-fb").value }); }
        catch (err) { e.target.disabled = false; tb.querySelector(".gt-msg").textContent = "Couldn't set the task. Check your connection and try again."; }
      };
    };
    box.querySelectorAll(".grid-task").forEach((b) => (b.onclick = () => ask([{ key: b.dataset.key, name: b.dataset.name }], b)));
    const reds = box.querySelector(".grid-reds");
    if (reds) reds.onclick = () => { const names = reds.dataset.names.split("|"); ask(reds.dataset.keys.split(",").map((k, i) => ({ key: k, name: names[i] })), reds); };
  }

  const CSS = `
  .grid-key { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 10px; font-size: .85rem; }
  .grid-opts { gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; display: flex; }
  .grid-opts select { margin: 0 0 0 4px; width: auto; }
  .grid-task-box { border: 2px solid var(--orange, #ef6014); border-radius: 12px; padding: 4px 12px 8px; margin: 8px 0; }
  .grid-topic { border: 1px solid var(--line, #e4ddcc); border-radius: 12px; margin: 8px 0; padding: 0 10px; }
  .grid-topic > summary { cursor: pointer; padding: 10px 0; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .grid-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; margin-bottom: 10px; }
  table.grid { width: 100%; border-collapse: collapse; font-size: .9rem; }
  table.grid th, table.grid td { border-bottom: 1px solid var(--line, #e4ddcc); padding: 5px 3px; text-align: center; }
  table.grid th { font-size: .8rem; color: var(--muted, #6b7088); }
  table.grid .sk { text-align: left; width: 42%; }
  table.grid { table-layout: fixed; }
  .rag { display: inline-block; min-width: 52px; padding: 4px 6px; border-radius: 8px; font: inherit; font-weight: 700; font-size: .8rem; text-decoration: none; white-space: nowrap; border: 2px solid transparent; line-height: 1.3; margin: 0; cursor: default; }
  a.rag, button.rag { cursor: pointer; }
  .rag.green { background: #d9f0d2; color: #2c6b1f; }
  .rag.amber { background: #fde7bf; color: #8a5200; border-color: #f39a12; }
  .rag.red { background: #fbd3cf; color: #a12a1b; border-color: #d9472f; }
  .rag.none { background: transparent; color: var(--muted, #6b7088); border-color: var(--line, #d6d0c0); }
  a.rag:hover, button.rag:hover:not(:disabled) { filter: brightness(.95); text-decoration: underline; }
  button.rag:disabled { cursor: default; opacity: 1; }
  .vid-mini { font: inherit; font-size: .85rem; border: 2px solid var(--line, #d6d0c0); background: transparent; border-radius: 999px; padding: 0 6px; cursor: pointer; margin-left: 4px; }
  .dot { display: inline-block; min-width: 1.6em; padding: 0 6px; border-radius: 99px; font-size: .78rem; font-weight: 700; text-align: center; }
  .dot.green { background: #d9f0d2; color: #2c6b1f; } .dot.amber { background: #fde7bf; color: #8a5200; } .dot.red { background: #fbd3cf; color: #a12a1b; }
  [data-theme="dark"] .rag.green, [data-theme="dark"] .dot.green { background: #1f4a1a; color: #c9f0bd; }
  [data-theme="dark"] .rag.amber, [data-theme="dark"] .dot.amber { background: #4d3608; color: #ffd98f; }
  [data-theme="dark"] .rag.red, [data-theme="dark"] .dot.red { background: #5a1f17; color: #ffc2b8; }
  @media (max-width: 600px) { table.grid { font-size: .8rem; min-width: 520px; } .rag { min-width: 40px; padding: 3px 4px; } table.grid .sk { width: 38%; } }
  @media print { .grid-topic { break-inside: avoid; } .grid-topic:not([open]) { display: none; } }`;
  if (!document.getElementById("skp-grid-css")) { const st = document.createElement("style"); st.id = "skp-grid-css"; st.textContent = CSS; document.head.appendChild(st); }

  window.SKPGrid = { html, wire, picture, rag, setId, RANGES };
})();
