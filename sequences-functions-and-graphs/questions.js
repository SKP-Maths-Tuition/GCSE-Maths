/* Sequences, functions and graphs – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, gcd, poly, nz, mc, MINUS, nfmt, shuffle } = window.Practice.util;
  const D = window.Diagrams;
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const par = (n) => (n < 0 ? `(${MINUS}${-n})` : String(n));
  const frs = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(Math.abs(n), d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
  const lineEq = (m, c) => `y = ${poly([m, c])}`;

  const skills = [
    {
      id: "termtoterm", name: "Term-to-term rules", grade: 1,
      gen(r) {
        const a = ri(r, -5, 20), d = nz(r, -6, 9), n = ri(r, 5, 9), seq = [0, 1, 2, 3].map((i) => a + i * d);
        return { q: `The first term of a sequence is <strong>${a}</strong> and the rule is <strong>${d > 0 ? "add " + d : "subtract " + -d}</strong>.<br>${seq.join(", ")}, …<br>What is the <strong>${n}th term</strong>?`, type: "num", answer: a + (n - 1) * d,
          method: `Keep ${d > 0 ? "adding " + d : "subtracting " + -d}: ${Array.from({ length: n }, (_, i) => a + i * d).join(", ")}.<br>The ${n}th term is <strong>${a + (n - 1) * d}</strong>.` };
      },
    },
    {
      id: "coords", name: "Coordinates in four quadrants", grade: 1,
      gen(r) {
        const x = nz(r, -5, 5), y = nz(r, -5, 5);
        return { q: `Write down the coordinates of point <strong>A</strong>.${D.grid({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, unit: 20, points: [{ x, y, label: "A" }] })}`, type: "coord", answer: [x, y],
          method: `Go across first (x), then up or down (y): ${Math.abs(x)} ${x > 0 ? "right" : "left"}, ${Math.abs(y)} ${y > 0 ? "up" : "down"}.<br>A = <strong>(${x}, ${y})</strong>.` };
      },
    },
    {
      id: "hvlines", name: "Lines like x = 3 and y = −2", grade: 2,
      gen(r) {
        const k = nz(r, -4, 4), vert = r() < 0.5, ans = vert ? `x = ${k}` : `y = ${k}`;
        const line = vert ? { x1: k, y1: -5, x2: k, y2: 5 } : { x1: -5, y1: k, x2: 5, y2: k };
        return { q: `What is the equation of the green line?${D.grid({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, unit: 20, lines: [line] })}`, ...mc(r, ans, [vert ? `y = ${k}` : `x = ${k}`, vert ? `x = ${-k}` : `y = ${-k}`, vert ? `y = ${-k}` : `x = ${-k}`]),
          method: `Every point on a ${vert ? "vertical" : "horizontal"} line has the same ${vert ? "x" : "y"}-coordinate, ${k}.<br>So the line is <strong>${ans}</strong>.` };
      },
    },
    {
      id: "nthterm", name: "nth term of a linear sequence", grade: 2,
      gen(r) {
        const d = nz(r, -6, 9), b = ri(r, -8, 10), seq = [1, 2, 3, 4, 5].map((n) => d * n + b), ans = poly([d, b], "n");
        return { q: `Find the <strong>nth term</strong> of the sequence <strong>${seq.join(", ")}, …</strong>`, type: "expr", expr: ans, form: "simplified", placeholder: "e.g. 3n + 2",
          method: `The difference is ${d}, so start with ${d}n: ${[1, 2, 3, 4, 5].map((n) => d * n).join(", ")}.<br>Compare: you need to ${b >= 0 ? "add " + b : "subtract " + -b}.<br>nth term: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "tablevalues", name: "Tables of values for straight lines", grade: 3,
      gen(r) {
        const m = nz(r, -4, 5), c = ri(r, -6, 6), x = ri(r, -3, 4);
        return { q: `Complete the table of values for <strong>y = ${poly([m, c])}</strong>.<table><tr><th>x</th>${[-2, -1, 0, 1, 2, 3].map((v) => `<td>${v}</td>`).join("")}<td><strong>${x}</strong></td></tr><tr><th>y</th>${[-2, -1, 0, 1, 2, 3].map((v) => `<td>${m * v + c}</td>`).join("")}<td><strong>?</strong></td></tr></table>What is y when x = ${x}?`, type: "num", answer: m * x + c,
          method: `Substitute x = ${x}: y = ${m} × ${par(x)} ${sg(c)} = <strong>${m * x + c}</strong>.` };
      },
    },
    {
      id: "gradient", name: "Gradient of a straight line", grade: 3,
      gen(r) {
        let x1, y1, x2, y2; do { x1 = ri(r, -4, 3); x2 = ri(r, -3, 5); y1 = ri(r, -5, 5); y2 = ri(r, -5, 5); } while (x1 === x2 || y1 === y2);
        const ans = (y2 - y1) / (x2 - x1);
        return { q: `Find the gradient of the line through <strong>(${x1}, ${y1})</strong> and <strong>(${x2}, ${y2})</strong>.`, type: "num", answer: ans, show: frs(y2 - y1, x2 - x1), placeholder: "e.g. 3 or −1/2", keys: ["/", "−"],
          method: `Gradient = change in y ÷ change in x = (${y2} − ${par(y1)}) ÷ (${x2} − ${par(x1)}) = ${y2 - y1} ÷ ${x2 - x1} = <strong>${frs(y2 - y1, x2 - x1)}</strong>.` };
      },
    },
    {
      id: "simgraph", name: "Solving simultaneous equations with graphs", grade: 4,
      gen(r) {
        for (;;) {
          const x = ri(r, -3, 3), y = ri(r, -3, 3), m1 = pick(r, [1, 2, -1]), m2 = pick(r, [-2, -1, 0, 1, 3]);
          if (m1 === m2) continue;
          const c1 = y - m1 * x, c2 = y - m2 * x;
          if (Math.abs(c1) > 5 || Math.abs(c2) > 5) continue;
          return { q: `The graphs of <strong>${lineEq(m1, c1)}</strong> and <strong>${lineEq(m2, c2)}</strong> are drawn below. Use them to solve the simultaneous equations. Give your answer as coordinates.${D.grid({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, unit: 20, curves: [{ f: (t) => m1 * t + c1, color: "#1183c4" }, { f: (t) => m2 * t + c2, color: "#ef6014" }] })}`, type: "coord", answer: [x, y],
            method: `The solution is where the lines cross: <strong>(${x}, ${y})</strong>, so x = ${x} and y = ${y}.<br>Check: ${m1} × ${par(x)} ${sg(c1)} = ${y} and ${m2} × ${par(x)} ${sg(c2)} = ${y}.` };
        }
      },
    },
    {
      id: "special", name: "Special sequences (square, cube, triangular, Fibonacci)", grade: 4,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) { const s = [1, 3, 6, 10, 15, 21, 28, 36, 45], k = ri(r, 0, 3); return { q: `What is the next number in the triangular numbers <strong>${s.slice(k, k + 5).join(", ")}, …</strong>?`, type: "num", answer: s[k + 5], method: `The differences go up by 1 each time (+${k + 2}, +${k + 3}, …). Next difference is +${k + 6}: <strong>${s[k + 5]}</strong>.` }; }
        if (v === 1) { const k = ri(r, 1, 4); return { q: `What is the next number in the sequence <strong>${[0, 1, 2, 3, 4].map((i) => (k + i) ** 2).join(", ")}, …</strong>?`, type: "num", answer: (k + 5) ** 2, method: `These are square numbers: ${k}², ${k + 1}², …, so next is ${k + 5}² = <strong>${(k + 5) ** 2}</strong>.` }; }
        if (v === 2) return { q: `What is the next cube number after <strong>1, 8, 27, 64</strong>?`, type: "num", answer: 125, method: `1³, 2³, 3³, 4³, so next is 5³ = <strong>125</strong>.` };
        const a = ri(r, 1, 5), b = ri(r, a, 8), s = [a, b]; while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2]);
        return { q: `This is a Fibonacci-type sequence: <strong>${s.slice(0, 6).join(", ")}, …</strong><br>What is the next term?`, type: "num", answer: s[6], method: `Each term is the sum of the two before it: ${s[4]} + ${s[5]} = <strong>${s[6]}</strong>.` };
      },
    },
    {
      id: "lineq", name: "Equations of lines and parallel lines", grade: 5,
      gen(r) {
        if (r() < 0.35) { const m = nz(r, -5, 6), c = nz(r, -6, 6), c2 = c + nz(r, -4, 4);
          return { q: `Which line is <strong>parallel</strong> to <strong>${lineEq(m, c)}</strong>?`, ...mc(r, lineEq(m, c2), [lineEq(c, m), lineEq(-m, c), lineEq(m + 1, c)].filter((e) => e !== lineEq(m, c2))),
            method: `Parallel lines have the same gradient. ${lineEq(m, c)} has gradient ${m}, so the answer is <strong>${lineEq(m, c2)}</strong>.` }; }
        let x1, y1, x2, m; do { m = nz(r, -4, 4); x1 = ri(r, -4, 3); x2 = x1 + ri(r, 1, 4); y1 = ri(r, -6, 6); } while (false);
        const y2 = y1 + m * (x2 - x1), c = y1 - m * x1;
        return { q: `Find the equation of the line through <strong>(${x1}, ${y1})</strong> and <strong>(${x2}, ${y2})</strong>. Write it in the form y = mx + c.`, type: "expr", expr: poly([m, c]), show: lineEq(m, c), placeholder: "y = …", keys: ["−"],
          method: `Gradient m = (${y2} − ${par(y1)}) ÷ (${x2} − ${par(x1)}) = ${m}.<br>Substitute (${x1}, ${y1}) into y = ${m}x + c: ${y1} = ${m * x1} + c, so c = ${c}.<br>Answer: <strong>${lineEq(m, c)}</strong>.` };
      },
    },
    {
      id: "geometric", name: "Geometric and quadratic sequences", grade: 5,
      gen(r) {
        if (r() < 0.5) { const a = ri(r, 1, 5), q = pick(r, [2, 3, -2, 0.5]), s = [0, 1, 2, 3].map((i) => a * q ** i * (q === 0.5 ? 16 : 1));
          return { q: `Find the next term of the geometric sequence <strong>${s.map(nfmt).join(", ")}, …</strong>`, type: "num", answer: s[3] * q,
            method: `Each term is multiplied by the common ratio ${nfmt(s[1] / s[0])}.<br>${nfmt(s[3])} × ${nfmt(q)} = <strong>${nfmt(s[3] * q)}</strong>.` }; }
        const b = ri(r, -3, 4), c = ri(r, -3, 5), s = [1, 2, 3, 4, 5].map((n) => n * n + b * n + c);
        return { q: `Find the next term of the sequence <strong>${s.join(", ")}, …</strong>`, type: "num", answer: 36 + 6 * b + c,
          method: `First differences: ${s.slice(1).map((v, i) => v - s[i]).join(", ")}. Second differences are all 2, so it's quadratic.<br>Next first difference: ${s[4] - s[3] + 2}. Next term: ${s[4]} + ${s[4] - s[3] + 2} = <strong>${36 + 6 * b + c}</strong>.` };
      },
    },
    {
      id: "graphshapes", name: "Recognising graph shapes", grade: 5,
      gen(r) {
        const types = [
          ["Quadratic (like y = x²)", (x) => x * x - 2],
          ["Cubic (like y = x³)", (x) => (x * x * x) / 3],
          ["Reciprocal (like y = 1/x)", (x) => 2 / x],
          ["Linear (like y = 2x + 1)", (x) => x + 1],
          ["Exponential (like y = 2ˣ)", (x) => 2 ** x / 2],
        ];
        const i = ri(r, 0, 4), [name, f] = types[i];
        return { q: `What type of graph is this?${D.grid({ xmin: -4, xmax: 4, ymin: -5, ymax: 5, unit: 20, curves: [{ f }] })}`, ...mc(r, name, shuffle(r, types.filter((_, j) => j !== i).map((t) => t[0])).slice(0, 3)),
          method: `Quadratic: U or ∩ shape. Cubic: S-shaped curve. Reciprocal: two separate branches that never touch the axes. Linear: a straight line. Exponential: flat on one side, then rises steeply.<br>Answer: <strong>${name}</strong>.` };
      },
    },
    {
      id: "perpendicular", name: "Perpendicular lines", grade: 6,
      gen(r) {
        const m = pick(r, [2, 3, 4, -2, -3, 0.5, -0.5, 5]), c = nz(r, -6, 6);
        const pm = -1 / m, show = m === 0.5 ? "−2" : m === -0.5 ? "2" : `${m > 0 ? MINUS : ""}1/${Math.abs(m)}`;
        return { q: `What is the gradient of a line <strong>perpendicular</strong> to <strong>y = ${nfmt(m)}x ${sg(c)}</strong>?`, type: "num", answer: pm, show, keys: ["/", "−"],
          method: `Perpendicular gradients multiply to −1, so take the <strong>negative reciprocal</strong> of ${nfmt(m)}: <strong>${show}</strong>.` };
      },
    },
    {
      id: "transform", name: "Transformations of graphs", grade: 7,
      gen(r) {
        const a = nz(r, -5, 5), v = ri(r, 0, 2);
        if (v === 0) return { q: `Describe the transformation that maps y = f(x) onto <strong>y = f(x) ${sg(a)}</strong>. Give the translation vector as (x, y).`, type: "coord", answer: [0, a], show: `(0, ${a})`, placeholder: "e.g. (0, 3)",
          method: `Adding outside the function moves the graph <strong>up or down</strong> by the same amount: translation by vector <strong>(0, ${a})</strong>.` };
        if (v === 1) return { q: `Describe the transformation that maps y = f(x) onto <strong>y = f(x ${sg(a)})</strong>. Give the translation vector as (x, y).`, type: "coord", answer: [-a, 0], show: `(${-a}, 0)`, placeholder: "e.g. (−3, 0)",
          method: `Adding inside the brackets moves the graph <strong>sideways the opposite way</strong>: translation by vector <strong>(${-a}, 0)</strong>.` };
        const p = nz(r, -5, 5), q = nz(r, -5, 5);
        return { q: `y = f(x) has a turning point at <strong>(${p}, ${q})</strong>. What are the coordinates of the turning point of <strong>y = −f(x)</strong>?`, type: "coord", answer: [p, -q],
          method: `y = −f(x) is a reflection in the x-axis: the y-coordinate changes sign. Answer: <strong>(${p}, ${-q})</strong>.` };
      },
    },
    {
      id: "turningpt", name: "Turning points of quadratics", grade: 7,
      gen(r) {
        let a, b; do { a = ri(r, -6, 6); b = ri(r, -6, 6); } while (a === b || (a + b) % 2);
        const tx = (a + b) / 2, ty = (tx - a) * (tx - b);
        return { q: `The graph of <strong>y = (${poly([1, -a])})(${poly([1, -b])})</strong> is a U-shaped curve.<br>Write down the coordinates of its turning point.`, type: "coord", answer: [tx, ty],
          method: `It crosses the x-axis at x = ${a} and x = ${b}. The turning point is halfway: x = (${a} + ${par(b)}) ÷ 2 = ${tx}.<br>y = (${tx} − ${par(a)})(${tx} − ${par(b)}) = ${ty}. Turning point <strong>(${tx}, ${ty})</strong>.` };
      },
    },
    {
      id: "circle", name: "Equation of a circle and quadratic nth term", grade: 8,
      gen(r) {
        if (r() < 0.5) { const [x, y, R] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [0, 7, 7], [8, 15, 17]]);
          if (r() < 0.5) return { q: `A circle has equation <strong>x² + y² = ${R * R}</strong>. What is its radius?`, type: "num", answer: R, method: `x² + y² = r² is a circle centred at the origin with radius r. r² = ${R * R}, so <strong>r = ${R}</strong>.` };
          return { q: `The point <strong>(${x}, k)</strong> lies on the circle <strong>x² + y² = ${R * R}</strong>, with k > 0. Find k.`, type: "num", answer: y, method: `${x}² + k² = ${R * R}, so k² = ${R * R - x * x} and <strong>k = ${y}</strong>.` }; }
        const a = pick(r, [1, 2, 3, -1]), b = ri(r, -5, 5), c = ri(r, -5, 6), s = [1, 2, 3, 4, 5].map((n) => a * n * n + b * n + c), ans = poly([a, b, c], "n");
        return { q: `Find the <strong>nth term</strong> of the quadratic sequence <strong>${s.join(", ")}, …</strong>`, type: "expr", expr: ans, form: "simplified", placeholder: "e.g. 2n² + 3n − 1",
          method: `Second difference = ${2 * a}, so the n² coefficient is ${2 * a} ÷ 2 = ${a}.<br>Subtract ${a}n² from each term: ${[1, 2, 3, 4, 5].map((n, i) => s[i] - a * n * n).join(", ")}, which has nth term ${poly([b, c], "n")}.<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "tangent", name: "Tangents to circles and area under graphs", grade: 9,
      gen(r) {
        if (r() < 0.5) {
          const [x, y, R] = pick(r, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]);
          const sx = pick(r, [1, -1]), sy = pick(r, [1, -1]), X = sx * x, Y = sy * y;
          const c = (R * R) / Y;
          return { q: `Find the equation of the tangent to the circle <strong>x² + y² = ${R * R}</strong> at the point <strong>(${X}, ${Y})</strong>.`, type: "expr", expr: `${-X}/${Y}*x+${R * R}/${Y}`, show: `y = ${frs(-X, Y)}x + ${frs(R * R, Y)}`.replace("+ -", `${MINUS} `), placeholder: "y = …", keys: ["/", "−"],
            method: `Gradient of the radius to (${X}, ${Y}) = ${Y}/${X}. The tangent is perpendicular, so its gradient is ${frs(-X, Y)}.<br>y − ${par(Y)} = ${frs(-X, Y)}(x − ${par(X)}), which gives <strong>y = ${frs(-X, Y)}x + ${frs(R * R, Y)}</strong>.` };
        }
        const k = ri(r, 1, 3), pts = [0, 2, 4, 6].map((t) => [t, k * t * t / 2 + 1]);
        const area = [0, 1, 2].reduce((s, i) => s + ((pts[i][1] + pts[i + 1][1]) / 2) * 2, 0);
        return { q: `The velocity of a car is <strong>v = ${k === 2 ? "" : nfmt(k / 2)}t² + 1</strong> m/s. Use <strong>3 trapezia</strong> of equal width to estimate the distance travelled from t = 0 to t = 6 seconds.`, type: "num", answer: area, suffix: "m",
          method: `Values at t = 0, 2, 4, 6: v = ${pts.map((p) => nfmt(p[1])).join(", ")}.<br>Each strip is 2 wide. Area ≈ ½ × 2 × (${pts.map((p) => nfmt(p[1])).join(" + ").replace(/^(\S+) \+ (\S+) \+ (\S+) \+ (\S+)$/, "$1 + 2($2 + $3) + $4")}) = <strong>${nfmt(area)} m</strong>.<br>This overestimates, because the curve bends upwards.` };
      },
    },
  ];

  window.TOPIC = {
    id: "sequences-functions-and-graphs", title: "Sequences, functions and graphs", strand: "Algebra",
    intro: "Sequences and nth terms, coordinates, straight-line graphs, graph shapes and transformations, circles and tangents.",
    skills,
  };
})();
