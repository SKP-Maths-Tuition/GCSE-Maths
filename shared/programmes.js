/* Programmes of study (KS3 and GCSE/KS4): practice sets for each unit, and the programme view used on the programme pages,
   the student's page, the parent's page and the tutor portal.
   Needs shared/ks3.js (window.SKP_KS3), shared/ks4.js (window.SKP_KS4) and/or shared/arith.js (window.SKP_AR), loaded before this file. Makes window.KS3, window.KS4 and window.AR. */
(function () {
  "use strict";
  const CONFIG = window.SKP_CONFIG || {};
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // The tier papers and grade sets used by the KS4 "Exam practice" units.
  const EXAM = {
    Foundation: [["foundation-non-calculator", "Foundation non-calculator paper"], ["foundation-calculator", "Foundation calculator paper"], ["grade-3-4", "Grade 3–4 mixed practice"], ["grade-4-5", "Grade 4–5 mixed practice"]],
    Higher: [["higher-non-calculator", "Higher non-calculator paper"], ["higher-calculator", "Higher calculator paper"], ["grade-6-7", "Grade 6–7 mixed practice"], ["grade-7-8", "Grade 7–8 mixed practice"], ["grade-8-9", "Grade 8–9 mixed practice"]],
  };
  EXAM.Resit = EXAM.Foundation;

function make(DATA, C) {
  const UNITS = DATA.units;
  UNITS.forEach((u) => {
    if (!u.group) u.group = `Year ${u.year}`;
    if (!u.track) u.track = C.course;
    if (!u.when) u.when = u.route ? `${u.route === "Resit" ? "Resit year" : `${u.route} · Year ${u.year}`} · ${u.term} term · grades ${u.grades}` : `Year ${u.year} · ${u.term} term`;
  });
  const GROUPS = [...new Set(UNITS.map((u) => u.group))];
  const byId = (id) => UNITS.find((u) => u.id === id);
  const unitName = (u) => `${u.group} ${u.term}: ${u.title}`;

  /* ---------- practice sets ---------- */
  // Set ids: <course>-<unit>-ready, <course>-<unit>-check, <course>-<unit>-<code> (one key idea / statement).
  function parseSetId(id) {
    const m = new RegExp(`^${C.course}-(${C.unitRe})-(.+)$`).exec(String(id || ""));
    if (!m || !byId(m[1])) return null;
    return m[2] === "ready" || m[2] === "check" ? { unit: m[1], mode: m[2] } : { unit: m[1], mode: "idea", code: m[2] };
  }
  function unitSkills(u) { return [...new Set(u.ideas.flatMap((i) => i.skills))]; }
  function makeTopic(all, unitId, mode, code) {
    const u = byId(unitId); if (!u) return null;
    let keys, id, title, intro, lengths = [1];
    if (mode === "ready") {
      keys = u.readySkills; id = `${C.course}-${u.id}-ready`; title = `${u.title}: Ready? check`;
      intro = () => `A quick check of what you need to know before starting <strong>${esc(u.title)}</strong> (${esc(u.when)}). If it goes well, you're ready to start the unit.`;
    } else if (mode === "check") {
      keys = unitSkills(u); id = `${C.course}-${u.id}-check`; title = `${u.title}: end-of-unit check`; lengths = [1, 3];
      intro = (sk) => `Mixed questions on the whole unit <strong>${esc(u.title)}</strong> (${esc(u.when)}): ${sk.length} skills.`;
    } else {
      const idea = u.ideas.find((i) => i.code === code); if (!idea) return null;
      keys = idea.skills; id = `${C.course}-${u.id}-${idea.code}`; title = C.course === "ks3" ? `${u.title}: key idea ${idea.code}` : `${u.title}: ${idea.text}`;
      intro = () => `Practice for ${C.course === "ks3" ? "the key idea" : "“I can…”"}: <strong>${esc(idea.text)}</strong>`;
    }
    const want = new Set(keys);
    // About 6–8 questions for a key idea or a Ready? check, 2 a skill for the end-of-unit check.
    const perSkill = mode === "check" ? Math.max(2, Math.ceil(10 / Math.max(1, want.size))) : Math.max(2, Math.ceil((mode === "ready" ? 8 : 6) / Math.max(1, want.size)));
    const t = window.Practice.makeSet(all, { id, title, lengths, perSkill, filter: (s, T) => want.has(`${T.id}:${s.id}`), intro,
      label: `📚 ${C.short} · ${u.group} ${u.term}`, notice: C.notice });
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
  .ks3-grade { font-size: .75rem; font-weight: 700; padding: 1px 8px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); margin-left: 6px; white-space: nowrap; }
  .ks3-route { display: flex; gap: 8px; flex-wrap: wrap; margin: 8px 0 4px; }
  .ks3-route a { padding: 8px 14px; border-radius: 999px; border: 2px solid var(--line); text-decoration: none; font-weight: 700; }
  .ks3-route a.on { background: var(--navy); border-color: var(--navy); color: #fff; }
  .ks3-exam { list-style: none; padding: 0; margin: 6px 0; display: flex; flex-direction: column; gap: 8px; }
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
    const go = (mode, code) => `${o.root}${C.course}/?unit=${u.id}&mode=${mode}${code ? `&code=${encodeURIComponent(code)}` : ""}`;
    const ideas = u.ideas.map((i) => {
      const st = ideaStatus(i, o.pic), [ic, label] = ICON[st];
      const lesson = o.links && i.skills.map((k) => lessonLink(o.root, k, o.back)).find(Boolean);
      return `<li><span class="ic" title="${label}" aria-label="${label}">${ic}</span><div class="tx">${esc(i.text)}${i.grade ? `<span class="ks3-grade">Grade ${i.grade}</span>` : ""}
        ${o.links ? `<div class="acts">${i.skills.length ? `<a href="${go("idea", i.code)}">Practise →</a>` : `<span class="muted">We'll cover this in lessons</span>`}${lesson ? `<a href="${lesson}">📘 Learn it step by step</a>` : ""}</div>` : ""}</div></li>`;
    }).join("");
    return `<details class="ks3-unit${o.current === u.id ? " current" : ""}" data-unit="${u.id}" ${o.open === u.id ? "open" : ""}>
      <summary><span class="ks3-title">${esc(u.title)}<span class="ks3-when">${esc(u.when)}</span></span>
        ${o.current === u.id ? `<span class="ks3-badge">Now</span>` : ""}
        ${o.pic && pr.total ? `<span class="ks3-bar" title="${pr.secure} of ${pr.total} ${C.ideaWord} secure"><span style="width:${pct}%"></span></span><span class="ks3-count">${pr.secure}/${pr.total}</span>` : ""}</summary>
      <div class="ks3-body">${u.exam ? examHtml(u, o) : `
        <h4>✅ Ready?</h4>
        <details><summary class="muted">What you should already know (${u.ready.length})</summary><ul class="ks3-ready">${u.ready.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></details>
        ${o.links ? `<p><a class="button" href="${go("ready")}">Do the Ready? check →</a></p>` : ""}
        <h4>🎯 ${C.ideaHead}</h4>
        <ul class="ks3-ideas">${ideas}</ul>
        ${o.links && unitSkills(u).length ? `<h4>📝 End of unit</h4><p><a class="button primary" href="${go("check")}">Do the end-of-unit check →</a></p>` : ""}
        ${o.links && window.SKPGames && SKPGames.forSkills(unitSkills(u)).length ? `<h4>🎮 Games for this unit</h4>${SKPGames.strip(SKPGames.forSkills(unitSkills(u)))}` : ""}`}
      </div></details>`;
  }
  function examHtml(u, o) {
    const sets = EXAM[u.route] || [];
    return `<p>Mixed exam-style practice across the whole course, ${u.route === "Higher" ? "Higher" : "Foundation"} tier. Do a non-calculator and a calculator paper, then use the grade sets to push on.</p>
      ${o.links ? `<ul class="ks3-exam">${sets.map(([dir, name]) => `<li><a class="button" href="${o.root}${dir}/">${esc(name)} →</a></li>`).join("")}</ul>` : `<ul>${sets.map(([, name]) => `<li>${esc(name)}</li>`).join("")}</ul>`}`;
  }
  function keyHtml() { return `<div class="ks3-key">${Object.values(ICON).map(([i, l]) => `<span>${i} ${l}</span>`).join("")}</div>`; }
  // All units, grouped by year or route-and-year (o.groups: which groups to show; o.years still works for KS3).
  function programmeHtml(o) {
    style();
    const groups = o.groups || (o.years ? o.years.map((y) => `Year ${y}`) : GROUPS);
    return keyHtml() + groups.map((g) => `<section class="ks3-year"><h3>${esc(g)}</h3>${UNITS.filter((u) => u.group === g).map((u) => unitHtml(u, o)).join("")}</section>`).join("");
  }
  // The next unit on the same route (Foundation, Higher, Resit; all of KS3 is one route).
  function nextUnit(id) { const i = UNITS.findIndex((u) => u.id === id); const n = i >= 0 ? UNITS[i + 1] : null; return n && n.track === UNITS[i].track ? n : null; }
  // The groups on the same route as a unit (e.g. Foundation Year 10 and Year 11).
  const trackGroups = (u) => [...new Set(UNITS.filter((x) => x.track === u.track).map((x) => x.group))];

  return { course: C.course, name: C.name, short: C.short, ideaWord: C.ideaWord, UNITS, GROUPS, byId, unitName, parseSetId, makeTopic, ideaStatus, unitProgress, picture, unitHtml, programmeHtml, keyHtml, style, nextUnit, trackGroups };
}

  if (window.SKP_KS3) window.KS3 = make(window.SKP_KS3, { course: "ks3", name: "KS3 programme", short: "KS3", unitRe: "y\\d-(?:au|sp|su)-\\d+", ideaWord: "key ideas", ideaHead: "Key ideas",
    notice: "Part of the KS3 programme, based on the Department for Education's Key Stage 3 guidance (2021)." });
  if (window.SKP_KS4) window.KS4 = make(window.SKP_KS4, { course: "ks4", name: "GCSE programme", short: "GCSE", unitRe: "(?:[fh]1[01]|r)-(?:au|sp|su)-\\d+", ideaWord: "“I can” statements", ideaHead: "I can…",
    notice: "Part of the SKP GCSE programme, following the SKP medium-term plans and the KS4 national curriculum." });
  if (window.SKP_AR) window.AR = make(window.SKP_AR, { course: "ar", name: "Arithmetic programme", short: "Arithmetic", unitRe: "(?:int|dec|frac|mix)-\\d+", ideaWord: "“I can” statements", ideaHead: "I can…",
    notice: "Part of the SKP Arithmetic programme: written methods for the four operations with whole numbers, decimals and fractions. No calculator!" });
  // The programme a student is on ({ course, unit }) → { P (KS3, KS4 or AR), unit }.
  window.SKPProgramme = { find: (p) => { const P = p && (p.course === "ks4" ? window.KS4 : p.course === "ks3" ? window.KS3 : p.course === "ar" ? window.AR : null); const u = P && P.byId(p.unit); return u ? { P, unit: u } : null; },
    // Arithmetic runs alongside the main programme: stored as programme.ar = { unit, since }.
    findAr: (p) => { const u = p && p.ar && window.AR && window.AR.byId(p.ar.unit); return u ? { P: window.AR, unit: u, since: p.ar.since } : null; },
    all: (p) => [window.SKPProgramme.find(p), window.SKPProgramme.findAr(p)].filter(Boolean) };
})();
