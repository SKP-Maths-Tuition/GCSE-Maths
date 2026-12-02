/* Forming and solving equations – guided lessons (see shared/learn.js for the format). */
(function () {
  "use strict";
  const { ri, pick, gcd, poly, terms, nz, MINUS, round2, nfmt } = window.Practice.util;
  const num = (answer, extra = {}) => ({ type: "num", answer, ...extra });
  const ex = (expr, extra = {}) => ({ type: "expr", expr, keys: ["²", "(", ")", "/", "−"], ...extra });
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const par = (n) => (n < 0 ? `(${MINUS}${-n})` : String(n));
  const undo = (b) => (b < 0 ? `add ${-b}` : `subtract ${b}`);

  window.LESSONS = {
    machines: {
      idea: "To find the input, <strong>work backwards</strong> through the machine, doing the <strong>inverse</strong> (opposite) of each operation: + becomes −, × becomes ÷.",
      make(r) {
        const m = ri(r, 2, 9), a = ri(r, 1, 15), x = ri(r, 1, 12), out = x * m + a;
        return { q: `input → × ${m} → + ${a} → output. The output is <strong>${out}</strong>. Find the input.`, steps: [
          { say: `Start at the output and undo the last step: the inverse of + ${a} is − ${a}.`, show: `${out} − ${a} = ${out - a}`, ask: num(out - a) },
          { say: `Undo × ${m}: divide by ${m}.`, show: `${out - a} ÷ ${m} = <strong>${x}</strong>`, ask: num(x) },
          { say: `Check by going forwards.`, show: `${x} × ${m} + ${a} = ${out} ✓` },
        ] };
      },
    },
    solve1: {
      idea: "Solve an equation by doing the <strong>same thing to both sides</strong> to get x on its own. Undo the + or − first, then the ×.",
      make(r) {
        const a = ri(r, 2, 9), b = nz(r, -12, 15), x = nz(r, -6, 12), c = a * x + b;
        return { q: `Solve <strong>${poly([a, b])} = ${c}</strong>.`, steps: [
          { say: `Undo the ${b < 0 ? "− " + -b : "+ " + b}: ${undo(b)} on both sides.`, show: `${a}x = ${c - b}`, ask: num(c - b, { placeholder: `${a}x = ?` }) },
          { say: `Undo × ${a}: divide both sides by ${a}.`, show: `x = <strong>${x}</strong>`, ask: num(x) },
          { say: `Check: put x = ${x} back in.`, show: `${a} × ${par(x)} ${sg(b)} = ${c} ✓` },
        ] };
      },
    },
    form1: {
      idea: "Turn words into algebra: a number of items × the cost of each. 'm pens at p pence each' is <strong>mp</strong>.",
      make(r) {
        const m = ri(r, 2, 7), n = ri(r, 2, 7);
        return { q: `Pens cost <strong>p</strong> pence and rulers cost <strong>r</strong> pence. Write an expression for the cost of <strong>${m} pens and ${n} rulers</strong>.`, steps: [
          { say: `Cost of ${m} pens: ${m} lots of p.`, show: `${m}p`, ask: ex(`${m}p`, { options: [`${m}p`, `${m} + p`, `p − ${m}`] }) },
          { say: `Cost of ${n} rulers.`, show: `${n}r`, ask: ex(`${n}r`, { options: [`${n}r`, `${n} + r`, `${n}`] }) },
          { say: `Add them for the total.`, show: `<strong>${m}p + ${n}r</strong>`, ask: ex(`${m}p+${n}r`, { form: "simplified" }) },
        ] };
      },
    },
    bothsides: {
      idea: "With x on both sides, first <strong>move the smaller x term</strong> by subtracting it from both sides. Then solve as normal.",
      make(r) {
        let a, c; do { a = ri(r, 2, 9); c = ri(r, 1, 8); } while (a <= c);
        const x = nz(r, -6, 10), b = nz(r, -12, 12), d = (a - c) * x + b;
        return { q: `Solve <strong>${poly([a, b])} = ${poly([c, d])}</strong>.`, steps: [
          { say: `Subtract ${c}x from both sides. How many x are left on the left?`, show: `${poly([a - c, b])} = ${d}`, ask: num(a - c, { placeholder: "number of x" }) },
          { say: `${undo(b)[0].toUpperCase() + undo(b).slice(1)} on both sides.`, show: `${a - c}x = ${d - b}`, ask: num(d - b) },
          { say: `Divide by ${a - c}.`, show: `x = <strong>${x}</strong>`, ask: num(x) },
        ] };
      },
    },
    form2: {
      idea: "Write an expression for the quantity (like perimeter) using the side lengths, <strong>set it equal</strong> to the value you're given, then solve.",
      make(r) {
        const a = ri(r, 2, 5), b = ri(r, 1, 9), c = ri(r, 1, 4), x = ri(r, 2, 9), P = 2 * (a * x + b + c * x);
        return { q: `A rectangle has length <strong>${poly([a, b])}</strong> and width <strong>${poly([c, 0])}</strong>. Its perimeter is <strong>${P}</strong>. Find x.`, steps: [
          { say: `Perimeter = 2 × (length + width). Add length and width.`, show: poly([a + c, b]), ask: ex(poly([a + c, b]), { form: "simplified" }) },
          { say: `Double it.`, show: poly([2 * (a + c), 2 * b]), ask: ex(poly([2 * (a + c), 2 * b]), { form: "simplified" }) },
          { say: `Set it equal to ${P} and subtract ${2 * b}.`, show: `${2 * (a + c)}x = ${P - 2 * b}`, ask: num(P - 2 * b) },
          { say: `Divide to find x.`, show: `x = <strong>${x}</strong>`, ask: num(x) },
        ] };
      },
    },
    bothbrackets: {
      idea: "<strong>Expand the brackets first</strong>, then collect x terms on one side and numbers on the other.",
      make(r) {
        for (;;) {
          const p = ri(r, 2, 6), a = nz(r, -6, 6), q = ri(r, 1, 5), b = nz(r, -6, 8), x = nz(r, -5, 9); if (p === q) continue;
          const c = p * (x + a) - q * (x + b); if (Math.abs(c) > 40) continue;
          const rhs = c ? `${q}(${poly([1, b])}) ${sg(c)}` : `${q}(${poly([1, b])})`;
          return { q: `Solve <strong>${p}(${poly([1, a])}) = ${rhs}</strong>.`, steps: [
            { say: `Expand the left bracket.`, show: poly([p, p * a]), ask: ex(poly([p, p * a]), { form: "expanded" }) },
            { say: `Expand the right side and collect the numbers.`, show: poly([q, q * b + c]), ask: ex(poly([q, q * b + c]), { form: "expanded" }) },
            { say: `Subtract ${q}x from both sides and move the numbers: ${p - q}x = ?`, show: `${p - q}x = ${q * b + c - p * a}`, ask: num(q * b + c - p * a) },
            { say: `Divide by ${p - q}.`, show: `x = <strong>${x}</strong>`, ask: num(x) },
          ] };
        }
      },
    },
    rearrange1: {
      idea: "Rearranging is like solving: do the <strong>inverse operations</strong> to both sides until the letter you want is on its own.",
      make(r) {
        const a = ri(r, 2, 9), b = nz(r, -9, 9);
        return { q: `Make <strong>x</strong> the subject of <strong>y = ${poly([a, b])}</strong>.`, steps: [
          { say: `${undo(b)[0].toUpperCase() + undo(b).slice(1)} on both sides.`, show: `y ${b < 0 ? "+" : MINUS} ${Math.abs(b)} = ${a}x`, ask: { type: "mc", options: [`y ${b < 0 ? "+" : MINUS} ${Math.abs(b)} = ${a}x`, `y ${b < 0 ? MINUS : "+"} ${Math.abs(b)} = ${a}x`, `y = ${a}x`], answer: 0 } },
          { say: `Divide both sides by ${a}.`, show: `<strong>x = (y ${b < 0 ? "+" : MINUS} ${Math.abs(b)})/${a}</strong>`, ask: ex(`(y${b < 0 ? "+" : "-"}${Math.abs(b)})/${a}`, { placeholder: "x = …" }) },
        ] };
      },
    },
    solvequad: {
      idea: "Get 0 on one side, <strong>factorise</strong>, then set each bracket equal to 0 (because if two things multiply to 0, one of them must be 0).",
      make(r) {
        let a, b; do { a = nz(r, -9, 9); b = nz(r, -9, 9); } while (a === b);
        return { q: `Solve <strong>${poly([1, -(a + b), a * b])} = 0</strong>.`, steps: [
          { say: `Find two numbers that multiply to ${a * b} and add to ${-(a + b)}.`, show: `${-a} and ${-b}`, ask: { type: "list", answer: [-a, -b], keys: ["−"] } },
          { say: `Write the factorised form.`, show: `(${poly([1, -a])})(${poly([1, -b])}) = 0`, ask: ex(`(x${-a < 0 ? "" : "+"}${-a})(x${-b < 0 ? "" : "+"}${-b})`, { form: "factorised" }) },
          { say: `Set each bracket to 0 and solve.`, show: `<strong>x = ${a} or x = ${b}</strong>`, ask: { type: "list", answer: [a, b], keys: ["−"], placeholder: "e.g. 2, −5", hint: "If (x − 3) = 0 then x = 3: the sign flips." } },
        ] };
      },
    },
    simultaneous: {
      idea: "<strong>Eliminate</strong> one letter: make its coefficients match, then add (if the signs are different) or subtract (if the signs are the same). Solve, then substitute back.",
      make(r) {
        for (;;) {
          const x = nz(r, -4, 6), y = nz(r, -4, 6), a = ri(r, 1, 4), b = ri(r, 1, 4), c = ri(r, 1, 4); if (a === c) continue;
          const e1 = a * x + b * y, e2 = c * x - b * y;
          return { q: `Solve <strong>${terms([[a, "x"], [b, "y"]])} = ${e1}</strong> and <strong>${terms([[c, "x"], [-b, "y"]])} = ${e2}</strong>.`, steps: [
            { say: `The y terms are ${terms([[b, "y"]])} and ${terms([[-b, "y"]])}: same size, different signs. Should you add or subtract the equations?`, show: `Add`, ask: { type: "mc", options: ["Add", "Subtract"], answer: 0 } },
            { say: `Add them: (${a} + ${c})x = ${e1} + ${par(e2)}. What is the right-hand side?`, show: `${a + c}x = ${e1 + e2}`, ask: num(e1 + e2) },
            { say: `Solve for x.`, show: `x = ${x}`, ask: num(x) },
            { say: `Substitute x = ${x} into the first equation to find y.`, show: `${a} × ${par(x)} + ${b}y = ${e1}, so y = <strong>${y}</strong>`, ask: num(y) },
          ] };
        }
      },
    },
    rearrange2: {
      idea: "When the letter appears twice, <strong>collect those terms on one side</strong> and <strong>factorise</strong> the letter out, then divide.",
      make(r) {
        const k = ri(r, 2, 9);
        return { q: `Make <strong>x</strong> the subject of <strong>ax + ${k} = bx + c</strong>.`, steps: [
          { say: `Get the x terms on the left: subtract bx from both sides.`, show: `ax − bx + ${k} = c` },
          { say: `Move the number: subtract ${k} from both sides.`, show: `ax − bx = c − ${k}`, ask: { type: "mc", options: [`ax − bx = c − ${k}`, `ax − bx = c + ${k}`, `ax + bx = c − ${k}`], answer: 0 } },
          { say: `Factorise x out of the left side.`, show: `x(a − b) = c − ${k}`, ask: { type: "mc", options: [`x(a − b) = c − ${k}`, `x(a + b) = c − ${k}`, `ab(x) = c − ${k}`], answer: 0 } },
          { say: `Divide by (a − b).`, show: `<strong>x = (c − ${k})/(a − b)</strong>`, ask: ex(`(c-${k})/(a-b)`, { placeholder: "x = …" }) },
        ] };
      },
    },
    iteration: {
      idea: "In iteration you <strong>put each answer back into the formula</strong> to get the next one. Use your calculator's ANS key to save time.",
      make(r) {
        const k = ri(r, 2, 9), x0 = ri(r, 1, 3), f = (x) => Math.cbrt(k + 2 * x), x1 = f(x0), x2 = f(x1);
        return { q: `Use <strong>xₙ₊₁ = ∛(${k} + 2xₙ)</strong> with x₀ = ${x0}. Find x₁ and x₂ to 4 decimal places.`, steps: [
          { say: `Substitute x₀ = ${x0}: x₁ = ∛(${k} + 2 × ${x0}).`, show: `x₁ = ∛${k + 2 * x0} = ${x1.toFixed(4)}`, ask: num(+x1.toFixed(4), { tol: 0.00011 }) },
          { say: `Now put x₁ back in: x₂ = ∛(${k} + 2 × x₁). Use the full value (ANS), not the rounded one.`, show: `x₂ = <strong>${x2.toFixed(4)}</strong>`, ask: num(+x2.toFixed(4), { tol: 0.00011 }) },
        ] };
      },
    },
    quadformula: {
      idea: "x = (−b ± √(b² − 4ac)) / 2a. Write down a, b and c carefully (with signs), work out <strong>b² − 4ac</strong> first, then do + and − separately.",
      make(r) {
        for (;;) { const a = ri(r, 1, 3), b = nz(r, -9, 9), c = nz(r, -9, 9), D = b * b - 4 * a * c; if (D <= 0 || Number.isInteger(Math.sqrt(D))) continue;
          const x1 = round2((-b + Math.sqrt(D)) / (2 * a)), x2 = round2((-b - Math.sqrt(D)) / (2 * a));
          return { q: `Solve <strong>${poly([a, b, c])} = 0</strong> to 2 decimal places.`, steps: [
            { say: `What is c (including its sign)?`, show: `a = ${a}, b = ${b}, c = ${c}`, ask: num(c) },
            { say: `Work out b² − 4ac = ${par(b)}² − 4 × ${a} × ${par(c)}.`, show: `${b * b} ${sg(-4 * a * c)} = ${D}`, ask: num(D), hint: `${par(b)}² is positive. Be careful with − 4ac when c is negative.` },
            { say: `x = (${-b} + √${D}) ÷ ${2 * a}`, show: `x = ${x1.toFixed(2)}`, ask: num(x1, { tol: 0.011 }) },
            { say: `x = (${-b} − √${D}) ÷ ${2 * a}`, show: `x = ${x2.toFixed(2)}`, ask: num(x2, { tol: 0.011 }) },
          ] }; }
      },
    },
    fraceq: {
      idea: "If x is in the denominator, <strong>multiply both sides by the denominator</strong> to get rid of the fraction, then solve.",
      make(r) {
        const x = ri(r, 1, 9), b = nz(r, -3, 6); if (x + b <= 0) return this.make(r);
        const c = ri(r, 2, 6), a = c * (x + b);
        return { q: `Solve <strong>${a}/(${poly([1, b])}) = ${c}</strong>.`, steps: [
          { say: `Multiply both sides by (${poly([1, b])}).`, show: `${a} = ${c}(${poly([1, b])})` },
          { say: `Expand the right side.`, show: `${a} = ${poly([c, c * b])}`, ask: ex(poly([c, c * b]), { form: "expanded" }) },
          { say: `Solve: ${c}x = ${a} ${sg(-c * b)}.`, show: `${c}x = ${a - c * b}, so x = <strong>${x}</strong>`, ask: num(x) },
        ] };
      },
    },
    completesq: {
      idea: "x² + bx + c = (x + b/2)² − (b/2)² + c. <strong>Halve the x coefficient</strong> for the bracket, then fix the number at the end.",
      make(r) {
        const h = nz(r, -6, 6), k = nz(r, -9, 9), b = 2 * h, c = h * h + k;
        return { q: `Write <strong>${poly([1, b, c])}</strong> in the form (x + a)² + b.`, steps: [
          { say: `Halve the x coefficient, ${b}.`, show: `${h}`, ask: num(h) },
          { say: `(${poly([1, h])})² expands to x² ${sg(b)}x + …? What number?`, show: `${h * h}`, ask: num(h * h) },
          { say: `You need ${c}, not ${h * h}. What do you add or subtract? (${c} − ${h * h})`, show: `${k}`, ask: num(k) },
          { say: `Write the completed square.`, show: `<strong>(${poly([1, h])})² ${sg(k)}</strong>`, ask: ex(`(x${h < 0 ? "" : "+"}${h})^2${k < 0 ? "" : "+"}${k}`, { form: "completed" }) },
        ] };
      },
    },
    nonlinear: {
      idea: "With one linear and one quadratic equation, <strong>substitute</strong> the linear one into the quadratic, rearrange to = 0, and solve the quadratic.",
      make(r) {
        let x1, x2; do { x1 = ri(r, -4, 4); x2 = ri(r, -4, 4); } while (x1 === x2);
        const m = ri(r, 1, 3), k = nz(r, -5, 5), p = m - (x1 + x2), q = k + x1 * x2;
        return { q: `Find the x-coordinates where <strong>y = ${poly([m, k])}</strong> meets <strong>y = ${poly([1, p, q])}</strong>.`, steps: [
          { say: `Both equal y, so set them equal.`, show: `${poly([1, p, q])} = ${poly([m, k])}` },
          { say: `Rearrange to = 0.`, show: `${poly([1, p - m, q - k])} = 0`, ask: ex(poly([1, p - m, q - k]), { form: "expanded" }) },
          { say: `Factorise and solve.`, show: `(${poly([1, -x1])})(${poly([1, -x2])}) = 0, so <strong>x = ${x1} or x = ${x2}</strong>`, ask: { type: "list", answer: [x1, x2], keys: ["−"] } },
        ] };
      },
    },
    turning: {
      idea: "Complete the square: y = (x − h)² + k. The squared part is never negative, so the <strong>minimum point is (h, k)</strong>.",
      make(r) {
        const h = nz(r, -6, 6), k = nz(r, -9, 9);
        return { q: `Find the turning point of <strong>y = ${poly([1, -2 * h, h * h + k])}</strong>.`, steps: [
          { say: `Halve the x coefficient (${-2 * h}).`, show: `${-h}, so the bracket is (${poly([1, -h])})²`, ask: num(-h) },
          { say: `Fix the constant: ${h * h + k} − ${h * h}.`, show: `y = (${poly([1, -h])})² ${sg(k)}`, ask: num(k) },
          { say: `The bracket is 0 when x = ? Write the turning point.`, show: `<strong>(${h}, ${k})</strong>`, ask: { type: "coord", answer: [h, k], keys: ["(", ")", "−"] } },
        ] };
      },
    },
  };
})();
