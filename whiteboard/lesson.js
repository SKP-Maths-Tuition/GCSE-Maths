/* SKP whiteboard: lesson boards for face-to-face teaching. SKP Planner's 🖍 Whiteboard button saves the lesson
   (localStorage "skp-whiteboard-lesson-plan") and opens the whiteboard with ?lesson=1, which uses its own board
   ("skp-whiteboard-lesson", so the everyday board is kept). Pages: a title page ("Today we will…"), a starter on the
   skills from the student's last lesson, then for each skill a worked example and three "Your turn" questions,
   and exit questions. Each page is screen-shaped with room to work. The answers (for you) are in a window before
   you start, and again from 💾 Save → 📋 Lesson: answers. Uses SKPBoard from video.js. */
(function () {
  "use strict";
  if (!new URLSearchParams(location.search).get("lesson") || !window.__wb || !window.SKPBoard) return;
  const WB = window.__wb, D = window.LessonDeck, B = window.SKPBoard, esc = B.esc;
  const PLAN = "skp-whiteboard-lesson-plan", META = "skp-whiteboard-lesson-meta";
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const plan = read(PLAN);
  const CAT = window.SKP_CATALOGUE || [];
  const info = (key) => { const [t, s] = String(key).split(":"); const T = CAT.find((x) => x.id === t), k = T && T.skills.find((x) => x.id === s); return k ? { key, topic: T.title, name: k.name, grade: k.grade } : { key, topic: "", name: key, grade: "" }; };
  const dateText = (d) => (d ? new Date(d + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "");
  let sections = [];   // [{ title, qs: [{ q, label }] }] for the answers window

  document.title = "Lesson board · SKP Maths Tuition";
  const tipsBtn = document.getElementById("videoTips"), newBtn = document.getElementById("videoNew");
  if (tipsBtn) { tipsBtn.hidden = false; tipsBtn.textContent = "📋 Lesson: answers"; tipsBtn.onclick = () => { document.getElementById("menu").hidden = true; answers(); }; }
  if (newBtn) { newBtn.hidden = false; newBtn.textContent = "🔄 Lesson: new questions (clears the board)"; newBtn.onclick = () => { document.getElementById("menu").hidden = true; build(); }; }

  // Pictures onto screen-shaped pages: as many as fit on a page, each with `gap` room to work under it.
  function pack(ims, gap) {
    const pages = []; let p = null, y = 0;
    for (const im of ims) {
      if (!p || (p.images.length && y + im.h + gap > p.h)) { p = WB.newPage("squares"); p.images = []; pages.push(p); y = 0; }
      p.images.push({ ...im, y }); y += im.h + gap;
      if (y > p.h) p.h = y;   // one tall question: the page grows to fit it
    }
    return pages;
  }

  async function build() {
    if (!plan || !(plan.skills || []).length) { B.open(`<h2>🖍 Lesson board</h2><p>Open this from a lesson in SKP Planner: press <strong>🖍 Whiteboard</strong> in the lesson. The lesson needs at least one skill.</p><div class="dlg-row"><a class="go" href="../plan/" style="text-decoration:none;padding:10px 16px;border-radius:12px">Go to SKP Planner</a></div>`); return; }
    B.open(`<h2>🖍 ${esc(plan.focus || "Lesson board")}</h2><p>Making the board…</p>`);
    try { await D.load(); } catch (e) { B.open(`<h2>🖍 Lesson board</h2><p>Couldn't load the questions. Check your internet connection and try again.</p><div class="dlg-row"><button type="button" class="go" onclick="location.reload()">Try again</button></div>`); return; }
    const used = new Set(), skills = plan.skills.map(info), pages = [];
    sections = [];
    const C = B.C;
    // Title page
    pages.push(...pack([await B.compose(null, { band: { title: plan.focus || "Today's lesson", sub: [plan.who, dateText(plan.date)].filter(Boolean).join(" · ") }, linesTitle: "Today we will…", lines: skills.map((s) => s.name) })], 0));
    // Starter: the skills from last lesson (or this lesson's, if there wasn't one)
    const recap = (plan.recap || []).filter((k) => !plan.skills.includes(k)).slice(0, 4);
    if (recap.length) {
      const qs = recap.map((k) => D.question(k, used)).filter(Boolean);
      if (qs.length) {
        sections.push({ title: "Starter", qs: qs.map((q, i) => ({ q, label: `Starter ${i + 1}` })) });
        const ims = []; for (let i = 0; i < qs.length; i++) ims.push(await B.compose(qs[i], { label: `Starter ${i + 1}`, labelColour: "#449731", band: i === 0 ? { title: "Starter", sub: "Questions on last lesson" } : null }));
        pages.push(...pack(ims, 110));
      }
    }
    // Each skill: a worked example, then three for the student
    for (const s of skills) {
      const ex = D.question(s.key, used); if (!ex) continue;
      const turn = [D.question(s.key, used), D.question(s.key, used), D.question(s.key, used)].filter(Boolean);
      sections.push({ title: s.name, qs: [{ q: ex, label: "Example" }, ...turn.map((q, i) => ({ q, label: `Your turn ${i + 1}` }))] });
      pages.push(...pack([await B.compose(ex, { label: "Example", band: { title: s.name, sub: `${s.topic}${s.grade ? ` · Grade ${s.grade}` : ""}` } })], 400));
      const ims = []; for (let i = 0; i < turn.length; i++) ims.push(await B.compose(turn[i], { label: `Your turn ${i + 1}`, labelColour: C.blue }));
      pages.push(...pack(ims, 170));
    }
    // Exit questions: one on each skill (up to 4)
    const exit = skills.slice(0, 4).map((s) => D.question(s.key, used)).filter(Boolean);
    if (exit.length) {
      sections.push({ title: "Exit questions", qs: exit.map((q, i) => ({ q, label: `Exit ${i + 1}` })) });
      const ims = []; for (let i = 0; i < exit.length; i++) ims.push(await B.compose(exit[i], { label: `Exit ${i + 1}`, labelColour: C.navy, band: i === 0 ? { title: "Exit questions", sub: "Show what you've learned today" } : null }));
      pages.push(...pack(ims, 110));
    }
    WB.setPages(pages);
    try { localStorage.setItem(META, JSON.stringify({ id: plan.id, made: Date.now(), sections: sections.map((x) => ({ title: x.title, qs: x.qs.map((y) => ({ label: y.label, q: y.q.q, a: D.answer(y.q), m: D.text(y.q.method || "") })) })) })); } catch (e) {}
    answers();
  }

  // The answers, for you (close this window before you show the board).
  function answers() {
    const meta = read(META), list = sections.length ? sections.map((x) => ({ title: x.title, qs: x.qs.map((y) => ({ label: y.label, q: y.q.q, a: D.answer(y.q), m: D.text(y.q.method || "") })) })) : (meta && meta.sections) || [];
    B.open(`<h2>🖍 ${esc((plan && plan.focus) || "Lesson board")}</h2>
      <p class="muted">${esc([plan && plan.who, plan && dateText(plan.date)].filter(Boolean).join(" · "))}. ${WB.pages().length} pages: use ◀ ▶ to move between them. The answers below are just for you.</p>
      ${list.map((sct) => `<details class="vq" ${list.length <= 2 ? "open" : ""}><summary><strong>${esc(sct.title)}</strong> <span class="muted">(${sct.qs.length})</span></summary>
        ${sct.qs.map((x) => `<div style="margin-top:8px"><h3>${esc(x.label)}</h3><div>${x.q}</div><div class="ans"><strong>Answer:</strong> ${esc(x.a)}${x.m ? `<br><span class="muted" style="white-space:pre-line">${esc(x.m)}</span>` : ""}</div></div>`).join("")}</details>`).join("")}
      <p class="muted">This window opens again from 💾 Save → 📋 Lesson: answers. Your everyday whiteboard is kept separately.</p>
      <div class="dlg-row"><button type="button" id="lNew">🔄 New questions</button><button type="button" class="go" id="lGo">Start teaching ▶</button></div>`);
    B.box.querySelector("#lGo").onclick = B.close;
    B.box.querySelector("#lNew").onclick = build;
  }

  // Same lesson as the board that's here (e.g. coming back after a break): keep it, with your writing. Otherwise make it.
  const meta = read(META);
  if (plan && meta && meta.id === plan.id && WB.pages().some((p) => p.images.length)) answers();
  else build();
})();
