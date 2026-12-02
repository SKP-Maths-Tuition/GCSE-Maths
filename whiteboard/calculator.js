/* Scientific calculator for the whiteboard (degrees, like a GCSE calculator).
   The sum is kept as a list of keys so DEL removes a whole key (e.g. "sin("). */
(function () {
  "use strict";
  const RAD = Math.PI / 180;
  const FUNCS = {
    "sin(": (x) => Math.sin(x * RAD), "cos(": (x) => Math.cos(x * RAD), "tan(": (x) => { if (Math.abs(((x % 180) + 180) % 180 - 90) < 1e-12) throw new Error("math"); return Math.tan(x * RAD); },
    "sin⁻¹(": (x) => { if (Math.abs(x) > 1 + 1e-12) throw new Error("math"); return Math.asin(Math.max(-1, Math.min(1, x))) / RAD; },
    "cos⁻¹(": (x) => { if (Math.abs(x) > 1 + 1e-12) throw new Error("math"); return Math.acos(Math.max(-1, Math.min(1, x))) / RAD; },
    "tan⁻¹(": (x) => Math.atan(x) / RAD,
    "√(": (x) => { if (x < 0) throw new Error("math"); return Math.sqrt(x); },
    "∛(": (x) => Math.cbrt(x),
  };
  const clean = (x) => { if (!isFinite(x)) throw new Error("math"); if (Math.abs(x) < 1e-13) return 0; return Number(x.toPrecision(13)); };

  // tokens: array of key strings. Returns a number or throws Error("syntax"/"math").
  function evaluate(tokens, ans) {
    // Join digits and points into numbers.
    const t = [];
    for (const k of tokens) {
      if (/^[0-9.]$/.test(k) && t.length && t[t.length - 1].num != null) t[t.length - 1].num += k;
      else if (/^[0-9.]$/.test(k)) t.push({ num: k });
      else t.push({ k });
    }
    let i = 0;
    const peek = () => t[i], is = (k) => t[i] && t[i].k === k;
    const startsPrimary = (x) => x && (x.num != null || x.k === "(" || x.k === "π" || x.k === "Ans" || FUNCS[x.k]);
    function primary() {
      const x = t[i];
      if (!x) throw new Error("syntax");
      if (x.num != null) { i++; if (!/^(\d+\.?\d*|\.\d+)$/.test(x.num)) throw new Error("syntax"); return parseFloat(x.num); }
      if (x.k === "π") { i++; return Math.PI; }
      if (x.k === "Ans") { i++; return ans || 0; }
      if (x.k === "(" || FUNCS[x.k]) {
        i++; const v = expr();
        if (is(")")) i++; else if (i < t.length) throw new Error("syntax");     // a missing ")" at the end is fine
        return x.k === "(" ? v : clean(FUNCS[x.k](v));
      }
      throw new Error("syntax");
    }
    function postfix() {
      let v = primary();
      for (;;) {
        if (is("²")) { i++; v = v * v; }
        else if (is("³")) { i++; v = v * v * v; }
        else if (is("⁻¹")) { i++; if (v === 0) throw new Error("math"); v = 1 / v; }
        else if (is("×10^")) { i++; v = v * Math.pow(10, unary()); }
        else return v;
      }
    }
    function power() { const b = postfix(); if (is("^")) { i++; const e = unary(); const r = Math.pow(b, e); if (isNaN(r)) throw new Error("math"); return r; } return b; }
    function unary() { if (is("−")) { i++; return -unary(); } if (is("+")) { i++; return unary(); } return power(); }
    function term() {
      let v = unary();
      for (;;) {
        if (is("×")) { i++; v *= unary(); }
        else if (is("÷")) { i++; const d = unary(); if (d === 0) throw new Error("math"); v /= d; }
        else if (startsPrimary(peek())) v *= unary();          // 2π, 3(4), 2sin(30)
        else return v;
      }
    }
    function expr() { let v = term(); for (;;) { if (is("+")) { i++; v += term(); } else if (is("−")) { i++; v -= term(); } else return v; } }
    if (!t.length) throw new Error("syntax");
    const v = expr();
    if (i < t.length) throw new Error("syntax");
    return clean(v);
  }

  const MINUS = "−";
  function show(x) {
    if (x === 0) return "0";
    const a = Math.abs(x);
    if (a >= 1e10 || a < 1e-9) { const [m, e] = x.toExponential(8).split("e"); return `${Number(m)}×10^${Number(e)}`.replace(/-/g, MINUS); }
    return String(Number(x.toPrecision(10))).replace(/-/g, MINUS);
  }
  // Fraction if the answer is a "nice" rational number, else null.
  function fraction(x) {
    if (!isFinite(x) || Number.isInteger(x) || Math.abs(x) > 1e9) return null;
    let h0 = 1, h1 = 0, k0 = 0, k1 = 1, y = Math.abs(x);
    for (let n = 0; n < 30; n++) {
      const a = Math.floor(y), h = a * h0 + h1, k = a * k0 + k1;
      if (k > 10000) break;
      h1 = h0; h0 = h; k1 = k0; k0 = k;
      if (Math.abs(Math.abs(x) - h / k) < 1e-12 * Math.max(1, Math.abs(x))) return (x < 0 ? MINUS : "") + h + "/" + k;
      y = 1 / (y - a); if (!isFinite(y)) break;
    }
    return null;
  }

  const api = { evaluate, show, fraction };
  if (typeof module !== "undefined") module.exports = api;
  if (typeof window === "undefined") return;

  /* ---------- the calculator panel ---------- */
  const KEYS = [
    ["sin(", "sin"], ["cos(", "cos"], ["tan(", "tan"], ["√(", "√"], ["²", "x²"],
    ["sin⁻¹(", "sin⁻¹"], ["cos⁻¹(", "cos⁻¹"], ["tan⁻¹(", "tan⁻¹"], ["∛(", "∛"], ["^", "xʸ"],
    ["(", "("], [")", ")"], ["π", "π"], ["×10^", "×10ˣ"], ["⁻¹", "x⁻¹"],
    ["7"], ["8"], ["9"], ["DEL", "DEL", "fn"], ["AC", "AC", "fn"],
    ["4"], ["5"], ["6"], ["×", "×", "op"], ["÷", "÷", "op"],
    ["1"], ["2"], ["3"], ["+", "+", "op"], ["−", "−", "op"],
    ["0"], ["."], ["Ans", "Ans"], ["SD", "S⇔D", "fn"], ["=", "=", "eq"],
  ];
  const css = `
  .calc { position: fixed; z-index: 20; width: 300px; background: #1d2445; border-radius: 18px; box-shadow: 0 10px 34px rgba(0,0,0,.35); padding: 10px; color: #fff; font-family: Verdana, system-ui, sans-serif; touch-action: none; }
  .calc-head { display: flex; justify-content: space-between; align-items: center; padding: 2px 4px 8px; cursor: grab; font-size: 14px; font-weight: 700; }
  .calc-head button { background: none; border: 0; color: #fff; font-size: 18px; cursor: pointer; padding: 2px 8px; }
  .calc-screen { background: #dfe8d2; color: #1b2a12; border-radius: 10px; padding: 6px 10px; margin-bottom: 10px; min-height: 74px; font-family: "Courier New", ui-monospace, monospace; }
  .calc-expr { font-size: 17px; text-align: left; white-space: nowrap; overflow-x: auto; min-height: 24px; }
  .calc-res { font-size: 26px; text-align: right; font-weight: 700; min-height: 34px; white-space: nowrap; overflow-x: auto; }
  .calc-mode { font-size: 10px; opacity: .7; }
  .calc-keys { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
  .calc-keys button { font: 600 15px Verdana, system-ui, sans-serif; height: 40px; border-radius: 10px; border: 0; background: #3b4670; color: #fff; cursor: pointer; padding: 0; touch-action: manipulation; }
  .calc-keys button.num { background: #f4f1ea; color: #1d2445; font-size: 18px; }
  .calc-keys button.op { background: #c9d6ef; color: #1d2445; font-size: 19px; }
  .calc-keys button.fn { background: #ef6014; }
  .calc-keys button.eq { background: #1183c4; font-size: 20px; }
  .calc-keys button:active { filter: brightness(1.2); }`;
  let el = null, tokens = [], ans = 0, result = "", lastAns = null, justDone = false, asFrac = false;
  function render() {
    el.querySelector(".calc-expr").textContent = tokens.join("") || "";
    el.querySelector(".calc-res").textContent = result;
  }
  function press(k) {
    if (k === "AC") { tokens = []; result = ""; justDone = false; asFrac = false; return render(); }
    if (k === "DEL") { if (justDone) { justDone = false; result = ""; } tokens.pop(); return render(); }
    if (k === "SD") { if (lastAns == null) return; asFrac = !asFrac; const f = fraction(lastAns); result = asFrac && f ? f : show(lastAns); if (!f) asFrac = false; return render(); }
    if (k === "=") {
      if (!tokens.length) return;
      try { const v = evaluate(tokens, ans); ans = v; lastAns = v; asFrac = false; result = show(v); }
      catch (e) { result = e.message === "math" ? "Maths ERROR" : "Syntax ERROR"; lastAns = null; }
      justDone = true; return render();
    }
    if (justDone) {
      // After "=", an operator carries on from the answer; anything else starts a new sum.
      tokens = ["+", "−", "×", "÷", "^", "²", "³", "⁻¹"].includes(k) && lastAns != null ? ["Ans"] : [];
      justDone = false; result = "";
    }
    tokens.push(k); render();
  }
  function open() {
    if (el) { el.hidden = false; return; }
    if (!document.getElementById("calc-style")) { const s = document.createElement("style"); s.id = "calc-style"; s.textContent = css; document.head.appendChild(s); }
    el = document.createElement("div"); el.className = "calc"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Calculator");
    el.innerHTML = `<div class="calc-head"><span>🧮 Calculator</span><button type="button" aria-label="Close calculator">✕</button></div>
      <div class="calc-screen"><div class="calc-mode">DEG</div><div class="calc-expr"></div><div class="calc-res"></div></div>
      <div class="calc-keys">${KEYS.map(([k, label, cls]) => `<button type="button" data-k="${k}" class="${cls || (/^[0-9.]$/.test(k) ? "num" : "")}">${label || k}</button>`).join("")}</div>`;
    document.body.appendChild(el);
    el.style.left = Math.max(8, window.innerWidth - 320) + "px"; el.style.top = "110px";
    el.querySelector(".calc-keys").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) press(b.dataset.k); });
    el.querySelector(".calc-head button").onclick = close;
    // Drag by the top bar (works with a finger or the Pencil).
    const head = el.querySelector(".calc-head");
    head.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      try { head.setPointerCapture(e.pointerId); } catch (x) {}
      const move = (ev) => { el.style.left = Math.min(window.innerWidth - 60, Math.max(-200, ev.clientX - dx)) + "px"; el.style.top = Math.min(window.innerHeight - 50, Math.max(0, ev.clientY - dy)) + "px"; };
      const up = () => { head.removeEventListener("pointermove", move); head.removeEventListener("pointerup", up); head.removeEventListener("pointercancel", up); };
      head.addEventListener("pointermove", move); head.addEventListener("pointerup", up); head.addEventListener("pointercancel", up);
    });
    render();
  }
  function close() { if (el) el.hidden = true; if (api.onclose) api.onclose(); }
  const isOpen = () => !!el && !el.hidden;
  // Keyboard on a Mac.
  document.addEventListener("keydown", (e) => {
    if (!isOpen() || e.metaKey || e.ctrlKey || e.altKey || (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) return;
    const map = { "+": "+", "-": "−", "*": "×", "x": "×", "/": "÷", "^": "^", "(": "(", ")": ")", ".": ".", Enter: "=", "=": "=", Backspace: "DEL", Escape: "AC", p: "π" };
    const k = /^[0-9]$/.test(e.key) ? e.key : map[e.key];
    if (k) { e.preventDefault(); press(k); }
  });
  Object.assign(api, { open, close, isOpen, press });
  window.WBCalc = api;
})();
