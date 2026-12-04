/* Simplifying and substituting – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, gcd, gcdAll, fmt, nfmt, poly, terms, br, nz, mc, MINUS, shuffle } = window.Practice.util;
  const V2 = [["a", "b"], ["x", "y"], ["p", "q"], ["m", "n"]];
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const par = (n) => (n < 0 ? `(${MINUS}${-n})` : String(n));

  const skills = [
    {
      id: "notation", name: "Algebraic notation and vocabulary", grade: 1,
      gen(r) {
        const v = ri(r, 0, 4), L = pick(r, ["a", "b", "n", "x", "y", "t"]);
        if (v === 0) {
          const [long, short, wrong] = pick(r, [[`${L} × 3`, `3${L}`, [`${L}3`, `${L} + 3`, `${L}³`]], [`${L} × ${L}`, `${L}²`, [`2${L}`, `${L}${L}2`, `${L} + ${L}`]], [`${L} ÷ 4`, `${L}/4`, [`4${L}`, `4/${L}`, `${L} − 4`]], [`${L} + ${L} + ${L}`, `3${L}`, [`${L}³`, `${L}3`, `3 + ${L}`]], [`2 × ${L} × ${L}`, `2${L}²`, [`(2${L})²`, `4${L}`, `2${L}2`]]]);
          return { q: `How is <strong>${long}</strong> written in algebra?`, ...mc(r, short, wrong),
            method: `Algebra has conventions: the number goes first and the × sign is left out (3 × ${L} = 3${L}); ${L} × ${L} = ${L}²; division is written as a fraction.<br>So ${long} = <strong>${short}</strong>.` };
        }
        if (v === 1) {
          const c = ri(r, 2, 9), k = ri(r, 1, 9), sign = pick(r, ["+", "−"]), expr = `${c}${L} ${sign} ${k}`, what = pick(r, ["coefficient", "term", "constant"]);
          const ans = what === "coefficient" ? `${c}` : what === "term" ? `${c}${L}` : `${k}`;
          return { q: `In the expression <strong>${expr}</strong>, which is the <strong>${what}</strong>${what === "coefficient" ? ` of ${L}` : what === "term" ? ` containing ${L}` : " term"}?`, ...mc(r, ans, [`${c}`, `${c}${L}`, `${k}`, L, `${c}${L} ${sign} ${k}`].filter((x) => x !== ans).slice(0, 3)),
            method: `Terms are the parts separated by + or −: ${c}${L} and ${k}. The <strong>coefficient</strong> is the number in front of the letter (${c}); the <strong>constant</strong> is the number on its own (${k}).<br>Answer: <strong>${ans}</strong>.` };
        }
        if (v === 2) {
          const [item, ans] = pick(r, [[`3${L} + 5`, "An expression"], [`3${L} + 5 = 20`, "An equation"], [`A = lw`, "A formula"], [`2(${L} + 1) ≡ 2${L} + 2`, "An identity"]]);
          return { q: `What is <strong>${item}</strong>?`, ...mc(r, ans, ["An expression", "An equation", "A formula", "An identity"].filter((x) => x !== ans)),
            method: `An <strong>expression</strong> has no equals sign; an <strong>equation</strong> is true for particular values; a <strong>formula</strong> links different quantities; an <strong>identity</strong> (≡) is true for every value.<br>So it's <strong>${ans.toLowerCase()}</strong>.` };
        }
        if (v === 3) {
          const [right, wrong] = pick(r, [[`2${L}`, [`${L} + 1`, `${L}²`, `3${L}`]], [`2${L} + 1`, [`${L} + 1`, `2${L}`, `${L}²`]], [`${L} + ${L}`, [`${L} + 2`, `3${L}`, `${L}²`]]]);
          const what = right.includes("+ 1") ? "always odd" : "always even";
          return { q: `<strong>${L}</strong> stands for any whole number. Which expression is <strong>${what}</strong>?`, ...mc(r, right, wrong),
            method: `Try a few values of ${L} (1, 2, 3…): ${right} gives ${[1, 2, 3].map((k) => (right.includes("+ 1") ? 2 * k + 1 : 2 * k)).join(", ")}, ${what}. A letter can stand for any number, so this is true whichever number ${L} is.` };
        }
        const k = ri(r, 2, 9), c = ri(r, 2, 12);
        return { q: `In the equation <strong>${L} + ${c} = ${k + c}</strong>, what does ${L} stand for?`, ...mc(r, `One particular number, ${k}`, [`Any number at all`, `The letter ${L}`, `${k + c}`]),
          method: `Here ${L} is an unknown with one value that makes the equation true: ${L} = <strong>${k}</strong>. (In an expression like 2${L} + 1, ${L} can be any number.)` };
      },
    },
    {
      id: "collect", name: "Collecting like terms", grade: 2,
      gen(r) {
        const [u, v] = pick(r, V2), a = ri(r, 2, 9), b = nz(r, -6, 6), c = nz(r, -7, 7), d = nz(r, -6, 6);
        if (a + c === 0 || b + d === 0) return this.gen(r);
        const ans = terms([[a + c, u], [b + d, v]]);
        return { q: `Simplify <strong>${terms([[a, u], [b, v], [c, u], [d, v]])}</strong>.`, type: "expr", expr: ans, form: "simplified",
          method: `Collect the ${u} terms: ${a} ${sg(c)} = ${a + c}, so ${terms([[a + c, u]])}.<br>Collect the ${v} terms: ${b} ${sg(d)} = ${b + d}, so ${terms([[b + d, v]])}.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "subsimple", name: "Substituting into simple expressions", grade: 2,
      gen(r) {
        const a = ri(r, 2, 9), b = nz(r, -9, 9), x = ri(r, 1, 10), v = pick(r, ["x", "n", "t"]);
        return { q: `Work out the value of <strong>${poly([a, b], v)}</strong> when <strong>${v} = ${x}</strong>.`, type: "num", answer: a * x + b,
          method: `Replace ${v} with ${x}: ${a} × ${x} ${sg(b)} = ${a * x} ${sg(b)} = <strong>${a * x + b}</strong>.` };
      },
    },
    {
      id: "expand1", name: "Expanding single brackets", grade: 3,
      gen(r) {
        const v = pick(r, ["x", "y", "a"]);
        if (r() < 0.7) { let k; do { k = nz(r, -7, 9); } while (k === 1); const a = ri(r, 1, 6), b = nz(r, -9, 9); const ans = poly([k * a, k * b], v);
          return { q: `Expand <strong>${k === -1 ? MINUS : k}${br(a, b, v)}</strong>.`, type: "expr", expr: ans, form: "expanded",
            method: `Multiply each term inside the bracket by ${k}: ${k} × ${poly([a, 0], v)} = ${poly([k * a, 0], v)} and ${k} × ${b} = ${k * b}.<br>Answer: <strong>${ans}</strong>.` }; }
        const b = nz(r, -9, 9), ans = poly([1, b, 0], v);
        return { q: `Expand <strong>${v}(${poly([1, b], v)})</strong>.`, type: "expr", expr: ans, form: "expanded",
          method: `${v} × ${v} = ${v}² and ${v} × ${b} = ${poly([b, 0], v)}.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "expandsimp", name: "Expanding and simplifying, including (a + b)(a − b)", grade: 3,
      gen(r) {
        const L = pick(r, ["a", "x", "y", "n"]), v = ri(r, 0, 2);
        if (v === 0) {
          const k = ri(r, 10, 30), m = ri(r, 2, 5), p = ri(r, 2, 6), q = ri(r, 1, 9), c = k - m * q, ans = `${c}${-m * p < 0 ? " − " : " + "}${Math.abs(m * p)}${L}`;
          return { q: `Expand and simplify <strong>${k} − ${m}(${p}${L} + ${q})</strong>.`, type: "expr", expr: `${c}-${m * p}*${L}`, form: "expanded", show: `${c} − ${m * p}${L}`, placeholder: `e.g. 4 − 6${L}`,
            method: `Multiply out the bracket, keeping the minus sign: −${m} × ${p}${L} = −${m * p}${L} and −${m} × ${q} = −${m * q}.<br>${k} − ${m * p}${L} − ${m * q} = <strong>${c} − ${m * p}${L}</strong>.` };
        }
        if (v === 1) {
          const a = ri(r, 2, 6), b = ri(r, 1, 7), c = ri(r, 2, 6), d = ri(r, 1, 7);
          return { q: `Expand and simplify <strong>${a}(${L} + ${b}) + ${c}(${L} + ${d})</strong>.`, type: "expr", expr: `${a + c}*${L}+${a * b + c * d}`, form: "expanded", show: `${a + c}${L} + ${a * b + c * d}`, placeholder: `e.g. 5${L} + 12`,
            method: `${a}${L} + ${a * b} + ${c}${L} + ${c * d}. Collect like terms: <strong>${a + c}${L} + ${a * b + c * d}</strong>.` };
        }
        const k = ri(r, 1, 9), two = r() < 0.3 ? 2 : 1, A = two === 1 ? L : `2${L}`;
        return { q: `Expand <strong>(${A} + ${k})(${A} − ${k})</strong>.`, type: "expr", expr: `${two * two}*${L}^2-${k * k}`, form: "expanded", show: `${two === 1 ? "" : 4}${L}² − ${k * k}`, placeholder: `e.g. ${L}² − 9`,
          method: `${A} × ${A} = ${two === 1 ? "" : 4}${L}², the middle terms −${k}${A} and +${k}${A} cancel, and ${k} × −${k} = −${k * k}.<br>Answer: <strong>${two === 1 ? "" : 4}${L}² − ${k * k}</strong>. This is the difference of two squares.` };
      },
    },
    {
      id: "subcomplex", name: "Substituting into formulae", grade: 3,
      gen(r) {
        const a = nz(r, -5, 6), b = nz(r, -5, 6), v = ri(r, 0, 2);
        if (v === 0) { const ans = 2 * a * a - 3 * b; return { q: `a = ${a} and b = ${b}.<br>Work out <strong>2a² − 3b</strong>.`, type: "num", answer: ans, method: `2 × ${par(a)}² − 3 × ${par(b)} = 2 × ${a * a} − ${3 * b < 0 ? `(${3 * b})` : 3 * b} = <strong>${ans}</strong>.<br>Remember: square before multiplying, and a negative squared is positive.` }; }
        if (v === 1) { const u = ri(r, 2, 15), t = ri(r, 2, 8), acc = ri(r, 2, 6), ans = u * t + 0.5 * acc * t * t; return { q: `Use the formula <strong>s = ut + ½at²</strong> to find s when u = ${u}, t = ${t} and a = ${acc}.`, type: "num", answer: ans, method: `s = ${u} × ${t} + ½ × ${acc} × ${t}² = ${u * t} + ½ × ${acc} × ${t * t} = ${u * t} + ${nfmt(0.5 * acc * t * t)} = <strong>${nfmt(ans)}</strong>.` }; }
        const ans = (a * b - a) ; return { q: `x = ${a} and y = ${b}.<br>Work out <strong>xy − x</strong>.`, type: "num", answer: ans, method: `xy = ${par(a)} × ${par(b)} = ${a * b}. Then ${a * b} − ${par(a)} = <strong>${ans}</strong>.` };
      },
    },
    {
      id: "factorise1", name: "Factorising into a single bracket", grade: 4,
      gen(r) {
        const v = pick(r, ["x", "y", "a"]);
        if (r() < 0.6) { let k, a, b; do { k = ri(r, 2, 9); a = ri(r, 1, 6); b = nz(r, -9, 9); } while (gcd(a, b) !== 1);
          return { q: `Factorise fully <strong>${poly([k * a, k * b], v)}</strong>.`, type: "expr", expr: `${k}(${poly([a, b], v)})`, form: "factorised", outer: String(k),
            method: `The highest common factor of ${k * a} and ${Math.abs(k * b)} is ${k}.<br>${poly([k * a, k * b], v)} = <strong>${k}(${poly([a, b], v)})</strong>. Check by expanding.` }; }
        let k, b; do { k = ri(r, 1, 6); b = nz(r, -9, 9); } while (gcd(k, b) !== 1 && k > 1 && false);
        const g = gcd(k, b), out = `${g === 1 ? "" : g}${v}`;
        return { q: `Factorise fully <strong>${poly([k, k * 0 + b, 0], v)}</strong>.`, type: "expr", expr: `${out}(${poly([k / g, b / g], v)})`, form: "factorised", outer: out,
          method: `Both terms have a common factor of ${out}.<br>${poly([k, b, 0], v)} = <strong>${out}(${poly([k / g, b / g], v)})</strong>.` };
      },
    },
    {
      id: "expand2", name: "Expanding double brackets", grade: 4,
      gen(r) {
        const a = nz(r, -9, 9), b = nz(r, -9, 9), ans = poly([1, a + b, a * b]);
        return { q: `Expand and simplify <strong>(${poly([1, a])})(${poly([1, b])})</strong>.`, type: "expr", expr: ans, form: "expanded",
          method: `Grid or FOIL: x × x = x², x × ${b} = ${poly([b, 0])}, ${a} × x = ${poly([a, 0])}, ${a} × ${b} = ${a * b}.<br>Collect the x terms: ${a} ${sg(b)} = ${a + b}.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "identity", name: "Equations, expressions, formulae and identities", grade: 4,
      gen(r) {
        const k = ri(r, 2, 6), a = ri(r, 1, 5), b = ri(r, 1, 9);
        const items = {
          identity: `${k}(x + ${a}) ≡ ${k}x + ${k * a}`,
          equation: `${k}x + ${a} = ${k * b + a}`,
          expression: `${k}x + ${a}y`,
          formula: `A = lw`,
        };
        const want = pick(r, Object.keys(items));
        return { q: `Which of these is an <strong>${want}</strong>?`, ...mc(r, items[want], Object.values(items).filter((x) => x !== items[want])),
          method: `Expression: terms with no equals sign. Equation: true for particular values only. Formula: a rule linking different variables. Identity (≡): true for <em>every</em> value.<br>Answer: <strong>${items[want]}</strong>.` };
      },
    },
    {
      id: "factorquad", name: "Factorising quadratics and the difference of two squares", grade: 5,
      gen(r) {
        if (r() < 0.3) { const k = ri(r, 1, 12), v = pick(r, ["x", "y"]); return { q: `Factorise <strong>${v}² − ${k * k}</strong>.`, type: "expr", expr: `(${v}+${k})(${v}-${k})`, show: `(${v} + ${k})(${v} − ${k})`, form: "factorised",
          method: `This is the difference of two squares: ${v}² − ${k}². So it factorises to <strong>(${v} + ${k})(${v} − ${k})</strong>.` }; }
        let a, b; do { a = nz(r, -9, 9); b = nz(r, -9, 9); } while (a + b === 0);
        const s = poly([1, a + b, a * b]);
        return { q: `Factorise <strong>${s}</strong>.`, type: "expr", expr: `(x${a < 0 ? "" : "+"}${a})(x${b < 0 ? "" : "+"}${b})`, show: `(${poly([1, a])})(${poly([1, b])})`, form: "factorised",
          method: `Find two numbers that multiply to ${a * b} and add to ${a + b}: ${a} and ${b}.<br>Answer: <strong>(${poly([1, a])})(${poly([1, b])})</strong>.` };
      },
    },
    {
      id: "factorquad2", name: "Factorising quadratics where a > 1", grade: 6,
      gen(r) {
        let p, q, s, t; do { p = ri(r, 2, 5); q = nz(r, -7, 7); s = 1; t = nz(r, -7, 7); if (r() < 0.3) s = ri(r, 2, 3); } while (gcd(p, Math.abs(q)) !== 1 || gcd(s, Math.abs(t)) !== 1);
        const A = p * s, B = p * t + q * s, C = q * t; if (!B) return this.gen(r);
        const f1 = `(${poly([p, q])})`, f2 = `(${poly([s, t])})`;
        return { q: `Factorise <strong>${poly([A, B, C])}</strong>.`, type: "expr", expr: f1 + f2, show: f1 + f2, form: "factorised", outer: "1",
          method: `Multiply a × c: ${A} × ${C} = ${A * C}. Find two numbers that multiply to ${A * C} and add to ${B}: ${p * t} and ${q * s}.<br>Split the middle: ${A}x² ${sg(p * t)}x ${sg(q * s)}x ${sg(C)}, then factorise in pairs.<br>Answer: <strong>${f1}${f2}</strong>.` };
      },
    },
    {
      id: "algfrac", name: "Simplifying algebraic fractions", grade: 7,
      gen(r) {
        let a, b, c; do { a = nz(r, -6, 6); b = nz(r, -6, 6); c = nz(r, -6, 6); } while (a === b || a === c || b === c);
        if (r() < 0.5) return { q: `Simplify fully <strong>(${poly([1, a + b, a * b])}) / (${poly([1, a])})</strong>.`, type: "expr", expr: poly([1, b]), form: "nosq",
          method: `Factorise the top: ${poly([1, a + b, a * b])} = (${poly([1, a])})(${poly([1, b])}).<br>Cancel the common factor (${poly([1, a])}): <strong>${poly([1, b])}</strong>.` };
        return { q: `Simplify fully <strong>(${poly([1, a + b, a * b])}) / (${poly([1, a + c, a * c])})</strong>.`, type: "expr", expr: `(${poly([1, b])})/(${poly([1, c])})`, form: "nosq", keys: ["(", ")", "/", "−"],
          method: `Factorise top and bottom: (${poly([1, a])})(${poly([1, b])}) / (${poly([1, a])})(${poly([1, c])}).<br>Cancel (${poly([1, a])}): <strong>(${poly([1, b])}) / (${poly([1, c])})</strong>.` };
      },
    },
    {
      id: "expand3", name: "Expanding three brackets", grade: 8,
      gen(r) {
        const a = nz(r, -5, 5), b = nz(r, -5, 5), c = nz(r, -5, 5);
        const q2 = [1, a + b, a * b], ans = poly([1, q2[1] + c, q2[2] + q2[1] * c, q2[2] * c]);
        return { q: `Expand and simplify <strong>(${poly([1, a])})(${poly([1, b])})(${poly([1, c])})</strong>.`, type: "expr", expr: ans, form: "expanded",
          method: `First two brackets: (${poly([1, a])})(${poly([1, b])}) = ${poly(q2)}.<br>Multiply by (${poly([1, c])}): every term × x, then every term × ${c}, and collect.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "functions", name: "Composite and inverse functions", grade: 9,
      gen(r) {
        const a = ri(r, 2, 6), b = nz(r, -9, 9), c = ri(r, 2, 5), d = nz(r, -6, 6), v = ri(r, 0, 2);
        const f = poly([a, b]), g = poly([c, d]);
        if (v === 0) return { q: `f(x) = ${f}. Find <strong>f⁻¹(x)</strong>.`, type: "expr", expr: `(x${b < 0 ? "+" : "-"}${Math.abs(b)})/${a}`, show: `(x ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${a}`, keys: ["(", ")", "/", "−"],
          method: `Write y = ${f} and swap x and y: x = ${poly([a, b], "y")}.<br>Rearrange for y: x ${b < 0 ? "+" : MINUS} ${Math.abs(b)} = ${a}y, so y = (x ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${a}.<br>Answer: <strong>f⁻¹(x) = (x ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${a}</strong>.` };
        if (v === 1) { const ans = poly([a * c, a * d + b]); return { q: `f(x) = ${f} and g(x) = ${g}. Find <strong>fg(x)</strong>, simplified.`, type: "expr", expr: ans, form: "expanded",
          method: `fg(x) means do g first, then f: f(${g}) = ${a}(${g}) ${sg(b)} = ${poly([a * c, a * d])} ${sg(b)} = <strong>${ans}</strong>.` }; }
        const x = ri(r, -3, 5), gx = c * x + d, ans = a * gx + b;
        return { q: `f(x) = ${f} and g(x) = ${g}. Work out <strong>fg(${x})</strong>.`, type: "num", answer: ans,
          method: `Do g first: g(${x}) = ${c} × ${par(x)} ${sg(d)} = ${gx}.<br>Then f(${gx}) = ${a} × ${par(gx)} ${sg(b)} = <strong>${ans}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "simplifying-and-substituting", title: "Simplifying and substituting", strand: "Algebra",
    intro: "Collecting like terms, substitution, expanding and factorising brackets, algebraic fractions and functions.",
    skills,
  };
})();
