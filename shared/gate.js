/* SKP Maths Tuition – only signed-in students (or the tutor, on their own device) can use the practice pages.
 * Anyone else is sent to the sign-in page, then brought back here after signing in.
 * Note: this is a lock on the website, not on the files themselves (the site is hosted publicly on GitHub Pages).
 */
(function () {
  "use strict";
  var ROOT = new URL("../", document.currentScript.src).href;
  var KEY = "skp-student";
  function read(store) { try { return JSON.parse(store.getItem(KEY) || "null"); } catch (e) { return null; } }
  function student() { return read(window.localStorage) || read(window.sessionStorage); }
  var tutor = false; try { tutor = !!localStorage.getItem("skp-tutor-password"); } catch (e) {}
  var here = location.pathname + location.search + location.hash;
  function toSignIn() {
    document.documentElement.style.display = "none";
    location.replace(ROOT + "me/?next=" + encodeURIComponent(here));
  }
  var s = student();
  if (!s && !tutor) return toSignIn();
  // Signed in with a temporary password or PIN: choose your own first.
  if (s && s.mustChange && !tutor) { document.documentElement.style.display = "none"; location.replace(ROOT + "me/?s=" + encodeURIComponent(s.sid)); return; }
  // Every so often, check the sign-in is still valid (e.g. the tutor reset the PIN or removed the student).
  if (s && !tutor) window.addEventListener("load", function () {
    var cfg = window.SKP_CONFIG || {}; if (!cfg.RESULTS_URL) return;
    var last = 0; try { last = Number(sessionStorage.getItem("skp-gate-checked") || 0); } catch (e) {}
    if (Date.now() - last < 10 * 60 * 1000) return;
    fetch(cfg.RESULTS_URL, { method: "POST", body: JSON.stringify({ action: "check", studentId: s.sid, token: s.token }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok) { try { sessionStorage.setItem("skp-gate-checked", String(Date.now())); } catch (e) {} return; }
        if (d && d.error === "signed-out") { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {} toSignIn(); }
      })
      .catch(function () {});
  });
})();
