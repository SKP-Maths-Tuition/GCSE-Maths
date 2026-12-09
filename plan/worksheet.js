/* SKP Planner: make a printable worksheet for a lesson.
   Sections: an optional warm-up (skills from the student's last lesson), then a section of questions on each of the lesson's
   skills, with space for working, and an answers page with methods at the end (tutor copy).
   Questions come from the practice site's own question makers (via deck.js), so each worksheet is new.
   It opens in a new tab with buttons to change the number of questions, get new questions, and print or save as PDF. */
(function () {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let last = null; // { lesson, o } for "New questions"

  const CSS = `
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{font-family:Arial,Helvetica,sans-serif;color:#1D2445;margin:0;background:#eef2f7;line-height:1.4}
  .bar{position:sticky;top:0;z-index:5;background:#014D9D;color:#fff;padding:10px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:15px}
  .bar button,.bar select{font:inherit;font-size:15px;padding:7px 12px;border-radius:8px;border:0;cursor:pointer}
  .bar button.go{background:#EF6014;color:#fff;font-weight:700}
  .bar label{display:flex;gap:6px;align-items:center}
  .bar .grow{flex:1}
  .page{background:#fff;max-width:800px;margin:18px auto;padding:34px 40px;box-shadow:0 2px 10px rgba(0,0,0,.08)}
  header{display:flex;gap:16px;align-items:center;border-bottom:4px solid #EF6014;padding-bottom:10px;margin-bottom:8px}
  header img{height:58px}
  header h1{font-size:24px;margin:0;color:#014D9D}
  header .sub{color:#6B7088;font-size:14px}
  .who{display:flex;gap:24px;margin:10px 0 4px;font-size:15px}
  .who span{flex:1;border-bottom:1px solid #999;padding-bottom:2px}
  .score{float:right;border:2px solid #014D9D;border-radius:8px;padding:4px 12px;font-weight:700;color:#014D9D;margin-left:12px}
  h2{font-size:18px;color:#fff;background:#1183C4;padding:6px 12px;border-radius:6px;margin:22px 0 10px;break-after:avoid}
  h2.warm{background:#449731} h2 small{font-weight:400;opacity:.9}
  .q{display:grid;grid-template-columns:30px 1fr;gap:4px 8px;padding:8px 0 10px;border-bottom:1px dashed #cfd6e2;break-inside:avoid}
  .q .n{font-weight:700;color:#014D9D}
  .q .text p{margin:0 0 6px}
  .q svg{display:block;max-width:330px;height:auto;margin:6px 0}
  .q table{border-collapse:collapse;margin:6px 0} .q td,.q th{border:1px solid #999;padding:3px 8px;text-align:center}
  .opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px 14px;margin:4px 0}
  .opts svg{max-width:160px}
  .work{min-height:var(--h,60px)}
  .ans{text-align:right;font-size:14px;color:#6B7088}
  .ans b{display:inline-block;min-width:170px;border-bottom:1px solid #555;margin-left:6px}
  .key{break-before:page}
  .key h2{background:#014D9D}
  .key .a{display:grid;grid-template-columns:30px 1fr;gap:2px 8px;padding:5px 0;border-bottom:1px solid #eef0f4;break-inside:avoid;font-size:14px}
  .key .a .m{color:#6B7088;font-size:12.5px;white-space:pre-line}
  .foot{margin-top:18px;color:#6B7088;font-size:12px;text-align:center}
  @media print{
    body{background:#fff}.bar{display:none}.page{box-shadow:none;margin:0;max-width:none;padding:0}
    @page{size:A4;margin:14mm}
  }`;

  function build(lesson, o) {
    const D = window.LessonDeck, used = new Set(), sections = [];
    const n = o.perSkill || 5;
    const name = (k) => (D.skillOf(k) || {}).name || k, grade = (k) => (D.skillOf(k) || {}).grade;
    const recap = (o.recap || []).filter((k) => !lesson.skills.includes(k)).slice(0, 3);
    if (o.warmup !== false && recap.length) {
      const qs = recap.map((k) => D.question(k, used)).filter(Boolean);
      if (qs.length) sections.push({ title: "Warm-up", sub: "from last lesson", warm: true, qs });
    }
    for (const k of lesson.skills) {
      const qs = []; for (let i = 0; i < n; i++) { const q = D.question(k, used); if (q) qs.push(q); }
      if (qs.length) sections.push({ title: name(k), sub: grade(k) ? `grade ${grade(k)}` : "", qs });
    }
    return sections;
  }

  // Question HTML for paper: drop anything interactive, keep diagrams and tables.
  const paper = (html) => String(html || "").replace(/<(input|button|select|textarea)[^>]*>(<\/\1>)?/gi, "").replace(/\s(on\w+)="[^"]*"/gi, "");
  function workHeight(q) { if (q.type === "mc") return 20; if (/<svg/i.test(q.q)) return 50; return ({ expr: 80, ineq: 80, std: 80, list: 70, coord: 50 })[q.type] || 65; }

  function html(lesson, o, sections) {
    const D = window.LessonDeck, ROOT = D.ROOT;
    const dateText = lesson.date ? new Date(lesson.date + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
    let num = 0, total = 0;
    const body = sections.map((s) => `<h2 class="${s.warm ? "warm" : ""}">${esc(s.title)}${s.sub ? ` <small>· ${esc(s.sub)}</small>` : ""}</h2>` + s.qs.map((q) => {
      num++; total++; s.nums = s.nums || []; s.nums.push(num);
      const opts = q.type === "mc" ? `<div class="opts">${q.options.map((op, i) => `<div><b>${"ABCDEF"[i]})</b> ${paper(op)}</div>`).join("")}</div>` : "";
      return `<div class="q"><div class="n">${num}.</div><div><div class="text">${paper(q.q)}</div>${opts}<div class="work" style="--h:${workHeight(q)}px"></div><div class="ans">Answer<b>&nbsp;</b></div></div></div>`;
    }).join("")).join("");
    const key = sections.map((s) => `<h2>${esc(s.title)}</h2>` + s.qs.map((q, i) => `<div class="a"><b>${s.nums[i]}.</b><div><b>${esc(D.answer(q))}</b>${q.method ? `<div class="m">${esc(D.text(q.method))}</div>` : ""}</div></div>`).join("")).join("");
    const head = (title) => `<header><img src="${ROOT}shared/logo.png" alt="SKP Maths Tuition"><div><h1>${esc(title)}</h1><div class="sub">${esc(lesson.focus || "Maths worksheet")}${dateText ? " · " + esc(dateText) : ""}</div></div></header>`;
    const sel = [3, 4, 5, 6, 8, 10].map((k) => `<option ${k === (o.perSkill || 5) ? "selected" : ""}>${k}</option>`).join("");
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Worksheet: ${esc(lesson.who || "")} ${esc(lesson.focus || "")}</title><style>${CSS}</style></head><body>
<div class="bar"><b>📝 Worksheet</b>
  <label>Questions per skill <select id="per">${sel}</select></label>
  <label><input type="checkbox" id="keyOn" ${o.key === false ? "" : "checked"}> Answers page</label>
  <button id="again">🔄 New questions</button><span class="grow"></span>
  <button class="go" onclick="window.print()">🖨 Print or save as PDF</button></div>
<div class="page">${head("Worksheet")}
  <div><span class="score">&nbsp;&nbsp;&nbsp;&nbsp;/ ${total}</span></div>
  <div class="who"><span>Name: ${esc(lesson.who || "")}</span><span>Date: ${lesson.date ? esc(new Date(lesson.date + "T12:00").toLocaleDateString("en-GB")) : ""}</span></div>
  <p style="color:#6B7088;font-size:14px;margin:6px 0 0">Show your working in the space under each question. Write your final answer on the line.</p>
  ${body}
  <div class="foot">SKP Maths Tuition</div>
</div>
${o.key === false ? "" : `<div class="page key">${head("Answers")}<p style="color:#6B7088;font-size:14px">Tutor copy: answers with a short method.</p>${key}<div class="foot">SKP Maths Tuition</div></div>`}
<script>(function () {
  const redo = (fresh) => { try { opener.LessonWorksheet.redo(window, { perSkill: Number(document.getElementById("per").value), key: document.getElementById("keyOn").checked, fresh }); }
    catch (e) { document.getElementById("again").textContent = "Open again from SKP Planner"; } };
  document.getElementById("again").onclick = () => redo(true);
  document.getElementById("per").onchange = () => redo(true);
  document.getElementById("keyOn").onchange = () => redo(false);
})();<\/script></body></html>`;
  }

  let lastSections = null;
  function write(w, lesson, o, sections) {
    const y = w.scrollY || 0;
    w.document.open(); w.document.write(html(lesson, o, sections)); w.document.close();
    if (y) setTimeout(() => w.scrollTo(0, y), 50);
  }

  // Opens the tab straight away (so it isn't blocked as a pop-up), then fills it in.
  async function make(lesson, o = {}) {
    const w = window.open("", "_blank");
    if (!w) throw new Error("Your browser blocked the new tab. Allow pop-ups for this site and try again.");
    w.document.write(`<!doctype html><title>Worksheet</title><p style="font-family:Arial;padding:24px;color:#014D9D">Making the worksheet…</p>`);
    try {
      await window.LessonDeck.load();
      const opts = { perSkill: o.perSkill || (lesson.skills.length <= 2 ? 6 : lesson.skills.length <= 4 ? 5 : 4), recap: o.recap || [], key: true };
      const sections = build(lesson, opts);
      if (!sections.length) throw new Error("No questions could be made for these skills.");
      last = { lesson, o: opts }; lastSections = sections;
      write(w, lesson, opts, sections);
      return { questions: sections.reduce((t, s) => t + s.qs.length, 0), window: w };
    } catch (e) { try { w.close(); } catch (x) {} throw e; }
  }

  // Called from the worksheet tab's buttons.
  function redo(w, c) {
    if (!last) return;
    const o = { ...last.o, perSkill: c.perSkill || last.o.perSkill, key: c.key };
    const sections = c.fresh || !lastSections ? build(last.lesson, o) : lastSections.map((s) => ({ ...s, nums: [] }));
    last.o = o; lastSections = sections;
    write(w, last.lesson, o, sections);
  }

  window.LessonWorksheet = { make, redo, build };
})();
