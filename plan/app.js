/* SKP Planner: the tutor's calendar of lessons, with the planning for each lesson.
   Lessons are saved in the "Plans" sheet through the Google script (the same lessons as the tutor portal's lesson planner).
   Only for the tutor: it uses the tutor password, saved on this device by the portal or this page. */
(function () {
  "use strict";
  const CONFIG = window.SKP_CONFIG || {};
  const URL_ = CONFIG.RESULTS_URL || "";
  const KEY_STORE = "skp-tutor-password", VIEW_STORE = "skp-planner-view";
  const app = document.getElementById("app"), dlg = document.getElementById("dlg");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const getKey = () => { try { return localStorage.getItem(KEY_STORE) || ""; } catch (e) { return ""; } };
  const setKey = (k) => { try { k ? localStorage.setItem(KEY_STORE, k) : localStorage.removeItem(KEY_STORE); } catch (e) {} };

  /* ---------- dates (all as "YYYY-MM-DD" strings, local) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const monday = (s) => { const d = parse(s); return addDays(s, -((d.getDay() + 6) % 7)); };
  const fmt = (s, o) => parse(s).toLocaleDateString("en-GB", o || { weekday: "short", day: "numeric", month: "short" });
  const endTime = (t, mins) => { if (!t || !mins) return ""; const [h, m] = t.split(":").map(Number), x = h * 60 + m + Number(mins); return `${pad(Math.floor(x / 60) % 24)}:${pad(x % 60)}`; };
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  /* ---------- data ---------- */
  let lessons = [], people = [], everyone = [], results = [], skillNotes = new Map();   // skillNotes: your ⭐ key points per skill (on crib sheets)   // people: current students (not archived)
  let view = (() => { try { return localStorage.getItem(VIEW_STORE) || "week"; } catch (e) { return "week"; } })();
  let cursor = today(), flash = "";

  const CAT = window.SKP_CATALOGUE || [];
  const SKILL = new Map();
  CAT.forEach((t) => t.skills.forEach((s) => SKILL.set(`${t.id}:${s.id}`, { key: `${t.id}:${s.id}`, topicTitle: t.title, name: s.name, grade: s.grade })));
  const skillInfo = (k) => SKILL.get(k) || { key: k, topicTitle: "", name: k, grade: "" };
  const STATUS = { secure: "Secure", practise: "Needs practice", focus: "Focus on this" };
  const status = (r, t) => (r === t ? "secure" : r === 0 ? "focus" : "practise");

  async function post(action, data) {
    const res = await fetch(URL_, { method: "POST", body: JSON.stringify({ action, key: getKey(), ...data }) });
    return res.json();
  }
  async function load() {
    const res = await fetch(URL_ + (URL_.includes("?") ? "&" : "?") + "key=" + encodeURIComponent(getKey()));
    const d = await res.json();
    if (d.error === "wrong-password") return false;
    if (!Array.isArray(d.results)) throw new Error(d.error || "Unexpected reply");
    lessons = d.plans || []; skillNotes = new Map((d.skillNotes || []).map((n) => [n.key, n.text])); everyone = d.students || []; people = everyone.filter((x) => !x.archived); results = d.results || [];
    return true;
  }

  const who = (l) => (l.studentId ? (everyone.find((p) => p.id === l.studentId) || {}).name || "(removed student)" : l.name || "?");
  const person = (id) => people.find((p) => p.id === id);
  // A colour for each student, the same every time.
  const COLOURS = ["#1f6fb2", "#ef6014", "#2e8b57", "#8e44ad", "#c0392b", "#16a085", "#d4a017", "#5d6d7e", "#e84393", "#0984e3"];
  const colour = (l) => { const s = l.studentId || l.name || ""; let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COLOURS[h % COLOURS.length]; };
  const byTime = (a, b) => (a.date + (a.time || "99")).localeCompare(b.date + (b.time || "99"));
  const on = (date) => lessons.filter((l) => l.date === date).sort(byTime);
  const planned = (l) => !!(l.focus || (l.skills && l.skills.length) || Object.values(l.plan || {}).some(Boolean));

  // Latest result on each skill for a student with an account ("topic:skill" -> {right,total,status}).
  function picture(sid) {
    const map = new Map();
    results.filter((r) => r.studentId === sid).sort((a, b) => new Date(a.finished) - new Date(b.finished)).forEach((a) => (a.skills || []).forEach((k) => {
      const key = String(k.id).includes(":") ? k.id : `${a.topic}:${k.id}`;
      map.set(key, { right: k.right, total: k.total, status: status(k.right, k.total) });
    }));
    return map;
  }

  /* ---------- sign in ---------- */
  function signIn(message) {
    app.innerHTML = `<div class="pl-top"><span class="brand"><img src="../shared/logo.png" alt="SKP Maths Tuition" width="62" height="44"></span><h1>SKP Planner</h1></div>
      ${URL_ ? `<form class="card" id="f" style="max-width:460px">
        <h2>Tutor sign-in</h2>
        <p class="note">The same password as the tutor portal. If you're signed in to the portal on this device, you won't be asked.</p>
        <label for="pw">Password</label><input type="password" id="pw" autocomplete="current-password" required>
        ${message ? `<p class="warn">${esc(message)}</p>` : ""}
        <button class="primary" type="submit">Open the planner</button></form>`
      : `<div class="card"><h2>Not connected yet</h2><p>Add <code>RESULTS_URL</code> in <code>shared/config.js</code>.</p></div>`}`;
    const f = document.getElementById("f");
    if (f) f.onsubmit = async (e) => {
      e.preventDefault(); setKey(f.pw.value.trim());
      try { (await load()) ? render() : (setKey(""), signIn("That password didn't work.")); } catch (err) { signIn("Couldn't reach the results sheet. Try again in a moment."); }
    };
  }

  /* ---------- calendar ---------- */
  function lessonBtn(l, short) {
    const end = endTime(l.time, l.length);
    return `<button type="button" class="lesson ${l.done ? "done" : ""}" data-open="${esc(l.id)}" style="--c:${colour(l)}">
      ${l.done ? `<span class="tick" title="Taught">✓</span>` : !planned(l) && l.date >= today() ? `<span class="warn-dot" title="Not planned yet">•</span>` : ""}
      <span class="t">${esc(l.time || "")}${end ? `–${end}` : ""}</span> <strong>${esc(who(l))}</strong>
      ${short ? "" : `<span class="f">${esc(l.focus || (l.skills && l.skills.length ? skillInfo(l.skills[0]).name : "") || (planned(l) ? "" : "Not planned yet"))}</span>`}</button>`;
  }
  function weekHtml() {
    const start = monday(cursor), t = today();
    return `<div class="wk">${[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const d = addDays(start, i);
      return `<section class="wk-day ${d === t ? "today" : ""}" aria-label="${fmt(d, { weekday: "long", day: "numeric", month: "long" })}">
        <h3><span>${DAYS[i]}</span><span class="n">${parse(d).getDate()}</span></h3>
        ${on(d).map((l) => lessonBtn(l)).join("")}
        <button type="button" class="add-in" data-add="${d}">+ Lesson</button></section>`;
    }).join("")}</div>`;
  }
  function monthHtml() {
    const first = parse(cursor); first.setDate(1);
    const start = monday(iso(first)), month = first.getMonth(), t = today();
    let cells = "";
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), dd = parse(d);
      if (i >= 35 && dd.getMonth() !== month) break;
      const list = on(d);
      cells += `<div class="mo-d ${dd.getMonth() !== month ? "other" : ""} ${d === t ? "today" : ""}" data-day="${d}" role="button" tabindex="0" aria-label="${fmt(d, { weekday: "long", day: "numeric", month: "long" })}: ${list.length} lesson${list.length === 1 ? "" : "s"}">
        <span class="n">${dd.getDate()}</span>${list.slice(0, 3).map((l) => lessonBtn(l, true)).join("")}${list.length > 3 ? `<span class="more">+${list.length - 3} more</span>` : ""}</div>`;
    }
    return `<div class="mo">${DAYS.map((d) => `<div class="mo-h">${d}</div>`).join("")}${cells}</div>`;
  }
  function listHtml() {
    const t = today(), up = lessons.filter((l) => l.date >= t).sort(byTime), past = lessons.filter((l) => l.date < t).sort(byTime).reverse().slice(0, 30);
    const group = (list) => { let out = "", last = ""; for (const l of list) { if (l.date !== last) { out += `<h3 class="ag-day">${fmt(l.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h3>`; last = l.date; } out += lessonBtn(l); } return out; };
    return `<div class="ag">${up.length ? group(up) : `<p class="muted">No lessons coming up. Use <strong>+ Add lesson</strong> to add some.</p>`}
      ${past.length ? `<details style="margin-top:18px"><summary><strong>Past lessons</strong></summary>${group(past)}</details>` : ""}</div>`;
  }
  function title() {
    if (view === "month") return parse(cursor).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    if (view === "list") return "Coming up";
    const s = monday(cursor), e = addDays(s, 6);
    return `${fmt(s, { day: "numeric", month: "short" })} – ${fmt(e, { day: "numeric", month: "short", year: "numeric" })}`;
  }
  function render() {
    const t = today(), soon = lessons.filter((l) => l.date >= t && l.date <= addDays(t, 7) && !planned(l)).length;
    app.innerHTML = `<div class="pl-top"><span class="brand"><img src="../shared/logo.png" alt="SKP Maths Tuition" width="62" height="44"></span><h1>SKP Planner</h1>
        <nav class="pl-links" aria-label="Other pages"><a class="button" href="../tutor/">📊 Tutor portal</a><a class="button" href="../whiteboard/">🖊 Whiteboard</a><button type="button" id="ics" title="Download upcoming lessons for Apple or Google Calendar">📅 Export</button><button type="button" id="reload">↻ Refresh</button></nav></div>
      ${flash ? `<p class="pl-msg notice">${flash}</p>` : ""}
      ${soon ? `<p class="pl-msg note">• ${soon} lesson${soon === 1 ? "" : "s"} in the next week ${soon === 1 ? "isn't" : "aren't"} planned yet (marked with an orange dot).</p>` : ""}
      <div class="pl-bar">
        <button type="button" data-move="-1" aria-label="Previous">‹</button><button type="button" data-move="0">Today</button><button type="button" data-move="1" aria-label="Next">›</button>
        <h2>${title()}</h2><span class="grow"></span>
        <span class="seg" role="group" aria-label="View">${[["week", "Week"], ["month", "Month"], ["list", "List"]].map(([v, n]) => `<button type="button" data-view="${v}" class="${view === v ? "on" : ""}" aria-pressed="${view === v}">${n}</button>`).join("")}</span>
        <button type="button" class="primary" id="add">+ Add lesson</button></div>
      ${view === "month" ? monthHtml() : view === "list" ? listHtml() : weekHtml()}`;
    flash = "";
    app.querySelectorAll("[data-move]").forEach((b) => (b.onclick = () => {
      const n = Number(b.dataset.move);
      if (!n) cursor = today();
      else if (view === "month") { const d = parse(cursor); d.setDate(1); d.setMonth(d.getMonth() + n); cursor = iso(d); }
      else cursor = addDays(cursor, 7 * n);
      render();
    }));
    app.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => { view = b.dataset.view; try { localStorage.setItem(VIEW_STORE, view); } catch (e) {} render(); }));
    app.querySelector("#add").onclick = () => edit(null, view === "list" ? today() : cursor < today() && view === "week" ? monday(cursor) : cursor);
    app.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => edit(null, b.dataset.add)));
    app.querySelectorAll("[data-open]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); edit(lessons.find((l) => l.id === b.dataset.open)); }));
    app.querySelectorAll("[data-day]").forEach((c) => { const go = () => { cursor = c.dataset.day; view = "week"; render(); }; c.onclick = go; c.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }; });
    app.querySelector("#reload").onclick = async () => { try { await load(); flash = "Up to date."; } catch (e) { flash = "Couldn't reach the results sheet."; } render(); };
    app.querySelector("#ics").onclick = exportIcs;
  }

  /* ---------- a lesson: details and planning ---------- */
  const PLACES = ["Online (Sherpa)", "Online", "In person", "In person (their home)", "In person (my home)"];
  const LENGTHS = [30, 45, 60, 75, 90, 120];
  function edit(l, date) {
    const isNew = !l;
    const x = l ? JSON.parse(JSON.stringify(l)) : { id: "", studentId: "", name: "", date: date || today(), time: "16:00", length: 60, place: "", focus: "", skills: [], notes: "", plan: {}, reflection: "", done: false, series: "" };
    // The most recent lesson for the same student gives the usual time, length and place.
    let skillQuery = "", repeat = 1;
    const draw = () => {
      const p = x.studentId ? person(x.studentId) : null, pic = x.studentId ? picture(x.studentId) : new Map();
      const prog = p && window.SKPProgramme ? SKPProgramme.find(p.programme) : null, progAr = p && window.SKPProgramme && SKPProgramme.findAr ? SKPProgramme.findAr(p.programme) : null;
      const prevLessons = lessons.filter((o) => o.id !== x.id && (x.studentId ? o.studentId === x.studentId : x.name && o.name === x.name) && o.date < x.date).sort(byTime);
      const prev = prevLessons[prevLessons.length - 1];
      const found = skillQuery.trim().length > 1 ? [...SKILL.values()].filter((k) => !x.skills.includes(k.key) && `${k.name} ${k.topicTitle}`.toLowerCase().includes(skillQuery.toLowerCase())).slice(0, 25) : [];
      const pl = x.plan || {};
      dlg.innerHTML = `<form method="dialog" id="lf">
        <div class="dlg-head"><h2 id="dlgTitle">${isNew ? "New lesson" : `${esc(who(x))} · ${fmt(x.date, { weekday: "short", day: "numeric", month: "short" })}`}</h2><button type="button" value="cancel" id="close" aria-label="Close">✕</button></div>
        <div class="dlg-body">
          <fieldset class="sec"><legend>Lesson</legend>
            <div class="grid2">
              <label>Student <select id="who">${people.map((q) => `<option value="id:${esc(q.id)}" ${x.studentId === q.id ? "selected" : ""}>${esc(q.name)}</option>`).join("")}<option value="other" ${!x.studentId ? "selected" : ""}>Someone else…</option></select></label>
              ${!x.studentId ? `<label>Their name <input id="nm" value="${esc(x.name)}" maxlength="60" placeholder="e.g. Sapphire" list="names"></label><datalist id="names">${[...new Set(lessons.filter((o) => !o.studentId && o.name).map((o) => o.name))].map((n) => `<option value="${esc(n)}">`).join("")}</datalist>` : ""}
              <label>Date <input type="date" id="dt" value="${esc(x.date)}" required></label>
              <label>Start <input type="time" id="tm" value="${esc(x.time)}" step="300"></label>
              <label>Length <select id="ln">${LENGTHS.map((m) => `<option value="${m}" ${Number(x.length) === m ? "selected" : ""}>${m < 60 ? `${m} min` : `${m / 60} hour${m > 60 ? "s" : ""}`.replace("1.25 hours", "1 hr 15").replace("1.5 hours", "1½ hours")}</option>`).join("")}</select></label>
              <label>Where <input id="pc" value="${esc(x.place)}" list="places" placeholder="e.g. Online (Sherpa)"><datalist id="places">${PLACES.map((v) => `<option value="${v}">`).join("")}</datalist></label>
              ${isNew ? `<label>Repeat weekly <select id="rp">${[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map((n) => `<option value="${n}" ${repeat === n ? "selected" : ""}>${n === 1 ? "Just this once" : `For ${n} weeks`}</option>`).join("")}</select></label>` : ""}
            </div>
            ${p ? `<div class="info">${prog ? `📚 On <strong>${esc(prog.unit.title)}</strong> (${esc(prog.P.short)}: ${esc(prog.unit.when)}) · ` : ""}${pic.size ? `${[...pic.values()].filter((r) => r.status !== "secure").length} skills to work on from their practice · ` : "No practice results yet · "}<a href="../tutor/#${esc(encodeURIComponent("id:" + p.id))}" target="_blank" rel="noopener">Their results in the portal ↗</a></div>` : ""}
            ${prev && (prev.reflection || prev.focus) ? `<div class="info">⏮ Last lesson (${fmt(prev.date)}): ${prev.focus ? `<strong>${esc(prev.focus)}</strong>` : ""}${prev.reflection ? `<br>How it went: ${esc(prev.reflection)}` : ""}</div>` : ""}
          </fieldset>
          <fieldset class="sec"><legend>Planning</legend>
            <label class="full">Lesson focus <input id="fc" value="${esc(x.focus)}" maxlength="200" placeholder="e.g. Sharing in a ratio"></label>
            <div class="full"><span>Skills to teach</span>
              ${x.skills.length ? `<ul class="chips">${x.skills.map((k) => { const s = skillInfo(k), r = pic.get(k); return `<li><span><strong>${esc(s.name)}</strong> <span class="meta">· ${esc(s.topicTitle)}${s.grade ? ` · grade ${s.grade}` : ""}</span>${r ? ` <span class="badge ${r.status}">${STATUS[r.status]} ${r.right}/${r.total}</span>` : ""}</span><button type="button" class="kp-btn" data-kp="${esc(k)}" title="Key points for this skill: they go on every crib sheet for it">⭐${skillNotes.get(k) ? " ✓" : ""}</button><button type="button" data-rm="${esc(k)}" aria-label="Remove ${esc(s.name)}">✕</button>
                <div class="kp-box" data-for="${esc(k)}" hidden><label class="full">⭐ Key points for <strong>${esc(s.name)}</strong> <span class="meta">(on every crib sheet for this skill, for all students)</span>
                  <textarea rows="3" maxlength="1500" placeholder="e.g. Line up the decimal points first. Check your answer with an estimate.">${esc(skillNotes.get(k) || "")}</textarea></label>
                  <div class="row"><button type="button" class="primary kp-save" data-kp="${esc(k)}">Save key points</button><span class="meta kp-msg"></span></div></div></li>`; }).join("")}</ul>` : `<p class="meta" style="margin:4px 0">None yet.</p>`}
              <div class="row" style="gap:8px;flex-wrap:wrap">
                <input id="sq" value="${esc(skillQuery)}" placeholder="Search skills, e.g. ratio, bearings, nth term" style="flex:1;min-width:220px;margin:0" autocomplete="off">
                ${p && pic.size ? `<button type="button" id="sugg">✨ Suggest from results</button>` : ""}
                ${prog ? `<button type="button" id="unit">📚 From their unit</button>` : ""}
                ${progAr ? `<button type="button" id="unitAr">🧮 From their Arithmetic unit</button>` : ""}
              </div>
              ${found.length ? `<div class="found">${found.map((k) => { const r = pic.get(k.key); return `<button type="button" data-addskill="${esc(k.key)}">${esc(k.name)} <span class="meta">· ${esc(k.topicTitle)} · grade ${k.grade}</span>${r ? ` <span class="badge ${r.status}">${STATUS[r.status]}</span>` : ""}</button>`; }).join("")}</div>` : skillQuery.trim().length > 1 ? `<p class="meta">No skills match "${esc(skillQuery)}".</p>` : ""}
            </div>
            <label class="full">Starter <textarea id="p_starter" placeholder="Retrieval, recap or hook">${esc(pl.starter || "")}</textarea></label>
            <label class="full">Main teaching and activities <textarea id="p_main" style="min-height:110px" placeholder="Explanation, worked examples, practice">${esc(pl.main || "")}</textarea></label>
            <label class="full">Plenary / check <textarea id="p_plenary" placeholder="Exit question or quick check">${esc(pl.plenary || "")}</textarea></label>
            <label class="full">Resources and links <textarea id="p_resources" placeholder="Worksheets, games, whiteboard pages, links">${esc(pl.resources || "")}</textarea></label>
            <label class="full">Homework <textarea id="p_homework" placeholder="e.g. Ratio quick check on the practice site">${esc(pl.homework || "")}</textarea></label>
            <label class="full">Notes <textarea id="nt">${esc(x.notes)}</textarea></label>
          </fieldset>
          <fieldset class="sec"><legend>After the lesson</legend>
            <label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="dn" ${x.done ? "checked" : ""} style="width:auto;margin:0"> Taught</label>
            <label class="full">How it went <textarea id="rf" placeholder="What went well, what to pick up next time">${esc(x.reflection)}</textarea></label>
          </fieldset>
          <p class="warn" id="err" role="alert"></p>
        </div>
        <div class="dlg-foot">
          <button type="submit" class="primary" id="save">Save</button>
          <button type="button" id="deck" title="Slides from this plan, with worked examples and questions on each skill">📊 PowerPoint</button>
          <button type="button" id="ws" title="A printable worksheet on this lesson's skills, with an answers page">📝 Worksheet</button>
          <button type="button" id="crib" title="The revision crib sheet students get for this lesson: key points, a worked example and two to try, for each skill">📄 Crib sheet</button>
          <button type="button" id="wb" title="A whiteboard for this lesson: title, starter, worked examples, your-turn questions and exit questions">🖍 Whiteboard</button>
          ${isNew ? "" : `<button type="button" id="copy" title="A new lesson a week later with the same plan">⧉ Copy to next week</button><button type="button" id="print">🖨 Print</button>`}
          <span class="grow"></span>
          ${isNew ? "" : `<button type="button" class="linkish danger" id="del">Delete</button>`}
        </div></form>`;
      const f = dlg.querySelector("#lf");
      const grab = () => {
        const w = f.querySelector("#who").value;
        x.studentId = w.startsWith("id:") ? w.slice(3) : "";
        if (f.querySelector("#nm")) x.name = f.querySelector("#nm").value.trim();
        x.date = f.querySelector("#dt").value; x.time = f.querySelector("#tm").value; x.length = Number(f.querySelector("#ln").value); x.place = f.querySelector("#pc").value.trim();
        x.focus = f.querySelector("#fc").value.trim(); x.notes = f.querySelector("#nt").value; x.reflection = f.querySelector("#rf").value; x.done = f.querySelector("#dn").checked;
        x.plan = { starter: f.querySelector("#p_starter").value, main: f.querySelector("#p_main").value, plenary: f.querySelector("#p_plenary").value, resources: f.querySelector("#p_resources").value, homework: f.querySelector("#p_homework").value };
        skillQuery = f.querySelector("#sq").value;
        if (f.querySelector("#rp")) repeat = Number(f.querySelector("#rp").value) || 1;
      };
      f.querySelector("#close").onclick = () => dlg.close();
      f.querySelector("#who").onchange = () => {
        grab();
        // A new lesson takes the usual time, length and place from this student's last lesson.
        if (isNew) { const last = lessons.filter((o) => (x.studentId ? o.studentId === x.studentId : false)).sort(byTime).pop(); if (last) { x.time = last.time || x.time; x.length = last.length || x.length; x.place = last.place || x.place; } }
        draw();
      };
      let tmr; const sq = f.querySelector("#sq");
      sq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { grab(); const pos = sq.selectionStart; draw(); const n = dlg.querySelector("#sq"); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
      sq.onkeydown = (e) => { if (e.key === "Enter") e.preventDefault(); };
      dlg.querySelectorAll("[data-addskill]").forEach((b) => (b.onclick = () => { grab(); if (x.skills.length < 20) x.skills.push(b.dataset.addskill); skillQuery = ""; draw(); }));
      dlg.querySelectorAll(".kp-btn").forEach((b) => (b.onclick = () => { const box = dlg.querySelector(`.kp-box[data-for="${CSS.escape(b.dataset.kp)}"]`); box.hidden = !box.hidden; if (!box.hidden) box.querySelector("textarea").focus(); }));
      dlg.querySelectorAll(".kp-save").forEach((b) => (b.onclick = async () => {
        const box = b.closest(".kp-box"), text = box.querySelector("textarea").value.trim(), msg = box.querySelector(".kp-msg");
        b.disabled = true; msg.textContent = "Saving…";
        try { const r = await post("saveSkillNote", { skill: b.dataset.kp, text }); if (!r.ok) throw 0; text ? skillNotes.set(b.dataset.kp, text) : skillNotes.delete(b.dataset.kp); msg.textContent = "✓ Saved"; }
        catch (e) { msg.textContent = "Couldn't save. If you haven't yet, update the Google script."; }
        b.disabled = false;
      }));
      dlg.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { grab(); x.skills = x.skills.filter((k) => k !== b.dataset.rm); draw(); }));
      const sugg = f.querySelector("#sugg");
      if (sugg) sugg.onclick = () => {
        grab();
        const pic = picture(x.studentId), taught = new Set(lessons.filter((o) => o.studentId === x.studentId && o.id !== x.id && o.date >= addDays(x.date, -28)).flatMap((o) => o.skills || []));
        const cands = [...pic.entries()].filter(([k, r]) => r.status !== "secure" && !x.skills.includes(k) && !taught.has(k)).sort((a, b) => (a[1].status === "focus" ? 0 : 1) - (b[1].status === "focus" ? 0 : 1) || a[1].right / a[1].total - b[1].right / b[1].total || (skillInfo(a[0]).grade || 0) - (skillInfo(b[0]).grade || 0));
        cands.slice(0, 3).forEach(([k]) => x.skills.push(k));
        if (!x.focus && cands.length) x.focus = skillInfo(cands[0][0]).name;
        draw();
        if (!cands.length) dlg.querySelector("#err").textContent = "Nothing new to suggest: their weaker skills are secure or already in recent lessons.";
      };
      const fromUnit = (pr) => {
        grab();
        const pic = picture(x.studentId);
        const keys = [...new Set(pr.unit.ideas.flatMap((i) => i.skills))].filter((k) => !x.skills.includes(k) && (!pic.get(k) || pic.get(k).status !== "secure"));
        keys.slice(0, Math.max(0, 6 - x.skills.length)).forEach((k) => x.skills.push(k));
        if (!x.focus) x.focus = pr.unit.title;
        draw();
      };
      const unit = f.querySelector("#unit"), unitAr = f.querySelector("#unitAr");
      if (unit) unit.onclick = () => fromUnit(SKPProgramme.find(person(x.studentId).programme));
      if (unitAr) unitAr.onclick = () => fromUnit(SKPProgramme.findAr(person(x.studentId).programme));
      f.onsubmit = async (e) => {
        e.preventDefault(); grab();
        if (!x.studentId && !x.name) { dlg.querySelector("#err").textContent = "Choose a student or type their name."; return; }
        if (!x.date) { dlg.querySelector("#err").textContent = "Choose a date."; return; }
        const n = isNew ? repeat : 1, series = isNew && n > 1 ? Math.random().toString(36).slice(2, 10) : x.series;
        const btn = f.querySelector("#save"); btn.disabled = true; btn.textContent = "Saving…";
        let ok = 0;
        for (let i = 0; i < n; i++) {
          // Repeats get the date, time, length and place; the planning stays with the first lesson.
          const one = i === 0 ? { ...x, series } : { id: "", studentId: x.studentId, name: x.name, date: addDays(x.date, 7 * i), time: x.time, length: x.length, place: x.place, focus: "", skills: [], notes: "", plan: {}, reflection: "", done: false, series };
          try {
            const r = await post("savePlan", one);
            if (r.ok) { ok++; one.id = one.id || r.id; const at = lessons.findIndex((o) => o.id === one.id); at >= 0 ? (lessons[at] = one) : lessons.push(one); }
            else if (r.error === "unknown-action" || r.error === "no-student") break;
          } catch (err) { break; }
        }
        if (!ok) { btn.disabled = false; btn.textContent = "Save"; dlg.querySelector("#err").textContent = "Couldn't save. If you haven't yet, update the Google script (see the README)."; return; }
        flash = n > 1 ? `${ok} weekly lessons added for ${esc(who(x))}.` : "Saved.";
        cursor = x.date; dlg.close(); render();
      };
      const cp = f.querySelector("#copy");
      if (cp) cp.onclick = async () => {
        grab();
        const one = { ...x, id: "", date: addDays(x.date, 7), done: false, reflection: "", series: "" };
        try { const r = await post("savePlan", one); if (!r.ok) throw 0; one.id = r.id; lessons.push(one); flash = `Copied to ${fmt(one.date)}.`; cursor = one.date; dlg.close(); render(); }
        catch (e) { dlg.querySelector("#err").textContent = "Couldn't copy. Check your connection and try again."; }
      };
      const dk = f.querySelector("#deck");
      dk.onclick = async () => {
        grab();
        const err = dlg.querySelector("#err");
        if (!x.skills.length && !x.focus) { err.textContent = "Add a lesson focus or some skills first: the slides are made from them."; return; }
        dk.disabled = true; dk.textContent = "Making slides…"; err.textContent = "";
        // The starter recaps the skills from this student's last lesson, if there was one.
        const prevL = lessons.filter((o) => o.id !== x.id && (x.studentId ? o.studentId === x.studentId : x.name && o.name === x.name) && o.date < x.date && (o.skills || []).length).sort(byTime).pop();
        try {
          const r = await window.LessonDeck.make({ who: who(x), date: x.date, time: x.time, focus: x.focus, skills: x.skills, plan: x.plan }, { recap: prevL ? prevL.skills : [] });
          dk.textContent = "✓ Downloaded"; setTimeout(() => { dk.disabled = false; dk.textContent = "📊 PowerPoint"; }, 2500);
          err.innerHTML = `<span style="color:var(--good)">✓ ${esc(r.fileName)} is in your downloads. Each time you press PowerPoint you get new questions.</span>`;
        } catch (e) { dk.disabled = false; dk.textContent = "📊 PowerPoint"; err.textContent = "Couldn't make the slides: " + (e && e.message || e); }
      };
      const cr = f.querySelector("#crib");
      cr.onclick = async () => {
        grab();
        const err = dlg.querySelector("#err");
        if (!x.skills.length) { err.textContent = "Add some skills first: the crib sheet is on them."; return; }
        try { await window.LessonCrib.make({ id: x.id || "new", who: who(x), date: x.date, focus: x.focus, skills: x.skills, homework: (x.plan || {}).homework || "" }, { keyPoints: Object.fromEntries(skillNotes) });
          err.innerHTML = `<span style="color:var(--good)">✓ The crib sheet opened in a new tab. Once the lesson is saved, the student gets the same one on their page from 24 hours before.</span>`; }
        catch (e) { err.textContent = "Couldn't make the crib sheet: " + (e && e.message || e); }
      };
      const ws = f.querySelector("#ws");
      ws.onclick = async () => {
        grab();
        const err = dlg.querySelector("#err");
        if (!x.skills.length) { err.textContent = "Add some skills first: the worksheet's questions are on them."; return; }
        err.textContent = ""; ws.disabled = true;
        const prevL = lessons.filter((o) => o.id !== x.id && (x.studentId ? o.studentId === x.studentId : x.name && o.name === x.name) && o.date < x.date && (o.skills || []).length).sort(byTime).pop();
        try {
          const r = await window.LessonWorksheet.make({ who: who(x), date: x.date, focus: x.focus, skills: x.skills }, { recap: prevL ? prevL.skills : [] });
          err.innerHTML = `<span style="color:var(--good)">✓ The worksheet (${r.questions} questions) opened in a new tab. Print it or save it as a PDF from there.</span>`;
        } catch (e) { err.textContent = "Couldn't make the worksheet: " + (e && e.message || e); }
        ws.disabled = false;
      };
      const wbBtn = f.querySelector("#wb");
      wbBtn.onclick = () => {
        grab();
        const err = dlg.querySelector("#err");
        if (!x.skills.length) { err.textContent = "Add some skills first: the board's questions are on them."; return; }
        const prevL = lessons.filter((o) => o.id !== x.id && (x.studentId ? o.studentId === x.studentId : x.name && o.name === x.name) && o.date < x.date && (o.skills || []).length).sort(byTime).pop();
        try { localStorage.setItem("skp-whiteboard-lesson-plan", JSON.stringify({ id: `${x.id || "new"}|${x.skills.join(",")}`, who: who(x), date: x.date, time: x.time, focus: x.focus, skills: x.skills, recap: prevL ? prevL.skills : [] })); } catch (e) {}
        const w = window.open("../whiteboard/?lesson=1", "_blank");
        if (!w) location.href = "../whiteboard/?lesson=1";
        err.innerHTML = `<span style="color:var(--good)">✓ The lesson board opened in a new tab.</span>`;
      };
      const pr = f.querySelector("#print");
      if (pr) pr.onclick = () => { grab(); printLesson(x); };
      const del = f.querySelector("#del");
      if (del) del.onclick = async () => {
        const later = x.series ? lessons.filter((o) => o.series === x.series && o.date > x.date) : [];
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = later.length ? `Tap again: delete this and ${later.length} later lesson${later.length === 1 ? "" : "s"} in the series` : "Tap again to delete"; return; }
        const gone = [x, ...later];
        for (const o of gone) { try { const r = await post("deletePlan", { id: o.id }); if (r.ok) lessons = lessons.filter((l) => l.id !== o.id); } catch (e) {} }
        flash = gone.length > 1 ? `${gone.length} lessons deleted.` : "Lesson deleted."; dlg.close(); render();
      };
    };
    draw();
    dlg.showModal();
  }

  /* ---------- print one lesson plan ---------- */
  function printLesson(x) {
    const pl = x.plan || {}, sec = (h, t) => (t && t.trim() ? `<h3>${h}</h3><p>${esc(t).replace(/\n/g, "<br>")}</p>` : "");
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lesson plan: ${esc(who(x))} ${esc(x.date)}</title>
      <style>body{font-family:system-ui,sans-serif;max-width:760px;margin:24px auto;color:#14213d;line-height:1.45}h1{font-size:1.4rem;margin:0}h3{margin:16px 0 4px;color:#1f6fb2}.meta{color:#555}img{height:48px}</style></head><body>
      <img src="${new URL("../shared/logo.png", location.href).href}" alt="SKP Maths Tuition"><h1>${esc(who(x))}: ${esc(x.focus || "Lesson plan")}</h1>
      <p class="meta">${fmt(x.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${x.time ? ` · ${esc(x.time)}${x.length ? `–${endTime(x.time, x.length)}` : ""}` : ""}${x.place ? ` · ${esc(x.place)}` : ""}</p>
      ${x.skills.length ? `<h3>Skills</h3><ul>${x.skills.map((k) => `<li>${esc(skillInfo(k).name)} <span class="meta">(${esc(skillInfo(k).topicTitle)}${skillInfo(k).grade ? `, grade ${skillInfo(k).grade}` : ""})</span></li>`).join("")}</ul>` : ""}
      ${sec("Starter", pl.starter)}${sec("Main teaching and activities", pl.main)}${sec("Plenary / check", pl.plenary)}${sec("Resources and links", pl.resources)}${sec("Homework", pl.homework)}${sec("Notes", x.notes)}${sec("How it went", x.reflection)}
      <script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  }

  /* ---------- export upcoming lessons as a calendar file (.ics) ---------- */
  function exportIcs() {
    const t = today(), up = lessons.filter((l) => l.date >= t && l.time).sort(byTime);
    if (!up.length) { flash = "No upcoming lessons with a start time to export."; render(); return; }
    const icsText = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const stamp = (d, tm) => d.replace(/-/g, "") + "T" + tm.replace(":", "") + "00";
    const now = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ev = up.map((l) => ["BEGIN:VEVENT", `UID:${l.id}@skp-planner`, `DTSTAMP:${now}`, `DTSTART;TZID=Europe/London:${stamp(l.date, l.time)}`, `DTEND;TZID=Europe/London:${stamp(l.date, endTime(l.time, l.length || 60))}`,
      `SUMMARY:${icsText(`Maths: ${who(l)}`)}`, l.place ? `LOCATION:${icsText(l.place)}` : "", `DESCRIPTION:${icsText([l.focus, (l.skills || []).map((k) => skillInfo(k).name).join(", ")].filter(Boolean).join("\n"))}`, "END:VEVENT"].filter(Boolean).join("\r\n"));
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SKP Maths Tuition//SKP Planner//EN", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "skp-lessons.ics"; document.body.appendChild(a); a.click(); a.remove();
    flash = `${up.length} upcoming lesson${up.length === 1 ? "" : "s"} exported. Open the file to add them to your calendar (Apple, Google or Outlook).`;
    render();
  }

  /* ---------- start ---------- */
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  (async () => {
    if (!URL_ || !getKey()) return signIn();
    try { (await load()) ? render() : (setKey(""), signIn("Please sign in again.")); } catch (e) { app.innerHTML = `<div class="card"><h2>Couldn't load</h2><p>Couldn't reach the results sheet. Check your connection and refresh.</p></div>`; }
  })();
})();
