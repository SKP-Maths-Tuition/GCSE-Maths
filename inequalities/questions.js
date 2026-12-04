/* Inequalities – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, poly, terms, nz, mc, MINUS, nfmt } = window.Practice.util;
  const D = window.Diagrams;
  const FLIP = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const W = { "<": "less than", ">": "greater than", "≤": "less than or equal to", "≥": "greater than or equal to" };

  const skills = [
    {
      id: "symbols", name: "Inequality symbols", grade: 2,
      gen(r) {
        let a, b; do { a = ri(r, -12, 12); b = ri(r, -12, 12); } while (a === b);
        const right = a < b ? "<" : ">";
        return { q: `Which symbol makes this true?<br><strong style="font-size:1.3em">${a} ☐ ${b}</strong>`, ...mc(r, right, ["<", ">", "="].filter((x) => x !== right).concat(["≥"]).slice(0, 2)),
          method: `${a} is ${a < b ? "smaller" : "bigger"} than ${b}${a < 0 || b < 0 ? " (on a number line, further left is smaller, so −10 is less than −2)" : ""}.<br>So <strong>${a} ${right} ${b}</strong>.` };
      },
    },
    {
      id: "numberline", name: "Inequalities on a number line", grade: 3,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v < 2) {
          const two = v === 1, lo = ri(r, -4, 2), hi = lo + ri(r, 2, 5), loIn = r() < 0.5, hiIn = r() < 0.5;
          const o = two ? { lo, hi, loIn, hiIn } : r() < 0.5 ? { lo, loIn, hi: Infinity, hiIn: false } : { lo: -Infinity, loIn: false, hi, hiIn };
          const ineq = two ? `${lo} ${loIn ? "≤" : "<"} x ${hiIn ? "≤" : "<"} ${hi}` : o.hi === Infinity ? `x ${loIn ? "≥" : ">"} ${lo}` : `x ${hiIn ? "≤" : "<"} ${hi}`;
          return { q: `Write down the inequality shown on the number line.${D.numberLine({ ...o, min: -5, max: 8 })}`, type: "ineq", ineq, keys: ["<", ">", "≤", "≥", "−"],
            method: `A <strong>filled</strong> circle means the number is included (≤ or ≥). An <strong>open</strong> circle means it isn't (< or >).<br>Answer: <strong>${ineq}</strong>.` };
        }
        const lo = ri(r, -5, 1), hi = lo + ri(r, 3, 5), loIn = r() < 0.5, hiIn = r() < 0.5;
        const ans = []; for (let n = lo; n <= hi; n++) if ((n > lo || loIn) && (n < hi || hiIn)) ans.push(n);
        return { q: `n is an integer. List all the values of n such that <strong>${lo} ${loIn ? "≤" : "<"} n ${hiIn ? "≤" : "<"} ${hi}</strong>.`, type: "list", answer: ans, placeholder: "e.g. −1, 0, 1",
          method: `${loIn ? `${lo} is included (≤)` : `${lo} is not included (<)`}; ${hiIn ? `${hi} is included (≤)` : `${hi} is not included (<)`}.<br>Integers: <strong>${ans.join(", ")}</strong>.` };
      },
    },
    {
      id: "solve1", name: "Solving linear inequalities", grade: 4,
      gen(r) {
        const a = ri(r, 2, 8), b = nz(r, -12, 12), x = nz(r, -6, 9), op = pick(r, ["<", ">", "≤", "≥"]), c = a * x + b;
        return { q: `Solve <strong>${poly([a, b])} ${op} ${c}</strong>.`, type: "ineq", ineq: `x ${op} ${x}`, keys: ["<", ">", "≤", "≥", "−"],
          method: `Solve it like an equation. ${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${a}x ${op} ${c - b}.<br>Divide by ${a}: <strong>x ${op} ${x}</strong>.` };
      },
    },
    {
      id: "solve2", name: "Inequalities with unknowns on both sides", grade: 5,
      gen(r) {
        if (r() < 0.55) {
          let a, c; do { a = ri(r, -3, 9); c = ri(r, -2, 7); } while (a === c || !a || !c);
          const x = nz(r, -5, 8), b = nz(r, -10, 10), d = (a - c) * x + b, op = pick(r, ["<", ">", "≤", "≥"]);
          const k = a - c, fin = k < 0 ? FLIP[op] : op;
          return { q: `Solve <strong>${poly([a, b])} ${op} ${poly([c, d])}</strong>.`, type: "ineq", ineq: `x ${fin} ${x}`, keys: ["<", ">", "≤", "≥", "−"],
            method: `Subtract ${c}x from both sides: ${poly([k, b])} ${op} ${d}.<br>${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${k}x ${op} ${d - b}.<br>Divide by ${k}${k < 0 ? " — dividing by a negative <strong>reverses</strong> the inequality sign" : ""}: <strong>x ${fin} ${x}</strong>.` };
        }
        const a = ri(r, 2, 5), b = nz(r, -6, 6), lo = ri(r, -4, 1), hi = lo + ri(r, 2, 5), l1 = r() < 0.5 ? "<" : "≤", l2 = r() < 0.5 ? "<" : "≤";
        return { q: `Solve <strong>${a * lo + b} ${l1} ${poly([a, b])} ${l2} ${a * hi + b}</strong>.`, type: "ineq", ineq: `${lo} ${l1} x ${l2} ${hi}`, keys: ["<", "≤", "−"],
          method: `Do the same to all three parts. ${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${a * lo} ${l1} ${a}x ${l2} ${a * hi}.<br>Divide by ${a}: <strong>${lo} ${l1} x ${l2} ${hi}</strong>.` };
      },
    },
    {
      id: "graphical", name: "Inequalities on a graph", grade: 6,
      gen(r) {
        const m = pick(r, [0, 1, 2, -1, "v"]), c = ri(r, -2, 2), above = r() < 0.5, strict = r() < 0.5;
        const S = 5;
        let shape, line, expr;
        if (m === "v") {
          const k = ri(r, -3, 3); line = { x1: k, y1: -S, x2: k, y2: S, dashed: strict };
          shape = above ? [[k, -S], [S, -S], [S, S], [k, S]] : [[-S, -S], [k, -S], [k, S], [-S, S]];
          expr = `x`; const op = above ? (strict ? ">" : "≥") : strict ? "<" : "≤";
          const ans = `x ${op} ${k}`;
          return { q: `Which inequality is shown by the shaded region? (A dashed line means the line is not included.)${D.grid({ xmin: -S, xmax: S, ymin: -S, ymax: S, unit: 22, shapes: [{ pts: shape, color: "#1183c4", noStroke: true }], lines: [line] })}`,
            ...mc(r, ans, ["<", ">", "≤", "≥"].filter((o) => o !== op).map((o) => `x ${o} ${k}`)), method: `The boundary is the vertical line x = ${k}. The shading is to the ${above ? "right (bigger x)" : "left (smaller x)"}, and the line is ${strict ? "dashed, so not included" : "solid, so included"}.<br>Answer: <strong>${ans}</strong>.` };
        }
        const f = (x) => m * x + c;
        line = { x1: -S, y1: f(-S), x2: S, y2: f(S), dashed: strict };
        // Clip the half-plane to the grid square (keep corners on the shaded side, plus where the line crosses the edges).
        const sq = [[-S, -S], [S, -S], [S, S], [-S, S]], side = (p) => (p[1] - f(p[0])) * (above ? 1 : -1) >= 0;
        shape = [];
        for (let i = 0; i < 4; i++) {
          const P0 = sq[i], P1 = sq[(i + 1) % 4];
          if (side(P0)) shape.push(P0);
          if (side(P0) !== side(P1)) { const g0 = P0[1] - f(P0[0]), g1 = P1[1] - f(P1[0]), t = g0 / (g0 - g1); shape.push([P0[0] + t * (P1[0] - P0[0]), P0[1] + t * (P1[1] - P0[1])]); }
        }
        const rhs = poly([m, c]), op = above ? (strict ? ">" : "≥") : strict ? "<" : "≤", ans = `y ${op} ${rhs}`;
        return { q: `Which inequality is shown by the shaded region? (A dashed line means the line is not included.)${D.grid({ xmin: -S, xmax: S, ymin: -S, ymax: S, unit: 22, shapes: [{ pts: shape, color: "#1183c4", noStroke: true }], lines: [line] })}`,
          ...mc(r, ans, ["<", ">", "≤", "≥"].filter((o) => o !== op).map((o) => `y ${o} ${rhs}`)),
          method: `The boundary line is y = ${rhs}. The shading is ${above ? "above it (bigger y)" : "below it (smaller y)"}, and the line is ${strict ? "dashed, so not included" : "solid, so included"}.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "setnotation", name: "Set notation for inequalities", grade: 6,
      gen(r) {
        const v = ri(r, 0, 3), ops = ["<", ">", "≤", "≥"];
        if (v === 0) {
          const a = ri(r, 2, 7), b = nz(r, -10, 10), x = nz(r, -5, 8), op = pick(r, ops), c = a * x + b;
          return { q: `Solve <strong>${poly([a, b])} ${op} ${c}</strong>. Give your answer in <strong>set notation</strong>.`, type: "ineq", ineq: `x ${op} ${x}`, setNotation: true, show: `{x : x ${op} ${x}}`,
            keys: ["{", "}", ":", "<", ">", "≤", "≥", "−"], placeholder: "e.g. {x : x > 3}",
            method: `${b < 0 ? "Add" : "Subtract"} ${Math.abs(b)}: ${a}x ${op} ${c - b}. Divide by ${a}: x ${op} ${x}.<br>In set notation: <strong>{x : x ${op} ${x}}</strong>, read as "the set of x such that x ${op} ${x}".` };
        }
        if (v === 1) {
          const lo = ri(r, -5, 3), hi = lo + ri(r, 2, 5), li = r() < 0.5, hiI = r() < 0.5, ints = [];
          for (let k = li ? lo : lo + 1; k <= (hiI ? hi : hi - 1); k++) ints.push(k);
          return { q: `List the integers in the set <strong>{x : ${lo} ${li ? "≤" : "<"} x ${hiI ? "≤" : "<"} ${hi}}</strong>.`, type: "list", answer: ints, placeholder: "e.g. 1, 2, 3",
            method: `The integers x with ${lo} ${li ? "≤" : "<"} x ${hiI ? "≤" : "<"} ${hi}: ${li ? `${lo} is included` : `${lo} is not included`}, and ${hiI ? `${hi} is included` : `${hi} is not included`}.<br>Answer: <strong>${ints.join(", ")}</strong>.` };
        }
        if (v === 2) {
          const n = nz(r, -6, 9), op = pick(r, ops), words = { "<": "less than", ">": "greater than", "≤": "less than or equal to", "≥": "greater than or equal to" };
          const right = `All numbers ${words[op]} ${n}`;
          return { q: `What does <strong>{x : x ${op} ${n}}</strong> mean?`, ...mc(r, right, [`The number ${n} only`, ...ops.filter((o) => o !== op).map((o) => `All numbers ${words[o]} ${n}`)].slice(0, 4)),
            method: `{x : …} means "the set of all x such that …". So {x : x ${op} ${n}} is <strong>${right.toLowerCase()}</strong>.` };
        }
        const lo = ri(r, -6, 2), hi = lo + ri(r, 3, 7), li = r() < 0.5, hiI = r() < 0.5, ineq = `${lo} ${li ? "≤" : "<"} x ${hiI ? "≤" : "<"} ${hi}`;
        return { q: `Write the inequality shown on this number line in <strong>set notation</strong>.${D.numberLine({ lo, hi, loIn: li, hiIn: hiI, min: lo - 2, max: hi + 2 })}`, type: "ineq", ineq, setNotation: true, show: `{x : ${ineq}}`,
          keys: ["{", "}", ":", "<", "≤", "−"], placeholder: "e.g. {x : −1 < x ≤ 4}",
          method: `A filled circle means the number is included (≤); an open circle means it isn't (<). So it's ${ineq}, which in set notation is <strong>{x : ${ineq}}</strong>.` };
      },
    },
    {
      id: "regions", name: "Regions satisfying several inequalities", grade: 7,
      gen(r) {
        const a = ri(r, 0, 2), b = ri(r, -1, 1), s = ri(r, 4, 7), ax = r() < 0.5, by = r() < 0.5, sx = r() < 0.5;
        const pts = [];
        for (let x = -3; x <= 9; x++) for (let y = -3; y <= 9; y++) if ((ax ? x > a : x >= a) && (by ? y > b : y >= b) && (sx ? x + y < s : x + y <= s)) pts.push(`(${x}, ${y})`);
        if (pts.length < 2 || pts.length > 15) return this.gen(r);
        return { q: `How many points with <strong>integer coordinates</strong> satisfy all three inequalities?<br><strong>x ${ax ? ">" : "≥"} ${a}, &nbsp; y ${by ? ">" : "≥"} ${b}, &nbsp; x + y ${sx ? "<" : "≤"} ${s}</strong>`, type: "num", answer: pts.length,
          method: `Sketch the lines x = ${a}, y = ${b} and x + y = ${s}, and shade the region (${ax ? "x = " + a + " not included" : "x = " + a + " included"}, ${by ? "y = " + b + " not included" : "y = " + b + " included"}, ${sx ? "x + y = " + s + " not included" : "x + y = " + s + " included"}).<br>The points are ${pts.join(", ")}: <strong>${pts.length}</strong> points.` };
      },
    },
    {
      id: "quadineq", name: "Quadratic inequalities", grade: 8,
      gen(r) {
        let p, q; do { p = ri(r, -6, 5); q = ri(r, -5, 7); } while (p >= q);
        const op = pick(r, ["<", ">", "≤", "≥"]), inside = op === "<" || op === "≤", inc = op.length === 1 && "≤≥".includes(op);
        const s1 = inc ? "≤" : "<", ans = inside ? `${p} ${s1} x ${s1} ${q}` : `x ${inc ? "≤" : "<"} ${p} or x ${inc ? "≥" : ">"} ${q}`;
        return { q: `Solve <strong>${poly([1, -(p + q), p * q])} ${op} 0</strong>.`, type: "ineq", ineq: ans, keys: ["<", ">", "≤", "≥", "−"], placeholder: "e.g. −2 < x < 3, or x < −2 or x > 3",
          method: `Factorise: (${poly([1, -p])})(${poly([1, -q])}), which is 0 when x = ${p} or x = ${q}.<br>Sketch the U-shaped graph: it is ${inside ? "below" : "above"} the x-axis ${inside ? "between" : "outside"} the roots.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "inequalities", title: "Inequalities", strand: "Algebra",
    intro: "Inequality symbols, number lines, solving linear and quadratic inequalities, and regions on graphs.",
    skills,
  };
})();
