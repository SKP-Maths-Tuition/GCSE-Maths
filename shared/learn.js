/* SKP Maths Tuition – guided skill lessons.
 * A topic's lessons.js sets window.LESSONS = { skillId: { idea, make(r) } }.
 * make(r) returns { q, steps: [{ say, show, ask?, hint?, options? }] }
 *   say  – what to do and why (HTML)
 *   show – the completed working for this step (HTML)
 *   ask  – optional question for the student: same format as a practice question
 *          ({ type: "num", answer: 8, suffix, ... } etc). If missing, the step is just read.
 *   options – optional answer choices (strings) for tap-to-choose mode; for numbers they are made automatically.
 * Flow: Watch it (worked example, step by step) → Do it together (fresh numbers, student fills steps,
 * hints, help fades) → On your own (2 practice questions) → result sent to the tutor.
 */
(function () {
  "use strict";
  const P = window.Practice, { esc, shuffle, nfmt } = P.util;
  const CONFIG = window.SKP_CONFIG || {};
  const RESULTS_URL = CONFIG.RESULTS_URL || "";

  /* ---------- read aloud ---------- */
  function speakable(html) {
    const d = document.createElement("div"); d.innerHTML = html.replace(/<svg[\s\S]*?<\/svg>/g, " (see the diagram) ").replace(/<br>/g, ". ");
    return d.textContent
      .replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/[−–]/g, " minus ").replace(/(\d)-(\d)/g, "$1 minus $2")
      .replace(/²/g, " squared").replace(/³/g, " cubed").replace(/√/g, " square root of ").replace(/≤/g, " is less than or equal to ")
      .replace(/≥/g, " is greater than or equal to ").replace(/</g, " is less than ").replace(/>/g, " is greater than ").replace(/π/g, " pi ")
      .replace(/(\d+)\s*:\s*(\d+)/g, "$1 to $2").replace(/\s+/g, " ").trim();
  }
  let voice = null;
  function speak(html, btn) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(speakable(html));
    if (!voice) voice = window.speechSynthesis.getVoices().find((v) => /en-GB/i.test(v.lang)) || null;
    if (voice) u.voice = voice;
    u.lang = "en-GB"; u.rate = 0.92;
    if (btn) { btn.classList.add("speaking"); u.onend = u.onerror = () => btn.classList.remove("speaking"); }
    window.speechSynthesis.speak(u);
  }
  const sayBtn = (id) => ("speechSynthesis" in window ? `<button type="button" class="say no-print" data-say="${id}" aria-label="Read aloud" title="Read aloud">🔊</button>` : "");
  function wireSay(root, texts) {
    root.querySelectorAll("[data-say]").forEach((b) => (b.onclick = () => speak(texts[b.dataset.say], b)));
  }

  /* ---------- answer choices for tap-to-choose ---------- */
  function choicesFor(ask, r) {
    if (ask.type === "mc") return null;
    if (ask.options) return shuffle(r, [...new Set(ask.options)]);
    if (ask.type === "num") {
      const a = ask.answer, show = (x) => (ask.prefix === "£" && !Number.isInteger(x) ? x.toFixed(2) : nfmt(x));
      const out = [show(a)];
      const cands = [a + 1, a - 1, a * 2, a / 2, a + 10, a - 10, a * 10, a / 10, -a, a + 2, a + 5, a + 3].map((x) => +(+x).toPrecision(8));
      for (const c of shuffle(r, cands)) {
        if (out.length >= 4) break;
        const t = show(c);
        if (c !== a && isFinite(c) && (a < 0 || c >= 0) && !out.includes(t) && Math.abs(parseFloat(t.replace(/,/g, "")) - a) > (ask.tol || 1e-9)) out.push(t);
      }
      return shuffle(r, out);
    }
    return null;
  }
  const answerFromChoice = (ask, text) => (ask.type === "num" ? String(text).replace(/,/g, "") : text);

  /* ---------- an answer box (typing or choices) ---------- */
  function answerBox(container, ask, mode, r, onCheck) {
    const choices = mode === "choose" ? choicesFor(ask, r) : null;
    let picked = null;
    if (ask.type === "mc" || choices) {
      const opts = ask.type === "mc" ? ask.options : choices;
      container.innerHTML = `<div class="mc">${opts.map((o, j) => `<button type="button" data-j="${j}">${ask.prefix && ask.type !== "mc" ? esc(ask.prefix) : ""}${esc(o)}${ask.suffix && ask.type !== "mc" ? " " + esc(ask.suffix) : ""}</button>`).join("")}</div>`;
      container.querySelectorAll(".mc button").forEach((b) => (b.onclick = () => {
        container.querySelectorAll(".mc button").forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected"); picked = ask.type === "mc" ? b.dataset.j : answerFromChoice(ask, opts[b.dataset.j]);
        onCheck(picked);
      }));
      return { lock: () => container.querySelectorAll("button").forEach((b) => (b.disabled = true)), focus: () => {} };
    }
    container.innerHTML = `<div class="answer-row">${ask.prefix ? `<span class="unit">${ask.prefix}</span>` : ""}<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" inputmode="${ask.type === "num" ? "decimal" : "text"}" placeholder="${esc(ask.placeholder || "")}">${ask.suffix ? `<span class="unit">${ask.suffix}</span>` : ""}</div>
      ${(ask.keys || []).length ? `<div class="keys">${ask.keys.map((k) => `<button type="button" class="key" data-k="${k === "−" ? "-" : k}">${k}</button>`).join("")}</div>` : ""}
      <button class="primary check">Check</button>`;
    const input = container.querySelector("input");
    container.querySelectorAll(".key").forEach((b) => (b.onclick = () => { const k = b.dataset.k, s = input.selectionStart ?? input.value.length; input.value = input.value.slice(0, s) + k + input.value.slice(input.selectionEnd ?? s); input.focus(); input.setSelectionRange(s + k.length, s + k.length); }));
    const go = () => onCheck(input.value);
    container.querySelector(".check").onclick = go;
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
    return { lock: () => { input.disabled = true; container.querySelectorAll("button").forEach((b) => (b.disabled = true)); }, focus: () => input.focus() };
  }

  /* ---------- the lesson page ---------- */
  function runLesson(topic, lessons) {
    const app = document.getElementById("app");
    const params = new URLSearchParams(location.search);
    const id = params.get("skill"), skill = topic.skills.find((s) => s.id === id), lesson = lessons[id];
    const name = params.get("name") || "";
    const back = params.get("back") || "./";
    if (!skill || !lesson) { app.innerHTML = `<a class="home-link" href="../">← All topics</a><div class="card"><h1>Lesson not found</h1><p>There isn't a guided lesson for this skill yet.</p></div>`; return; }
    document.title = `${skill.name} · Guided practice · SKP Maths Tuition`;
    const seed = Math.floor(Math.random() * 2 ** 31);
    let rs = seed; const r = () => { rs |= 0; rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let mode = params.get("mode") || (skill.grade <= 3 ? "choose" : "type");
    const results = [];
    const header = (stage) => `
      <a class="home-link" href="../">← All topics</a>
      <div class="stages">${["Watch it", "Do it together", "On your own"].map((s, i) => `<span class="${i === stage ? "on" : i < stage ? "done" : ""}">${i + 1}. ${s}</span>`).join("")}</div>
      <h1 class="lesson-title">${skill.name} <span class="chip">Grade ${skill.grade}</span></h1>`;

    /* Stage 1: worked example, one step at a time */
    function watch() {
      const L = lesson.make(r), texts = { idea: lesson.idea, q: L.q };
      let shown = 0;
      app.innerHTML = header(0) + `
        <div class="card idea"><div class="row-between"><strong>Key idea</strong>${sayBtn("idea")}</div><p>${lesson.idea}</p></div>
        <div class="card"><div class="row-between"><span class="label">Example</span>${sayBtn("q")}</div><div class="question">${L.q}</div><ol class="steps" id="steps"></ol>
        <div class="row"><button class="primary" id="next">Show the first step</button></div></div>`;
      L.steps.forEach((s, i) => (texts["s" + i] = `${s.say} ${s.show}`));
      const ol = app.querySelector("#steps"), next = app.querySelector("#next");
      wireSay(app, texts);
      next.onclick = () => {
        if (shown < L.steps.length) {
          const s = L.steps[shown];
          const li = document.createElement("li"); li.className = "step appear";
          li.innerHTML = `<div class="row-between"><div>${s.say}</div>${sayBtn("s" + shown)}</div><div class="work">${s.show}</div>`;
          ol.appendChild(li); wireSay(li, texts); shown++;
          next.textContent = shown < L.steps.length ? "Next step →" : "I'm ready to try one →";
          li.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else together();
      };
    }

    /* Stage 2: student completes the steps; the first step is done for them (help fades) */
    function together() {
      const L = lesson.make(r), texts = { q: L.q };
      let i = 0, wrongTotal = 0;
      app.innerHTML = header(1) + `
        <div class="card"><div class="row-between"><span class="label">Your turn – I'll help</span>${sayBtn("q")}</div><div class="question">${L.q}</div>
        <ol class="steps" id="steps"></ol><div id="controls"></div>
        <p class="note no-print"><button type="button" class="linkish" id="modeBtn">${mode === "choose" ? "⌨️ I'd rather type my answers" : "👆 Show me answer choices"}</button></p></div>`;
      wireSay(app, texts);
      app.querySelector("#modeBtn").onclick = () => { mode = mode === "choose" ? "type" : "choose"; app.querySelector("#modeBtn").textContent = mode === "choose" ? "⌨️ I'd rather type my answers" : "👆 Show me answer choices"; if (i < L.steps.length) renderStep(true); };
      const ol = app.querySelector("#steps"), controls = app.querySelector("#controls");
      let li = null;
      function renderStep(redo) {
        const s = L.steps[i]; texts["s" + i] = s.say;
        if (!redo) { li = document.createElement("li"); li.className = "step appear"; ol.appendChild(li); }
        const given = i === 0 || !s.ask; // first step is worked for them
        li.innerHTML = `<div class="row-between"><div>${s.say}</div>${sayBtn("s" + i)}</div>${given ? `<div class="work">${s.show}</div>` : `<div class="ans"></div><div class="fb"></div>`}`;
        wireSay(li, texts);
        if (given) { controls.innerHTML = `<button class="primary" id="go">${i + 1 < L.steps.length ? "Next step →" : "Finish →"}</button>`; controls.querySelector("#go").onclick = advance; return; }
        controls.innerHTML = "";
        let tries = 0;
        const box = answerBox(li.querySelector(".ans"), s.ask, mode, r, (raw) => {
          const res = P.check(s.ask, raw), fb = li.querySelector(".fb");
          if (!res.valid) { fb.innerHTML = `<p class="warn">${res.message}</p>`; return; }
          if (res.ok) { box.lock(); fb.innerHTML = `<div class="feedback good"><strong class="verdict">✓ Yes!</strong>${s.show}</div>`; done(); return; }
          tries++; wrongTotal++;
          if (tries === 1) { fb.innerHTML = `<div class="feedback bad"><strong class="verdict">Not quite – have another go.</strong>${s.hint ? `💡 ${s.hint}` : "💡 Look back at what this step asks you to do."}${res.message ? `<br>${res.message}` : ""}</div>`; if (s.hint) texts["h" + i] = s.hint; return; }
          box.lock(); fb.innerHTML = `<div class="feedback bad"><strong class="verdict">Here's how this step goes:</strong>${s.show}</div>`; done();
        });
        box.focus();
      }
      function done() { controls.innerHTML = `<button class="primary" id="go">${i + 1 < L.steps.length ? "Next step →" : "Finish →"}</button>`; const g = controls.querySelector("#go"); g.onclick = advance; g.focus(); }
      function advance() { i++; if (i < L.steps.length) renderStep(false); else afterTogether(wrongTotal); }
      renderStep(false);
    }
    function afterTogether(wrong) {
      app.innerHTML = header(1) + `<div class="card"><h2>${wrong === 0 ? "Brilliant – you did every step!" : wrong <= 2 ? "Nice work – you're getting it." : "Good effort – practice makes progress."}</h2>
        <p>Now try two questions on your own. You'll see the method afterwards if you need it.</p>
        <div class="row"><button class="primary" id="own">Try two on my own →</button><button id="again">Do another together</button></div></div>`;
      app.querySelector("#own").onclick = () => own(0);
      app.querySelector("#again").onclick = together;
    }

    /* Stage 3: two independent questions from the practice generator */
    function own(k) {
      const q = skill.gen(r);
      app.innerHTML = header(2) + `<div class="card"><div class="row-between"><span class="label">On your own: question ${k + 1} of 2</span>${sayBtn("q")}</div><div class="question">${q.q}</div><div id="ans"></div><div id="fb"></div><div id="controls"></div></div>`;
      wireSay(app, { q: q.q });
      const ask = { ...q, keys: q.keys || (q.type === "expr" ? ["²", "(", ")", "−"] : q.type === "ineq" ? ["<", ">", "≤", "≥", "−"] : ["−"]) };
      const box = answerBox(app.querySelector("#ans"), ask, mode === "choose" && q.type === "num" ? "choose" : "type", r, (raw) => {
        const res = P.check(q, raw), fb = app.querySelector("#fb");
        if (!res.valid) { fb.innerHTML = `<p class="warn">${res.message}</p>`; return; }
        box.lock(); results.push(res.ok);
        fb.innerHTML = `<div class="feedback ${res.ok ? "good" : "bad"}"><strong class="verdict">${res.ok ? "✓ Correct!" : "✗ Not quite."}</strong>${res.ok ? "" : `${res.message ? `<p>${res.message}</p>` : ""}<p>The answer is <strong>${esc(P.answerText(q))}</strong>.</p>`}<details class="method" ${res.ok ? "" : "open"}><summary>How to work it out</summary><div>${q.method}</div></details></div>`;
        const c = app.querySelector("#controls"); c.innerHTML = `<button class="primary" id="go">${k === 0 ? "Next question →" : "See how I did →"}</button>`;
        c.querySelector("#go").onclick = () => (k === 0 ? own(1) : finish()); c.querySelector("#go").focus();
      });
      box.focus();
    }

    function finish() {
      const right = results.filter(Boolean).length;
      const msg = right === 2 ? "🎉 2 out of 2 – you've got this skill!" : right === 1 ? "1 out of 2 – nearly there. One more go will help it stick." : "0 out of 2 – that's OK. Have another go, or ask your tutor about it in your next lesson.";
      app.innerHTML = header(2) + `<div class="card"><h2>${msg}</h2><p id="sent" class="note"></p>
        <div class="row"><a class="button primary" href="${esc(back)}">← Back</a><button id="again">Practise this skill again</button></div></div>`;
      app.querySelector("#again").onclick = () => { results.length = 0; watch(); };
      if (RESULTS_URL) {
        let who = name;
        try { who = who || JSON.parse(localStorage.getItem("skp-practice-" + topic.id) || "{}").n || ""; } catch (e) {}
        if (!who) { app.querySelector("#sent").innerHTML = `<label class="field">Your name, so your tutor sees this <input type="text" id="who"></label><button id="send">Send to my tutor</button>`; app.querySelector("#send").onclick = () => { const v = app.querySelector("#who").value.trim(); if (v) send(v, right); }; }
        else send(who, right);
      }
    }
    function send(who, right) {
      const now = Date.now();
      const payload = { student: who, topic: topic.id, topicTitle: topic.title, tier: "Guided practice", length: "Guided", right, total: 2,
        skills: [{ id: skill.id, name: skill.name, grade: skill.grade, right, total: 2 }], report: "", started: now, finished: now };
      fetch(RESULTS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then(() => (document.getElementById("sent").innerHTML = `<span class="copied">✓ Sent to your tutor.</span>`))
        .catch(() => (document.getElementById("sent").textContent = "Couldn't send this automatically – tell your tutor how you got on."));
    }

    watch();
  }

  // Link used on results and reports. skillId may be "topic:skill" in mixed sets.
  function lessonLink(topicId, skillId, name) {
    const [t, s] = skillId.includes(":") ? skillId.split(":") : [topicId, skillId];
    if (!(window.LESSON_TOPICS || []).includes(t)) return "";
    return `../${t}/learn.html?skill=${encodeURIComponent(s)}${name ? `&name=${encodeURIComponent(name)}` : ""}&back=${encodeURIComponent(location.pathname + location.search + location.hash)}`;
  }

  window.Learn = { runLesson, lessonLink, speakable, choicesFor };
})();
