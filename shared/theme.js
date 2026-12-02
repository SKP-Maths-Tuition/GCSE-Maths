/* Light / dark mode. Follows the device setting until the student chooses, then remembers their choice. */
(function () {
  "use strict";
  const KEY = "skp-theme";
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const apply = (t) => { document.documentElement.dataset.theme = t; const b = document.querySelector(".theme-toggle"); if (b) { b.textContent = t === "dark" ? "☀️ Light" : "🌙 Dark"; b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); } };
  apply(saved || (prefersDark ? "dark" : "light"));
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "theme-toggle no-print";
    b.onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); };
    document.body.appendChild(b);
    apply(document.documentElement.dataset.theme);
  });
  if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", (e) => { let s = null; try { s = localStorage.getItem(KEY); } catch (x) {} if (!s) apply(e.matches ? "dark" : "light"); });
})();
