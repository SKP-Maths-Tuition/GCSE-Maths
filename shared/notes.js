/* Whiteboard notes viewer: shows the pages full screen, with Save as PDF. Used by the student page and the tutor portal. */
(function () {
  "use strict";
  const css = `
  .nv { position: fixed; inset: 0; z-index: 5000; background: #0e1a36; display: flex; flex-direction: column; }
  .nv-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; padding: 10px 14px; padding-top: max(10px, env(safe-area-inset-top)); color: #fff; }
  .nv-bar h2 { color: #fff; margin: 0; font-size: 1.1rem; }
  .nv-bar .meta { color: #c9d3ea; font-size: .9rem; }
  .nv-bar button { font: inherit; font-size: 15px; border-radius: 999px; padding: 8px 16px; border: 2px solid #fff; background: transparent; color: #fff; cursor: pointer; font-weight: 700; }
  .nv-bar button.solid { background: #fff; color: #014d9d; }
  .nv-pages { flex: 1; overflow: auto; padding: 8px 14px 40px; -webkit-overflow-scrolling: touch; }
  .nv-pages img { display: block; width: 100%; max-width: 1100px; margin: 0 auto 16px; background: #fff; border-radius: 6px; box-shadow: 0 4px 20px rgba(0,0,0,.35); }
  .nv-msg { color: #fff; text-align: center; margin-top: 30vh; font-size: 1.1rem; }
  #nv-print { display: none; }
  @media print {
    body.nv-printing > *:not(#nv-print) { display: none !important; }
    body.nv-printing #nv-print { display: block !important; }
    #nv-print h1 { font: 700 18px Verdana, sans-serif; color: #014d9d; margin: 0 0 8px; }
    #nv-print img { display: block; width: 100%; page-break-after: always; break-after: page; margin-bottom: 8px; }
    #nv-print img:last-child { page-break-after: auto; break-after: auto; }
  }`;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const day = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); };
  let el = null, keyHandler = null;
  function close() { if (el) el.remove(); el = null; document.body.style.overflow = ""; if (keyHandler) document.removeEventListener("keydown", keyHandler); }
  function shell(title, created) {
    if (!document.getElementById("nv-style")) { const s = document.createElement("style"); s.id = "nv-style"; s.textContent = css; document.head.appendChild(s); }
    close();
    el = document.createElement("div"); el.className = "nv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", title);
    el.innerHTML = `<div class="nv-bar"><div><h2>📝 ${esc(title)}</h2><div class="meta">${esc(day(created))}</div></div>
      <div><button type="button" class="solid nv-pdf" disabled>📄 Save as PDF</button> <button type="button" class="nv-close">✕ Close</button></div></div>
      <div class="nv-pages"><p class="nv-msg">Loading the pages…</p></div>`;
    document.body.appendChild(el); document.body.style.overflow = "hidden";
    el.querySelector(".nv-close").onclick = close;
    keyHandler = (e) => { if (e.key === "Escape") close(); }; document.addEventListener("keydown", keyHandler);
    return el;
  }
  // load: async () => ({ ok, pages: [dataURL], title, created })
  async function open(title, created, load) {
    const box = shell(title, created);
    let d;
    try { d = await load(); } catch (e) { d = { ok: false }; }
    if (box !== el) return;
    const pagesEl = box.querySelector(".nv-pages");
    if (!d || !d.ok || !d.pages || !d.pages.length) { pagesEl.innerHTML = `<p class="nv-msg">Sorry, these notes couldn't be opened. Check your internet connection and try again.</p>`; return; }
    pagesEl.innerHTML = d.pages.map((src, i) => `<img src="${src}" alt="Page ${i + 1} of ${d.pages.length}">`).join("");
    const pdf = box.querySelector(".nv-pdf"); pdf.disabled = false;
    pdf.onclick = () => {
      let p = document.getElementById("nv-print");
      if (!p) { p = document.createElement("div"); p.id = "nv-print"; document.body.appendChild(p); }
      p.innerHTML = `<h1>${esc(title)}${created ? " · " + esc(day(created)) : ""}</h1>` + d.pages.map((src) => `<img src="${src}" alt="">`).join("");
      document.body.classList.add("nv-printing");
      const old = document.title; document.title = title;
      const done = () => { document.body.classList.remove("nv-printing"); document.title = old; window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done);
      setTimeout(() => window.print(), 200);
    };
  }
  window.NoteViewer = { open, close };
})();
