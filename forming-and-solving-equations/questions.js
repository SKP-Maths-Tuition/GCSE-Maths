/* Forming and solving equations – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, gcd, fmt, nfmt, poly, terms, nz, mc, MINUS, round2 } = window.Practice.util;
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const par = (n) => (n < 0 ? `(${MINUS}${-n})` : String(n));
  const D = window.Diagrams;
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(Math.abs(n), d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };

  const skills = [
    {
      id: "machines", name: "Function machines", grade: 1,
      gen(r) {
        const m = ri(r, 2, 9), a = ri(r, 1, 15), x = ri(r, 1, 12), out = x * m + a;
        return { q: `A number goes into this function machine:<br><strong>input → × ${m} → + ${a} → output</strong><br>The output is <strong>${out}</strong>. What was the input?`, type: "num", answer: x,
          method: `Work backwards with the inverse operations: ${out} − ${a} = ${out - a}, then ${out - a} ÷ ${m} = <strong>${x}</strong>.` };
      },
    },
    {
      id: "solve1", name: "Solving one- and two-step equations", grade: 2,
      gen(r) {
        const a = ri(r, 2, 9), b = nz(r, -12, 15), x = nz(r, -6, 12), c = a * x + b;
        return { q: `Solve <strong>${poly([a, b])} = ${c}</strong>.`, type: "num", answer: x, placeholder: "x = ?",
          method: `${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)} from both sides: ${a}x = ${c - b}.<br>Divide by ${a}: <strong>x = ${x}</strong>.` };
      },
    },
    {
      id: "samesolution", name: "Equations with the same solution", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2), x = ri(r, 2, 9), mk = () => { const a = ri(r, 2, 9), b = ri(r, 1, 15), s = pick(r, [1, -1]); return { a, b: s * b, txt: `${a}x ${s > 0 ? "+" : "−"} ${b} = ${a * x + s * b}` }; };
        if (v === 0) {
          const e1 = mk(); let e2; do e2 = mk(); while (e2.a === e1.a);
          const wrongs = []; while (wrongs.length < 3) { const a = ri(r, 2, 9), b = ri(r, 1, 12), y = x + pick(r, [1, -1, 2]); const t = `${a}x + ${b} = ${a * y + b}`; if (!wrongs.includes(t)) wrongs.push(t); }
          return { q: `<strong>x = ${x}</strong> is the solution of <strong>${e1.txt}</strong>. Which other equation also has the solution x = ${x}?`, ...mc(r, e2.txt, wrongs),
            method: `Substitute x = ${x} into each one. ${e2.txt.split(" = ")[0].replace("x", ` × ${x}`)} = ${e2.a * x + e2.b}, which matches, so <strong>${e2.txt}</strong>.<br>Many different equations can share the same solution.` };
        }
        if (v === 1) {
          const a = ri(r, 2, 9), b = ri(r, 1, 20), c = a * x - b;
          return { q: `Find the missing number so that this equation has the solution <strong>x = ${x}</strong>:<br><strong>${a}x − ? = ${c}</strong>`, type: "num", answer: b,
            method: `With x = ${x}: ${a} × ${x} = ${a * x}. ${a * x} − ? = ${c}, so ? = <strong>${b}</strong>.` };
        }
        const a = ri(r, 2, 6), k = ri(r, 2, 5), b = ri(r, 1, 9);
        const eqs = [`${a}x = ${a * x}`, `${a}x + ${b} = ${a * x + b}`, `${a * k}x = ${a * k * x}`, `${a}x − ${b} = ${a * x - b}`];
        return { q: `These equations all have the same solution:<br><strong>${eqs.join("&nbsp;&nbsp;&nbsp;")}</strong><br>What is the solution?`, type: "num", answer: x, prefix: "x =",
          method: `Each one is made from ${a}x = ${a * x} by doing the same thing to both sides (adding ${b}, multiplying by ${k}, …), so they all balance at the same value: <strong>x = ${x}</strong>.` };
      },
    },
    {
      id: "balance", name: "Equations: balancing and checking solutions", grade: 2,
      gen(r) {
        const v = ri(r, 0, 5), x = ri(r, 2, 9), a = ri(r, 2, 6), b = ri(r, 1, 12);
        if (v === 0) {
          const test = pick(r, [x, x + 1, x - 1]), lhs = a * test + b, right = test === x ? "Yes" : "No";
          return { q: `Is <strong>x = ${test}</strong> a solution of <strong>${a}x + ${b} = ${a * x + b}</strong>?`, ...mc(r, right, [right === "Yes" ? "No" : "Yes"]),
            method: `Substitute x = ${test}: ${a} × ${test} + ${b} = ${lhs}. ${lhs === a * x + b ? `That equals ${a * x + b}, so both sides balance: <strong>yes</strong>.` : `That's not ${a * x + b}, so the sides don't balance: <strong>no</strong>.`}` };
        }
        if (v === 1) {
          const right = `Subtract ${b} from both sides`;
          return { q: `To solve <strong>${a}x + ${b} = ${a * x + b}</strong>, what's a good first step that keeps the equation balanced?`, ...mc(r, right, [`Subtract ${b} from the left side only`, `Divide the left side by ${a}`, `Add ${b} to both sides`]),
            method: `Whatever you do to one side you must do to the other. ${right}: ${a}x = ${a * x}, then divide both sides by ${a}: x = ${x}.` };
        }
        if (v === 2) {
          const [eq, ans] = pick(r, [["3x + 2 = 11", "Linear"], ["x² = 16", "Quadratic"], ["2x − 5 = x + 1", "Linear"], ["x² + 3x = 10", "Quadratic"], ["x³ = 27", "Cubic"], ["12/x = 4", "Reciprocal"]]);
          return { q: `What type of equation is <strong>${eq}</strong>?`, ...mc(r, ans, ["Linear", "Quadratic", "Cubic", "Reciprocal"].filter((y) => y !== ans)),
            method: `Linear equations have x only to the power 1; quadratics have x²; cubics x³; reciprocal equations have x on the bottom of a fraction. So it's <strong>${ans.toLowerCase()}</strong>.` };
        }
        if (v === 3) {
          const p = ri(r, 2, 5), q = ri(r, 1, 6), rhs = p * (x + q), right = `${p}x + ${p * q} = ${rhs}`;
          return { q: `Which equation is the same as <strong>${p}(x + ${q}) = ${rhs}</strong> with the bracket removed?`, ...mc(r, right, [`${p}x + ${q} = ${rhs}`, `x + ${q} = ${rhs}`, `${p}x + ${p + q} = ${rhs}`]),
            method: `The ${p} multiplies everything in the bracket: ${p} × x + ${p} × ${q} = <strong>${right}</strong>.<br>Another way: divide both sides by ${p} first: x + ${q} = ${x + q}. Both give x = ${x}.` };
        }
        if (v === 4) {
          const k = pick(r, [12, 18, 20, 24, 30, 36, 40, 60]), divs = [2, 3, 4, 5, 6].filter((d) => k % d === 0), s = pick(r, divs);
          return { q: `Solve <strong>${k}/x = ${k / s}</strong>.`, type: "num", answer: s, prefix: "x =",
            method: `Multiply both sides by x: ${k} = ${k / s}x. Divide by ${k / s}: x = <strong>${s}</strong>. Check: ${k} ÷ ${s} = ${k / s}.` };
        }
        const c = ri(r, 1, 5);
        return { q: `Collect like terms to get the equation ready to solve, then solve: <strong>${a}x + ${b} + ${c}x = ${(a + c) * x + b}</strong>`, type: "num", answer: x, prefix: "x =",
          method: `Collect the x terms: ${a + c}x + ${b} = ${(a + c) * x + b}. Subtract ${b}: ${a + c}x = ${(a + c) * x}. Divide by ${a + c}: <strong>x = ${x}</strong>.` };
      },
    },
    {
      id: "relations", name: "Writing a relationship in different ways", grade: 2,
      gen(r) {
        const [p, q, s] = pick(r, [["a", "b", "c"], ["x", "y", "z"], ["p", "q", "r"]]), add = r() < 0.5, which = pick(r, [q, s]), other = which === q ? s : q;
        if (add) { const right = `${which} = ${p} − ${other}`;
          return { q: `<strong>${p} = ${q} + ${s}</strong>. Which of these is also true?`, ...mc(r, right, [`${which} = ${p} + ${other}`, `${which} = ${other} − ${p}`, `${p} = ${which} − ${other}`]),
            method: `An addition fact gives subtraction facts too (like 7 = 4 + 3 gives 3 = 7 − 4). So <strong>${right}</strong>.` }; }
        const right = `${which} = ${p}/${other}`;
        return { q: `<strong>${p} = ${q}${s}</strong> (that's ${q} × ${s}). Which of these is also true?`, ...mc(r, right, [`${which} = ${p}${other}`, `${which} = ${other}/${p}`, `${which} = ${p} − ${other}`]),
          method: `A multiplication fact gives division facts (like 12 = 3 × 4 gives 4 = 12/3). So <strong>${right}</strong>.` };
      },
    },
    {
      id: "form1", name: "Writing expressions and formulae from words", grade: 2,
      gen(r) {
        const [it1, v1, it2, v2] = pick(r, [["pens", "p", "rulers", "r"], ["apples", "a", "bananas", "b"], ["adult tickets", "a", "child tickets", "c"], ["books", "b", "comics", "c"]]);
        const m = ri(r, 2, 7), n = ri(r, 2, 7), ans = terms([[m, v1], [n, v2]]);
        return { q: `${it1[0].toUpperCase() + it1.slice(1)} cost <strong>${v1}</strong> pence each and ${it2} cost <strong>${v2}</strong> pence each.<br>Write an expression for the total cost, in pence, of <strong>${m} ${it1}</strong> and <strong>${n} ${it2}</strong>.`, type: "expr", expr: ans, form: "simplified",
          method: `${m} ${it1} cost ${m} × ${v1} = ${m}${v1}. ${n} ${it2} cost ${n}${v2}.<br>Total: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "bothsides", name: "Unknowns on both sides and brackets", grade: 3,
      gen(r) {
        if (r() < 0.5) { let a, c; do { a = ri(r, 2, 9); c = ri(r, 1, 8); } while (a <= c); const x = nz(r, -6, 10), b = nz(r, -12, 12), d = (a - c) * x + b;
          return { q: `Solve <strong>${poly([a, b])} = ${poly([c, d])}</strong>.`, type: "num", answer: x, placeholder: "x = ?",
            method: `Subtract ${c}x from both sides: ${poly([a - c, b])} = ${d}.<br>${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${a - c}x = ${d - b}.<br>Divide by ${a - c}: <strong>x = ${x}</strong>.` }; }
        const k = ri(r, 2, 6), b = nz(r, -7, 9), x = nz(r, -5, 10), c = k * (x + b);
        return { q: `Solve <strong>${k}(${poly([1, b])}) = ${c}</strong>.`, type: "num", answer: x, placeholder: "x = ?",
          method: `Divide both sides by ${k}: ${poly([1, b])} = ${c / k} (or expand first: ${poly([k, k * b])} = ${c}).<br>${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: <strong>x = ${x}</strong>.` };
      },
    },
    {
      id: "form2", name: "Forming and solving equations from shapes and words", grade: 3,
      gen(r) {
        const a = ri(r, 2, 5), b = ri(r, 1, 9), c = ri(r, 1, 4), x = ri(r, 2, 9), P = 2 * (a * x + b + c * x);
        return { q: `A rectangle has length <strong>${poly([a, b])}</strong> cm and width <strong>${poly([c, 0])}</strong> cm.<br>Its perimeter is <strong>${P} cm</strong>. Find x.`, type: "num", answer: x, placeholder: "x = ?",
          method: `Perimeter = 2 × (length + width) = 2(${poly([a + c, b])}) = ${poly([2 * (a + c), 2 * b])}.<br>So ${poly([2 * (a + c), 2 * b])} = ${P}, giving ${2 * (a + c)}x = ${P - 2 * b} and <strong>x = ${x}</strong>.` };
      },
    },
    {
      id: "bothbrackets", name: "Equations with brackets on both sides", grade: 4,
      gen(r) {
        for (;;) {
          const p = ri(r, 2, 6), a = nz(r, -6, 6), q = ri(r, 1, 5), b = nz(r, -6, 8), x = nz(r, -5, 9);
          if (p === q) continue;
          const L = p * (x + a), R = q * (x + b);
          const c = L - R; // p(x + a) = q(x + b) + c
          if (Math.abs(c) > 40) continue;
          const rhs = c ? `${q}(${poly([1, b])}) ${sg(c)}` : `${q}(${poly([1, b])})`;
          return { q: `Solve <strong>${p}(${poly([1, a])}) = ${rhs}</strong>.`, type: "num", answer: x, placeholder: "x = ?",
            method: `Expand: ${poly([p, p * a])} = ${poly([q, q * b + c])}.<br>Subtract ${q}x: ${poly([p - q, p * a])} = ${q * b + c}.<br>So ${p - q}x = ${q * b + c - p * a}, giving <strong>x = ${x}</strong>.` };
        }
      },
    },
    {
      id: "rearrange1", name: "Rearranging formulae", grade: 4,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const a = ri(r, 2, 9), b = nz(r, -9, 9); return { q: `Make <strong>x</strong> the subject of <strong>y = ${poly([a, b])}</strong>.`, type: "expr", expr: `(y${b < 0 ? "+" : "-"}${Math.abs(b)})/${a}`, show: `x = (y ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${a}`, placeholder: "x = …", keys: ["(", ")", "/", "−"],
          method: `${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: y ${b < 0 ? "+" : MINUS} ${Math.abs(b)} = ${a}x.<br>Divide by ${a}: <strong>x = (y ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${a}</strong>.` }; }
        if (v === 1) return { q: `Make <strong>u</strong> the subject of <strong>v = u + at</strong>.`, type: "expr", expr: "v-a*t", show: "u = v − at", placeholder: "u = …", method: `Subtract at from both sides: <strong>u = v − at</strong>.` };
        return { q: `Make <strong>h</strong> the subject of <strong>A = ½bh</strong>.`, type: "expr", expr: "2*A/b", show: "h = 2A/b", placeholder: "h = …", keys: ["/"], method: `Multiply by 2: 2A = bh. Divide by b: <strong>h = 2A/b</strong>.` };
      },
    },
    {
      id: "solvequad", name: "Solving quadratics by factorising", grade: 5,
      gen(r) {
        let a, b; do { a = nz(r, -9, 9); b = nz(r, -9, 9); } while (a === b);
        return { q: `Solve <strong>${poly([1, -(a + b), a * b])} = 0</strong>.`, type: "list", answer: [a, b], placeholder: "e.g. x = 2 or x = −5", keys: ["−"],
          method: `Factorise: (${poly([1, -a])})(${poly([1, -b])}) = 0.<br>One bracket must be 0: <strong>x = ${a} or x = ${b}</strong>.` };
      },
    },
    {
      id: "quadgraph", name: "Solving quadratics using a graph", grade: 5,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 3) {
          const c = pick(r, [2, 3, 5, 6, 7, 8, 10]), s = Math.sqrt(c), ans = Math.round(s * 10) / 10;
          return { q: `Here is the graph of <strong>y = x² ${MINUS} ${c}</strong>. Use it to find approximate solutions to <strong>x² ${MINUS} ${c} = 0</strong>, to 1 decimal place.${D.grid({ xmin: -4, xmax: 4, ymin: -c - 1, ymax: 6, unit: 30, curves: [{ f: (x) => x * x - c }] })}`, type: "list", answer: [-ans, ans], tol: 0.2, placeholder: "e.g. -1.4, 1.4",
            method: `Read off where the curve crosses the x-axis (y = 0): x ≈ ${MINUS}${ans} and x ≈ ${ans}.<br>(Exactly, x = ±√${c} = ±${s.toFixed(3)}…) Answer: <strong>x ≈ ${MINUS}${ans}, ${ans}</strong>.` };
        }
        let p, q; do { p = ri(r, -4, 3); q = p + ri(r, 2, 5); } while (q > 5);
        const b = -(p + q), c = p * q, f = (x) => x * x + b * x + c, vx = (p + q) / 2, vy = f(vx), eq = poly([1, b, c]);
        const g = (o) => D.grid({ xmin: Math.min(-2, p - 1), xmax: Math.max(2, q + 1), ymin: Math.floor(vy) - 1, ymax: 8, unit: 20, curves: [{ f }], ...o });
        if (v === 0) return { q: `Here is the graph of <strong>y = ${eq}</strong>. Use the graph to solve <strong>${eq} = 0</strong>.${g({})}`, type: "list", answer: [p, q], placeholder: "e.g. -1, 3",
          method: `The solutions are where the curve crosses the x-axis (where y = 0): <strong>x = ${p}</strong> and <strong>x = ${q}</strong>.` };
        if (v === 1) {
          const x1 = ri(r, p - 1, Math.floor(vx) - (Number.isInteger(vx) ? 1 : 0)), x2 = p + q - x1, k = f(x1);
          if (k > 8 || k === 0) return this.gen(r);
          return { q: `Here is the graph of <strong>y = ${eq}</strong>. Use the graph to solve <strong>${eq} = ${k}</strong>.${g({ lines: [{ x1: -8, y1: k, x2: 8, y2: k, dashed: true }] })}`, type: "list", answer: [x1, x2], placeholder: "e.g. -1, 3",
            method: `Draw the line y = ${k} (dashed). The solutions are the x-values where it crosses the curve: <strong>x = ${x1}</strong> and <strong>x = ${x2}</strong>.` };
        }
        const k = pick(r, [Math.floor(vy) - 1, vy, Math.ceil(vy) + 2]), n = k < vy ? 0 : k === vy ? 1 : 2;
        return { q: `Here is the graph of <strong>y = ${eq}</strong>. How many solutions does <strong>${eq} = ${nfmt(k)}</strong> have?${g({})}`, ...mc(r, String(n), ["0", "1", "2"].filter((x) => x !== String(n))),
          method: `Imagine the line y = ${nfmt(k)}. The lowest point of the curve is at y = ${nfmt(vy)}. ${n === 0 ? "The line is below it, so it never meets the curve" : n === 1 ? "The line just touches the turning point" : "The line crosses the curve twice"}: <strong>${n} solution${n === 1 ? "" : "s"}</strong>.` };
      },
    },
    {
      id: "simultaneous", name: "Simultaneous equations", grade: 5,
      gen(r) {
        for (;;) {
          const x = nz(r, -5, 8), y = nz(r, -5, 8), a = ri(r, 1, 5), b = nz(r, -4, 5), c = ri(r, 1, 5), d = nz(r, -4, 5);
          if (a * d - b * c === 0 || (a === c && b === d)) continue;
          const e1 = `${terms([[a, "x"], [b, "y"]])} = ${a * x + b * y}`, e2 = `${terms([[c, "x"], [d, "y"]])} = ${c * x + d * y}`;
          return { q: `Solve the simultaneous equations<br><strong>${e1}</strong><br><strong>${e2}</strong>`, type: "vals", answer: { x, y },
            method: `Make the coefficients of one letter the same (multiply the equations if needed), then add or subtract to eliminate it.<br>Solve for the remaining letter, then substitute back into one equation.<br>Answer: <strong>x = ${x}, y = ${y}</strong>. Check in both equations.` };
        }
      },
    },
    {
      id: "rearrange2", name: "Rearranging harder formulae", grade: 5,
      gen(r) {
        // Seven kinds of formula, with numbers that change, so there are lots of different questions.
        const v = ri(r, 0, 6), k = ri(r, 2, 9), a = ri(r, 1, 9);
        if (v === 0) {
          if (r() < 0.4) return { q: `Make <strong>r</strong> the subject of <strong>A = πr²</strong>.`, type: "expr", expr: "sqrt(A/p)", show: "r = √(A/π)", placeholder: "r = …", keys: ["√", "(", ")", "/", "π"], method: `Divide by π: r² = A/π. Square root: <strong>r = √(A/π)</strong>.` };
          return { q: `Make <strong>r</strong> the subject of <strong>A = ${k}r²</strong>.`, type: "expr", expr: `sqrt(A/${k})`, show: `r = √(A/${k})`, placeholder: "r = …", keys: ["√", "(", ")", "/"], method: `Divide by ${k}: r² = A/${k}. Square root: <strong>r = √(A/${k})</strong>.` };
        }
        if (v === 1) {
          const plus = r() < 0.5;
          return { q: `Make <strong>x</strong> the subject of <strong>y = (x ${plus ? "+" : "−"} ${a})/${k}</strong>.`, type: "expr", expr: `${k}*y${plus ? "-" : "+"}${a}`, show: `x = ${k}y ${plus ? "−" : "+"} ${a}`, placeholder: "x = …",
            method: `Multiply by ${k}: ${k}y = x ${plus ? "+" : "−"} ${a}. ${plus ? "Subtract" : "Add"} ${a}: <strong>x = ${k}y ${plus ? "−" : "+"} ${a}</strong>.` };
        }
        if (v === 2) {
          if (r() < 0.4) return { q: `Make <strong>x</strong> the subject of <strong>ax + b = cx + d</strong>.`, type: "expr", expr: "(d-b)/(a-c)", show: "x = (d − b)/(a − c)", placeholder: "x = …", keys: ["(", ")", "/", "−"], method: `Get the x terms on one side: ax − cx = d − b.<br>Factorise: x(a − c) = d − b.<br>Divide: <strong>x = (d − b)/(a − c)</strong>.` };
          return { q: `Make <strong>x</strong> the subject of <strong>ax + ${a} = bx + y</strong>.`, type: "expr", expr: `(y-${a})/(a-b)`, show: `x = (y − ${a})/(a − b)`, placeholder: "x = …", keys: ["(", ")", "/", "−"],
            method: `Get the x terms on one side: ax − bx = y − ${a}.<br>Factorise: x(a − b) = y − ${a}.<br>Divide: <strong>x = (y − ${a})/(a − b)</strong>.` };
        }
        if (v === 3) return { q: `Make <strong>t</strong> the subject of <strong>y = ${k}(t − w)</strong>.`, type: "expr", expr: `y/${k}+w`, show: `t = y/${k} + w`, placeholder: "t = …", keys: ["/"],
          method: `Divide by ${k}: y/${k} = t − w. Add w: <strong>t = y/${k} + w</strong>.` };
        if (v === 4) return { q: `Make <strong>x</strong> the subject of <strong>y = √(x/${k})</strong>.`, type: "expr", expr: `${k}*y^2`, show: `x = ${k}y²`, placeholder: "x = …", keys: ["²"],
          method: `Square both sides: y² = x/${k}. Multiply by ${k}: <strong>x = ${k}y²</strong>.` };
        if (v === 5) return { q: `Make <strong>v</strong> the subject of <strong>E = ½mv²</strong>.`, type: "expr", expr: "sqrt(2*E/m)", show: "v = √(2E/m)", placeholder: "v = …", keys: ["√", "(", ")", "/"],
          method: `Multiply by 2: 2E = mv². Divide by m: v² = 2E/m. Square root: <strong>v = √(2E/m)</strong>.` };
        // Only "− a" (so √((y + a)/k) can be checked with any positive y).
        const plus = false, sg = "−", undo = "+", undoAsc = "+";
        return { q: `Make <strong>x</strong> the subject of <strong>y = ${k}x² ${sg} ${a}</strong>.`, type: "expr", expr: `sqrt((y${undoAsc}${a})/${k})`, show: `x = √((y ${undo} ${a})/${k})`, placeholder: "x = …", keys: ["√", "(", ")", "/"],
          method: `${plus ? "Subtract" : "Add"} ${a}: y ${undo} ${a} = ${k}x². Divide by ${k}: x² = (y ${undo} ${a})/${k}. Square root: <strong>x = √((y ${undo} ${a})/${k})</strong>.` };
      },
    },
    {
      id: "iteration", name: "Iteration", grade: 6,
      gen(r) {
        const k = ri(r, 2, 9), x0 = ri(r, 1, 3);
        const f = (x) => Math.cbrt(k + 2 * x);
        const xs = [x0]; for (let i = 0; i < 3; i++) xs.push(f(xs[i]));
        const ans = +xs[3].toFixed(4);
        return { q: `Use the iteration formula <strong>xₙ₊₁ = ∛(${k} + 2xₙ)</strong> with <strong>x₀ = ${x0}</strong> to find <strong>x₃</strong>.<br>Give your answer to 4 decimal places.`, type: "num", answer: ans, tol: 0.00011, show: ans.toFixed(4),
          method: `x₁ = ∛(${k} + 2 × ${x0}) = ${xs[1].toFixed(6)}…<br>x₂ = ∛(${k} + 2 × x₁) = ${xs[2].toFixed(6)}…<br>x₃ = ∛(${k} + 2 × x₂) = <strong>${ans.toFixed(4)}</strong>.<br>Tip: use the ANS button on your calculator.` };
      },
    },
    {
      id: "quadformula", name: "Quadratics with a > 1 and the quadratic formula", grade: 6,
      gen(r) {
        if (r() < 0.5) {
          let p, q, s, t; do { p = ri(r, 2, 4); q = nz(r, -6, 6); s = 1; t = nz(r, -6, 6); } while (gcd(p, Math.abs(q)) !== 1 || q * s === p * t * -1);
          const A = p * s, B = p * t + q * s, C = q * t;
          return { q: `Solve <strong>${poly([A, B, C])} = 0</strong> by factorising.`, type: "list", answer: [-q / p, -t / s], show: `x = ${fr(-q, p)} or x = ${fr(-t, s)}`, placeholder: "e.g. x = 1/2 or x = −3", keys: ["/", "−"],
            method: `Factorise: (${poly([p, q])})(${poly([s, t])}) = 0.<br>So ${poly([p, q])} = 0 or ${poly([s, t])} = 0: <strong>x = ${fr(-q, p)} or x = ${fr(-t, s)}</strong>.` };
        }
        for (;;) {
          const a = ri(r, 1, 4), b = nz(r, -9, 9), c = nz(r, -9, 9), D = b * b - 4 * a * c;
          if (D <= 0 || Number.isInteger(Math.sqrt(D))) continue;
          const x1 = round2((-b + Math.sqrt(D)) / (2 * a)), x2 = round2((-b - Math.sqrt(D)) / (2 * a));
          return { q: `Solve <strong>${poly([a, b, c])} = 0</strong>. Give your answers to 2 decimal places.`, type: "list", answer: [x1, x2], tol: 0.011, show: `x = ${x1.toFixed(2)} or x = ${x2.toFixed(2)}`, placeholder: "e.g. 1.24, −3.57",
            method: `x = (−b ± √(b² − 4ac)) / 2a with a = ${a}, b = ${b}, c = ${c}.<br>b² − 4ac = ${b * b} ${sg(-4 * a * c)} = ${D}.<br>x = (${-b} ± √${D}) / ${2 * a}: <strong>x = ${x1.toFixed(2)} or x = ${x2.toFixed(2)}</strong>.` };
        }
      },
    },
    {
      id: "fraceq", name: "Equations with x in the denominator", grade: 7,
      gen(r) {
        const x = ri(r, 1, 9), b = nz(r, -3, 6); if (x + b <= 0) return this.gen(r);
        const c = ri(r, 2, 6), a = c * (x + b);
        return { q: `Solve <strong>${a}/(${poly([1, b])}) = ${c}</strong>.`, type: "num", answer: x, placeholder: "x = ?",
          method: `Multiply both sides by (${poly([1, b])}): ${a} = ${c}(${poly([1, b])}) = ${poly([c, c * b])}.<br>${a} ${sg(-c * b)} = ${c}x, so ${a - c * b} = ${c}x and <strong>x = ${x}</strong>.` };
      },
    },
    {
      id: "completesq", name: "Completing the square", grade: 7,
      gen(r) {
        const h = nz(r, -6, 6), k = nz(r, -9, 9), b = 2 * h, c = h * h + k;
        return { q: `Write <strong>${poly([1, b, c])}</strong> in the form <strong>(x + a)² + b</strong>.`, type: "expr", expr: `(x${h < 0 ? "" : "+"}${h})^2${k < 0 ? "" : "+"}${k}`, show: `(${poly([1, h])})² ${sg(k)}`, form: "completed", keys: ["(", ")", "²", "−"],
          method: `Halve the x coefficient: ${b} ÷ 2 = ${h}, so start with (${poly([1, h])})² = ${poly([1, b, h * h])}.<br>Adjust the constant: ${c} − ${h * h} = ${k}.<br>Answer: <strong>(${poly([1, h])})² ${sg(k)}</strong>.` };
      },
    },
    {
      id: "nonlinear", name: "Fractional quadratics and non-linear simultaneous equations", grade: 8,
      gen(r) {
        if (r() < 0.5) { const n = ri(r, 1, 6), k = n * (n + 1);
          return { q: `Solve <strong>${k}/x − ${k}/(x + 1) = 1</strong>.`, type: "list", answer: [n, -(n + 1)], placeholder: "e.g. 2, −3",
            method: `Multiply through by x(x + 1): ${k}(x + 1) − ${k}x = x(x + 1).<br>So ${k} = x² + x, giving x² + x − ${k} = 0 = (x − ${n})(x + ${n + 1}).<br><strong>x = ${n} or x = −${n + 1}</strong>.` }; }
        let x1, x2; do { x1 = ri(r, -4, 4); x2 = ri(r, -4, 4); } while (x1 === x2);
        const m = ri(r, 1, 3), k = nz(r, -5, 5), p = m - (x1 + x2), q = k + x1 * x2;
        return { q: `Find the x-coordinates of the points where <strong>y = ${poly([m, k])}</strong> meets <strong>y = ${poly([1, p, q])}</strong>.`, type: "list", answer: [x1, x2], placeholder: "e.g. 2, −3",
          method: `Set them equal: ${poly([1, p, q])} = ${poly([m, k])}.<br>Rearrange: ${poly([1, p - m, q - k])} = 0 = (${poly([1, -x1])})(${poly([1, -x2])}).<br><strong>x = ${x1} or x = ${x2}</strong>.` };
      },
    },
    {
      id: "turning", name: "Turning points by completing the square", grade: 9,
      gen(r) {
        const h = nz(r, -6, 6), k = nz(r, -9, 9);
        return { q: `By completing the square, find the coordinates of the <strong>turning point</strong> of <strong>y = ${poly([1, -2 * h, h * h + k])}</strong>.`, type: "coord", answer: [h, k],
          method: `y = (${poly([1, -h])})² ${sg(k)}.<br>The squared part is smallest (0) when x = ${h}, giving y = ${k}.<br>Minimum point: <strong>(${h}, ${k})</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "forming-and-solving-equations", title: "Forming and solving equations", strand: "Algebra",
    intro: "Function machines, linear equations, rearranging formulae, quadratics, simultaneous equations and iteration.",
    skills,
  };
})();
