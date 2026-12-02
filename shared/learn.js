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
  /* Pick the most natural voice the device has, unless the student has chosen one. */
  const VOICE_KEY = "skp-voice", RATE_KEY = "skp-voice-rate";
  const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley)\b/i;
  function score(v) {
    let sc = 0; const n = v.name;
    if (!/^en/i.test(v.lang)) return -1000;
    if (NOVELTY.test(n)) return -500;
    if (/en[-_]GB/i.test(v.lang)) sc += 40; else if (/en[-_](IE|AU|NZ)/i.test(v.lang)) sc += 10;
    if (/premium/i.test(n)) sc += 60;
    if (/enhanced/i.test(n)) sc += 45;
    if (/natural|neural|online/i.test(n)) sc += 55;
    // Chrome's online "Google" voices often drop out after the first sentence and fall back to the robotic voice,
    // so voices that run on the device itself are preferred.
    if (/google/i.test(n)) sc -= 10;
    if (/serena|daniel|kate|stephanie|jamie|sonia|libby|ryan|thomas|maisie|arthur|martha|oliver/i.test(n)) sc += 10;
    if (v.localService !== false) sc += 15;
    return sc;
  }
  function englishVoices() {
    if (!("speechSynthesis" in window)) return [];
    return window.speechSynthesis.getVoices().filter((v) => score(v) > -100).sort((x, y) => score(y) - score(x) || x.name.localeCompare(y.name));
  }
  // null means "the device's own voice": on Macs and iPads that is the Siri / Spoken Content voice,
  // which usually sounds more natural than any voice a web page can pick by name.
  function currentVoice() {
    const list = englishVoices(); let want = null;
    try { want = localStorage.getItem(VOICE_KEY); } catch (e) {}
    if (want === "default") return null;
    const chosen = want && list.find((v) => v.name === want);
    if (chosen) return chosen;
    const best = list[0];
    return best && /premium|enhanced|natural|neural/i.test(best.name) ? best : null;
  }
  function currentRate() { let r = null; try { r = localStorage.getItem(RATE_KEY); } catch (e) {} return Number(r) || 0.92; }
  let lastUtterance = null; // keep a reference: some browsers drop the chosen voice if the utterance is tidied away early
  function speak(html, btn) {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const go = () => {
      const u = new SpeechSynthesisUtterance(speakable(html)), v = currentVoice();
      // Safari can ignore the chosen voice if a language is also set, so only set the voice when we have one.
      if (v) u.voice = v;
      u.rate = currentRate();
      document.querySelectorAll(".say.speaking").forEach((b) => b.classList.remove("speaking"));
      if (btn) { btn.classList.add("speaking"); u.onend = u.onerror = () => btn.classList.remove("speaking"); }
      lastUtterance = u;
      document.querySelectorAll(".v-now").forEach((el) => (el.textContent = v ? `Using: ${v.name}` : "Using: device's own voice"));
      synth.speak(u);
    };
    // Stopping and immediately starting again can make some browsers forget the voice, so pause briefly.
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 120); } else go();
  }
  // Voices load in the background; make sure the list is ready before the first button press.
  if ("speechSynthesis" in window) { window.speechSynthesis.getVoices(); window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices()); }
  // A small "Reading voice" panel so students can pick a voice and speed they like.
  function voicePanel() {
    if (!("speechSynthesis" in window)) return "";
    return `<details class="voice no-print"><summary>🔊 Reading voice</summary><div class="voice-body">
      <label class="field">Voice <select class="v-voice"></select></label>
      <label class="field">Speed <select class="v-rate"><option value="0.75">Slower</option><option value="0.92">Normal</option><option value="1.1">Faster</option></select></label>
      <button type="button" class="v-try">▶ Try it</button> <span class="v-now note"></span>
      <p class="note"><strong>Device's own voice</strong> uses the voice set on your device, which is usually the most natural. On a Mac you can change it in System Settings → Accessibility → Spoken Content → System voice; on an iPad or iPhone in Settings → Accessibility → Spoken Content → Voices. Voices marked ★ are also high quality.</p></div></details>`;
  }
  function wireVoicePanel(root) {
    const d = root.querySelector("details.voice"); if (!d) return;
    const sel = d.querySelector(".v-voice"), rate = d.querySelector(".v-rate");
    const fill = () => {
      const list = englishVoices(), cur = currentVoice();
      sel.innerHTML = `<option value="default" ${cur ? "" : "selected"}>Device's own voice (recommended)</option>` + list.map((v) => `<option value="${esc(v.name)}" ${cur && v.name === cur.name ? "selected" : ""}>${esc(v.name)}${/premium|enhanced|natural|neural/i.test(v.name) ? " ★" : ""} (${esc(v.lang)})</option>`).join("");
    };
    fill();
    window.speechSynthesis.addEventListener?.("voiceschanged", fill);
    rate.value = String(currentRate());
    if (!rate.value) rate.value = "0.92";
    sel.onchange = () => { try { localStorage.setItem(VOICE_KEY, sel.value); } catch (e) {} speak("Hello! This is how I will read your maths questions."); };
    rate.onchange = () => { try { localStorage.setItem(RATE_KEY, rate.value); } catch (e) {} speak("This is the new speed."); };
    d.querySelector(".v-try").onclick = () => speak("To share 60 pounds in the ratio 2 : 3, first add the parts: 2 + 3 = 5.");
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
      <h1 class="lesson-title">${skill.name} <span class="chip">Grade ${skill.grade}</span></h1>
      ${voicePanel()}`;

    /* Stage 1: worked example, one step at a time */
    function watch() {
      const L = lesson.make(r), texts = { idea: lesson.idea, q: L.q };
      let shown = 0;
      app.innerHTML = header(0) + `
        <div class="card idea"><div class="row-between"><strong>Key idea</strong>${sayBtn("idea")}</div><p>${lesson.idea}</p></div>
        <div class="card"><div class="row-between"><span class="label">Example</span>${sayBtn("q")}</div><div class="question">${L.q}</div><ol class="steps" id="steps"></ol>
        <div class="row"><button class="primary" id="next">Show the first step</button></div></div>`;
      wireVoicePanel(app);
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
        <div class="card"><div class="row-between"><span class="label">Your turn – I'll help</span>${sayBtn("q")}</div><div class="question">${L.q}</div><div class="woSlot"></div>
        <ol class="steps" id="steps"></ol><div id="controls"></div>
        <p class="note no-print"><button type="button" class="linkish" id="modeBtn">${mode === "choose" ? "⌨️ I'd rather type my answers" : "👆 Show me answer choices"}</button></p></div>`;
      wireSay(app, texts); wireVoicePanel(app);
      if (window.Scratchpad) Scratchpad.mount(app.querySelector(".woSlot"), "together-" + Date.now());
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
      app.innerHTML = header(2) + `<div class="card"><div class="row-between"><span class="label">On your own: question ${k + 1} of 2</span>${sayBtn("q")}</div><div class="question">${q.q}</div><div class="woSlot"></div><div id="ans"></div><div id="fb"></div><div id="controls"></div></div>`;
      wireSay(app, { q: q.q }); wireVoicePanel(app);
      if (window.Scratchpad) Scratchpad.mount(app.querySelector(".woSlot"), "own-" + k + "-" + Date.now());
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
        const me = window.Student && window.Student.get();
        let who = (me && me.name) || name;
        try { who = who || JSON.parse(localStorage.getItem("skp-practice-" + topic.id) || "{}").n || ""; } catch (e) {}
        if (!who) { app.querySelector("#sent").innerHTML = `<label class="field">Your name, so your tutor sees this <input type="text" id="who"></label><button id="send">Send to my tutor</button>`; app.querySelector("#send").onclick = () => { const v = app.querySelector("#who").value.trim(); if (v) send(v, right); }; }
        else send(who, right);
      }
    }
    function send(who, right) {
      const now = Date.now();
      const payload = { student: who, topic: topic.id, topicTitle: topic.title, tier: "Guided practice", length: "Guided", right, total: 2,
        skills: [{ id: skill.id, name: skill.name, grade: skill.grade, right, total: 2 }], report: "", started: now, finished: now };
      const me = window.Student && window.Student.get();
      if (me) Object.assign(payload, { studentId: me.sid, token: me.token, taskId: "" });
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

  window.Learn = { runLesson, lessonLink, speakable, choicesFor, score };
})();
