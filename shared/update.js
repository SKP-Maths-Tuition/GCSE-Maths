/* "New update" button: when a new version of the site is published, open pages (and Home Screen apps) offer to load it,
   so nobody needs a new link. The version this page was built with is the ?v= on this script; version.json (at the site's
   root) holds the latest. Checked when the page opens, every 10 minutes, and when the page comes back into view. */
(function () {
  "use strict";
  const me = document.currentScript, src = me && me.src ? new URL(me.src) : null;
  if (!src) return;
  const mine = src.searchParams.get("v") || "", feed = new URL("../version.json", src);
  let shown = false, last = 0;
  function show(v) {
    if (shown || document.getElementById("skp-update")) return;
    shown = true;
    const box = document.createElement("div");
    box.id = "skp-update"; box.setAttribute("role", "status");
    box.innerHTML = `<style>#skp-update{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;
      max-width:calc(100vw - 24px);padding:10px 14px;border-radius:16px;background:#14213d;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.3);font:600 15px/1.3 system-ui,sans-serif}
      #skp-update button{font:inherit;border:0;border-radius:999px;padding:8px 16px;cursor:pointer}#skp-update .go{background:#ef6014;color:#fff}#skp-update .later{background:transparent;color:#cfd8ea;padding:8px 6px}
      @media print{#skp-update{display:none}}</style>
      <span>✨ A new update is ready.</span><button type="button" class="go">Update now</button><button type="button" class="later">Later</button>`;
    box.querySelector(".go").onclick = () => location.reload();
    box.querySelector(".later").onclick = () => box.remove();
    document.body.appendChild(box);
  }
  async function check() {
    if (shown || !mine || Date.now() - last < 60000) return;
    last = Date.now();
    try {
      const r = await fetch(`${feed.href}?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) return;
      const v = String((await r.json()).v || "");
      // Versions are "YYYYMMDD-n": compare the date, then n.
      const n = (x) => { const [d, k] = String(x).split("-"); return Number(d) * 1000 + (Number(k) || 0); };
      if (v && n(v) > n(mine)) show(v);
    } catch (e) {}
  }
  const start = () => setTimeout(check, 4000);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
  setInterval(check, 10 * 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
})();
