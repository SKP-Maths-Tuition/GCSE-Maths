/* KS3 programme: practice sets for each unit, and the programme view used on the KS3 page, the student's page and the tutor portal.
   Needs shared/ks3.js (window.SKP_KS3). */
(function () {
  "use strict";
  const DATA = window.SKP_KS3 || { units: [] };
  const UNITS = DATA.units;
  const byId = (id) => UNITS.find((u) => u.id === id);
  const CONFIG = window.SKP_CONFIG || {};
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const unitName = (u) => `Year ${u.year} ${u.term}: ${u.title}`;

  /* ---------- practice sets ---------- */
  // Set ids: ks3-<unit>-ready, ks3-<unit>-check, ks3-<unit>-<code> (one key idea).
  function parseSetId(id) {
    const m = /^ks3-(y\d-(?:au|sp|su)-\d+)-(.+)$/.exec(String(id || ""));
    if (!m || !byId(m[1])) return null;
    return m[2] === "ready" || m[2] === "check" ? { unit: m[1], mode: m[2] } : { unit: m[1], mode: "idea", code: m[2] };
  }
  function unitSkills(u) { return [...new Set(u.ideas.flatMap((i) => i.skills))]; }
  function makeTopic(all, unitId, mode, code) {
    const u = byId(unitId); if (!u) return null;
    let keys, id, title, intro, lengths = [1];
    if (mode === "ready") {
      keys = u.readySkills; id = `ks3-${u.id}-ready`; title = `${u.title}: Ready? check`;
      intro = () => `A quick check of what you need to know before starting <strong>${esc(u.title)}</strong> (Year ${u.year} ${esc(u.term)}). If it goes well, you're ready to start the unit.`;
    } else if (mode === "check") {
      keys = unitSkills(u); id = `ks3-${u.id}-check`; title = `${u.title}: end-of-unit check`; lengths = [1, 3];
      intro = (sk) => `Mixed questions on the whole unit <strong>${esc(u.title)}</strong> (Year ${u.year} ${esc(u.term)}): ${sk.length} skills.`;
    } else {
      const idea = u.ideas.find((i) => i.code === code); if (!idea) return null;
      keys = idea.skills; id = `ks3-${u.id}-${idea.code}`; title = `${u.title}: key idea ${idea.code}`;
      intro = () => `Practice for the key idea: <strong>${esc(idea.text)}</strong>`;
    }
    const want = new Set(keys);
    // About 6–8 questions for a key idea or a Ready? check, 2 a skill for the end-of-unit check.
    const perSkill = mode === "check" ? 2 : Math.max(2, Math.ceil((mode === "ready" ? 8 : 6) / Math.max(1, want.size)));
    const t = window.Practice.makeSet(all, { id, title, lengths, perSkill, filter: (s, T) => want.has(`${T.id}:${s.id}`), intro,
      label: `📚 KS3 · Year ${u.year} ${u.term}`, notice: "Part of the KS3 programme, based on the Department for Education's Key Stage 3 guidance (2021)." });
    return t.skills.length ? t : null;
  }

  /* ---------- progress ---------- */
  // pic: Map "topic:skill" -> { right, total } (latest result for that skill).
  function ideaStatus(idea, pic) {
    if (!idea.skills.length) return "tutor";
    const rs = idea.skills.map((k) => pic && pic.get(k)).filter(Boolean);
    if (!rs.length) return "todo";
    return rs.length === idea.skills.length && rs.every((r) => r.right === r.total) ? "secure" : "working";
  }
  function unitProgress(u, pic) {
    const st = u.ideas.map((i) => ideaStatus(i, pic)), countable = st.filter((s) => s !== "tutor");
    return { secure: countable.filter((s) => s === "secure").length, working: countable.filter((s) => s === "working").length, total: countable.length };
  }
  // Latest result per skill from a list of results (as the Google Sheet returns them).
  function picture(results) {
    const map = new Map();
    (results || []).slice().sort((a, b) => new Date(a.finished) - new Date(b.finished)).forEach((r) => (r.skills || []).forEach((k) => {
      const key = String(k.id).includes(":") ? k.id : `${r.topic}:${k.id}`;
      map.set(key, { right: k.right, total: k.total });
    }));
    return map;
  }

  /* ---------- the view ---------- */
  const ICON = { secure: ["✅", "Secure"], working: ["🟡", "Working on it"], todo: ["⚪", "Not started"], tutor: ["👩‍🏫", "In lessons with your tutor"] };
  const css = `
  .ks3-unit { border: 2px solid var(--line); border-radius: 14px; margin: 10px 0; background: var(--card); }
  .ks3-unit > summary { list-style: none; cursor: pointer; padding: 12px 14px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .ks3-unit > summary::-webkit-details-marker { display: none; }
  .ks3-unit > summary::before { content: "▸"; color: var(--muted); transition: transform .15s; }
  .ks3-unit[open] > summary::before { transform: rotate(90deg); }
  .ks3-unit.current { border-color: var(--orange); }
  .ks3-title { font-weight: 700; flex: 1; min-width: 200px; }
  .ks3-when { color: var(--muted); font-size: .85rem; display: block; font-weight: 400; }
  .ks3-badge { font-size: .8rem; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: var(--orange); color: #fff; }
  .ks3-bar { width: 120px; height: 10px; border-radius: 99px; background: var(--line); overflow: hidden; display: inline-block; vertical-align: middle; }
  .ks3-bar span { display: block; height: 100%; background: var(--good, #449731); }
  .ks3-count { font-size: .85rem; color: var(--muted); }
  .ks3-body { padding: 0 16px 14px; }
  .ks3-body h4 { margin: 14px 0 6px; color: var(--navy); }
  .ks3-ideas { list-style: none; padding: 0; margin: 0; }
  .ks3-ideas li { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-top: 1px solid var(--line); }
  .ks3-ideas li:first-child { border-top: 0; }
  .ks3-ideas .ic { flex: none; width: 1.6em; text-align: center; }
  .ks3-ideas .tx { flex: 1; }
  .ks3-ideas .acts { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 4px; font-size: .9rem; }
  .ks3-ready { font-size: .92rem; margin: 4px 0 8px; padding-left: 1.2em; }
  .ks3-ready li { margin-bottom: 4px; }
  .ks3-key { display: flex; gap: 14px; flex-wrap: wrap; font-size: .85rem; color: var(--muted); margin: 6px 0 10px; }
  .ks3-year > h3 { margin: 18px 0 4px; }
  @media print { .ks3-unit { break-inside: avoid; } .ks3-unit .acts, .ks3-unit .button { display: none !important; } }`;
  function style() { if (!document.getElementById("ks3-style")) { const s = document.createElement("style"); s.id = "ks3-style"; s.textContent = css; document.head.appendChild(s); } }

  function lessonLink(root, key, back) {
    const [topic, skill] = key.split(":");
    if (!(CONFIG.LESSON_TOPICS || []).includes(topic)) return "";
    return `${root}${topic}/learn.html?skill=${encodeURIComponent(skill)}${back ? `&back=${encodeURIComponent(back)}` : ""}`;
  }
  // o: { root ("../"), pic, current (unit id), open (unit id), links (true: show practice buttons), back (url) }
  function unitHtml(u, o) {
    const pr = unitProgress(u, o.pic), pct = pr.total ? Math.round((100 * pr.secure) / pr.total) : 0;
    const go = (mode, code) => `${o.root}ks3/?unit=${u.id}&mode=${mode}${code ? `&code=${encodeURIComponent(code)}` : ""}`;
    const ideas = u.ideas.map((i) => {
      const st = ideaStatus(i, o.pic), [ic, label] = ICON[st];
      const lesson = o.links && i.skills.map((k) => lessonLink(o.root, k, o.back)).find(Boolean);
      return `<li><span class="ic" title="${label}" aria-label="${label}">${ic}</span><div class="tx">${esc(i.text)}
        ${o.links ? `<div class="acts">${i.skills.length ? `<a href="${go("idea", i.code)}">Practise →</a>` : `<span class="muted">We'll cover this in lessons</span>`}${lesson ? `<a href="${lesson}">📘 Learn it step by step</a>` : ""}</div>` : ""}</div></li>`;
    }).join("");
    return `<details class="ks3-unit${o.current === u.id ? " current" : ""}" data-unit="${u.id}" ${o.open === u.id ? "open" : ""}>
      <summary><span class="ks3-title">${esc(u.title)}<span class="ks3-when">Year ${u.year} · ${esc(u.term)} term</span></span>
        ${o.current === u.id ? `<span class="ks3-badge">Now</span>` : ""}
        ${o.pic ? `<span class="ks3-bar" title="${pr.secure} of ${pr.total} key ideas secure"><span style="width:${pct}%"></span></span><span class="ks3-count">${pr.secure}/${pr.total}</span>` : ""}</summary>
      <div class="ks3-body">
        <h4>✅ Ready?</h4>
        <details><summary class="muted">What you should already know (${u.ready.length})</summary><ul class="ks3-ready">${u.ready.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></details>
        ${o.links ? `<p><a class="button" href="${go("ready")}">Do the Ready? check →</a></p>` : ""}
        <h4>🎯 Key ideas</h4>
        <ul class="ks3-ideas">${ideas}</ul>
        ${o.links && unitSkills(u).length ? `<h4>📝 End of unit</h4><p><a class="button primary" href="${go("check")}">Do the end-of-unit check →</a></p>` : ""}
      </div></details>`;
  }
  function keyHtml() { return `<div class="ks3-key">${Object.values(ICON).map(([i, l]) => `<span>${i} ${l}</span>`).join("")}</div>`; }
  // All units, grouped by year (o.years: which years to show).
  function programmeHtml(o) {
    style();
    const years = o.years || [7, 8, 9];
    return keyHtml() + years.map((y) => `<section class="ks3-year"><h3>Year ${y}</h3>${UNITS.filter((u) => u.year === y).map((u) => unitHtml(u, o)).join("")}</section>`).join("");
  }
  function nextUnit(id) { const i = UNITS.findIndex((u) => u.id === id); return i >= 0 ? UNITS[i + 1] || null : null; }

  window.KS3 = { UNITS, byId, unitName, parseSetId, makeTopic, ideaStatus, unitProgress, picture, unitHtml, programmeHtml, keyHtml, style, nextUnit };
})();
