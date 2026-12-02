/* Simplifying and substituting – guided lessons (see shared/learn.js for the format). */
(function () {
  "use strict";
  const { ri, pick, gcd, poly, terms, nz, MINUS, nfmt } = window.Practice.util;
  const num = (answer, extra = {}) => ({ type: "num", answer, ...extra });
  const ex = (expr, extra = {}) => ({ type: "expr", expr, keys: ["²", "(", ")", "−"], ...extra });
  const sg = (n) => (n < 0 ? `${MINUS} ${-n}` : `+ ${n}`);
  const par = (n) => (n < 0 ? `(${MINUS}${-n})` : String(n));

  window.LESSONS = {
    collect: {
      idea: "Only <strong>like terms</strong> can be added together: terms with exactly the same letters. Collect each letter separately, keeping the sign in front of each term.",
      make(r) {
        const a = ri(r, 2, 9), b = nz(r, -6, 6), c = nz(r, -7, 7), d = nz(r, -6, 6);
        if (a + c === 0 || b + d === 0) return this.make(r);
        return { q: `Simplify <strong>${terms([[a, "x"], [b, "y"], [c, "x"], [d, "y"]])}</strong>.`, steps: [
          { say: `Find the x terms (with their signs) and add them: ${a}x and ${terms([[c, "x"]])}.`, show: `${a} ${sg(c)} = ${a + c}, so ${terms([[a + c, "x"]])}`, ask: ex(terms([[a + c, "x"]]), { options: [terms([[a + c, "x"]]), terms([[a - c, "x"]]), terms([[a * c, "x"]])] }) },
          { say: `Now the y terms: ${terms([[b, "y"]])} and ${terms([[d, "y"]])}.`, show: `${b} ${sg(d)} = ${b + d}, so ${terms([[b + d, "y"]])}`, ask: ex(terms([[b + d, "y"]]), { options: [terms([[b + d, "y"]]), terms([[b - d, "y"]]), terms([[-(b + d), "y"]])] }) },
          { say: `Write the answer, putting the two parts together.`, show: `<strong>${terms([[a + c, "x"], [b + d, "y"]])}</strong>`, ask: ex(terms([[a + c, "x"], [b + d, "y"]]), { form: "simplified" }) },
        ] };
      },
    },
    subsimple: {
      idea: "<strong>Substitute</strong> means replace the letter with the number. Remember 3x means 3 × x, and multiply before you add.",
      make(r) {
        const a = ri(r, 2, 9), b = nz(r, -9, 9), x = ri(r, 1, 10);
        return { q: `Find the value of <strong>${poly([a, b])}</strong> when <strong>x = ${x}</strong>.`, steps: [
          { say: `Replace x with ${x}. ${a}x means ${a} × x.`, show: `${a} × ${x} ${sg(b)}` },
          { say: `Multiply first.`, show: `${a} × ${x} = ${a * x}`, ask: num(a * x) },
          { say: `Now ${b < 0 ? "subtract " + -b : "add " + b}.`, show: `${a * x} ${sg(b)} = <strong>${a * x + b}</strong>`, ask: num(a * x + b) },
        ] };
      },
    },
    expand1: {
      idea: "To expand a bracket, multiply <strong>every term inside</strong> by the term outside. Watch the signs: a negative times a negative is positive.",
      make(r) {
        let k; do { k = nz(r, -6, 8); } while (k === 1); const a = ri(r, 1, 6), b = nz(r, -9, 9);
        return { q: `Expand <strong>${k === -1 ? MINUS : k}(${poly([a, b])})</strong>.`, steps: [
          { say: `Multiply the first term inside, ${poly([a, 0])}, by ${k}.`, show: `${k} × ${poly([a, 0])} = ${poly([k * a, 0])}`, ask: ex(poly([k * a, 0]), { options: [poly([k * a, 0]), poly([k + a, 0]), poly([a, 0])] }) },
          { say: `Multiply the second term, ${b}, by ${k}.`, show: `${k} × ${par(b)} = ${k * b}`, ask: num(k * b), hint: k * b > 0 && (k < 0 || b < 0) ? "Two negatives multiply to make a positive." : "Multiply the numbers, then think about the sign." },
          { say: `Write the expanded expression.`, show: `<strong>${poly([k * a, k * b])}</strong>`, ask: ex(poly([k * a, k * b]), { form: "expanded" }) },
        ] };
      },
    },
    subcomplex: {
      idea: "Substitute carefully using brackets around negative numbers. Follow BIDMAS: <strong>powers first</strong>, then multiply, then add and subtract.",
      make(r) {
        const a = nz(r, -5, 6), b = nz(r, -5, 6), ans = 2 * a * a - 3 * b;
        return { q: `a = ${a} and b = ${b}. Work out <strong>2a² − 3b</strong>.`, steps: [
          { say: `Square a first: ${par(a)}².`, show: `${par(a)}² = ${a * a}`, ask: num(a * a), hint: `A negative number squared is positive.` },
          { say: `Multiply by 2.`, show: `2 × ${a * a} = ${2 * a * a}`, ask: num(2 * a * a) },
          { say: `Work out 3b.`, show: `3 × ${par(b)} = ${3 * b}`, ask: num(3 * b) },
          { say: `Subtract: ${2 * a * a} − ${par(3 * b)}.`, show: `<strong>${ans}</strong>`, ask: num(ans), hint: `Subtracting a negative is the same as adding.` },
        ] };
      },
    },
    factorise1: {
      idea: "Factorising is the <strong>reverse of expanding</strong>. Find the highest common factor of the terms, put it outside the bracket, and divide each term by it.",
      make(r) {
        let k, a, b; do { k = ri(r, 2, 9); a = ri(r, 1, 6); b = nz(r, -9, 9); } while (gcd(a, Math.abs(b)) !== 1);
        return { q: `Factorise fully <strong>${poly([k * a, k * b])}</strong>.`, steps: [
          { say: `Find the highest common factor of ${k * a} and ${Math.abs(k * b)}.`, show: `HCF = ${k}`, ask: num(k) },
          { say: `Divide the first term, ${poly([k * a, 0])}, by ${k}.`, show: `${poly([k * a, 0])} ÷ ${k} = ${poly([a, 0])}`, ask: ex(poly([a, 0]), { options: [poly([a, 0]), poly([k * a, 0]), String(a)] }) },
          { say: `Divide the second term, ${k * b}, by ${k}.`, show: `${k * b} ÷ ${k} = ${b}`, ask: num(b) },
          { say: `Write it as HCF(…).`, show: `<strong>${k}(${poly([a, b])})</strong>`, ask: ex(`${k}(${poly([a, b])})`, { form: "factorised", outer: String(k) }) },
        ] };
      },
    },
    expand2: {
      idea: "To expand two brackets, multiply <strong>every term in the first bracket by every term in the second</strong> (a grid helps), then collect like terms.",
      make(r) {
        const a = nz(r, -9, 9), b = nz(r, -9, 9);
        return { q: `Expand and simplify <strong>(${poly([1, a])})(${poly([1, b])})</strong>.`, steps: [
          { say: `Grid: x × x.`, show: `x²` },
          { say: `The two x terms: x × ${par(b)} and ${par(a)} × x. Add them together.`, show: `${poly([b, 0])} ${sg(a)}x = ${poly([a + b, 0]) === "0" ? "0" : poly([a + b, 0])}`, ask: num(a + b, { placeholder: "number in front of x" }), hint: `Add ${b} and ${a}.` },
          { say: `The number term: ${par(a)} × ${par(b)}.`, show: `${a * b}`, ask: num(a * b) },
          { say: `Put it together.`, show: `<strong>${poly([1, a + b, a * b])}</strong>`, ask: ex(poly([1, a + b, a * b]), { form: "expanded" }) },
        ] };
      },
    },
    identity: {
      idea: "An <strong>equation</strong> is true for particular values. An <strong>identity (≡)</strong> is true for every value. An <strong>expression</strong> has no equals sign. A <strong>formula</strong> links different quantities.",
      make(r) {
        const k = ri(r, 2, 6), a = ri(r, 1, 5), b = ri(r, 1, 9);
        return { q: `Is <strong>${k}(x + ${a}) = ${k}x + ${k * a}</strong> an equation or an identity?`, steps: [
          { say: `Try x = 1 in both sides.`, show: `Left: ${k}(1 + ${a}) = ${k * (1 + a)}. Right: ${k} + ${k * a} = ${k + k * a}.`, ask: num(k * (1 + a)) },
          { say: `Try x = ${b} in both sides.`, show: `Left: ${k}(${b} + ${a}) = ${k * (b + a)}. Right: ${k * b} + ${k * a} = ${k * (b + a)}.`, ask: num(k * (b + a)) },
          { say: `Expanding the left side gives exactly the right side, so it works for every value of x. So it is…`, show: `An <strong>identity</strong>: ${k}(x + ${a}) ≡ ${k}x + ${k * a}`, ask: { type: "mc", options: ["An equation", "An identity", "An expression"], answer: 1 } },
        ] };
      },
    },
    factorquad: {
      idea: "To factorise x² + bx + c, find <strong>two numbers that multiply to c and add to b</strong>. They go in the brackets: (x + p)(x + q).",
      make(r) {
        let a, b; do { a = nz(r, -9, 9); b = nz(r, -9, 9); } while (a + b === 0);
        return { q: `Factorise <strong>${poly([1, a + b, a * b])}</strong>.`, steps: [
          { say: `The numbers must multiply to make…`, show: `${a * b}`, ask: num(a * b) },
          { say: `…and add to make…`, show: `${a + b}`, ask: num(a + b) },
          { say: `Find the pair. Type the two numbers.`, show: `${a} and ${b} (${a} × ${b} = ${a * b}, ${a} + ${b} = ${a + b})`, ask: { type: "list", answer: [a, b], placeholder: "e.g. 2, −5", keys: ["−"] }, hint: `List factor pairs of ${Math.abs(a * b)} and think about the signs.` },
          { say: `Write the brackets.`, show: `<strong>(${poly([1, a])})(${poly([1, b])})</strong>`, ask: ex(`(x${a < 0 ? "" : "+"}${a})(x${b < 0 ? "" : "+"}${b})`, { form: "factorised" }) },
        ] };
      },
    },
    factorquad2: {
      idea: "For ax² + bx + c: multiply a × c, find two numbers that multiply to ac and add to b, <strong>split the middle term</strong>, then factorise in pairs.",
      make(r) {
        let p, q, t; do { p = ri(r, 2, 4); q = nz(r, -6, 6); t = nz(r, -6, 6); } while (gcd(p, Math.abs(q)) !== 1 || p * t + q === 0);
        const A = p, B = p * t + q, C = q * t;
        return { q: `Factorise <strong>${poly([A, B, C])}</strong>.`, steps: [
          { say: `Multiply a × c: ${A} × ${par(C)}.`, show: `${A * C}`, ask: num(A * C) },
          { say: `Find two numbers that multiply to ${A * C} and add to ${B}.`, show: `${p * t} and ${q}`, ask: { type: "list", answer: [p * t, q], placeholder: "e.g. 6, −1", keys: ["−"] } },
          { say: `Split the middle term and factorise in pairs.`, show: `${A}x² ${sg(p * t)}x ${sg(q)}x ${sg(C)} = ${p}x(x ${sg(t)}) ${sg(q)}(x ${sg(t)})` },
          { say: `Take out the common bracket.`, show: `<strong>(${poly([p, q])})(${poly([1, t])})</strong>`, ask: ex(`(${poly([p, q])})(${poly([1, t])})`, { form: "factorised", outer: "1" }) },
        ] };
      },
    },
    algfrac: {
      idea: "To simplify an algebraic fraction, <strong>factorise first</strong>, then cancel a bracket that is on both the top and the bottom.",
      make(r) {
        let a, b; do { a = nz(r, -6, 6); b = nz(r, -6, 6); } while (a === b);
        return { q: `Simplify <strong>(${poly([1, a + b, a * b])}) / (${poly([1, a])})</strong>.`, steps: [
          { say: `Factorise the top: two numbers that multiply to ${a * b} and add to ${a + b}.`, show: `(${poly([1, a])})(${poly([1, b])})`, ask: ex(`(${poly([1, a])})(${poly([1, b])})`, { form: "factorised" }) },
          { say: `Which bracket is on both the top and the bottom?`, show: `(${poly([1, a])})`, ask: { type: "mc", options: [`(${poly([1, a])})`, `(${poly([1, b])})`], answer: 0 } },
          { say: `Cancel it. What's left?`, show: `<strong>${poly([1, b])}</strong>`, ask: ex(poly([1, b]), { form: "nosq" }) },
        ] };
      },
    },
    expand3: {
      idea: "Expand <strong>two brackets first</strong>, simplify, then multiply the result by the third bracket and collect like terms.",
      make(r) {
        const a = nz(r, -4, 4), b = nz(r, -4, 4), c = nz(r, -4, 4), q2 = [1, a + b, a * b], ans = [1, q2[1] + c, q2[2] + q2[1] * c, q2[2] * c];
        return { q: `Expand <strong>(${poly([1, a])})(${poly([1, b])})(${poly([1, c])})</strong>.`, steps: [
          { say: `Expand the first two brackets.`, show: poly(q2), ask: ex(poly(q2), { form: "expanded" }) },
          { say: `Multiply each term of ${poly(q2)} by x.`, show: poly([1, q2[1], q2[2], 0]), ask: ex(poly([1, q2[1], q2[2], 0]), { form: "expanded" }) },
          { say: `Multiply each term of ${poly(q2)} by ${c}.`, show: poly([c, c * q2[1], c * q2[2]]), ask: ex(poly([c, c * q2[1], c * q2[2]]), { form: "expanded" }) },
          { say: `Add them and collect like terms.`, show: `<strong>${poly(ans)}</strong>`, ask: ex(poly(ans), { form: "expanded", keys: ["²", "³", "−"] }) },
        ] };
      },
    },
    functions: {
      idea: "<strong>fg(x)</strong> means do g first, then put the answer into f. <strong>f⁻¹(x)</strong> undoes f: write y = f(x), swap x and y, and rearrange.",
      make(r) {
        const a = ri(r, 2, 6), b = nz(r, -9, 9), c = ri(r, 2, 5), d = nz(r, -6, 6), x = ri(r, -3, 5), gx = c * x + d;
        return { q: `f(x) = ${poly([a, b])} and g(x) = ${poly([c, d])}. Work out <strong>fg(${x})</strong>.`, steps: [
          { say: `Which function do you use first?`, show: `g first (the one nearest the x)`, ask: { type: "mc", options: ["f first", "g first"], answer: 1 } },
          { say: `Work out g(${x}).`, show: `${c} × ${par(x)} ${sg(d)} = ${gx}`, ask: num(gx) },
          { say: `Now put ${gx} into f.`, show: `f(${gx}) = ${a} × ${par(gx)} ${sg(b)} = <strong>${a * gx + b}</strong>`, ask: num(a * gx + b) },
        ] };
      },
    },
  };
})();
