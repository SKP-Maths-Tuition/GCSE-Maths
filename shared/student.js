/* SKP Maths Tuition – the signed-in student (set on their private page, me/?s=…).
 * Stored on this device only: localStorage if they ticked "Remember me", otherwise sessionStorage (until the browser closes).
 */
(function () {
  "use strict";
  const KEY = "skp-student";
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
    async signOut() { const s = Student.get(); Student.clear(); if (s) { try { await Student.api("logout", { studentId: s.sid, token: s.token }); } catch (e) {} } },
  };
  window.Student = Student;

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
