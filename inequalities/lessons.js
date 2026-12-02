/* Inequalities – guided lessons (see shared/learn.js for the format). */
(function () {
  "use strict";
  const { ri, pick, poly, nz, MINUS } = window.Practice.util;
  const D = window.Diagrams;
  const num = (answer, extra = {}) => ({ type: "num", answer, ...extra });
  const iq = (ineq, extra = {}) => ({ type: "ineq", ineq, keys: ["<", ">", "≤", "≥", "−"], ...extra });
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const FLIP = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };

  window.LESSONS = {
    symbols: {
      idea: "The symbol's <strong>open mouth faces the bigger number</strong>: 7 > 3, 2 < 9. On a number line, numbers further right are bigger, so −2 > −8.",
      make(r) {
        let a, b; do { a = ri(r, -12, 12); b = ri(r, -12, 12); } while (a === b || (a >= 0 && b >= 0));
        const big = Math.max(a, b);
        return { q: `Which symbol goes in the box? <strong>${a} ☐ ${b}</strong>`, steps: [
          { say: `Imagine a number line. Which number is further to the right?`, show: `${big}`, ask: { type: "mc", options: [String(a), String(b)], answer: big === a ? 0 : 1 } },
          { say: `So ${a} is ${a > b ? "greater than" : "less than"} ${b}. Choose the symbol.`, show: `<strong>${a} ${a > b ? ">" : "<"} ${b}</strong>`, ask: { type: "mc", options: ["<", ">", "="], answer: a > b ? 1 : 0 } },
        ] };
      },
    },
    numberline: {
      idea: "A <strong>filled circle ●</strong> means the number is included (≤ or ≥). An <strong>open circle ○</strong> means it isn't (< or >). The arrow or line shows which way the values go.",
      make(r) {
        const lo = ri(r, -4, 2), hi = lo + ri(r, 2, 5), loIn = r() < 0.5, hiIn = r() < 0.5;
        const ineq = `${lo} ${loIn ? "≤" : "<"} x ${hiIn ? "≤" : "<"} ${hi}`;
        return { q: `Write the inequality shown.${D.numberLine({ lo, hi, loIn, hiIn, min: -5, max: 8 })}`, steps: [
          { say: `Where does the line start, and is that circle filled or open?`, show: `${lo}, ${loIn ? "filled, so ≤" : "open, so <"}`, ask: { type: "mc", options: ["≤ (filled)", "< (open)"], answer: loIn ? 0 : 1 } },
          { say: `Where does it end, and is that circle filled or open?`, show: `${hi}, ${hiIn ? "filled, so ≤" : "open, so <"}`, ask: { type: "mc", options: ["≤ (filled)", "< (open)"], answer: hiIn ? 0 : 1 } },
          { say: `Write it with x in the middle.`, show: `<strong>${ineq}</strong>`, ask: iq(ineq, { placeholder: "e.g. −2 < x ≤ 3" }) },
        ] };
      },
    },
    solve1: {
      idea: "Solve an inequality <strong>just like an equation</strong>, keeping the inequality sign in place of the = sign.",
      make(r) {
        const a = ri(r, 2, 8), b = nz(r, -12, 12), x = nz(r, -6, 9), op = pick(r, ["<", ">", "≤", "≥"]), c = a * x + b;
        return { q: `Solve <strong>${poly([a, b])} ${op} ${c}</strong>.`, steps: [
          { say: `${b < 0 ? "Add " + -b : "Subtract " + b} on both sides.`, show: `${a}x ${op} ${c - b}`, ask: num(c - b) },
          { say: `Divide both sides by ${a}.`, show: `<strong>x ${op} ${x}</strong>`, ask: iq(`x ${op} ${x}`) },
        ] };
      },
    },
    solve2: {
      idea: "Collect x on one side. If you ever <strong>multiply or divide by a negative number, reverse the sign</strong> (< becomes >).",
      make(r) {
        let a, c; do { a = ri(r, -3, 6); c = ri(r, -2, 7); } while (a === c || !a || !c || a - c > 0);
        const x = nz(r, -5, 8), b = nz(r, -10, 10), d = (a - c) * x + b, op = pick(r, ["<", ">", "≤", "≥"]), k = a - c;
        return { q: `Solve <strong>${poly([a, b])} ${op} ${poly([c, d])}</strong>.`, steps: [
          { say: `Subtract ${c}x from both sides. What is the x coefficient now?`, show: `${poly([k, b])} ${op} ${d}`, ask: num(k) },
          { say: `${b < 0 ? "Add " + -b : "Subtract " + b} on both sides.`, show: `${k}x ${op} ${d - b}`, ask: num(d - b) },
          { say: `You need to divide by ${k}, a negative number. What happens to the sign?`, show: `It reverses: ${op} becomes ${FLIP[op]}`, ask: { type: "mc", options: ["It stays the same", "It reverses"], answer: 1 } },
          { say: `Divide by ${k}.`, show: `<strong>x ${FLIP[op]} ${x}</strong>`, ask: iq(`x ${FLIP[op]} ${x}`) },
        ] };
      },
    },
    graphical: {
      idea: "Draw the boundary line (solid for ≤ ≥, dashed for < >). Test a point like (0, 0) to see which side satisfies the inequality.",
      make(r) {
        const m = pick(r, [1, 2, -1]), c = ri(r, -2, 2), above = r() < 0.5, strict = r() < 0.5, op = above ? (strict ? ">" : "≥") : strict ? "<" : "≤";
        const tx = c > 0 ? 0 : 0, ty = above ? 4 : -4;
        const truth = above ? ty > m * tx + c : ty < m * tx + c;
        return { q: `Which side of the line y = ${poly([m, c])} is the region <strong>y ${op} ${poly([m, c])}</strong>?`, steps: [
          { say: `Is the boundary line solid or dashed?`, show: `${strict ? "Dashed" : "Solid"} (${strict ? "< or >: not included" : "≤ or ≥: included"})`, ask: { type: "mc", options: ["Solid", "Dashed"], answer: strict ? 1 : 0 } },
          { say: `Test the point (0, ${ty}). Work out ${poly([m, c])} when x = 0.`, show: `${c}`, ask: num(c) },
          { say: `Is ${ty} ${op} ${c} true?`, show: `${truth ? "Yes" : "No"}`, ask: { type: "mc", options: ["Yes", "No"], answer: truth ? 0 : 1 } },
          { say: `So the region is…`, show: `<strong>${above ? "above" : "below"} the line</strong>`, ask: { type: "mc", options: ["Above the line", "Below the line"], answer: above ? 0 : 1 } },
        ] };
      },
    },
    regions: {
      idea: "For several inequalities, find the region that satisfies <strong>all of them at once</strong>. Check each point against every inequality.",
      make(r) {
        const s = ri(r, 3, 5), pts = []; for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6; y++) if (x >= 1 && y >= 1 && x + y < s + 1) pts.push(`(${x}, ${y})`);
        return { q: `How many integer points satisfy <strong>x ≥ 1, y ≥ 1 and x + y ≤ ${s}</strong>?`, steps: [
          { say: `When x = 1, y can go from 1 up to…? (x + y ≤ ${s})`, show: `${s - 1}`, ask: num(s - 1) },
          { say: `So when x = 1 there are ${s - 1} points. When x = 2, how many?`, show: `${s - 2}`, ask: num(s - 2) },
          { say: `Keep going until x + y can't stay ≤ ${s}, and add them up: ${Array.from({ length: s - 1 }, (_, i) => s - 1 - i).join(" + ")}.`, show: `<strong>${pts.length}</strong> points`, ask: num(pts.length) },
        ] };
      },
    },
    quadineq: {
      idea: "Find where the quadratic is 0 (factorise), <strong>sketch the U-shaped graph</strong>, then read off where it is below (< 0) or above (> 0) the x-axis.",
      make(r) {
        let p, q; do { p = ri(r, -6, 5); q = ri(r, -5, 7); } while (p >= q);
        const inside = r() < 0.5, op = inside ? "<" : ">", ans = inside ? `${p} < x < ${q}` : `x < ${p} or x > ${q}`;
        return { q: `Solve <strong>${poly([1, -(p + q), p * q])} ${op} 0</strong>.`, steps: [
          { say: `Factorise and find where it equals 0.`, show: `(${poly([1, -p])})(${poly([1, -q])}) = 0, so x = ${p} or x = ${q}`, ask: { type: "list", answer: [p, q], keys: ["−"] } },
          { say: `The graph is U-shaped and crosses at ${p} and ${q}. Where is it ${inside ? "below" : "above"} the x-axis?`, show: `${inside ? "Between" : "Outside"} the roots`, ask: { type: "mc", options: ["Between the roots", "Outside the roots"], answer: inside ? 0 : 1 } },
          { say: `Write the answer.`, show: `<strong>${ans}</strong>`, ask: iq(ans, { placeholder: inside ? "e.g. −2 < x < 3" : "e.g. x < −2 or x > 3" }) },
        ] };
      },
    },
  };
})();
