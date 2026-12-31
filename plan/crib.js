/* SKP crib sheet for a lesson: one printable page per skill, for revision.
   Each skill: its name and grade, your ⭐ key points (from SKP Planner, if you've written any), a worked example with the
   method, and two "Try these" questions with their answers at the bottom of the page. The lesson's homework goes at the end.
   The questions are the same every time for a lesson (seeded by the lesson's id), so the student's copy matches yours.
   LessonCrib.make(lesson, { keyPoints: { "topic:skill": "text" } }) opens it in a new tab, ready to print or save as PDF.
   Needs plan/deck.js. */
(function () {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const paper = (html) => String(html || "").replace(/<(input|button|select|textarea)[^>]*>(<\/\1>)?/gi, "").replace(/\s(on\w+)="[^"]*"/gi, "");

  const CSS = `
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{font-family:Arial,Helvetica,sans-serif;color:#1D2445;margin:0;background:#eef2f7;line-height:1.45}
  .bar{position:sticky;top:0;z-index:5;background:#014D9D;color:#fff;padding:10px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:15px}
  .bar button{font:inherit;font-size:15px;padding:7px 14px;border-radius:8px;border:0;cursor:pointer;background:#EF6014;color:#fff;font-weight:700}
  .bar .grow{flex:1}
  .page{background:#fff;max-width:800px;margin:18px auto;padding:30px 40px;box-shadow:0 2px 10px rgba(0,0,0,.08)}
  .page + .page{break-before:page}
  header{display:flex;gap:16px;align-items:center;border-bottom:4px solid #EF6014;padding-bottom:10px;margin-bottom:14px}
  header img{height:54px} header h1{font-size:22px;margin:0;color:#014D9D} header .sub{color:#6B7088;font-size:14px}
  h2{font-size:22px;color:#fff;background:#1183C4;padding:8px 14px;border-radius:8px;margin:0 0 12px}
  h2 small{font-weight:400;opacity:.9;font-size:15px}
  h3{font-size:16px;color:#014D9D;margin:14px 0 6px;text-transform:uppercase;letter-spacing:.04em}
  .key{background:#fff6e5;border-left:6px solid #F39A12;border-radius:8px;padding:10px 14px;white-space:pre-line}
  .ex{border:2px solid #d6dbe6;border-radius:10px;padding:12px 16px}
  .ex svg,.try svg{display:block;max-width:300px;height:auto;margin:6px 0}
  .ex table,.try table{border-collapse:collapse;margin:6px 0} .ex td,.ex th,.try td,.try th{border:1px solid #999;padding:3px 8px;text-align:center}
  .method{background:#eef5fc;border-radius:8px;padding:10px 14px;margin-top:10px}
  .method b.lab{color:#014D9D}
  .try{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .try > div{border:1px dashed #b9c2d3;border-radius:10px;padding:10px 12px;min-height:150px}
  .try .n{font-weight:700;color:#EF6014}
  .opts{margin:4px 0 0 0;padding-left:20px}
  .answers{margin-top:16px;font-size:13px;color:#6B7088;border-top:1px solid #d6dbe6;padding-top:8px}
  .home{background:#e8f5e3;border-left:6px solid #449731;border-radius:8px;padding:10px 14px;white-space:pre-line}
  .foot{margin-top:14px;color:#6B7088;font-size:12px;text-align:center}
  @media print{body{background:#fff}.bar{display:none}.page{box-shadow:none;margin:0;max-width:none;padding:0}@page{size:A4;margin:13mm}}
  @media (max-width:640px){.page{padding:20px 16px}.try{grid-template-columns:1fr}}`;

  function html(lesson, o) {
    const D = window.LessonDeck, ROOT = D.ROOT, keyPoints = o.keyPoints || {};
    const dateText = lesson.date ? new Date(lesson.date + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
    const head = `<header><img src="${ROOT}shared/logo.png" alt="SKP Maths Tuition"><div><h1>Crib sheet${lesson.focus ? `: ${esc(lesson.focus)}` : ""}</h1><div class="sub">${esc([lesson.who, dateText].filter(Boolean).join(" · "))}</div></div></header>`;
    D.seeded(lesson.id || lesson.focus || "crib");
    const used = new Set();
    const pages = (lesson.skills || []).map((key) => {
      const sk = D.skillOf(key) || {}, ex = D.question(key, used), t1 = D.question(key, used), t2 = D.question(key, used);
      if (!ex) return "";
      const q = (x) => `${paper(x.q)}${x.type === "mc" ? `<ol type="A" class="opts">${x.options.map((op) => `<li>${paper(op)}</li>`).join("")}</ol>` : ""}`;
      const tries = [t1, t2].filter(Boolean);
      return `<div class="page">${head}
        <h2>${esc(sk.name || key)}${sk.grade ? ` <small>· grade ${sk.grade}</small>` : ""}</h2>
        ${keyPoints[key] ? `<h3>⭐ Key points</h3><div class="key">${esc(keyPoints[key])}</div>` : ""}
        <h3>Worked example</h3>
        <div class="ex">${q(ex)}<div class="method"><b class="lab">How to do it:</b><br>${ex.method || ""}<br><b class="lab">Answer:</b> ${esc(D.answer(ex))}</div></div>
        ${tries.length ? `<h3>Try these</h3><div class="try">${tries.map((x, i) => `<div><span class="n">${i + 1}.</span> ${q(x)}</div>`).join("")}</div>
          <div class="answers"><strong>Answers:</strong> ${tries.map((x, i) => `${i + 1}. ${esc(D.answer(x))}`).join(" &nbsp;·&nbsp; ")}</div>` : ""}
        <div class="foot">SKP Maths Tuition</div></div>`;
    }).join("");
    D.seeded(null);
    const home = lesson.homework ? `<div class="page">${head}<h2>Homework</h2><div class="home">${esc(lesson.homework)}</div><div class="foot">SKP Maths Tuition</div></div>` : "";
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crib sheet${lesson.focus ? `: ${esc(lesson.focus)}` : ""}</title><style>${CSS}</style></head><body>
<div class="bar"><b>📄 Crib sheet</b><span class="grow"></span><button onclick="window.print()">🖨 Print or save as PDF</button></div>
${pages || `<div class="page">${head}<p>No crib sheet could be made for these skills.</p></div>`}${home}
</body></html>`;
  }

  // Opens the tab straight away (so it isn't blocked as a pop-up), then fills it in.
  async function make(lesson, o = {}) {
    const w = window.open("", "_blank");
    if (!w) throw new Error("Your browser blocked the new tab. Allow pop-ups for this site and try again.");
    w.document.write(`<!doctype html><title>Crib sheet</title><p style="font-family:Arial;padding:24px;color:#014D9D">Making the crib sheet…</p>`);
    try {
      await window.LessonDeck.load();
      w.document.open(); w.document.write(html(lesson, o)); w.document.close();
      return { window: w };
    } catch (e) { try { w.close(); } catch (x) {} throw e; }
  }

  window.LessonCrib = { make, html };
})();
