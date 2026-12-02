/* Sequences, functions and graphs – guided lessons (see shared/learn.js for the format). */
(function () {
  "use strict";
  const { ri, pick, gcd, poly, nz, MINUS, nfmt } = window.Practice.util;
  const D = window.Diagrams;
  const num = (answer, extra = {}) => ({ type: "num", answer, ...extra });
  const ex = (expr, extra = {}) => ({ type: "expr", expr, keys: ["²", "(", ")", "/", "−"], ...extra });
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const par = (n) => (n < 0 ? `(${MINUS}${-n})` : String(n));
  const frs = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(Math.abs(n), d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
  const coord = (x, y) => ({ type: "coord", answer: [x, y], keys: ["(", ")", "−"] });

  window.LESSONS = {
    termtoterm: {
      idea: "A <strong>term-to-term rule</strong> tells you how to get from one term to the next, for example 'add 4'. Keep applying it.",
      make(r) {
        const a = ri(r, -5, 20), d = nz(r, -6, 9), seq = [0, 1, 2, 3].map((i) => a + i * d);
        return { q: `Sequence: <strong>${seq.join(", ")}, …</strong> What is the 7th term?`, steps: [
          { say: `Find the rule: what do you add each time?`, show: `${d > 0 ? "+" : ""}${d}`, ask: num(d) },
          { say: `5th term: ${seq[3]} ${sg(d)}.`, show: `${a + 4 * d}`, ask: num(a + 4 * d) },
          { say: `Keep going to the 7th term.`, show: `${a + 5 * d}, <strong>${a + 6 * d}</strong>`, ask: num(a + 6 * d) },
        ] };
      },
    },
    coords: {
      idea: "Coordinates are written <strong>(across, up)</strong>: x first, then y. 'Along the corridor, then up the stairs.' Left and down are negative.",
      make(r) {
        const x = nz(r, -5, 5), y = nz(r, -5, 5);
        return { q: `What are the coordinates of A?${D.grid({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, unit: 20, points: [{ x, y, label: "A" }] })}`, steps: [
          { say: `Go across first. How far, and which way? (Right is positive, left is negative.)`, show: `x = ${x}`, ask: num(x) },
          { say: `Now up or down. (Up is positive, down is negative.)`, show: `y = ${y}`, ask: num(y) },
          { say: `Write them as (x, y).`, show: `<strong>(${x}, ${y})</strong>`, ask: coord(x, y) },
        ] };
      },
    },
    hvlines: {
      idea: "A <strong>vertical</strong> line has every x the same, so it's <strong>x = number</strong>. A <strong>horizontal</strong> line has every y the same, so it's <strong>y = number</strong>.",
      make(r) {
        const k = nz(r, -4, 4), vert = r() < 0.5, line = vert ? { x1: k, y1: -5, x2: k, y2: 5 } : { x1: -5, y1: k, x2: 5, y2: k };
        return { q: `What is the equation of the green line?${D.grid({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, unit: 20, lines: [line] })}`, steps: [
          { say: `Is the line vertical (up and down) or horizontal (across)?`, show: vert ? "Vertical" : "Horizontal", ask: { type: "mc", options: ["Vertical", "Horizontal"], answer: vert ? 0 : 1 } },
          { say: `So which coordinate is the same all the way along?`, show: `${vert ? "x" : "y"} is always ${k}`, ask: num(k) },
          { say: `Write the equation.`, show: `<strong>${vert ? "x" : "y"} = ${k}</strong>`, ask: { type: "mc", options: [`x = ${k}`, `y = ${k}`], answer: vert ? 0 : 1 } },
        ] };
      },
    },
    nthterm: {
      idea: "nth term = <strong>(difference)n + (adjustment)</strong>. The difference goes in front of n; then compare with the times table to find what to add or subtract.",
      make(r) {
        const d = nz(r, -5, 8), b = ri(r, -8, 10), seq = [1, 2, 3, 4].map((n) => d * n + b);
        return { q: `Find the nth term of <strong>${seq.join(", ")}, …</strong>`, steps: [
          { say: `What is the difference between terms?`, show: `${d}`, ask: num(d) },
          { say: `So start with ${d}n. What is ${d}n when n = 1?`, show: `${d}`, ask: num(d) },
          { say: `The first term is ${seq[0]}. What do you add to ${d} to get ${seq[0]}?`, show: `${b}`, ask: num(b) },
          { say: `Write the nth term.`, show: `<strong>${poly([d, b], "n")}</strong>`, ask: ex(poly([d, b], "n"), { form: "simplified", placeholder: "e.g. 3n + 2" }) },
        ] };
      },
    },
    tablevalues: {
      idea: "To complete a table of values, <strong>substitute each x</strong> into the equation. Multiply before adding, and take care with negative x.",
      make(r) {
        const m = nz(r, -4, 5), c = ri(r, -6, 6), x = pick(r, [-3, -2, -1]);
        return { q: `For <strong>y = ${poly([m, c])}</strong>, find y when x = ${x}.`, steps: [
          { say: `Multiply: ${m} × ${par(x)}.`, show: `${m * x}`, ask: num(m * x), hint: `A negative × a positive is negative; two negatives make a positive.` },
          { say: `Then ${c < 0 ? "subtract " + -c : "add " + c}.`, show: `<strong>${m * x + c}</strong>`, ask: num(m * x + c) },
        ] };
      },
    },
    gradient: {
      idea: "Gradient = <strong>change in y ÷ change in x</strong> (rise over run). Uphill lines have positive gradients, downhill lines negative.",
      make(r) {
        let x1, y1, x2, y2; do { x1 = ri(r, -4, 3); x2 = ri(r, -3, 5); y1 = ri(r, -5, 5); y2 = ri(r, -5, 5); } while (x1 === x2 || y1 === y2);
        return { q: `Find the gradient of the line through <strong>(${x1}, ${y1})</strong> and <strong>(${x2}, ${y2})</strong>.`, steps: [
          { say: `Change in y: ${y2} − ${par(y1)}.`, show: `${y2 - y1}`, ask: num(y2 - y1) },
          { say: `Change in x: ${x2} − ${par(x1)}.`, show: `${x2 - x1}`, ask: num(x2 - x1) },
          { say: `Divide.`, show: `<strong>${frs(y2 - y1, x2 - x1)}</strong>`, ask: num((y2 - y1) / (x2 - x1), { keys: ["/", "−"] }) },
        ] };
      },
    },
    simgraph: {
      idea: "The solution of two simultaneous equations is <strong>where their graphs cross</strong>. Read the x and y coordinates of that point.",
      make(r) {
        for (;;) { const x = ri(r, -3, 3), y = ri(r, -3, 3), m1 = pick(r, [1, 2, -1]), m2 = pick(r, [-2, -1, 0, 3]); if (m1 === m2) continue; const c1 = y - m1 * x, c2 = y - m2 * x; if (Math.abs(c1) > 5 || Math.abs(c2) > 5) continue;
          return { q: `Solve y = ${poly([m1, c1])} and y = ${poly([m2, c2])} using the graph.${D.grid({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, unit: 20, curves: [{ f: (t) => m1 * t + c1, color: "#1183c4" }, { f: (t) => m2 * t + c2, color: "#ef6014" }] })}`, steps: [
            { say: `Find where the lines cross. What is the x-coordinate?`, show: `x = ${x}`, ask: num(x) },
            { say: `What is the y-coordinate there?`, show: `y = ${y}`, ask: num(y) },
            { say: `Check in the first equation: ${m1} × ${par(x)} ${sg(c1)}.`, show: `${y} ✓ So <strong>x = ${x}, y = ${y}</strong>`, ask: num(y) },
          ] }; }
      },
    },
    special: {
      idea: "Know the special sequences: <strong>square</strong> 1, 4, 9, 16…; <strong>cube</strong> 1, 8, 27…; <strong>triangular</strong> 1, 3, 6, 10… (add 2, 3, 4…); <strong>Fibonacci</strong>: add the two terms before.",
      make(r) {
        const a = ri(r, 1, 5), b = ri(r, a, 8), s = [a, b]; while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2]);
        return { q: `Find the next term: <strong>${s.slice(0, 6).join(", ")}, …</strong>`, steps: [
          { say: `Look at the third term: is it the first two added together? ${s[0]} + ${s[1]} = ?`, show: `${s[2]} ✓ It's a Fibonacci-type sequence`, ask: num(s[2]) },
          { say: `So the next term is the last two added: ${s[4]} + ${s[5]}.`, show: `<strong>${s[6]}</strong>`, ask: num(s[6]) },
        ] };
      },
    },
    lineq: {
      idea: "y = mx + c: <strong>m is the gradient</strong> and <strong>c is where it crosses the y-axis</strong>. Find m from two points, then substitute a point to find c.",
      make(r) {
        const m = nz(r, -4, 4), x1 = ri(r, 1, 3), x2 = x1 + ri(r, 1, 3), y1 = ri(r, -6, 6), y2 = y1 + m * (x2 - x1), c = y1 - m * x1;
        return { q: `Find the equation of the line through <strong>(${x1}, ${y1})</strong> and <strong>(${x2}, ${y2})</strong>.`, steps: [
          { say: `Gradient m = (${y2} − ${par(y1)}) ÷ (${x2} − ${x1}).`, show: `m = ${m}`, ask: num(m) },
          { say: `Substitute (${x1}, ${y1}) into y = ${m}x + c: ${y1} = ${m * x1} + c. Find c.`, show: `c = ${c}`, ask: num(c) },
          { say: `Write the equation.`, show: `<strong>y = ${poly([m, c])}</strong>`, ask: ex(poly([m, c]), { placeholder: "y = …" }) },
        ] };
      },
    },
    geometric: {
      idea: "In a <strong>geometric</strong> sequence you multiply by the same number (the common ratio) each time. Find it by dividing a term by the one before.",
      make(r) {
        const a = ri(r, 1, 5), q = pick(r, [2, 3, -2]), s = [0, 1, 2, 3].map((i) => a * q ** i);
        return { q: `Find the next term: <strong>${s.join(", ")}, …</strong>`, steps: [
          { say: `Divide the second term by the first: ${s[1]} ÷ ${s[0]}.`, show: `Common ratio = ${q}`, ask: num(q) },
          { say: `Multiply the last term by ${q}.`, show: `${s[3]} × ${par(q)} = <strong>${s[3] * q}</strong>`, ask: num(s[3] * q) },
        ] };
      },
    },
    graphshapes: {
      idea: "<strong>Linear</strong>: straight line. <strong>Quadratic (x²)</strong>: U or ∩. <strong>Cubic (x³)</strong>: S-shape. <strong>Reciprocal (1/x)</strong>: two curves that never touch the axes. <strong>Exponential (2ˣ)</strong>: flat then shoots up.",
      make(r) {
        const types = [["Quadratic", (x) => x * x - 2, "x² term"], ["Cubic", (x) => (x * x * x) / 3, "x³ term"], ["Reciprocal", (x) => 2 / x, "x on the bottom"]];
        const i = ri(r, 0, 2), [name, f, why] = types[i];
        return { q: `What type of graph is this?${D.grid({ xmin: -4, xmax: 4, ymin: -5, ymax: 5, unit: 20, curves: [{ f }] })}`, steps: [
          { say: `Is it a straight line?`, show: `No`, ask: { type: "mc", options: ["Yes", "No"], answer: 1 } },
          { say: `Is it one smooth curve, or two separate pieces?`, show: i === 2 ? "Two pieces" : "One curve", ask: { type: "mc", options: ["One curve", "Two pieces"], answer: i === 2 ? 1 : 0 } },
          { say: `So what type is it?`, show: `<strong>${name}</strong> (the equation has an ${why})`, ask: { type: "mc", options: ["Quadratic", "Cubic", "Reciprocal"], answer: i } },
        ] };
      },
    },
    perpendicular: {
      idea: "Perpendicular gradients multiply to −1. To find one, take the <strong>negative reciprocal</strong>: flip the fraction and change the sign.",
      make(r) {
        const m = pick(r, [2, 3, 4, 5, -2, -3]);
        return { q: `Find the gradient of a line perpendicular to <strong>y = ${m}x + 1</strong>.`, steps: [
          { say: `What is the gradient of y = ${m}x + 1?`, show: `${m}`, ask: num(m) },
          { say: `Flip it (reciprocal).`, show: `1/${m}`.replace("1/-", "−1/"), ask: num(1 / m, { keys: ["/", "−"] }) },
          { say: `Change the sign.`, show: `<strong>${m > 0 ? MINUS : ""}1/${Math.abs(m)}</strong>`, ask: num(-1 / m, { keys: ["/", "−"] }) },
        ] };
      },
    },
    transform: {
      idea: "<strong>f(x) + a</strong> moves the graph up by a. <strong>f(x + a)</strong> moves it left by a (the opposite of what you might expect). <strong>−f(x)</strong> reflects it in the x-axis.",
      make(r) {
        const a = nz(r, -5, 5), inside = r() < 0.5;
        return { q: `Describe how y = f(x) maps onto <strong>y = f(x${inside ? ` ${sg(a)}` : `) ${sg(a)}`}${inside ? ")" : ""}</strong>.`, steps: [
          { say: `Is the change inside the bracket (with the x) or outside?`, show: inside ? "Inside" : "Outside", ask: { type: "mc", options: ["Inside", "Outside"], answer: inside ? 0 : 1 } },
          { say: inside ? `Inside means it moves sideways, the opposite way to the sign. Which direction?` : `Outside means it moves up or down, the same way as the sign. Which direction?`, show: inside ? (a > 0 ? "Left" : "Right") : a > 0 ? "Up" : "Down", ask: { type: "mc", options: inside ? ["Left", "Right"] : ["Up", "Down"], answer: inside ? (a > 0 ? 0 : 1) : a > 0 ? 0 : 1 } },
          { say: `Write the translation vector (x, y).`, show: `<strong>(${inside ? -a : 0}, ${inside ? 0 : a})</strong>`, ask: coord(inside ? -a : 0, inside ? 0 : a) },
        ] };
      },
    },
    turningpt: {
      idea: "A quadratic is symmetrical, so its turning point is <strong>exactly halfway between the roots</strong>. Find that x, then substitute to find y.",
      make(r) {
        let a, b; do { a = ri(r, -6, 6); b = ri(r, -6, 6); } while (a === b || (a + b) % 2);
        const tx = (a + b) / 2, ty = (tx - a) * (tx - b);
        return { q: `Find the turning point of <strong>y = (${poly([1, -a])})(${poly([1, -b])})</strong>.`, steps: [
          { say: `Where does it cross the x-axis? (Each bracket = 0.)`, show: `x = ${a} and x = ${b}`, ask: { type: "list", answer: [a, b], keys: ["−"] } },
          { say: `Halfway between them: (${a} + ${par(b)}) ÷ 2.`, show: `x = ${tx}`, ask: num(tx) },
          { say: `Substitute x = ${tx}: (${tx} − ${par(a)})(${tx} − ${par(b)}).`, show: `y = ${ty}`, ask: num(ty) },
          { say: `Write the turning point.`, show: `<strong>(${tx}, ${ty})</strong>`, ask: coord(tx, ty) },
        ] };
      },
    },
    circle: {
      idea: "x² + y² = r² is a circle centred at (0, 0) with <strong>radius r</strong>. To find the nth term of a quadratic sequence, <strong>halve the second difference</strong> to get the n² coefficient.",
      make(r) {
        const a = pick(r, [1, 2, 3]), b = ri(r, -4, 4), c = ri(r, -4, 5), s = [1, 2, 3, 4, 5].map((n) => a * n * n + b * n + c), rest = [1, 2, 3, 4, 5].map((n, i) => s[i] - a * n * n);
        return { q: `Find the nth term of <strong>${s.join(", ")}, …</strong>`, steps: [
          { say: `First differences, then second differences. What is the second difference?`, show: `${2 * a}`, ask: num(2 * a) },
          { say: `Halve it for the n² coefficient.`, show: `${a}n²`, ask: num(a) },
          { say: `Subtract ${a}n² from each term: ${rest.join(", ")}. Find the nth term of what's left.`, show: poly([b, c], "n"), ask: ex(poly([b, c], "n"), { form: "simplified" }) },
          { say: `Put them together.`, show: `<strong>${poly([a, b, c], "n")}</strong>`, ask: ex(poly([a, b, c], "n"), { form: "simplified" }) },
        ] };
      },
    },
    tangent: {
      idea: "A tangent to a circle is <strong>perpendicular to the radius</strong> at that point. Find the radius gradient, take the negative reciprocal, then use y − y₁ = m(x − x₁).",
      make(r) {
        const [x, y, R] = pick(r, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]);
        return { q: `Find the tangent to <strong>x² + y² = ${R * R}</strong> at <strong>(${x}, ${y})</strong>.`, steps: [
          { say: `Gradient of the radius from (0, 0) to (${x}, ${y}).`, show: `${y}/${x}`, ask: num(y / x, { keys: ["/"] }) },
          { say: `Tangent gradient: negative reciprocal.`, show: `${MINUS}${x}/${y}`, ask: num(-x / y, { keys: ["/", "−"] }) },
          { say: `Use y − ${y} = ${MINUS}${x}/${y}(x − ${x}). What is the y-intercept? (Put x = 0.)`, show: `${frs(R * R, y)}`, ask: num((R * R) / y, { keys: ["/"] }) },
          { say: `Write the equation.`, show: `<strong>y = ${MINUS}${frs(x, y)}x + ${frs(R * R, y)}</strong>`, ask: ex(`-${x}/${y}*x+${R * R}/${y}`, { placeholder: "y = …" }) },
        ] };
      },
    },
  };
})();
