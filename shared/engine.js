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
  // ?preview (from the tutor portal's 👁 Preview): the page as students see it, but nothing is saved or sent.
  const PREVIEW = new URLSearchParams(location.search).has("preview");
  const TUTOR_NAME = "your tutor";

  const TIERS = {
    F: { name: "Foundation", grades: "grades 1–5" },
    H: { name: "Higher", grades: "grades 3–9" },
    G: { name: "Mixed topics", grades: "grade band" },
  };
  const LENGTHS = { 1: "Quick check", 3: "Standard", 4: "Long", 2: "Full practice" };
  const SET_SIZE = { 1: 15, 3: 30, 4: 50 };
  const DISCLAIMER = `<strong>Please note:</strong> these are <strong>skills-focused</strong> practice questions that check one skill at a time. They do <strong>not</strong> reflect a typical GCSE exam paper, which mixes skills together and includes multi-step problems, worded questions and marks for showing your method and reasoning.`;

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
  // Exact display (up to 10 significant figures), e.g. 0.0046 or 35,000.
  const nfmt = (n) => (+(+n).toPrecision(10)).toLocaleString("en-GB", { maximumFractionDigits: 10 });
  // Money / currency: whole amounts show no pence, others always show 2 d.p.
  const cur = (sym, n) => {
    const x = round2(n);
    const whole = Number.isInteger(x);
    return sym + x.toLocaleString("en-GB", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  };
  const money = (n) => cur("£", n);
  const simplify = (arr) => { const g = gcdAll(arr); return arr.map((x) => x / g); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Algebra display helpers. poly([3, -2, 5]) → "3x² − 2x + 5"; poly([1, 4], "y") → "y + 4"
  const MINUS = "−";
  const neg = (n) => (n < 0 ? MINUS + fmt(-n) : fmt(n));
  const POW = ["", "", "²", "³", "⁴"];
  function poly(coefs, v = "x") {
    const deg = coefs.length - 1; let out = "";
    coefs.forEach((c, i) => {
      if (!c) return;
      const p = deg - i, a = Math.abs(c);
      const body = p === 0 ? fmt(a) : (a === 1 ? "" : fmt(a)) + v + POW[p];
      out += out ? (c < 0 ? ` ${MINUS} ` : " + ") + body : (c < 0 ? MINUS : "") + body;
    });
    return out || "0";
  }
  // Sum of terms like [[3,"x"],[-2,"y"],[5,""]] → "3x − 2y + 5"
  function terms(list) {
    let out = "";
    for (const [c, v] of list) {
      if (!c) continue;
      const a = Math.abs(c), body = v ? (a === 1 ? "" : fmt(a)) + v : fmt(a);
      out += out ? (c < 0 ? ` ${MINUS} ` : " + ") + body : (c < 0 ? MINUS : "") + body;
    }
    return out || "0";
  }
  const br = (a, b, v = "x") => `(${poly([a, b], v)})`; // (ax + b)
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nz = (r, a, b) => { let x; do { x = ri(r, a, b); } while (x === 0); return x; };
  // Multiple choice from a correct answer and distractors (deduplicated, shuffled).
  function mc(r, correct, wrong, extra = {}) {
    const opts = [correct]; for (const w of wrong) if (!opts.includes(w)) opts.push(w);
    const sh = shuffle(r, opts);
    return { type: "mc", options: sh, answer: sh.indexOf(correct), ...extra };
  }

  const util = { ri, pick, gcd, lcm, gcdAll, round2, fmt, nfmt, cur, money, simplify, esc, MINUS, neg, poly, terms, br, shuffle, nz, mc };
  const internals = {};

  /* ---------- answers ---------- */
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
  const norm = (raw) => String(raw).replace(/[−–—]/g, "-").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join("")).trim();

  // Plain numbers, with units ignored, plus fractions (3/4) and standard form (3.2 × 10^5, 3.2e5).
  function parseNum(raw) {
    let s = norm(String(raw).replace(/([a-z°])\s*[²³]\s*$/i, "$1")).replace(/[£€$,\s]/g, "").replace(/\^\(?(-?\d+)\)?/, "^$1");
    let m = s.match(/^(-?\d*\.?\d+)(?:[x×*]10\^(-?\d+)|e(-?\d+))$/i);
    if (m) return parseFloat(m[1]) * Math.pow(10, Number(m[2] ?? m[3]));
    s = s.replace(/[^0-9.]+$/, ""); // units typed after the number, e.g. "250g", "6 days", "45°"
    m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m && +m[2]) return +m[1] / +m[2];
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return parseFloat(s);
  }
  function isStdForm(raw) {
    const s = norm(raw).replace(/[,\s]/g, "").replace(/\^\(?(-?\d+)\)?/, "^$1");
    const m = s.match(/^(-?\d*\.?\d+)(?:[x×*]10\^(-?\d+)|e(-?\d+))$/i);
    return !!m && Math.abs(parseFloat(m[1])) >= 1 && Math.abs(parseFloat(m[1])) < 10;
  }
  function parseRatio(raw, n) {
    const parts = String(raw).split(":").map((p) => p.trim());
    if (parts.length !== n || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return null;
    return parts.map(Number);
  }
  // "3/8", "-3/8", mixed numbers "2 3/4", and whole numbers.
  function parseFrac(raw) {
    const s = norm(raw);
    let m = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (m && +m[4]) { const n = +m[2] * +m[4] + +m[3]; return [m[1] ? -n : n, +m[4], true]; }
    m = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
    if (m && +m[2]) return +m[2] < 0 ? [-m[1], -m[2]] : [+m[1], +m[2]];
    m = s.match(/^-?\d+$/);
    if (m) return [+s, 1];
    return null;
  }

  /* Algebra: a small expression parser so answers like 3(x + 2), x² − 5x + 6, 2√3 are marked by value. */
  function tokenize(src) {
    const s = norm(src).replace(/\*\*/g, "^").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/π/g, "p").replace(/\bpi\b/gi, "p").replace(/\bsqrt/gi, "√");
    const out = [];
    for (let i = 0; i < s.length; ) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[\d.]/.test(c)) { let j = i; while (j < s.length && /[\d.]/.test(s[j])) j++; out.push({ t: "n", v: parseFloat(s.slice(i, j)) }); i = j; continue; }
      if (/[a-z]/i.test(c)) { out.push(c === "p" ? { t: "n", v: Math.PI, pi: true } : { t: "v", v: c }); i++; continue; }
      if ("+-*/^()√".includes(c)) { out.push({ t: c }); i++; continue; }
      throw new Error("bad character " + c);
    }
    return out;
  }
  function parseExpr(src) {
    const tk = tokenize(src); let i = 0;
    const peek = () => tk[i], take = () => tk[i++];
    const startsAtom = (t) => t && (t.t === "n" || t.t === "v" || t.t === "(" || t.t === "√");
    function expr() { let a = term(); while (peek() && (peek().t === "+" || peek().t === "-")) { const op = take().t; a = { t: "b", op, a, b: term() }; } return a; }
    function term() {
      let a = unary();
      for (;;) {
        const p = peek();
        if (p && (p.t === "*" || p.t === "/")) { take(); a = { t: "b", op: p.t, a, b: unary() }; }
        else if (startsAtom(p)) a = { t: "b", op: "*", a, b: power(), implicit: true };
        else return a;
      }
    }
    function unary() { const p = peek(); if (p && (p.t === "-" || p.t === "+")) { take(); const a = unary(); return p.t === "-" ? { t: "neg", a } : a; } return power(); }
    function power() { const a = atom(); if (peek() && peek().t === "^") { take(); return { t: "b", op: "^", a, b: unary() }; } return a; }
    function atom() {
      const p = take();
      if (!p) throw new Error("end");
      if (p.t === "n") return { t: "n", v: p.v };
      if (p.t === "v") return { t: "v", v: p.v };
      if (p.t === "(") { const e = expr(); if (!peek() || take().t !== ")") throw new Error("bracket"); return e; }
      if (p.t === "√") return { t: "sqrt", a: power() };
      throw new Error("unexpected");
    }
    const e = expr();
    if (i !== tk.length) throw new Error("extra");
    return e;
  }
  function evalAst(n, env) {
    switch (n.t) {
      case "n": return n.v;
      case "v": return n.v in env ? env[n.v] : NaN;
      case "neg": return -evalAst(n.a, env);
      case "sqrt": return Math.sqrt(evalAst(n.a, env));
      case "b": {
        const a = evalAst(n.a, env), b = evalAst(n.b, env);
        return n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : n.op === "/" ? a / b : Math.pow(a, b);
      }
    }
    return NaN;
  }
  const varsOf = (n, set = new Set()) => { if (n.t === "v") set.add(n.v); for (const k of ["a", "b"]) if (n[k]) varsOf(n[k], set); return set; };
  const countTerms = (n) => (n.t === "b" && (n.op === "+" || n.op === "-") ? countTerms(n.a) + countTerms(n.b) : 1);
  const hasNode = (n, f) => !!n && (f(n) || hasNode(n.a, f) || hasNode(n.b, f));
  const isProduct = (n) => (n.t === "neg" ? isProduct(n.a) : n.t === "b" && (n.op === "*" || (n.op === "^" && hasNode(n.a, (x) => x.t === "b"))));
  const sameValue = (a, b) => {
    const vars = new Set([...varsOf(a), ...varsOf(b)]);
    let tested = 0;
    const pts = [1.37, -0.83, 2.29, 0.61, -1.71, 3.13, 1.9];
    for (let k = 0; k < pts.length; k++) {
      const env = {}; let j = 0;
      for (const v of vars) env[v] = pts[(k + 2 * j++) % pts.length] + j * 0.17;
      const x = evalAst(a, env), y = evalAst(b, env);
      if (!isFinite(x) || !isFinite(y)) continue;
      tested++;
      if (Math.abs(x - y) > 1e-6 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
    }
    return tested > 0;
  };
  const squareFree = (n) => { if (!Number.isInteger(n)) return false; for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false; return true; };

  // Inequalities: "x > 3", "3 < x", "-2 < x ≤ 5", "x < -1 or x > 4".
  function parseIneq(raw) {
    // Set notation, e.g. {x : x > 3} or {x | x > 3}, is read as the inequality inside.
    const s = norm(raw).replace(/>=|=>/g, "≥").replace(/<=|=</g, "≤").replace(/\s+/g, "").replace(/^\{[a-z][:|]/i, "").replace(/\}$/, "");
    const parts = s.split(/or|,/i).filter(Boolean);
    const out = [];
    for (const part of parts) {
      let m = part.match(/^(-?[\d.\/]+)([<≤])([a-z])([<≤])(-?[\d.\/]+)$/i);
      if (m) { out.push({ v: m[3], lo: num(m[1]), loIn: m[2] === "≤", hi: num(m[5]), hiIn: m[4] === "≤" }); continue; }
      m = part.match(/^([a-z])([<>≤≥])(-?[\d.\/]+)$/i);
      if (m) { out.push(one(m[1], m[2], num(m[3]))); continue; }
      m = part.match(/^(-?[\d.\/]+)([<>≤≥])([a-z])$/i);
      if (m) { out.push(one(m[3], { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }[m[2]], num(m[1]))); continue; }
      return null;
    }
    if (!out.length || out.some((o) => [o.lo, o.hi].some((x) => Number.isNaN(x)))) return null;
    return out.sort((a, b) => (a.lo ?? -Infinity) - (b.lo ?? -Infinity));
    function num(t) { const f = t.match(/^(-?\d+)\/(\d+)$/); return f ? +f[1] / +f[2] : parseFloat(t); }
    function one(v, op, n) { return op === "<" || op === "≤" ? { v, lo: -Infinity, loIn: false, hi: n, hiIn: op === "≤" } : { v, lo: n, loIn: op === "≥", hi: Infinity, hiIn: false }; }
  }
  const eqN = (a, b) => a === b || Math.abs(a - b) < 1e-9;
  const sameIneq = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => {
    const y = b[i];
    return x.v.toLowerCase() === y.v.toLowerCase() && eqN(x.lo, y.lo) && eqN(x.hi, y.hi) && (x.lo === -Infinity || x.loIn === y.loIn) && (x.hi === Infinity || x.hiIn === y.hiIn);
  });
  function parseList(raw) {
    const s = norm(raw).replace(/[a-z]\s*=/gi, " ").replace(/\b(or|and)\b/gi, ",");
    const items = s.split(/[,;]+|\s+(?=-?\d)/).map((x) => x.trim()).filter(Boolean);
    const vals = items.map(parseNum);
    return vals.length && vals.every((v) => v !== null) ? vals : null;
  }
  function parseVals(raw, names) {
    const s = norm(raw), out = {};
    const re = /([a-z])\s*=\s*(-?[\d.]+(?:\s*\/\s*\d+)?)/gi; let m, found = false;
    while ((m = re.exec(s))) { out[m[1].toLowerCase()] = parseNum(m[2]); found = true; }
    if (!found) { const l = parseList(raw); if (!l || l.length !== names.length) return null; names.forEach((n, i) => (out[n] = l[i])); }
    return names.every((n) => out[n] !== undefined && out[n] !== null) ? out : null;
  }
  function parseCoord(raw) {
    const m = norm(raw).replace(/\s/g, "").match(/^\(?(-?\d*\.?\d+(?:\/\d+)?),(-?\d*\.?\d+(?:\/\d+)?)\)?$/);
    return m ? [parseNum(m[1]), parseNum(m[2])] : null;
  }
  const close = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

  // Returns {valid, ok, message}
  function check(q, raw) {
    if (q.type === "mc") {
      if (raw === "" || raw === null || raw === undefined) return { valid: false, message: "Choose one of the answers." };
      return { valid: true, ok: Number(raw) === q.answer };
    }
    if (String(raw).trim() === "") return { valid: false, message: "Type your answer first." };
    if (q.type === "num") {
      const v = parseNum(raw);
      if (v === null) return { valid: false, message: q.form === "std" ? "Type your answer like 3.2 × 10^5" : "Type a number, for example 12.5" };
      const ok = Math.abs(v - q.answer) <= (q.tol ?? 1e-9 * Math.max(1, Math.abs(q.answer)));
      if (ok && q.form === "std" && !isStdForm(raw)) return { valid: true, ok: false, message: "Right value, but it must be written in standard form, like 3.2 × 10^5" };
      return { valid: true, ok };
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
      if (!v) return { valid: false, message: "Type a fraction, for example 3/8 (or a mixed number like 2 3/4)" };
      const ok = v[0] * q.answer[1] === v[1] * q.answer[0];
      if (ok && q.simplest && gcd(v[0], v[1]) !== 1) return { valid: true, ok: false, message: "That's equal to the answer, but it isn't in its simplest form." };
      return { valid: true, ok };
    }
    if (q.type === "expr") {
      let a, b;
      if (String(raw).includes("=")) raw = String(raw).split("=").pop(); // allow "y = 3x + 2" or "x = …"
      try { a = parseExpr(raw); } catch (e) { return { valid: false, message: "Check your answer: something in it can't be read. Use ^ or ² for powers, e.g. x² + 3x." }; }
      b = parseExpr(q.expr);
      if (!sameValue(a, b)) return { valid: true, ok: false };
      const f = q.form;
      if (f === "factorised" && !isProduct(a)) return { valid: true, ok: false, message: "That's equal, but it isn't factorised. Write it with brackets." };
      if (f === "factorised" && q.outer) {
        // Fully factorised: the part outside the brackets must be the highest common factor.
        const parts = []; const flat = (n) => (n.t === "neg" ? (parts.push({ t: "n", v: -1 }), flat(n.a)) : n.t === "b" && n.op === "*" ? (flat(n.a), flat(n.b)) : parts.push(n)); flat(a);
        const outside = parts.filter((n) => !(n.t === "b" && (n.op === "+" || n.op === "-"))).reduce((acc, n) => ({ t: "b", op: "*", a: acc, b: n }), { t: "n", v: 1 });
        const want = parseExpr(q.outer);
        if (!sameValue(outside, want) && !sameValue({ t: "neg", a: outside }, want)) return { valid: true, ok: false, message: "That's equal, but it isn't fully factorised. Take out the highest common factor." };
      }
      if (f === "completed" && !(countTerms(a) <= 2 && hasNode(a, (n) => n.t === "b" && n.op === "^" && n.a.t === "b"))) return { valid: true, ok: false, message: "That's equal, but write it in completed-square form, like (x + 3)² − 2." };
      if (f === "nosq" && !/\^ ?2|²/.test(q.expr) && /\^ ?2|²/.test(norm(raw))) return { valid: true, ok: false, message: "That's equal, but it can be simplified more. Factorise and cancel." };
      if (f === "expanded" && hasNode(a, (n) => n.t === "b" && n.op === "*" && (n.a.t === "b" && "+-".includes(n.a.op) || n.b.t === "b" && "+-".includes(n.b.op)))) return { valid: true, ok: false, message: "That's equal, but the brackets still need expanding." };
      if ((f === "expanded" || f === "simplified") && countTerms(a) > countTerms(b)) return { valid: true, ok: false, message: "That's equal, but it can be simplified more. Collect the like terms." };
      if (f === "primes") {
        const isP = (n) => { if (n < 2 || !Number.isInteger(n)) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
        const okNode = (n) => n.t === "n" ? isP(n.v) : n.t === "b" && n.op === "*" ? okNode(n.a) && okNode(n.b) : n.t === "b" && n.op === "^" ? n.a.t === "n" && isP(n.a.v) && n.b.t === "n" : false;
        if (!okNode(a)) return { valid: true, ok: false, message: "That's equal, but it must be written using prime numbers only, e.g. 2³ × 3 × 5." };
      }
      if (f === "power" && !(a.t === "b" && a.op === "^" && (a.b.t === "n" || a.b.t === "neg" || a.b.t === "b") && (a.a.t === "v" || a.a.t === "n")) && !(a.t === "v")) return { valid: true, ok: false, message: "That's equal, but write it as a single power, like a⁷." };
      if (f === "surd" && countTerms(a) > countTerms(b)) return { valid: true, ok: false, message: "That's equal, but collect the terms together." };
      if (f === "surd") {
        if (hasNode(a, (n) => n.t === "sqrt" && !(n.a.t === "n" && squareFree(n.a.v)))) return { valid: true, ok: false, message: "That's equal, but the surd isn't fully simplified." };
        if (hasNode(a, (n) => n.t === "b" && n.op === "/" && hasNode(n.b, (x) => x.t === "sqrt"))) return { valid: true, ok: false, message: "That's equal, but the denominator still has a surd in it." };
      }
      return { valid: true, ok: true };
    }
    if (q.type === "ineq") {
      const v = parseIneq(raw);
      if (!v) return { valid: false, message: "Type an inequality, for example x > 3 or -2 < x ≤ 5" };
      const ok = sameIneq(v, parseIneq(q.ineq));
      if (ok && q.setNotation && !/^\s*\{/.test(raw)) return { valid: true, ok: false, message: "Right inequality, but write it in set notation, like {x : x > 3}" };
      return { valid: true, ok };
    }
    if (q.type === "list") {
      const v = parseList(raw);
      if (!v) return { valid: false, message: "Type the numbers separated by commas, for example 2, -5" };
      const want = q.answer.slice().sort((x, y) => x - y), got = v.slice().sort((x, y) => x - y);
      return { valid: true, ok: want.length === got.length && want.every((x, i) => close(x, got[i], q.tol ?? 1e-6)) };
    }
    if (q.type === "vals") {
      const names = Object.keys(q.answer);
      const v = parseVals(raw, names);
      if (!v) return { valid: false, message: `Type each value, for example ${names.map((n, i) => `${n} = ${i + 2}`).join(", ")}` };
      return { valid: true, ok: names.every((n) => close(v[n], q.answer[n], q.tol ?? 1e-6)) };
    }
    if (q.type === "coord") {
      const v = parseCoord(raw);
      if (!v) return { valid: false, message: "Type coordinates like (3, -2)" };
      return { valid: true, ok: close(v[0], q.answer[0], q.tol ?? 1e-6) && close(v[1], q.answer[1], q.tol ?? 1e-6) };
    }
    return { valid: false, message: "Unknown question type." };
  }

  function answerText(q) {
    if (q.show) return q.show;
    if (q.type === "mc") return q.options[q.answer];
    if (q.type === "ratio") return q.answer.join(" : ");
    if (q.type === "frac") return q.answer.join("/");
    if (q.type === "coord") return `(${nfmt(q.answer[0])}, ${nfmt(q.answer[1])})`;
    if (q.type === "list") return q.answer.map(nfmt).join(", ");
    if (q.type === "vals") return Object.entries(q.answer).map(([k, v]) => `${k} = ${nfmt(v)}`).join(", ");
    if (q.type === "ineq") return q.ineq;
    if (q.type === "expr") return q.expr;
    if (q.cur) return cur(q.cur, q.answer);
    return nfmt(q.answer) + (q.suffix ? (q.suffix === "°" || q.suffix === "%" ? "" : " ") + q.suffix : "");
  }
  function studentText(q, raw) {
    if (raw === undefined || raw === null || raw === "") return "(skipped)";
    if (q.type === "mc") return q.options[Number(raw)] ?? "(no answer)";
    return String(raw);
  }
  const PLACEHOLDER = { expr: "e.g. 3x + 2", ineq: "e.g. x > 3", list: "e.g. 2, -5", coord: "e.g. (3, -2)", frac: "e.g. 3/8" };
  const KEYS = { expr: ["²", "³", "(", ")", "√", "−"], ineq: ["<", ">", "≤", "≥", "−"], list: ["−"], coord: ["(", ")", "−"], vals: ["−"], num: ["−"] };
  // On-screen number pad for answers made of numbers. PAD_EXTRA: the separators each type needs.
  const PAD_TYPES = ["num", "frac", "ratio", "list", "coord"];
  const PAD_EXTRA = { num: [], frac: ["/", "space"], ratio: [":"], list: [","], coord: ["(", ",", ")"] };
  const PAD_STORE = "skp-keypad";
  const padOn = () => { try { const v = localStorage.getItem(PAD_STORE); if (v) return v === "on"; } catch (e) {} return !!(window.matchMedia && matchMedia("(pointer: coarse)").matches); };

  /* ---------- quizzes ---------- */
  // Foundation covers grades 1–5 and Higher grades 3–9.
  const inTier = (s, tier) => (tier === "F" ? s.grade <= 5 : s.grade >= 3);
  function buildQuiz(topic, tier, per, seed) {
    const r = mulberry32(seed);
    let skills;
    if (topic.band) {
      // Grade-band sets: Full = one question on every skill; Quick (15) and Standard (30) pick skills spread across topics.
      skills = topic.skills.slice();
      if (per !== 2) {
        const want = SET_SIZE[per] || 15, groups = new Map();
        for (const s of skills) { if (!groups.has(s.topicId)) groups.set(s.topicId, []); groups.get(s.topicId).push(s); }
        const lists = [...groups.values()].map((g) => shuffleR(r, g)), order = shuffleR(r, lists), picked = [];
        while (picked.length < Math.min(want, skills.length)) for (const l of order) if (l.length && picked.length < want) picked.push(l.shift());
        skills = picked;
      }
      skills.sort((a, b) => a.grade - b.grade);
      per = topic.perSkill || 1;      // KS3 sets ask a few questions on each skill
    } else skills = topic.skills.filter((s) => inTier(s, tier)).slice().sort((a, b) => a.grade - b.grade);
    const qs = [];
    for (const s of skills) {
      const seen = new Set();
      for (let i = 0; i < per; i++) {
        let q;
        for (let t = 0; t < 30; t++) { q = s.gen(r); if (!seen.has(q.q)) break; }
        seen.add(q.q);
        // A bare "<" (as in "x < 4") is safe in HTML as "&lt;".
        q.q = q.q.replace(/<(?=[\s\d=−-])/g, "&lt;");
        q.method = q.method.replace(/<(?=[\s\d=−-])/g, "&lt;");
        q.skill = s;
        qs.push(q);
      }
    }
    return qs;
  }

  function shuffleR(r, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Mixed-topic sets. makeSet picks every skill that passes filter(skill, topic).
  function makeSet(topics, o) {
    const skills = [];
    for (const T of topics) for (const s of T.skills) if (o.filter(s, T))
      skills.push({ id: `${T.id}:${s.id}`, topicId: T.id, name: `${s.name} (${T.title})`, grade: s.grade, gen: s.gen.bind(s) });
    const lengths = (o.lengths || [1, 3, 2]).filter((p) => p === 2 ? skills.length <= (o.fullMax || 80) : p === 1 || skills.length > SET_SIZE[p]);
    return { id: o.id, title: o.title, band: true, skills, lengths, label: o.label || "", notice: o.notice || DISCLAIMER, intro: o.intro(skills), perSkill: o.perSkill || 0 };
  }
  // Every skill with a grade from lo to hi, from all topics.
  function makeBand(topics, lo, hi) {
    return makeSet(topics, { id: `grade-${lo}-${hi}`, title: `Grade ${lo}–${hi} skills`, filter: (s) => s.grade >= lo && s.grade <= hi,
      intro: (sk) => `Mixed practice on every grade ${lo} and grade ${hi} skill from all the topics: ${sk.length} skills in total.` });
  }
  // A whole tier (Foundation 1–5 or Higher 3–9), split into calculator and non-calculator skills.
  function makeTierSet(topics, tier, calc) {
    const tags = window.CALC_TAGS || {};
    const tierName = tier === "F" ? "Foundation" : "Higher", mode = calc ? "Calculator" : "Non-calculator";
    return makeSet(topics, {
      id: `${tierName.toLowerCase()}-${calc ? "calculator" : "non-calculator"}`, title: `${tierName} ${mode.toLowerCase()} practice`, lengths: [1, 3, 4],
      label: calc ? "🧮 Calculator allowed" : "✏️ No calculator",
      filter: (s, T) => inTier(s, tier) && tags[`${T.id}:${s.id}`] !== (calc ? "non" : "calc"),
      intro: (sk) => `Mixed ${tierName} questions (${TIERS[tier].grades}) from every topic. <strong>${calc ? "You may use a calculator." : "Do not use a calculator."}</strong> ${sk.length} skills to choose from.`,
    });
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
      data.tr === "G" ? `Set: ${topic.title} (${LENGTHS[data.p] || ""})` : `Tier: ${TIERS[data.tr].name} (${TIERS[data.tr].grades})`,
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

    const me$ = () => (RESULTS_URL && window.Student && window.Student.get()) || null;
    // Signed-in students: unfinished practice is also kept online, so they can carry on from another device.
    let syncTimer = null;
    const syncNow = () => {
      const me = me$(); if (PREVIEW || !me || !state || state.sent || state.et) return; // finished: the results replace it
      let working = null; try { working = localStorage.getItem(WKEY); } catch (e) {}
      // A report link for the answers so far, so the tutor can see the work before it's finished.
      let report = "";
      if (state.a.length) { try { report = new URL("report.html", location.href).href.split("?")[0] + "#" + encode({ v: 1, t: topic.id, n: state.n, tr: state.tr, p: state.p, s: state.s, a: state.a, k: state.k, st: state.st, u: Date.now(), ip: 1 }); } catch (e) {} }
      Student.api("saveProgress", { studentId: me.sid, token: me.token, key: KEY, title: topic.title, answered: state.a.length, total: quiz.length,
        right: (state.k.match(/1/g) || []).length, taskId: state.task || "", report, started: state.st, data: JSON.stringify({ state, working }) }).catch(() => {});
    };
    const sync = () => { clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 1500); };
    const dropOnline = () => { const me = me$(); clearTimeout(syncTimer); if (me) Student.api("clearProgress", { studentId: me.sid, token: me.token, key: KEY }).catch(() => {}); };
    const save = () => { if (state) state.u = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} sync(); };
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
    const WKEY = KEY + "-working";
    const clear = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(WKEY); } catch (e) {} if (window.Scratchpad) Scratchpad.useStorage(WKEY); dropOnline(); };
    if (window.Scratchpad) { Scratchpad.useStorage(WKEY); Scratchpad.onchange = sync; }
    let checkedOnline = false;
    const plain = (html) => { const d = document.createElement("div"); d.innerHTML = String(html).replace(/<br\s*\/?>/gi, " "); d.querySelectorAll("svg, .diagram").forEach((x) => x.remove()); return d.textContent.replace(/\s+/g, " ").trim(); };

    function counts(tier) {
      return topic.band ? topic.skills.length : topic.skills.filter((s) => inTier(s, tier)).length;
    }

    // "topic:skill" for a skill in this practice (mixed sets' skills already have it).
    const skillKey = (s) => (String(s.id).includes(":") ? String(s.id) : `${topic.id}:${s.id}`);
    function startScreen() {
      const saved = load();
      const presetTier = (params.get("tier") || "").toUpperCase().startsWith("H") ? "H" : (params.get("tier") || "").toUpperCase().startsWith("F") ? "F" : "";
      const presetLen = { quick: 1, full: 2, standard: 3, long: 4 }[params.get("length")] || 0;
      const me = window.Student && window.Student.get();
      const name = (me && me.name) || params.get("name") || (saved && saved.n) || "";
      const tier = presetTier || (saved && saved.tr) || "F";
      const per = presetLen || (topic.band ? 1 : 2);
      app.innerHTML = `
        <a class="home-link" href="../">← All topics</a>
        <h1>${esc(topic.title)}</h1>
        <p class="lead">${topic.intro}</p>
        ${topic.notice ? `<div class="notice">${topic.notice}</div>` : ""}
        ${PREVIEW ? `<div class="notice no-print">👁 <strong>Tutor preview.</strong> This is what students see. Anything you answer here isn't saved or sent.</div>` : ""}
        <div id="topicVideos" class="card no-print" hidden></div>
        ${!topic.band && window.SKPGames && SKPGames.forTopic(topic.id).length ? `<details class="card no-print"><summary><strong>🎮 Games on this topic</strong></summary>${SKPGames.strip(SKPGames.forTopic(topic.id), { about: true })}</details>` : ""}
        ${saved && saved.a && saved.a.length && !saved.et ? `
          <div class="card" id="resume">
            <h2>Carry on where you left off?</h2>
            <p>${esc(saved.n)}, you have answered ${saved.a.length} of ${buildQuiz(topic, saved.tr, saved.p, saved.s).length} questions (${TIERS[saved.tr].name}).</p>
            <div class="row"><button class="primary" id="resumeBtn">Carry on</button><button id="discardBtn">Start again</button></div>
          </div>` : ""}
        <form class="card" id="startForm">
          <label class="field">Your name
            <input type="text" id="name" autocomplete="given-name" required value="${esc(name || (PREVIEW ? "Tutor preview" : ""))}" placeholder="First name" ${me ? "readonly" : ""}>
            ${me ? `<small class="muted" style="font-weight:400">Signed in – this practice will be saved to your page.</small>` : ""}
          </label>
          <fieldset ${topic.band ? "hidden" : ""}>
            <legend>Which tier?</legend>
            <div class="options">
              ${(topic.band ? ["G"] : ["F", "H"]).map((t) => `
                <label class="option"><input type="radio" name="tier" value="${t}" ${t === tier || topic.band ? "checked" : ""} ${presetTier && presetTier !== t ? "disabled" : ""}>
                  <span><strong>${TIERS[t].name}</strong><small>${TIERS[t].grades}</small></span></label>`).join("")}
            </div>
          </fieldset>
          <fieldset>
            <legend>How long?</legend>
            <div class="options">
              ${topic.band ? topic.lengths.map((p) => `<label class="option"><input type="radio" name="per" value="${p}" ${p === (topic.lengths.includes(per) ? per : topic.lengths[0]) ? "checked" : ""}>
                <span><strong>${LENGTHS[p]}</strong><small>${p === 2 ? `${topic.skills.length} questions, 1 on every skill` : topic.perSkill ? `${Math.min(SET_SIZE[p], topic.skills.length) * topic.perSkill} questions` : `${Math.min(SET_SIZE[p], topic.skills.length)} questions across the topics`}</small></span></label>`).join("") : `
              <label class="option"><input type="radio" name="per" value="2" ${per === 2 ? "checked" : ""}>
                <span><strong>Full practice</strong><small id="fullInfo"></small></span></label>
              <label class="option"><input type="radio" name="per" value="1" ${per === 1 ? "checked" : ""}>
                <span><strong>Quick check</strong><small id="quickInfo"></small></span></label>`}
            </div>
          </fieldset>
          <p id="startWarn" class="warn" hidden></p>
          <button class="primary" type="submit">Start</button>
        </form>
        <p class="note">You'll find out after each question whether you were right, with the method. ${RESULTS_URL ? `Once you have finished, your results will be sent to ${TUTOR_NAME}.` : `At the end you can send your results to ${TUTOR_NAME}.`} ${me ? "You can stop and carry on later, on this device or any other where you're signed in." : "You can stop and come back later on this device."}</p>`;
      // Explainer videos for skills in this practice.
      if (window.SKPVideos) SKPVideos.get().then((m) => {
        const box = app.querySelector("#topicVideos"); if (!box) return;
        const vids = topic.skills.map((s) => ({ key: skillKey(s), name: String(s.name).replace(/ \([^)]*\)$/, "") })).filter((x) => m.has(x.key));
        if (!vids.length) return;
        // One skill (e.g. the skill practice page): the video plays right here, with the practice underneath.
        const one = topic.skills.length === 1 && vids.length === 1, src = one && SKPVideos.embedUrl(m.get(vids[0].key));
        if (src) {
          box.innerHTML = `<h2>🎬 Watch first: ${esc(vids[0].name)}</h2><p class="muted">${TUTOR_NAME[0].toUpperCase() + TUTOR_NAME.slice(1)} talks you through it. Then try the questions below.</p>
            <div class="skp-video-frame" style="border-radius:12px;overflow:hidden"><iframe src="${esc(src)}" title="Explainer video: ${esc(vids[0].name)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
          box.hidden = false; return;
        }
        box.innerHTML = `<h2>🎬 Explainer video${vids.length === 1 ? "" : "s"}</h2><p class="muted">Watch ${TUTOR_NAME} talk you through ${vids.length === 1 ? "it" : "these skills"} before you start (or any time during the practice).</p>
          <div class="row" style="gap:8px;flex-wrap:wrap">${vids.map((x) => `<button type="button" class="video-btn" data-key="${esc(x.key)}" data-name="${esc(x.name)}">▶ ${esc(x.name)}</button>`).join("")}</div>`;
        box.hidden = false;
        box.querySelectorAll("button").forEach((b) => (b.onclick = () => SKPVideos.open(b.dataset.key, b.dataset.name)));
      });

      const updateInfo = () => {
        if (topic.band) return;
        const t = app.querySelector("input[name=tier]:checked").value;
        const n = counts(t);
        app.querySelector("#fullInfo").textContent = `${2 * n} questions, 2 on each skill`;
        app.querySelector("#quickInfo").textContent = `${n} questions, 1 on each skill`;
      };
      app.querySelectorAll("input[name=tier]").forEach((el) => el.addEventListener("change", updateInfo));
      updateInfo();
      // Signed in: is there newer unfinished work saved from another device?
      const meNow = me$();
      if (meNow && !checkedOnline) {
        checkedOnline = true;
        Student.api("getProgress", { studentId: meNow.sid, token: meNow.token, key: KEY }).then((d) => {
          if (!d || !d.ok || !d.data || state) return;
          let r; try { r = JSON.parse(d.data); } catch (e) { return; }
          const rs = r && r.state, local = load();
          if (!rs || !rs.a || !rs.a.length || rs.et || (local && (local.u || 0) >= (rs.u || 0))) return;
          try { localStorage.setItem(KEY, JSON.stringify(rs)); if (r.working) localStorage.setItem(WKEY, r.working); else localStorage.removeItem(WKEY); } catch (e) { return; }
          if (window.Scratchpad) Scratchpad.useStorage(WKEY);
          if (!state && document.body.contains(app.querySelector("#startForm"))) startScreen();
        }).catch(() => {});
      }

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
          a: [], k: "", st: Date.now(), task: params.get("task") || "",
          // Feedback at the end only (a task set that way, e.g. a diagnostic check): no right/wrong until the results.
          fb: params.get("feedback") === "end" ? "end" : "",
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
               inputmode="${q.type === "num" && q.form !== "std" ? "decimal" : "text"}"
               placeholder="${q.placeholder || (q.type === "ratio" ? (q.answer.length === 3 ? "e.g. 2 : 3 : 5" : "e.g. 2 : 3") : q.type === "vals" ? Object.keys(q.answer).map((n, i) => `${n} = ${i + 2}`).join(", ") : q.form === "std" ? "e.g. 3.2 × 10^5" : PLACEHOLDER[q.type] || "")}"
               aria-label="Your answer">
             ${q.suffix ? `<span class="unit">${q.suffix}</span>` : ""}</div>
           ${(() => {
             // Symbol keys (−, /, ≤, …), and for number answers a number pad that can be shown or hidden.
             const pad = PAD_TYPES.includes(q.type), sym = (q.keys || (q.form === "std" ? ["×", "10^", "−"] : KEYS[q.type]) || []).filter((k) => !(pad && (k === "−" || k === "." || PAD_EXTRA[q.type].includes(k))));
             const key = (k, cls = "key") => `<button type="button" class="${cls}" data-k="${k === "−" ? "-" : k === "space" ? " " : k}" aria-label="${k === "space" ? "space" : k === "−" ? "minus" : k}">${k === "space" ? "␣" : k}</button>`;
             return `${sym.length ? `<div class="keys no-print">${sym.map((k) => key(k)).join("")}</div>` : ""}
               ${pad ? `<div class="numpad-wrap no-print"><button type="button" class="linkish pad-toggle" aria-expanded="false">🔢 Show number pad</button>
                 <div class="numpad" hidden>${["7", "8", "9", "4", "5", "6", "1", "2", "3", "−", "0", "."].map((k) => key(k, "key pk")).join("")}
                 <div class="pad-side">${`<button type="button" class="key pk back" data-back="1" aria-label="Delete">⌫</button>`}${PAD_EXTRA[q.type].map((k) => key(k, "key pk")).join("")}</div></div></div>` : ""}`;
           })()}
           ${q.hint ? `<p class="hint">${q.hint}</p>` : ""}`;
      app.innerHTML = `
        <a class="home-link" href="../">← All topics</a>
        <div class="progress"><span>Question ${i + 1} of ${quiz.length}</span><span>${esc(state.n)} · ${topic.label || TIERS[state.tr].name}</span></div>
        <div class="bar"><div style="width:${(100 * i) / quiz.length}%"></div></div>
        <div class="card">
          <span class="chip">${q.skill.name} · Grade ${q.skill.grade}</span>
          <div class="question">${q.q}</div>
          <div id="woSlot"></div>
          ${inputHtml}
          <p id="warn" class="warn" hidden></p>
          <div class="check-row"><button class="primary" id="checkBtn">Check answer</button>
            <button type="button" class="linkish skip-btn" id="skipBtn">Skip this question →</button></div>
          <div id="fb"></div>
          <div class="ask no-print"><button type="button" class="linkish video-btn" id="vidBtn" hidden>🎬 Watch the explainer video for this skill</button>
            <button type="button" class="linkish" id="askBtn">🙋 Ask ${TUTOR_NAME} about this question</button>
            <div id="askBox" hidden></div></div>
        </div>`;
      const input = app.querySelector("#ans");
      if (window.SKPVideos) { const vb = app.querySelector("#vidBtn"), vk = skillKey(q.skill);
        SKPVideos.get().then((m) => { if (m.has(vk) && vb.isConnected) { vb.hidden = false; vb.onclick = () => SKPVideos.open(vk, String(q.skill.name).replace(/ \([^)]*\)$/, "")); } }); }
      wireAsk(q, i, () => (q.type === "mc" ? (choice === null ? "" : studentText(q, choice)) : input ? input.value : ""));
      const warn = app.querySelector("#warn");
      if (window.Scratchpad) Scratchpad.mount(app.querySelector("#woSlot"), String(i), `Question ${i + 1}: ${plain(q.q)}`, RESULTS_URL ? (window.Student && window.Student.get() ? `Your working out is sent to ${TUTOR_NAME} with your results.` : `Your working out stays on this device. Sign in on your own page to send it to ${TUTOR_NAME}.`) : "");
      if (input) input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doCheck(); } });
      app.querySelectorAll(".key").forEach((b) => (b.onclick = () => {
        if (input.disabled) return;
        const st = input.selectionStart ?? input.value.length, en = input.selectionEnd ?? st;
        if (b.dataset.back) {
          const from = st === en ? Math.max(0, st - 1) : st;
          input.value = input.value.slice(0, from) + input.value.slice(en);
          input.focus(); input.setSelectionRange(from, from); return;
        }
        const k = b.dataset.k;
        input.value = input.value.slice(0, st) + k + input.value.slice(en);
        input.focus(); input.setSelectionRange(st + k.length, st + k.length);
      }));
      // Number pad: remembered on this device. While it's showing, the device's own keyboard stays hidden.
      const padBox = app.querySelector(".numpad"), padBtn = app.querySelector(".pad-toggle");
      const setPad = (onNow, remember) => {
        if (!padBox) return;
        padBox.hidden = !onNow; padBtn.textContent = onNow ? "🔢 Hide number pad" : "🔢 Show number pad"; padBtn.setAttribute("aria-expanded", String(onNow));
        input.setAttribute("inputmode", onNow ? "none" : q.type === "num" && q.form !== "std" ? "decimal" : "text");
        if (remember) try { localStorage.setItem(PAD_STORE, onNow ? "on" : "off"); } catch (e) {}
      };
      if (padBox) { setPad(padOn(), false); padBtn.onclick = () => { setPad(padBox.hidden, true); input.focus(); }; }
      if (input) input.focus();
      app.querySelectorAll(".mc button").forEach((b) => (b.onclick = () => {
        app.querySelectorAll(".mc button").forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected"); choice = b.dataset.j;
      }));
      app.querySelector("#checkBtn").onclick = () => doCheck();
      app.querySelector("#skipBtn").onclick = () => doCheck({ skip: true });

      // An answer the checker can't read gets a hint first; the student can still send it as it is (it's marked wrong).
      // Skip moves on: it counts as not answered, and shows the answer and method.
      function doCheck(o = {}) {
        let raw = o.skip ? "" : q.type === "mc" ? choice : input.value;
        let res;
        if (o.skip) res = { valid: true, ok: false, skipped: true };
        else {
          try { res = check(q, raw); } catch (e) { res = { valid: false, message: "That answer can't be read." }; }
          if (!res.valid && (o.anyway || raw === null || raw === undefined || String(raw).trim() === "")) {
            if (!o.anyway) { warn.innerHTML = `${esc(res.message)} <span class="muted" style="font-weight:400">Or press <b>Skip this question</b> to move on.</span>`; warn.hidden = false; return; }
            res = { valid: true, ok: false, message: "That answer couldn't be read, so it's been marked as wrong." };
          } else if (!res.valid) {
            warn.innerHTML = `${esc(res.message)}<br><button type="button" class="linkish" id="anywayBtn">Send my answer as it is</button>`;
            warn.hidden = false;
            warn.querySelector("#anywayBtn").onclick = () => doCheck({ anyway: true });
            return;
          }
        }
        warn.hidden = true;
        state.a.push(raw === null ? "" : String(raw));
        state.k += res.ok ? "1" : "0";
        save();
        if (input) input.disabled = true;
        app.querySelectorAll(".mc button").forEach((b) => (b.disabled = true));
        const last = state.a.length >= quiz.length;
        app.querySelector(".check-row").remove();
        if (state.fb === "end") {
          app.querySelector("#fb").innerHTML = `<div class="feedback saved"><strong class="verdict">${res.skipped ? "⏭ Skipped" : "✓ Answer saved"}</strong>
            <p class="muted" style="margin:4px 0 0">You'll see how you did, with the methods, at the end.</p></div>
            <button class="primary" id="nextBtn">${last ? "See my results" : "Next question →"}</button>`;
          const nb = app.querySelector("#nextBtn"); nb.focus();
          nb.onclick = () => { window.scrollTo(0, 0); questionScreen(); };
          return;
        }
        app.querySelector("#fb").innerHTML = `
          <div class="feedback ${res.ok ? "good" : "bad"}">
            <strong class="verdict">${res.ok ? "✓ Correct, well done!" : res.skipped ? "⏭ Skipped" : "✗ Not quite."}</strong>
            ${res.ok ? "" : `${res.message ? `<p>${res.message}</p>` : ""}<p>The answer is <strong>${esc(answerText(q))}</strong>.</p>`}
            <details class="method" ${res.ok ? "" : "open"}><summary>How to work it out</summary><div>${q.method}</div></details>
          </div>
          <button class="primary" id="nextBtn">${last ? "See my results" : "Next question →"}</button>`;
        const nb = app.querySelector("#nextBtn");
        nb.focus();
        nb.onclick = () => { window.scrollTo(0, 0); questionScreen(); };
      }
    }

    // 🙋 Ask the tutor about this question: goes to the tutor portal (🙋 Questions) with a link that shows the question;
    // the reply appears on the student's own page.
    function wireAsk(q, i, current) {
      const btn = app.querySelector("#askBtn"), box = app.querySelector("#askBox");
      btn.onclick = () => {
        if (!box.hidden) { box.hidden = true; return; }
        box.hidden = false;
        const me = me$();
        if (!RESULTS_URL || !me) {
          const body = `I'm stuck on this question (${topic.title}, ${q.skill.name}):\n\n${plain(q.q)}`;
          box.innerHTML = `<p class="note">To ask from here, sign in on your own page first (My page). Or <a href="mailto:${TUTOR_EMAIL}?subject=${encodeURIComponent("Question about " + topic.title)}&body=${encodeURIComponent(body)}">email ${TUTOR_NAME}</a>.</p>`;
          return;
        }
        box.innerHTML = `<label for="askText" class="muted">What are you stuck on? (You can leave this empty.)</label>
          <textarea id="askText" rows="3" maxlength="1000" placeholder="e.g. I don't know where to start, or I don't get step 2"></textarea>
          <div class="ask-foot"><button type="button" class="primary" id="askSend">Send to ${TUTOR_NAME}</button><span id="askMsg" class="muted"></span></div>`;
        const send = box.querySelector("#askSend"), msg = box.querySelector("#askMsg");
        box.querySelector("#askText").focus();
        send.onclick = async () => {
          send.disabled = true; msg.textContent = "Sending…";
          let link = "";
          try { link = new URL("report.html", location.href).href.split("?")[0] + "#" + encode({ v: 1, t: topic.id, n: state.n, tr: state.tr, p: state.p, s: state.s, a: state.a.slice(0, i), k: state.k.slice(0, i), st: state.st, u: Date.now(), ip: 1, ask: i, aa: String(current() || "").slice(0, 200) }); } catch (e) {}
          try {
            const r = await Student.api("ask", { studentId: me.sid, token: me.token, topic: topic.title, skill: `${q.skill.name} (grade ${q.skill.grade})`,
              question: plain(q.q).slice(0, 1500), answer: String(current() || "").slice(0, 200), text: box.querySelector("#askText").value, link });
            if (!r.ok) throw new Error(r.error || "");
            box.innerHTML = `<p class="ask-done">✓ Sent to ${TUTOR_NAME}. Their reply will be on <a href="${Student.pageUrl(me)}" target="_blank">your page</a>. You can keep going: answer this question, or skip it.</p>`;
            btn.textContent = "🙋 Ask another question about this";
          } catch (e) { send.disabled = false; msg.textContent = /signed-out/.test(e.message) ? "You've been signed out. Sign in on your page, then try again." : "Couldn't send. Check your internet and try again."; }
        };
      };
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
        ${state.fb === "end" ? `<div class="card review"><h2>Your answers</h2><p class="muted">Here's how you did on each question. Open “How to work it out” on any you'd like to go over.</p>
          ${quiz.map((q, n) => { const ok = state.k[n] === "1", raw = state.a[n]; return `<div class="rv ${ok ? "good" : "bad"}"><div class="rv-head"><strong>${ok ? "✓" : raw === "" ? "⏭" : "✗"} Question ${n + 1}</strong> <span class="chip">${esc(q.skill.name)}</span></div>
            <div class="rv-q">${q.q}</div>
            <p>Your answer: <strong>${esc(studentText(q, raw))}</strong>${ok ? "" : ` · Correct answer: <strong>${esc(answerText(q))}</strong>`}</p>
            <details class="method" ${ok ? "" : ""}><summary>How to work it out</summary><div>${q.method}</div></details></div>`; }).join("")}</div>` : ""}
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
          ${skillTable(rows, topic, state.n, link)}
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
        const sent = () => { const me = window.Student && window.Student.get(), withW = me && window.Scratchpad && Scratchpad.has(); msg.innerHTML = `<span class="copied">✓ Your results${withW ? " and working out" : ""} have been sent to ${TUTOR_NAME}.</span>${me ? ` <a href="${esc(window.Student.pageUrl(me))}">See them on my page →</a>` : ""}`; };
        const failed = () => {
          msg.innerHTML = `<span class="warn">Your results couldn't be sent automatically. Please use the email button below.</span>`;
          app.querySelector("#manualSend").hidden = false;
        };
        if (PREVIEW) msg.innerHTML = `<span class="copied">👁 Preview: these results aren't saved or sent.</span>`;
        else if (state.sent) sent();
        else {
          const payload = {
            student: state.n, topic: topic.id, topicTitle: topic.title, tier: TIERS[state.tr].name,
            length: LENGTHS[state.p] || "", right, total: quiz.length,
            skills: rows.map((r) => ({ id: r.skill.id, name: r.skill.name, grade: r.skill.grade, right: r.right, total: r.total })),
            report: link, started: state.st, finished: state.et, progressKey: KEY,
            ...(window.Student && window.Student.get() ? { studentId: window.Student.get().sid, token: window.Student.get().token, taskId: state.task || "" } : {}),
          };
          // Working out from the ✏️ pad goes to the tutor too (signed-in students only).
          if (payload.studentId && window.Scratchpad) {
            const w = Scratchpad.images(40);
            if (w.length) payload.working = w.map((x) => ({ q: Number(x.key) + 1, label: x.label, image: x.image }));
          }
          // Checks the sheet really has them; if not, they're kept on this device and sent automatically later.
          const go = window.Student && window.Student.sendResult ? window.Student.sendResult(payload)
            : fetch(RESULTS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) }).then(() => true);
          go.then((ok) => {
            if (ok) { state.sent = 1; save(); dropOnline(); sent(); return; }
            state.sent = 1; save();
            msg.innerHTML = `<span class="warn">Your results couldn't be sent just now (no internet, or a problem at ${TUTOR_NAME}'s end). They're saved on this device and will be sent automatically next time you open the site.</span> You can also use the email button below.`;
            app.querySelector("#manualSend").hidden = false;
          }).catch(failed);
        }
      }
    }

    startScreen();
  }

  // Link to a guided lesson for a skill, if that topic has lessons yet.
  function learnLink(topic, skill, name, back) {
    const t = skill.topicId || topic.id, sid = skill.id.includes(":") ? skill.id.split(":")[1] : skill.id;
    if (!(CONFIG.LESSON_TOPICS || []).includes(t)) return "";
    return `../${t}/learn.html?skill=${encodeURIComponent(sid)}${name ? `&name=${encodeURIComponent(name)}` : ""}&back=${encodeURIComponent(back || location.href)}`;
  }
  function skillTable(rows, topic, name, back) {
    return `<table class="skills"><thead><tr><th>Skill</th><th>Grade</th><th>Score</th><th></th></tr></thead><tbody>
      ${rows.map((r) => { const link = topic && r.status !== "secure" ? learnLink(topic, r.skill, name, back) : "";
        return `<tr><td>${r.skill.name}${link ? `<br><a class="learn" href="${esc(link)}">📘 Learn this skill step by step →</a>` : ""}</td><td>${r.skill.grade}</td><td class="num">${r.right} / ${r.total}</td>
        <td><span class="badge ${r.status}">${STATUS[r.status]}</span></td></tr>`; }).join("")}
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
    const full = buildQuiz(topic, data.tr, data.p, data.s);
    const ok = data.k.split("").map((c) => c === "1");
    // An unfinished set (ip): only the questions answered so far.
    const unfinished = !!data.ip || ok.length < full.length, quiz = unfinished ? full.slice(0, ok.length) : full;
    const rows = summarise(quiz, ok);
    const right = ok.filter(Boolean).length;
    const focus = rows.filter((r) => r.status === "focus");
    document.title = `${data.n} – ${topic.title} report`;
    app.innerHTML = `
      <a class="home-link no-print" href="../">← All topics</a>
      <h1>${esc(data.n)}: ${esc(topic.title)}</h1>
      <div class="card">
        ${unfinished ? `<div class="notice">⏳ <strong>Not finished yet:</strong> ${ok.length} of ${full.length} questions answered so far.</div>` : ""}
        <p class="score">${right} / ${ok.length} <span class="muted" style="font-size:1.1rem">(${ok.length ? Math.round((100 * right) / ok.length) : 0}%)</span></p>
        <p>${data.tr === "G" ? "Mixed topics" : `${TIERS[data.tr] ? `${TIERS[data.tr].name} (${TIERS[data.tr].grades})` : ""}`} · ${LENGTHS[data.p] || ""}<br>
        ${unfinished ? `Started ${dateText(data.st)}${data.u ? ` · last worked on ${dateText(data.u)}` : ""}` : `Finished ${dateText(data.et)} · took ${minutes(data.et - data.st)}`}</p>
        ${focus.length ? `<p><strong>Focus next:</strong> ${focus.map((r) => `${r.skill.name} (grade ${r.skill.grade})`).join(", ")}</p>` : `<p><strong>No skills scored zero.</strong></p>`}
        <button class="no-print" onclick="window.print()">🖨️ Print or save as PDF</button>
      </div>
      ${typeof data.ask === "number" && full[data.ask] ? (() => { const q = full[data.ask]; return `<div class="card ask-card"><h2>🙋 ${esc(data.n)} asked about question ${data.ask + 1}</h2>
        <div class="qreport"><div class="head"><span>${q.skill.name} (grade ${q.skill.grade})</span></div><div class="question">${q.q}</div>
        ${q.type === "mc" ? `<ol type="A">${q.options.map((o) => `<li>${o}</li>`).join("")}</ol>` : ""}
        <p class="ans">Their answer when they asked: <strong>${esc(data.aa || "(nothing yet)")}</strong> · Correct answer: <strong>${esc(answerText(q))}</strong></p>
        <details class="method" open><summary>Method</summary><div>${q.method}</div></details></div></div>`; })() : ""}
      <div class="card"><h2>Skills</h2>${skillTable(rows, topic, data.n, location.href)}</div>
      <div class="card"><h2>${unfinished ? "Questions answered so far" : "Every question"}</h2>
        ${quiz.map((q, i) => `
          <div class="qreport">
            <div class="head"><span>Q${i + 1} · ${q.skill.name} (grade ${q.skill.grade})</span>
              <span class="mark ${ok[i] ? "good" : "bad"}">${ok[i] ? "✓ Correct" : "✗ Wrong"}</span></div>
            <div class="question">${q.q}</div>
            <p class="ans">Answered: <strong>${esc(studentText(q, data.a[i]))}</strong>${ok[i] ? "" : ` · Correct answer: <strong>${esc(answerText(q))}</strong>`}</p>
            <details class="method"><summary>Method</summary><div>${q.method}</div></details>
          </div>`).join("")}
      </div>`;
  }

  Object.assign(internals, { parseExpr, evalAst, parseIneq, parseNum, parseFrac, isStdForm });
  window.Practice = { DISCLAIMER, makeSet, makeTierSet, makeBand, inTier, internals, TUTOR_EMAIL, RESULTS_URL, TIERS, STATUS, util, check, answerText, buildQuiz, summarise, encode, decode, runTopic, showReport };
})();
