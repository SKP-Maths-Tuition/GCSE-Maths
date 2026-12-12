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

/* SKP explainer videos: the tutor's video link for a skill ("topic:skill"), from the Google Sheet's Videos tab.
   SKPVideos.get() → Promise<Map key → url> (kept on the device for 20 minutes); SKPVideos.open(key, title) plays it in a window.
   YouTube and Google Drive links play on the page; any other link opens in a new tab. */
(function () {
  "use strict";
  const CONFIG = window.SKP_CONFIG || {}, KEY = "skp-videos", AGE = 20 * 60 * 1000;
  let pending = null;
  const cached = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
  function get(force) {
    const c = cached();
    if (!force && c && Date.now() - c.at < AGE) return Promise.resolve(new Map(c.list.map((v) => [v.key, v.url])));
    if (!CONFIG.RESULTS_URL) return Promise.resolve(new Map());
    if (!pending) pending = fetch(CONFIG.RESULTS_URL + (CONFIG.RESULTS_URL.includes("?") ? "&" : "?") + "videos=1").then((r) => r.json()).then((d) => {
      const list = (d && d.videos) || []; try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list })); } catch (e) {}
      return new Map(list.map((v) => [v.key, v.url]));
    }).catch(() => new Map(c ? c.list.map((v) => [v.key, v.url]) : [])).finally(() => { pending = null; });
    return pending;
  }
  // A link the page can play: YouTube (any form) or Google Drive; otherwise null.
  function embedUrl(url) {
    try {
      const u = new URL(url), h = u.hostname.replace(/^www\.|^m\./, "");
      let id = "";
      if (h === "youtu.be") id = u.pathname.slice(1);
      else if (/(^|\.)youtube(-nocookie)?\.com$/.test(h)) id = u.searchParams.get("v") || (/^\/(?:shorts|embed|live)\/([\w-]+)/.exec(u.pathname) || [])[1] || "";
      if (/^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
      const drive = h === "drive.google.com" && /\/file\/d\/([\w-]+)/.exec(u.pathname);
      if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
    } catch (e) {}
    return null;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  async function open(key, title) {
    const url = (await get()).get(key); if (!url) return false;
    const src = embedUrl(url);
    if (!src) { window.open(url, "_blank", "noopener"); return true; }
    const wrap = document.createElement("div");
    wrap.className = "skp-video no-print"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-label", "Explainer video");
    wrap.innerHTML = `<div class="skp-video-box"><div class="skp-video-head"><strong>🎬 ${esc(title || "Explainer video")}</strong><button type="button" aria-label="Close the video">✕ Close</button></div>
      <div class="skp-video-frame"><iframe src="${esc(src)}" title="${esc(title || "Explainer video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div></div>`;
    const shut = () => { wrap.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") shut(); };
    wrap.querySelector("button").onclick = shut; wrap.onclick = (e) => { if (e.target === wrap) shut(); };
    document.addEventListener("keydown", onKey);
    document.body.appendChild(wrap);
    return true;
  }
  if (!document.getElementById("skp-video-css")) {
    const st = document.createElement("style"); st.id = "skp-video-css";
    st.textContent = `.skp-video { position: fixed; inset: 0; z-index: 50; background: rgba(10,20,45,.75); display: flex; align-items: center; justify-content: center; padding: 14px; }
      .skp-video-box { width: min(960px, 100%); background: #fff; border-radius: 16px; overflow: hidden; box-shadow: 0 12px 40px rgba(0,0,0,.4); }
      .skp-video-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 14px; background: #014d9d; color: #fff; }
      .skp-video-head button { font: inherit; font-weight: 700; background: #fff; color: #014d9d; border: 0; border-radius: 999px; padding: 6px 14px; cursor: pointer; }
      .skp-video-frame { position: relative; padding-top: 56.25%; background: #000; } .skp-video-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
      .video-btn { font-weight: 700; }`;
    document.head.appendChild(st);
  }
  window.SKPVideos = { get, open, embedUrl };
})();
