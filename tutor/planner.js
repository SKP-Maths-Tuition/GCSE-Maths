/* Lesson planner for the tutor portal: tutoring dates for a student, and the skills to teach in each,
   based on their practice results. Uses the portal's globals (plans, results, tutorPost, esc, day, STATUS…). */
(function () {
  "use strict";
  const CAT = window.SKP_CATALOGUE || [];
  const SKILL = new Map();                  // "topic:skill" -> { key, topic, topicTitle, name, grade }
  CAT.forEach((t) => t.skills.forEach((s) => SKILL.set(`${t.id}:${s.id}`, { key: `${t.id}:${s.id}`, topic: t.id, topicTitle: t.title, name: s.name, grade: s.grade })));
  const LESSONS = (window.SKP_CONFIG || {}).LESSON_TOPICS || [];
  const today = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (d, t) => { const x = new Date(d + "T12:00:00"); return isNaN(x) ? d : x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) + (t ? ` · ${t}` : ""); };
  const addDays = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const byDate = (a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""));
  let perSession = 2, open = null, flash = "";       // flash: a message that survives the next redraw          // open: id of the session whose skill picker is showing

  // Latest result for every skill this student has practised, keyed "topic:skill".
  function picture(s) {
    const map = new Map();
    s.attempts.slice().sort((a, b) => new Date(a.finished) - new Date(b.finished)).forEach((a) => (a.skills || []).forEach((k) => {
      const key = String(k.id).includes(":") ? k.id : `${a.topic}:${k.id}`;
      map.set(key, { right: k.right, total: k.total, date: a.finished, status: status(k.right, k.total) });
    }));
    return map;
  }
  const mine = (s) => plans.filter((p) => p.studentId === s.sid).sort(byDate);
  const info = (key) => SKILL.get(key) || { key, topic: key.split(":")[0], topicTitle: "", name: key, grade: 0 };

  function chip(key, pic, removable) {
    const k = info(key), r = pic.get(key);
    const st = r ? `<span class="badge ${r.status}">${STATUS[r.status]}</span> <span class="meta">${r.right}/${r.total}</span>` : `<span class="meta">not practised</span>`;
    return `<li class="pl-skill"><div><strong>${esc(k.name)}</strong> <span class="meta">· ${esc(k.topicTitle)} · grade ${k.grade}</span><br>${st}</div>
      ${removable ? `<button type="button" class="pl-rm" data-key="${esc(key)}" aria-label="Remove ${esc(k.name)}">✕</button>` : ""}</li>`;
  }

  function sessionHtml(p, pic, next) {
    const isPast = p.date < today();
    return `<div class="pl-sess ${p.done ? "done" : ""} ${isPast && !p.done ? "past" : ""}" data-id="${esc(p.id)}">
      <div class="pl-head"><strong>${esc(fmtDate(p.date, p.time))}</strong>
        <span class="row" style="gap:6px"><label class="pl-done"><input type="checkbox" class="pl-tick" ${p.done ? "checked" : ""}> Taught</label>
        <button type="button" class="pl-del">🗑</button></span></div>
      <input type="text" class="pl-focus" maxlength="200" placeholder="Lesson focus, e.g. Sharing in a ratio and ratio problems" value="${esc(p.focus || "")}" aria-label="Lesson focus">
      ${p.skills.length ? `<ul class="pl-skills">${p.skills.map((k) => chip(k, pic, true)).join("")}</ul>` : `<p class="meta" style="margin:6px 0">No skills chosen yet. Add skills from their results or any topic, or just write the focus above.</p>`}
      <div class="row" style="gap:8px;margin:6px 0"><button type="button" class="pl-add">＋ Add skills</button>
        ${p.skills.length ? `<button type="button" class="pl-task">📌 Set follow-up practice</button>` : ""}</div>
      <textarea class="pl-notes" rows="2" placeholder="Notes for this session (resources, homework, how it went…)">${esc(p.notes || "")}</textarea>
      ${open === p.id ? pickerHtml(p, pic) : ""}
      ${next ? "" : ""}
    </div>`;
  }

  function pickerHtml(p, pic, topicId) {
    const planned = new Set(plans.filter((x) => x.studentId === p.studentId).flatMap((x) => x.skills));
    const sugg = [...pic.entries()].filter(([k, r]) => r.status !== "secure" && !planned.has(k))
      .sort((a, b) => (a[1].status === b[1].status ? 0 : a[1].status === "focus" ? -1 : 1) || info(a[0]).grade - info(b[0]).grade);
    const row = (key) => { const k = info(key), r = pic.get(key);
      return `<label class="pl-opt"><input type="checkbox" value="${esc(key)}" ${p.skills.includes(key) ? "checked disabled" : ""}>
        <span>${esc(k.name)} <span class="meta">· grade ${k.grade}${topicId ? "" : ` · ${esc(k.topicTitle)}`}</span> ${r ? `<span class="badge ${r.status}">${STATUS[r.status]}</span>` : ""}${planned.has(key) && !p.skills.includes(key) ? ` <span class="meta">(in another session)</span>` : ""}</span></label>`; };
    const t = topicId && CAT.find((x) => x.id === topicId);
    return `<div class="pl-picker">
      <h4>Suggested from their results</h4>
      ${sugg.length ? sugg.slice(0, 12).map(([k]) => row(k)).join("") : `<p class="meta">Nothing left to suggest: every weak skill is already planned, or there are no results yet.</p>`}
      <h4>Any topic</h4>
      <select class="pl-topic"><option value="">Choose a topic…</option>${CAT.map((x) => `<option value="${x.id}" ${x.id === topicId ? "selected" : ""}>${esc(x.title)}</option>`).join("")}</select>
      <div class="pl-topic-skills">${t ? t.skills.map((s) => row(`${t.id}:${s.id}`)).join("") : ""}</div>
      <div class="row" style="gap:8px;margin-top:10px"><button type="button" class="primary pl-ok">Add to this session</button><button type="button" class="pl-cancel">Cancel</button></div>
    </div>`;
  }

  function card(s) {
    if (!s.sid) return "";
    const pic = picture(s), list = mine(s), now = today();
    const upcoming = list.filter((p) => p.date >= now || !p.done), past = list.filter((p) => p.date < now && p.done);
    const weak = [...pic.values()].filter((r) => r.status !== "secure").length;
    return `<div class="card" id="planner">
      <div class="row-between"><h2 style="margin:0">🗓 Lesson planner</h2><span class="row" style="gap:6px">${list.length ? `<button type="button" id="plCopy">📋 Copy plan</button>` : ""}</span></div>
      <p class="meta">${weak ? `${weak} skill${weak === 1 ? "" : "s"} to work on from ${esc(s.name)}'s results. ` : ""}Add your tutoring dates, then choose what to teach in each session, or let it suggest a plan.</p>
      <details class="pl-adds" ${list.length ? "" : "open"}><summary><strong>＋ Add sessions</strong></summary>
        <form class="pl-form" id="plOne"><label>Date <input type="date" id="plDate" required value="${now}"></label><label>Time <input type="time" id="plTime"></label><button class="primary">Add session</button></form>
        <form class="pl-form" id="plWeekly"><label>Weekly from <input type="date" id="plWDate" required value="${now}"></label><label>Time <input type="time" id="plWTime"></label>
          <label>How many <input type="number" id="plWN" min="1" max="40" value="6" style="width:80px"></label><button>Add weekly sessions</button></form>
      </details>
      ${list.length ? `<div class="pl-suggest row" style="gap:8px;margin:10px 0"><button type="button" class="orange" id="plSuggest">✨ Suggest a plan</button>
        <label class="meta">Skills per session <select id="plPer">${[1, 2, 3, 4].map((n) => `<option ${n === perSession ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
        <p class="meta" style="margin-top:-4px">Fills the empty spaces in upcoming sessions with skills to focus on first (lowest grade first, keeping a topic together), then skills to practise. It won't change skills you've already chosen.</p>` : ""}
      <div id="plMsg" class="note">${flash}</div>
      ${upcoming.map((p, i) => sessionHtml(p, pic, upcoming[i + 1])).join("")}
      ${past.length ? `<details style="margin-top:10px"><summary class="muted">Past sessions (${past.length})</summary>${past.reverse().map((p) => sessionHtml(p, pic)).join("")}</details>` : ""}
    </div>`;
  }

  async function saveOne(p) {
    if (DEMO) return true;
    try { const r = await tutorPost("savePlan", p); if (r.ok && !p.id) p.id = r.id; return !!r.ok; } catch (e) { return false; }
  }
  function wire(root, s, rerender) {
    const box = root.querySelector("#planner"); if (!box) return;
    const msg = (t) => { flash = t; const m = box.querySelector("#plMsg"); if (m) m.innerHTML = t; };
    const after = flash; flash = ""; void after;
    const FAIL = `<span class="warn">Couldn't save to your Google Sheet. If you haven't yet, update the Google script (Deploy → New version), then try again.</span>`;
    const find = (el) => plans.find((p) => p.id === el.closest(".pl-sess").dataset.id);
    const add = async (date, time) => {
      const p = { id: DEMO ? "d" + Math.random().toString(36).slice(2) : "", studentId: s.sid, date, time: time || "", skills: [], notes: "", focus: "", done: false };
      if (!(await saveOne(p))) return false; plans.push(p); return true;
    };
    box.querySelector("#plOne").onsubmit = async (e) => {
      e.preventDefault(); const d = box.querySelector("#plDate").value; if (!d) return;
      e.submitter && (e.submitter.disabled = true);
      if (await add(d, box.querySelector("#plTime").value)) { flash = "✓ Session added. Write the lesson focus or add skills below."; rerender(); } else { msg(FAIL); if (e.submitter) e.submitter.disabled = false; }
    };
    box.querySelector("#plWeekly").onsubmit = async (e) => {
      e.preventDefault(); const d = box.querySelector("#plWDate").value, t = box.querySelector("#plWTime").value, n = Math.min(40, Math.max(1, +box.querySelector("#plWN").value || 1));
      if (!d) return; msg("Adding sessions…");
      let made = 0;
      for (let i = 0; i < n; i++) { if (!(await add(addDays(d, 7 * i), t))) break; made++; }
      flash = made === n ? `✓ ${n} sessions added. Write each lesson's focus or add skills below, or tap ✨ Suggest a plan.` : made ? `${made} of ${n} sessions added. ` + FAIL : FAIL;
      rerender();
    };
    const per = box.querySelector("#plPer"); if (per) per.onchange = () => (perSession = +per.value);
    const sg = box.querySelector("#plSuggest");
    if (sg) sg.onclick = async () => {
      const pic = picture(s), now = today(), list = mine(s);
      const slots = list.filter((p) => !p.done && p.date >= now && p.skills.length < perSession);
      if (!slots.length) return msg("Every upcoming session already has its skills. Add more sessions or remove some skills first.");
      const planned = new Set(list.flatMap((p) => p.skills));
      const rank = (r) => (r.status === "focus" ? 0 : 1);
      let cands = [...pic.entries()].filter(([k, r]) => r.status !== "secure" && !planned.has(k))
        .sort((a, b) => rank(a[1]) - rank(b[1]) || info(a[0]).grade - info(b[0]).grade || (a[1].right / a[1].total) - (b[1].right / b[1].total)).map(([k]) => k);
      if (!cands.length) return msg(pic.size ? "All their weaker skills are already planned. 🎉" : `No results yet. Ask ${esc(s.name)} to do some practice first, or choose skills yourself.`);
      // Keep skills from the same topic together, in priority order.
      // Skills to focus on come first, then skills to practise; within each, skills from the same topic stay together.
      const order = [];
      [0, 1].forEach((rk) => {
        const group = cands.filter((k) => rank(pic.get(k)) === rk), seen = new Set();
        group.forEach((k) => { const t = info(k).topic; if (seen.has(t)) return; seen.add(t); group.filter((x) => info(x).topic === t).forEach((x) => order.push(x)); });
      });
      let used = 0, changed = 0;
      for (const p of slots) {
        while (p.skills.length < perSession && used < order.length) { p.skills.push(order[used++]); }
        if (await saveOne(p)) changed++;
        if (used >= order.length) break;
      }
      rerender(); const m2 = document.querySelector("#plMsg"); if (m2) m2.innerHTML = `✓ Planned ${used} skill${used === 1 ? "" : "s"} across ${changed} session${changed === 1 ? "" : "s"}.${used < order.length ? ` ${order.length - used} more to plan when you add sessions.` : ""}`;
    };
    const cp = box.querySelector("#plCopy");
    if (cp) cp.onclick = async () => {
      const pic = picture(s);
      const text = `Lesson plan for ${s.name}\n\n` + mine(s).map((p) => `${fmtDate(p.date, p.time)}${p.done ? " (taught)" : ""}\n` +
        (p.focus ? `  Focus: ${p.focus}\n` : "") + (p.skills.length ? p.skills.map((k) => { const i = info(k), r = pic.get(k); return `  • ${i.name} (${i.topicTitle}, grade ${i.grade})${r ? ` – last ${r.right}/${r.total}` : ""}`; }).join("\n") : (p.focus ? "" : "  • (to plan)")) +
        (p.notes ? `\n  Notes: ${p.notes}` : "")).join("\n\n");
      try { await navigator.clipboard.writeText(text); cp.textContent = "✓ Copied"; } catch (e) { cp.textContent = "Couldn't copy"; }
    };
    box.querySelectorAll(".pl-tick").forEach((c) => (c.onchange = async () => { const p = find(c); p.done = c.checked; await saveOne(p); rerender(); }));
    box.querySelectorAll(".pl-del").forEach((b) => (b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; b.classList.add("orange"); return; }
      const p = find(b); if (!DEMO) await tutorPost("deletePlan", { id: p.id }); plans.splice(plans.indexOf(p), 1); rerender();
    }));
    box.querySelectorAll(".pl-rm").forEach((b) => (b.onclick = async () => { const p = find(b); p.skills = p.skills.filter((k) => k !== b.dataset.key); await saveOne(p); rerender(); }));
    box.querySelectorAll(".pl-focus").forEach((t) => {
      let timer = null;
      const go = async () => { clearTimeout(timer); const p = find(t); if ((p.focus || "") === t.value) return; p.focus = t.value; t.classList.add("saving"); const ok = await saveOne(p); t.classList.remove("saving"); if (!ok) msg(FAIL); };
      t.oninput = () => { clearTimeout(timer); timer = setTimeout(go, 1200); }; t.onblur = go;
    });
    box.querySelectorAll(".pl-notes").forEach((t) => {
      let timer = null;
      const go = async () => { clearTimeout(timer); const p = find(t); if (p.notes === t.value) return; p.notes = t.value; t.classList.add("saving"); await saveOne(p); t.classList.remove("saving"); };
      t.oninput = () => { clearTimeout(timer); timer = setTimeout(go, 1200); }; t.onblur = go;
    });
    box.querySelectorAll(".pl-add").forEach((b) => (b.onclick = () => { open = find(b).id; rerender(); }));
    box.querySelectorAll(".pl-picker").forEach((pk) => {
      const p = find(pk), pic = picture(s);
      pk.querySelector(".pl-topic").onchange = (e) => {
        const ticked = [...pk.querySelectorAll("input:checked:not(:disabled)")].map((x) => x.value);
        const tmp = document.createElement("div"); tmp.innerHTML = pickerHtml(p, pic, e.target.value);
        pk.querySelector(".pl-topic-skills").innerHTML = tmp.querySelector(".pl-topic-skills").innerHTML;
        pk.querySelectorAll("input[type=checkbox]").forEach((x) => { if (ticked.includes(x.value)) x.checked = true; });
      };
      pk.querySelector(".pl-cancel").onclick = () => { open = null; rerender(); };
      pk.querySelector(".pl-ok").onclick = async () => {
        const add = [...new Set([...pk.querySelectorAll("input:checked:not(:disabled)")].map((x) => x.value))].filter((k) => !p.skills.includes(k));
        p.skills = p.skills.concat(add); open = null; await saveOne(p); rerender();
      };
    });
    box.querySelectorAll(".pl-task").forEach((b) => (b.onclick = async () => {
      const p = find(b), list = mine(s), next = list.find((x) => byDate(x, p) > 0);
      const topics = [...new Set(p.skills.map((k) => info(k).topic))];
      if (DEMO) { b.textContent = "Not available with example data"; return; }
      b.disabled = true; b.textContent = "Setting…";
      for (const t of topics) {
        const grades = p.skills.filter((k) => info(k).topic === t).map((k) => info(k).grade), set = (window.SKP_SETS || []).find((x) => x.id === t);
        await tutorPost("setTask", { studentId: s.sid, set: t, setTitle: set ? set.title : t, title: `After our lesson: ${info(p.skills.find((k) => info(k).topic === t)).topicTitle}`,
          tier: Math.max(...grades) <= 5 ? "foundation" : "higher", length: "quick", due: next ? next.date : addDays(p.date, 7), note: "Practise what we covered: " + p.skills.filter((k) => info(k).topic === t).map((k) => info(k).name).join(", ") });
      }
      await load(getKey()); render();
      const m = document.querySelector("#plMsg"); if (m) m.innerHTML = `✓ Set ${topics.length} practice task${topics.length === 1 ? "" : "s"} on ${esc(s.name)}'s page${next ? `, due ${esc(fmtDate(next.date))}` : ""}.`;
    }));
  }
  window.Planner = { card, wire };
})();
