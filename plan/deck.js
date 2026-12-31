/* SKP Planner: make a PowerPoint for a lesson from its plan.
   Slides: title, "Today we will…", starter (with quick recap questions), for each skill a worked example (question, then the
   method) and "Your turn" questions, main activities, plenary (exit questions), homework, and answers at the end.
   Questions come from the practice site's own question makers, so each deck is new. Speaker notes hold the methods.
   Uses PptxGenJS (MIT licence, in plan/vendor/), loaded only when a deck is made. */
(function () {
  "use strict";
  const ROOT = new URL("../", document.currentScript.src).href, VER = new URL(document.currentScript.src).searchParams.get("v") || String(Date.now());
  const TOPIC_IDS = ["arithmetic", "integers-powers-and-roots", "calculations-and-accuracy", "fractions-decimals-and-percentages", "simplifying-and-substituting", "forming-and-solving-equations", "inequalities",
    "sequences-functions-and-graphs", "ratio-and-proportion", "measures", "area-and-perimeter", "volume-and-surface-area", "lines-angles-and-shapes", "transformations", "pythagoras-and-trigonometry",
    "probability", "statistical-inquiry", "data-and-interpreting-results"];
  const C = { navy: "014D9D", blue: "1183C4", orange: "EF6014", green: "449731", amber: "F39A12", ink: "1D2445", muted: "6B7088", pale: "F4F7FB" };
  const FONT = "Arial";

  /* ---------- load what's needed, once ---------- */
  let ready = null, TOPICS = [];
  const loadScript = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Couldn't load " + src)); document.head.appendChild(s); });
  function load() {
    if (ready) return ready;
    const v = VER;
    ready = (async () => {
      if (!window.Practice) await loadScript(`${ROOT}shared/engine.js?v=${v}`);
      if (!window.Diagrams) await loadScript(`${ROOT}shared/diagrams.js?v=${v}`);
      for (const id of TOPIC_IDS) { await loadScript(`${ROOT}${id}/questions.js?v=${v}`); if (window.TOPIC) TOPICS.push(window.TOPIC); }
    })();
    ready.catch(() => { ready = null; TOPICS = []; });
    return ready;
  }

  /* ---------- questions ---------- */
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let rng = mulberry32((Date.now() ^ 0x5eed) >>> 0);
  // seeded("lesson id"): the same questions every time for that seed (crib sheets); seeded(null): back to new ones.
  const seeded = (seed) => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); rng = mulberry32(seed == null ? (Date.now() ^ 0x5eed) >>> 0 : h >>> 0); };
  function skillOf(key) { const [t, s] = String(key).split(":"); const T = TOPICS.find((x) => x.id === t); return T ? T.skills.find((k) => k.id === s) : null; }
  // A question for a skill that works on a slide (no picture answers or tables), different from ones already used.
  function question(key, used) {
    const sk = skillOf(key); if (!sk) return null;
    // Never the same question twice: the whole question (wording, diagram and choices) is compared. If a skill
    // can't make a new one after 300 tries, it gets one question fewer rather than a repeat.
    for (let i = 0; i < 300; i++) {
      let q; try { q = sk.gen(mulberry32(Math.floor(rng() * 1e9))); } catch (e) { continue; }
      if (!q || /<input/i.test(q.q) || (q.options || []).some((o) => /<svg/i.test(o))) continue;
      const sig = `${key}|${q.q}|${(q.options || []).join("|")}`;
      if (used.has(sig)) continue;
      used.add(sig); return q;
    }
    return null;
  }
  const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻", "−": "⁻", n: "ⁿ", x: "ˣ" };
  function text(html) {
    // Diagrams and tables are drawn as pictures (picture()), so they're left out of the text.
    const noSvg = String(html || "").replace(/<svg[\s\S]*?<\/svg>/gi, "").replace(/<table[\s\S]*?<\/table>/gi, "\n\n");
    const s = noSvg.replace(/<sup>([^<]*)<\/sup>/gi, (m, t) => [...t].map((c) => SUP[c] || `^${c}`).join(""))
      .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n").replace(/<li[^>]*>/gi, "• ").replace(/<[^>]+>/g, "");
    const d = document.createElement("textarea"); d.innerHTML = s;
    return d.value.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim();
  }
  const answer = (q) => { try { return q.type === "mc" ? `${"ABCDEF"[q.answer]}) ${text(q.options[q.answer])}` : text(window.Practice.answerText(q)); } catch (e) { return ""; } };
  const optionsText = (q) => (q.type === "mc" ? q.options.map((o, i) => `${"ABCDEF"[i]})  ${text(o)}`).join("\n") : "");
  // The diagram in a question, as a PNG for the slide (2× for sharpness).
  // A table in a question, drawn as a picture: header cells (th) shaded, lines round every cell.
  function tablePicture(html) {
    const m = /<table[\s\S]*?<\/table>/i.exec(String(html || "")); if (!m) return null;
    const doc = new DOMParser().parseFromString(m[0], "text/html");
    const rows = [...doc.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => ({ t: text(c.innerHTML).replace(/\s+/g, " ").trim(), head: c.tagName === "TH" })));
    if (!rows.length) return null;
    const cols = Math.max(...rows.map((r) => r.length)), cv = document.createElement("canvas"), g = cv.getContext("2d"), S = 2, FS = 24, padX = 16, rh = 46;
    const font = (b) => `${b ? "bold " : ""}${FS}px Arial`;
    const widths = [...Array(cols)].map((_, i) => Math.max(60, ...rows.map((r) => (r[i] ? (g.font = font(r[i].head), g.measureText(r[i].t).width + 2 * padX) : 0))));
    const w = Math.ceil(widths.reduce((a, b) => a + b, 0)) + 2, h = rows.length * rh + 2;
    cv.width = w * S; cv.height = h * S; g.scale(S, S);
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.textBaseline = "middle"; g.lineWidth = 1.5; g.strokeStyle = "#555";
    rows.forEach((r, j) => { let x = 1; for (let i = 0; i < cols; i++) {
      const c = r[i] || { t: "", head: false }, y = 1 + j * rh;
      if (c.head) { g.fillStyle = "#e6eef8"; g.fillRect(x, y, widths[i], rh); }
      g.strokeRect(x, y, widths[i], rh); g.fillStyle = "#1D2445"; g.font = font(c.head); g.textAlign = "center"; g.fillText(c.t, x + widths[i] / 2, y + rh / 2 + 1);
      x += widths[i]; } });
    return { data: cv.toDataURL("image/png"), w, h };
  }
  async function picture(html) {
    const m = /<svg[\s\S]*?<\/svg>/i.exec(String(html || "")); if (!m) return tablePicture(html);
    let svg = m[0]; if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    let w = Number((/width="([\d.]+)"/.exec(svg) || [])[1]) || 300, h = Number((/height="([\d.]+)"/.exec(svg) || [])[1]) || 200;
    // A little room round the edge, so labels that touch it aren't cut off.
    const vb = /viewBox="([-\d.]+)[ ,]+([-\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)"/.exec(svg);
    if (vb) {
      const [x, y, vw, vh] = vb.slice(1).map(Number), m = Math.max(vw, vh) * 0.06, k = w / vw;
      svg = svg.replace(vb[0], `viewBox="${x - m} ${y - m} ${vw + 2 * m} ${vh + 2 * m}"`);
      w = Math.round(w + 2 * m * k); h = Math.round(h + 2 * m * k);
      svg = svg.replace(/(<svg[^>]*?)\swidth="[\d.]+"/, `$1 width="${w}"`).replace(/(<svg[^>]*?)\sheight="[\d.]+"/, `$1 height="${h}"`);
    }
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const cv = document.createElement("canvas"); cv.width = w * 2; cv.height = h * 2;
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      return { data: cv.toDataURL("image/png"), w, h };
    } catch (e) { return null; } finally { URL.revokeObjectURL(url); }
  }
  async function logoData() {
    try { const b = await (await fetch(`${ROOT}shared/logo.png`)).blob(); return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); } catch (e) { return null; }
  }
  const fit = (pic, maxW, maxH) => { const s = Math.min(maxW / pic.w, maxH / pic.h); return { w: pic.w * s, h: pic.h * s }; };

  /* ---------- the deck ---------- */
  // lesson: { who, date (YYYY-MM-DD), time, focus, skills: ["topic:skill"], plan: {starter, main, plenary, resources, homework} }
  // o.recap: skill keys for the starter's recap questions (e.g. last lesson's). o.perSkill: "Your turn" questions per skill (default 3).
  async function make(lesson, o = {}) {
    await load();
    if (!window.PptxGenJS) await loadScript(`${ROOT}plan/vendor/pptxgen.bundle.js`);
    const pptx = new window.PptxGenJS();
    pptx.layout = "LAYOUT_WIDE"; // 13.33 × 7.5 in
    pptx.author = "SKP Maths Tuition"; pptx.company = "SKP Maths Tuition"; pptx.title = `${lesson.focus || "Maths lesson"}: ${lesson.who}`;
    const logo = await logoData();
    const W = 13.33, H = 7.5, plan = lesson.plan || {}, used = new Set(), answers = [];
    const dateText = lesson.date ? new Date(lesson.date + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
    pptx.defineSlideMaster({ title: "SKP", background: { color: "FFFFFF" }, objects: [
      { rect: { x: 0, y: H - 0.12, w: W, h: 0.12, fill: { color: C.orange } } },
      ...(logo ? [{ image: { x: W - 1.45, y: 0.22, w: 1.2, h: 0.855, data: logo } }] : []),
    ] });
    const slide = (title, color = C.navy) => {
      const s = pptx.addSlide({ masterName: "SKP" });
      if (title) { s.addText(title, { x: 0.5, y: 0.3, w: W - 2.3, h: 0.8, fontFace: FONT, fontSize: 32, bold: true, color }); s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.08, w: 1.4, h: 0.07, fill: { color: C.orange }, line: { color: C.orange } }); }
      return s;
    };
    const body = (s, t, opt = {}) => s.addText(t, { x: 0.6, y: 1.45, w: W - 1.2, h: H - 2.1, fontFace: FONT, fontSize: 24, color: C.ink, valign: "top", paraSpaceAfter: 8, fit: "shrink", ...opt });
    const bullets = (lines) => lines.filter(Boolean).map((t) => ({ text: t, options: { bullet: { code: "25CF" }, breakLine: true } }));
    const name = (k) => (skillOf(k) || {}).name || k;

    // 1. Title
    { const s = pptx.addSlide({ masterName: "SKP" });
      if (logo) s.addImage({ data: logo, x: 0.6, y: 0.5, w: 2.4, h: 1.71 });
      s.addText(lesson.focus || "Maths lesson", { x: 0.6, y: 2.6, w: W - 1.2, h: 1.4, fontFace: FONT, fontSize: 44, bold: true, color: C.navy, fit: "shrink" });
      s.addShape(pptx.ShapeType.rect, { x: 0.6, y: 4.05, w: 2.2, h: 0.09, fill: { color: C.orange }, line: { color: C.orange } });
      s.addText([{ text: lesson.who || "", options: { bold: true, breakLine: true } }, { text: dateText + (lesson.time ? ` · ${lesson.time}` : "") }], { x: 0.6, y: 4.35, w: W - 1.2, h: 1.1, fontFace: FONT, fontSize: 24, color: C.ink }); }

    // 2. Today we will…
    if (lesson.skills.length) { const s = slide("Today we will…"); body(s, bullets(lesson.skills.map((k) => name(k)))); }

    // 3. Starter: the plan's starter, then quick recap questions
    { const keys = (o.recap && o.recap.length ? o.recap : lesson.skills).slice(0, 4), qs = [];
      for (let i = 0; i < 4 && keys.length; i++) { const q = question(keys[i % keys.length], used); if (q) qs.push(q); }
      if (plan.starter || qs.length) {
        const s = slide("Starter", C.green);
        const lines = [];
        if (plan.starter) lines.push({ text: plan.starter.trim(), options: { breakLine: true, color: C.muted, fontSize: 20 } }, { text: " ", options: { breakLine: true, fontSize: 8 } });
        qs.forEach((q, i) => { lines.push({ text: `${i + 1}.  ${text(q.q)}${q.type === "mc" ? "\n" + optionsText(q) : ""}`, options: { breakLine: true } }); answers.push({ where: "Starter", n: i + 1, a: answer(q), m: text(q.method) }); });
        body(s, lines, { fontSize: 22 });
        s.addNotes(qs.map((q, i) => `${i + 1}. ${answer(q)}\n${text(q.method)}`).join("\n\n"));
      } }

    // 4. Each skill: worked example (two slides), then "Your turn"
    for (const k of lesson.skills) {
      const ex = question(k, used); if (!ex) continue;
      const pic = await picture(ex.q), qt = text(ex.q) + (ex.type === "mc" ? "\n\n" + optionsText(ex) : "");
      for (const step of [0, 1]) {
        const s = slide(step ? `Example: ${name(k)} (solution)` : `Example: ${name(k)}`, C.blue);
        const textW = pic ? 6.4 : W - 1.2;
        s.addText(qt, { x: 0.6, y: 1.45, w: textW, h: step ? 1.9 : 4.9, fontFace: FONT, fontSize: 24, color: C.ink, valign: "top", fit: "shrink" });
        if (pic) { const d = fit(pic, 5.4, 4.9); s.addImage({ data: pic.data, x: W - 0.6 - d.w, y: 1.45, w: d.w, h: d.h }); }
        if (step) s.addText([{ text: "Method", options: { bold: true, color: C.green, breakLine: true } }, { text: text(ex.method) }],
          { x: 0.6, y: 3.45, w: textW, h: H - 4.1, fontFace: FONT, fontSize: 20, color: C.ink, valign: "top", fit: "shrink", fill: { color: C.pale } });
        s.addNotes(`Answer: ${answer(ex)}\n${text(ex.method)}`);
      }
      const n = o.perSkill || 3, qs = []; for (let i = 0; i < n; i++) { const q = question(k, used); if (q) qs.push(q); }
      if (!qs.length) continue;
      const s = slide(`Your turn: ${name(k)}`, C.orange), colW = (W - 1.2 - 0.3 * (qs.length - 1)) / qs.length;
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i], x = 0.6 + i * (colW + 0.3), p = await picture(q.q);
        const t = `${i + 1}.  ${text(q.q)}${q.type === "mc" ? "\n" + optionsText(q) : ""}`;
        s.addText(t, { x, y: 1.45, w: colW, h: p ? 2.3 : 5.3, fontFace: FONT, fontSize: qs.length > 2 ? 18 : 20, color: C.ink, valign: "top", fit: "shrink" });
        if (p) { const d = fit(p, colW, 2.9); s.addImage({ data: p.data, x, y: 3.85, w: d.w, h: d.h }); }
        answers.push({ where: `Your turn: ${name(k)}`, n: i + 1, a: answer(q), m: text(q.method) });
      }
      s.addNotes(qs.map((q, i) => `${i + 1}. ${answer(q)}\n${text(q.method)}`).join("\n\n"));
    }

    // 5. Main activities and resources from the plan
    if ((plan.main || "").trim()) { const s = slide("Activities"); body(s, plan.main.trim()); }
    if ((plan.resources || "").trim()) { const s = slide("Resources"); body(s, plan.resources.trim(), { fontSize: 20 }); }

    // 6. Plenary: the plan's plenary, then an exit question on each skill
    { const qs = lesson.skills.slice(0, 3).map((k) => question(k, used)).filter(Boolean);
      if (plan.plenary || qs.length) {
        const s = slide("Check: exit questions", C.green), lines = [];
        if (plan.plenary) lines.push({ text: plan.plenary.trim(), options: { breakLine: true, color: C.muted, fontSize: 20 } }, { text: " ", options: { breakLine: true, fontSize: 8 } });
        qs.forEach((q, i) => { lines.push({ text: `${i + 1}.  ${text(q.q)}${q.type === "mc" ? "\n" + optionsText(q) : ""}`, options: { breakLine: true } }); answers.push({ where: "Exit questions", n: i + 1, a: answer(q), m: text(q.method) }); });
        body(s, lines, { fontSize: 22 });
        s.addNotes(qs.map((q, i) => `${i + 1}. ${answer(q)}`).join("\n"));
      } }

    // 7. Homework
    if ((plan.homework || "").trim()) { const s = slide("Homework", C.orange); body(s, plan.homework.trim()); }

    // 8. Answers (split over slides if needed)
    if (answers.length) {
      const groups = []; for (const a of answers) { const g = groups.find((x) => x.where === a.where); g ? g.items.push(a) : groups.push({ where: a.where, items: [a] }); }
      const lines = []; for (const g of groups) { lines.push({ text: g.where, options: { bold: true, color: C.navy, breakLine: true } }); g.items.forEach((a) => lines.push({ text: `${a.n}.  ${a.a}`, options: { breakLine: true } })); }
      const per = 14;
      for (let i = 0; i < lines.length; i += per) { const s = slide(i ? "Answers (continued)" : "Answers"); body(s, lines.slice(i, i + per), { fontSize: 18 }); }
    }

    const fileName = `${(lesson.date || "lesson")} ${lesson.who || ""} ${lesson.focus || "maths"}`.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim().slice(0, 80) + ".pptx";
    await pptx.writeFile({ fileName });
    return { fileName, slides: pptx.slides ? pptx.slides.length : undefined };
  }

  window.LessonDeck = { make, load, question, answer, text, skillOf, picture, seeded, ROOT };
})();
