/* SKP Maths Tuition – practice question engine.
 * Each topic folder has a questions.js that calls Practice.topic({...}).
 * Questions are made from a random "seed", so the report page can rebuild
 * exactly the questions a student saw from a short link.
 */
(function () {
  "use strict";

  // Where students' reports are emailed. Change this one line to change it everywhere.
  const CONFIG = window.SKP_CONFIG || {};
  const TUTOR_EMAIL = CONFIG.TUTOR_EMAIL || "simon@skpmaths.com";
  const RESULTS_URL = CONFIG.RESULTS_URL || "";
  const TUTOR_NAME = "your tutor";

  const TIERS = {
    F: { name: "Foundation", grades: "grades 1–5" },
    H: { name: "Higher", grades: "grades 3–9" },
  };

  /* ---------- small maths helpers used by question makers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const gcdAll = (arr) => arr.reduce((g, x) => gcd(g, x));
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const fmt = (n) => {
    const x = round2(n);
    return x.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  };
  // Money / currency: whole amounts show no pence, others always show 2 d.p.
  const cur = (sym, n) => {
    const x = round2(n);
    const whole = Number.isInteger(x);
    return sym + x.toLocaleString("en-GB", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  };
  const money = (n) => cur("£", n);
  const simplify = (arr) => { const g = gcdAll(arr); return arr.map((x) => x / g); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const util = { ri, pick, gcd, lcm, gcdAll, round2, fmt, cur, money, simplify, esc };

  /* ---------- answers ---------- */
  function parseNum(raw) {
    let s = String(raw).trim().replace(/[£€$,\s]/g, "").replace(/[a-z]+$/i, ""); // ignore units typed after the number, e.g. "250g" or "6 days"
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return parseFloat(s);
  }
  function parseRatio(raw, n) {
    const parts = String(raw).split(":").map((p) => p.trim());
    if (parts.length !== n || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return null;
    return parts.map(Number);
  }
  function parseFrac(raw) {
    const m = String(raw).trim().match(/^(\d+)\s*\/\s*(\d+)$/);
    if (!m || +m[2] === 0) return null;
    return [+m[1], +m[2]];
  }

  // Returns {valid, ok, message}
  function check(q, raw) {
    if (q.type === "mc") {
      if (raw === "" || raw === null || raw === undefined) return { valid: false, message: "Choose one of the answers." };
      return { valid: true, ok: Number(raw) === q.answer };
    }
    if (String(raw).trim() === "") return { valid: false, message: "Type your answer first." };
    if (q.type === "num") {
      const v = parseNum(raw);
      if (v === null) return { valid: false, message: "Type a number, for example 12.5" };
      return { valid: true, ok: Math.abs(v - q.answer) <= (q.tol ?? 1e-6) };
    }
    if (q.type === "ratio") {
      const v = parseRatio(raw, q.answer.length);
      if (!v) return { valid: false, message: `Type a ratio with ${q.answer.length} parts, for example ${q.answer.length === 3 ? "2 : 3 : 5" : "2 : 3"}` };
      const ok = v.every((x, i) => x === q.answer[i]);
      let message = "";
      if (!ok && v.every(Number.isInteger)) {
        const s = simplify(v);
        if (s.every((x, i) => x === q.answer[i])) message = "That's the right ratio, but it isn't in its simplest form.";
      }
      return { valid: true, ok, message };
    }
    if (q.type === "frac") {
      const v = parseFrac(raw);
      if (!v) return { valid: false, message: "Type a fraction, for example 3/8" };
      return { valid: true, ok: v[0] * q.answer[1] === v[1] * q.answer[0] };
    }
    return { valid: false, message: "Unknown question type." };
  }

  function answerText(q) {
    if (q.type === "mc") return q.options[q.answer];
    if (q.type === "ratio") return q.answer.join(" : ");
    if (q.type === "frac") return q.answer.join("/");
    if (q.cur) return cur(q.cur, q.answer);
    return fmt(q.answer) + (q.suffix ? " " + q.suffix : "");
  }
  function studentText(q, raw) {
    if (raw === undefined || raw === null || raw === "") return "(no answer)";
    if (q.type === "mc") return q.options[Number(raw)] ?? "(no answer)";
    return String(raw);
  }

  /* ---------- quizzes ---------- */
  function buildQuiz(topic, tier, per, seed) {
    const r = mulberry32(seed);
    const skills = topic.skills.filter((s) => s.tiers.includes(tier)).slice().sort((a, b) => a.grade - b.grade);
    const qs = [];
    for (const s of skills) {
      const seen = new Set();
      for (let i = 0; i < per; i++) {
        let q;
        for (let t = 0; t < 30; t++) { q = s.gen(r); if (!seen.has(q.q)) break; }
        seen.add(q.q);
        q.skill = s;
        qs.push(q);
      }
    }
    return qs;
  }

  function summarise(quiz, ok) {
    const bySkill = [];
    quiz.forEach((q, i) => {
      let row = bySkill.find((b) => b.skill === q.skill);
      if (!row) { row = { skill: q.skill, right: 0, total: 0 }; bySkill.push(row); }
      row.total++;
      if (ok[i]) row.right++;
    });
    for (const b of bySkill) b.status = b.right === b.total ? "secure" : b.right === 0 ? "focus" : "practise";
    return bySkill;
  }
  const STATUS = { secure: "Secure", practise: "Needs practice", focus: "Focus on this" };

  /* ---------- report links ---------- */
  function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = ""; bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decode(str) {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  const minutes = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m + (m === 1 ? " minute" : " minutes"); };
  const dateText = (ms) => new Date(ms).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  function reportText(topic, data, rows, link) {
    const right = data.k.split("").filter((c) => c === "1").length;
    const total = data.k.length;
    const lines = [
      `SKP Maths Tuition – ${topic.title} practice`,
      `Name: ${data.n}`,
      `Tier: ${TIERS[data.tr].name} (${TIERS[data.tr].grades})`,
      `Finished: ${dateText(data.et)} (took ${minutes(data.et - data.st)})`,
      `Score: ${right} out of ${total} (${Math.round((100 * right) / total)}%)`,
      "",
    ];
    for (const st of ["focus", "practise", "secure"]) {
      const list = rows.filter((r) => r.status === st);
      if (!list.length) continue;
      lines.push(STATUS[st] + ":");
      for (const r of list) lines.push(`- ${r.skill.name} (grade ${r.skill.grade}): ${r.right}/${r.total}`);
      lines.push("");
    }
    lines.push("Full report with every question:", link);
    return lines.join("\n");
  }

  /* ---------- student quiz page ---------- */
  function runTopic(topic) {
    const app = document.getElementById("app");
    const params = new URLSearchParams(location.search);
    const KEY = "skp-practice-" + topic.id;
    let state = null; // {n, tr, p, s, a:[], k:"", st}
    let quiz = [];

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
    const clear = () => { try { localStorage.removeItem(KEY); } catch (e) {} };

    function counts(tier) {
      return topic.skills.filter((s) => s.tiers.includes(tier)).length;
    }

    function startScreen() {
      const saved = load();
      const presetTier = (params.get("tier") || "").toUpperCase().startsWith("H") ? "H" : (params.get("tier") || "").toUpperCase().startsWith("F") ? "F" : "";
      const presetLen = params.get("length") === "quick" ? 1 : params.get("length") === "full" ? 2 : 0;
      const name = params.get("name") || (saved && saved.n) || "";
      const tier = presetTier || (saved && saved.tr) || "F";
      const per = presetLen || 2;
      app.innerHTML = `
        <a class="home-link" href="../">← All topics</a>
        <h1>${esc(topic.title)}</h1>
        <p class="lead">${topic.intro}</p>
        ${saved && saved.a && saved.a.length && !saved.et ? `
          <div class="card" id="resume">
            <h2>Carry on where you left off?</h2>
            <p>${esc(saved.n)}, you have answered ${saved.a.length} of ${buildQuiz(topic, saved.tr, saved.p, saved.s).length} questions (${TIERS[saved.tr].name}).</p>
            <div class="row"><button class="primary" id="resumeBtn">Carry on</button><button id="discardBtn">Start again</button></div>
          </div>` : ""}
        <form class="card" id="startForm">
          <label class="field">Your name
            <input type="text" id="name" autocomplete="given-name" required value="${esc(name)}" placeholder="First name">
          </label>
          <fieldset>
            <legend>Which tier?</legend>
            <div class="options">
              ${["F", "H"].map((t) => `
                <label class="option"><input type="radio" name="tier" value="${t}" ${t === tier ? "checked" : ""} ${presetTier && presetTier !== t ? "disabled" : ""}>
                  <span><strong>${TIERS[t].name}</strong><small>${TIERS[t].grades}</small></span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset>
            <legend>How long?</legend>
            <div class="options">
              <label class="option"><input type="radio" name="per" value="2" ${per === 2 ? "checked" : ""}>
                <span><strong>Full practice</strong><small id="fullInfo"></small></span></label>
              <label class="option"><input type="radio" name="per" value="1" ${per === 1 ? "checked" : ""}>
                <span><strong>Quick check</strong><small id="quickInfo"></small></span></label>
            </div>
          </fieldset>
          <p id="startWarn" class="warn" hidden></p>
          <button class="primary" type="submit">Start</button>
        </form>
        <p class="note">You'll find out after each question whether you were right, with the method. At the end you can send your results to ${TUTOR_NAME}. You can stop and come back later on this device.</p>`;

      const updateInfo = () => {
        const t = app.querySelector("input[name=tier]:checked").value;
        const n = counts(t);
        app.querySelector("#fullInfo").textContent = `${2 * n} questions, 2 on each skill`;
        app.querySelector("#quickInfo").textContent = `${n} questions, 1 on each skill`;
      };
      app.querySelectorAll("input[name=tier]").forEach((el) => el.addEventListener("change", updateInfo));
      updateInfo();

      const rb = app.querySelector("#resumeBtn");
      if (rb) {
        rb.onclick = () => { state = saved; quiz = buildQuiz(topic, state.tr, state.p, state.s); questionScreen(); };
        app.querySelector("#discardBtn").onclick = () => { clear(); app.querySelector("#resume").remove(); };
      }
      app.querySelector("#startForm").onsubmit = (e) => {
        e.preventDefault();
        const n = app.querySelector("#name").value.trim();
        if (!n) { const w = app.querySelector("#startWarn"); w.textContent = "Please type your name so your tutor knows who did it."; w.hidden = false; return; }
        state = {
          n,
          tr: app.querySelector("input[name=tier]:checked").value,
          p: Number(app.querySelector("input[name=per]:checked").value),
          s: Math.floor(Math.random() * 2 ** 31),
          a: [], k: "", st: Date.now(),
        };
        quiz = buildQuiz(topic, state.tr, state.p, state.s);
        save();
        questionScreen();
      };
    }

    function questionScreen() {
      const i = state.a.length;
      if (i >= quiz.length) return endScreen();
      const q = quiz[i];
      let choice = null;
      const inputHtml = q.type === "mc"
        ? `<div class="mc">${q.options.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join("")}</div>`
        : `<div class="answer-row">${q.prefix ? `<span class="unit">${q.prefix}</span>` : ""}
             <input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false"
               inputmode="${q.type === "num" ? "decimal" : "text"}"
               placeholder="${q.type === "ratio" ? (q.answer.length === 3 ? "e.g. 2 : 3 : 5" : "e.g. 2 : 3") : q.type === "frac" ? "e.g. 3/8" : ""}"
               aria-label="Your answer">
             ${q.suffix ? `<span class="unit">${q.suffix}</span>` : ""}</div>
           ${q.hint ? `<p class="hint">${q.hint}</p>` : ""}`;
      app.innerHTML = `
        <a class="home-link" href="../">← All topics</a>
        <div class="progress"><span>Question ${i + 1} of ${quiz.length}</span><span>${esc(state.n)} · ${TIERS[state.tr].name}</span></div>
        <div class="bar"><div style="width:${(100 * i) / quiz.length}%"></div></div>
        <div class="card">
          <span class="chip">${q.skill.name} · Grade ${q.skill.grade}</span>
          <div class="question">${q.q}</div>
          ${inputHtml}
          <p id="warn" class="warn" hidden></p>
          <button class="primary" id="checkBtn">Check answer</button>
          <div id="fb"></div>
        </div>`;
      const input = app.querySelector("#ans");
      const warn = app.querySelector("#warn");
      if (input) { input.focus(); input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doCheck(); } }); }
      app.querySelectorAll(".mc button").forEach((b) => (b.onclick = () => {
        app.querySelectorAll(".mc button").forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected"); choice = b.dataset.j;
      }));
      app.querySelector("#checkBtn").onclick = doCheck;

      function doCheck() {
        const raw = q.type === "mc" ? choice : input.value;
        const res = check(q, raw);
        if (!res.valid) { warn.textContent = res.message; warn.hidden = false; return; }
        warn.hidden = true;
        state.a.push(raw === null ? "" : String(raw));
        state.k += res.ok ? "1" : "0";
        save();
        if (input) input.disabled = true;
        app.querySelectorAll(".mc button").forEach((b) => (b.disabled = true));
        const last = state.a.length >= quiz.length;
        app.querySelector("#checkBtn").remove();
        app.querySelector("#fb").innerHTML = `
          <div class="feedback ${res.ok ? "good" : "bad"}">
            <strong class="verdict">${res.ok ? "✓ Correct, well done!" : "✗ Not quite."}</strong>
            ${res.ok ? "" : `${res.message ? `<p>${res.message}</p>` : ""}<p>The answer is <strong>${answerText(q)}</strong>.</p>`}
            <details class="method" ${res.ok ? "" : "open"}><summary>How to work it out</summary><div>${q.method}</div></details>
          </div>
          <button class="primary" id="nextBtn">${last ? "See my results" : "Next question →"}</button>`;
        const nb = app.querySelector("#nextBtn");
        nb.focus();
        nb.onclick = () => { window.scrollTo(0, 0); questionScreen(); };
      }
    }

    function endScreen() {
      if (!state.et) { state.et = Date.now(); save(); }
      const data = { v: 1, t: topic.id, n: state.n, tr: state.tr, p: state.p, s: state.s, a: state.a, k: state.k, st: state.st, et: state.et };
      const ok = state.k.split("").map((c) => c === "1");
      const rows = summarise(quiz, ok);
      const right = ok.filter(Boolean).length;
      const link = new URL("report.html", location.href).href.split("?")[0] + "#" + encode(data);
      const text = reportText(topic, data, rows, link);
      const subject = `${topic.title} practice – ${state.n}`;
      const mailto = `mailto:${TUTOR_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      const autoSend = !!RESULTS_URL;
      app.innerHTML = `
        <a class="home-link" href="../">← All topics</a>
        <h1>Well done, ${esc(state.n)}!</h1>
        <div class="card">
          <p class="muted">${esc(topic.title)} · ${TIERS[state.tr].name}</p>
          <p class="score">${right} / ${quiz.length}</p>
          <p class="muted">Time taken: ${minutes(state.et - state.st)}</p>
        </div>
        ${autoSend ? `<div class="card"><p id="sendMsg" class="note">Sending your results to ${TUTOR_NAME}…</p></div>` : ""}
        <div class="card" id="manualSend" ${autoSend ? "hidden" : ""}>
          <h2>Send your results to ${TUTOR_NAME}</h2>
          <p>This lets your tutor plan your next lessons around what you need.</p>
          <div class="actions">
            <a class="button orange" href="${mailto}">✉️ Email my results</a>
            ${navigator.share ? `<button id="shareBtn">📤 Share my results another way</button>` : ""}
            <button id="copyBtn">📋 Copy my results</button>
          </div>
          <p class="note" id="copyMsg">If the email button doesn't open an email, copy your results and paste them into a message to ${TUTOR_NAME}.</p>
        </div>
        <div class="card">
          <h2>How you did on each skill</h2>
          ${skillTable(rows)}
        </div>
        <div class="row no-print">
          <a class="button" href="${link}" target="_blank" rel="noopener">See every question again</a>
          <button id="againBtn">Practise again</button>
        </div>`;
      app.querySelector("#copyBtn").onclick = async () => {
        const msg = app.querySelector("#copyMsg");
        try { await navigator.clipboard.writeText(text); msg.innerHTML = `<span class="copied">✓ Copied. Now paste it into a message to ${TUTOR_NAME}.</span>`; }
        catch (e) { msg.textContent = "Couldn't copy automatically. Use the email button instead."; }
      };
      const sb = app.querySelector("#shareBtn");
      if (sb) sb.onclick = () => navigator.share({ title: subject, text }).catch(() => {});
      app.querySelector("#againBtn").onclick = () => { clear(); state = null; startScreen(); };

      if (autoSend) {
        const msg = app.querySelector("#sendMsg");
        const sent = () => { msg.innerHTML = `<span class="copied">✓ Your results have been sent to ${TUTOR_NAME}.</span>`; };
        const failed = () => {
          msg.innerHTML = `<span class="warn">Your results couldn't be sent automatically. Please use the email button below.</span>`;
          app.querySelector("#manualSend").hidden = false;
        };
        if (state.sent) sent();
        else {
          const payload = {
            student: state.n, topic: topic.id, topicTitle: topic.title, tier: TIERS[state.tr].name,
            length: state.p === 2 ? "Full" : "Quick", right, total: quiz.length,
            skills: rows.map((r) => ({ id: r.skill.id, name: r.skill.name, grade: r.skill.grade, right: r.right, total: r.total })),
            report: link, started: state.st, finished: state.et,
          };
          fetch(RESULTS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
            .then(() => { state.sent = 1; save(); sent(); })
            .catch(failed);
        }
      }
    }

    startScreen();
  }

  function skillTable(rows) {
    return `<table class="skills"><thead><tr><th>Skill</th><th>Grade</th><th>Score</th><th></th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td>${r.skill.name}</td><td>${r.skill.grade}</td><td class="num">${r.right} / ${r.total}</td>
        <td><span class="badge ${r.status}">${STATUS[r.status]}</span></td></tr>`).join("")}
      </tbody></table>`;
  }

  /* ---------- tutor report page ---------- */
  function showReport(topic) {
    const app = document.getElementById("app");
    let data;
    try { data = decode(location.hash.slice(1)); } catch (e) { data = null; }
    if (!data || data.t !== topic.id) {
      app.innerHTML = `<a class="home-link" href="../">← All topics</a><div class="card"><h1>Report not found</h1><p>This link doesn't contain a ${esc(topic.title)} report. Check that the whole link was copied.</p></div>`;
      return;
    }
    const quiz = buildQuiz(topic, data.tr, data.p, data.s);
    const ok = data.k.split("").map((c) => c === "1");
    const rows = summarise(quiz, ok);
    const right = ok.filter(Boolean).length;
    const focus = rows.filter((r) => r.status === "focus");
    document.title = `${data.n} – ${topic.title} report`;
    app.innerHTML = `
      <a class="home-link no-print" href="../">← All topics</a>
      <h1>${esc(data.n)}: ${esc(topic.title)}</h1>
      <div class="card">
        <p class="score">${right} / ${ok.length} <span class="muted" style="font-size:1.1rem">(${Math.round((100 * right) / ok.length)}%)</span></p>
        <p>${TIERS[data.tr].name} (${TIERS[data.tr].grades}) · ${data.p === 2 ? "Full practice" : "Quick check"}<br>
        Finished ${dateText(data.et)} · took ${minutes(data.et - data.st)}</p>
        ${focus.length ? `<p><strong>Focus next:</strong> ${focus.map((r) => `${r.skill.name} (grade ${r.skill.grade})`).join(", ")}</p>` : `<p><strong>No skills scored zero.</strong></p>`}
        <button class="no-print" onclick="window.print()">🖨️ Print or save as PDF</button>
      </div>
      <div class="card"><h2>Skills</h2>${skillTable(rows)}</div>
      <div class="card"><h2>Every question</h2>
        ${quiz.map((q, i) => `
          <div class="qreport">
            <div class="head"><span>Q${i + 1} · ${q.skill.name} (grade ${q.skill.grade})</span>
              <span class="mark ${ok[i] ? "good" : "bad"}">${ok[i] ? "✓ Correct" : "✗ Wrong"}</span></div>
            <div class="question">${q.q}</div>
            <p class="ans">Answered: <strong>${esc(studentText(q, data.a[i]))}</strong>${ok[i] ? "" : ` · Correct answer: <strong>${answerText(q)}</strong>`}</p>
            <details class="method"><summary>Method</summary><div>${q.method}</div></details>
          </div>`).join("")}
      </div>`;
  }

  window.Practice = { TUTOR_EMAIL, RESULTS_URL, TIERS, STATUS, util, check, answerText, buildQuiz, summarise, encode, decode, runTopic, showReport };
})();
