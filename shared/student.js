/* SKP Maths Tuition – the signed-in student (set on their private page, me/?s=…).
 * Stored on this device only: localStorage if they ticked "Remember me", otherwise sessionStorage (until the browser closes).
 */
(function () {
  "use strict";
  const KEY = "skp-student", UNSENT = "skp-unsent-results";
  let flushing = false;
  const CONFIG = window.SKP_CONFIG || {};
  const ROOT = new URL("../", document.currentScript ? document.currentScript.src : location.href).href; // site root
  const read = (store) => { try { return JSON.parse(store.getItem(KEY) || "null"); } catch (e) { return null; } };
  const Student = {
    ROOT,
    get() { return read(window.localStorage) || read(window.sessionStorage); },
    set(s, remember) { try { (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s)); (remember ? sessionStorage : localStorage).removeItem(KEY); } catch (e) {} },
    clear() { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {} },
    pageUrl(s) { return `${ROOT}me/?s=${encodeURIComponent(s.sid)}`; },
    async api(action, data) {
      if (!CONFIG.RESULTS_URL) throw new Error("not-connected");
      const res = await fetch(CONFIG.RESULTS_URL, { method: "POST", body: JSON.stringify({ action, ...data }) });
      return res.json();
    },
    // Send finished results. If they can't be sent (no internet, or the script had a problem), they're kept on this
    // device and sent automatically next time the site opens. Resolves true when the sheet has them.
    async sendResult(payload) {
      if (!CONFIG.RESULTS_URL) return false;
      try {
        const res = await fetch(CONFIG.RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        const d = await res.json();
        if (d && d.ok) return true;
        Student.queue(payload, (d && d.error) || "not saved");
      } catch (e) { Student.queue(payload, String(e && e.message || e)); }
      return false;
    },
    queue(payload, why) {
      const list = Student.unsent();
      if (list.some((x) => x.p.report === payload.report && x.p.finished === payload.finished)) return;
      list.push({ p: payload, why: String(why).slice(0, 200), at: Date.now() });
      // Keep the results even if the working-out pictures don't fit in the device's storage.
      for (const keep of [list, list.map((x) => ({ ...x, p: { ...x.p, working: undefined } }))]) {
        try { localStorage.setItem(UNSENT, JSON.stringify(keep.slice(-20))); return; } catch (e) {}
      }
    },
    unsent() { try { return JSON.parse(localStorage.getItem(UNSENT) || "[]"); } catch (e) { return []; } },
    // Try again to send any results kept on this device.
    async flush() {
      const list = Student.unsent();
      if (!list.length || !CONFIG.RESULTS_URL || flushing) return 0;
      flushing = true; let sent = 0; const left = [];
      for (const x of list) {
        try {
          const res = await fetch(CONFIG.RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(x.p) });
          const d = await res.json();
          if (d && d.ok) { sent++; continue; }
          x.why = (d && d.error) || "not saved";
        } catch (e) { x.why = String(e && e.message || e); }
        left.push(x);
      }
      try { left.length ? localStorage.setItem(UNSENT, JSON.stringify(left)) : localStorage.removeItem(UNSENT); } catch (e) {}
      flushing = false;
      if (sent) document.dispatchEvent(new CustomEvent("skp-results-sent", { detail: { sent, left: left.length } }));
      return sent;
    },
    async signOut() { const s = Student.get(); Student.clear(); if (s) { try { await Student.api("logout", { studentId: s.sid, token: s.token }); } catch (e) {} } },
  };
  window.Student = Student;
  // Results kept on this device go off when the site next opens, or when the internet comes back.
  setTimeout(() => Student.flush(), 2500);
  window.addEventListener("online", () => Student.flush());

  // A small "signed in" bar on every page except the student's own page.
  document.addEventListener("DOMContentLoaded", () => {
    const s = Student.get();
    if (!s || document.body.dataset.page === "me") return;
    const bar = document.createElement("div");
    bar.className = "student-bar no-print";
    bar.innerHTML = `👋 Signed in as <strong></strong> · <a href="${Student.pageUrl(s)}">My page</a> · <button type="button" class="linkish">Sign out</button>`;
    bar.querySelector("strong").textContent = s.name;
    bar.querySelector("button").onclick = async () => { await Student.signOut(); location.reload(); };
    document.body.insertBefore(bar, document.body.firstChild);
  });
})();
