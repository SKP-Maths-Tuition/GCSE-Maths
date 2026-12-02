/* Ratio and proportion – guided lessons (see shared/learn.js for the format). */
(function () {
  "use strict";
  const { ri, pick, gcd, lcm, round2, nfmt, money, cur, simplify } = window.Practice.util;
  const coprime = (r, lo, hi) => { for (;;) { const a = ri(r, lo, hi), b = ri(r, lo, hi); if (a !== b && gcd(a, b) === 1) return [a, b]; } };
  const num = (answer, extra = {}) => ({ type: "num", answer, ...extra });

  window.LESSONS = {
    simplify: {
      idea: "A ratio is simplified by dividing <strong>every part</strong> by the same number, the highest common factor (HCF), until nothing else divides them all.",
      make(r) {
        const [a, b] = coprime(r, 1, 9), k = ri(r, 2, 9), A = a * k, B = b * k;
        return { q: `Simplify <strong>${A} : ${B}</strong>.`, steps: [
          { say: `Find the highest common factor of ${A} and ${B}: the biggest number that divides into both.`, show: `HCF of ${A} and ${B} = ${k}`, ask: num(k), hint: `List the factors of ${Math.min(A, B)} and find the biggest one that also divides ${Math.max(A, B)}.` },
          { say: `Divide the first part by ${k}.`, show: `${A} ÷ ${k} = ${a}`, ask: num(a) },
          { say: `Divide the second part by ${k}.`, show: `${B} ÷ ${k} = ${b}`, ask: num(b) },
          { say: `Write the simplified ratio.`, show: `${a} : ${b}`, ask: { type: "ratio", answer: [a, b], options: [`${a} : ${b}`, `${b} : ${a}`, `${a * 2} : ${b * 2}`, `${a + 1} : ${b + 1}`] } },
        ] };
      },
    },
    unitary: {
      idea: "<strong>Find one first, then scale up.</strong> Divide to find the cost of one item, then multiply by how many you need.",
      make(r) {
        const item = pick(r, ["pens", "rolls", "notebooks", "pencils"]), u = ri(r, 12, 95), n1 = ri(r, 3, 8); let n2; do { n2 = ri(r, 2, 12); } while (n2 === n1);
        return { q: `${n1} ${item} cost <strong>${money((n1 * u) / 100)}</strong>. How much do <strong>${n2}</strong> ${item} cost?`, steps: [
          { say: `Change the money into pence so it's easier to divide.`, show: `${money((n1 * u) / 100)} = ${n1 * u}p`, ask: num(n1 * u, { suffix: "p" }) },
          { say: `Find the cost of <strong>one</strong>: divide by ${n1}.`, show: `${n1 * u}p ÷ ${n1} = ${u}p`, ask: num(u, { suffix: "p" }), hint: `Share ${n1 * u} into ${n1} equal groups.` },
          { say: `Scale up: multiply the cost of one by ${n2}.`, show: `${u}p × ${n2} = ${u * n2}p`, ask: num(u * n2, { suffix: "p" }) },
          { say: `Change back into pounds.`, show: `${u * n2}p = <strong>${money((u * n2) / 100)}</strong>`, ask: num((u * n2) / 100, { prefix: "£", tol: 0.005 }), hint: `Divide by 100 to change pence into pounds.` },
        ] };
      },
    },
    recipes: {
      idea: "For recipes, work out the amount for <strong>one person</strong>, then multiply by the number of people you need.",
      make(r) {
        const [ing, unit] = pick(r, [["flour", "g"], ["sugar", "g"], ["milk", "ml"], ["butter", "g"]]), p1 = pick(r, [2, 4, 5, 6]); let p2; do { p2 = pick(r, [3, 8, 9, 10, 12]); } while (p2 === p1);
        const per = ri(r, 2, 12) * 5;
        return { q: `A recipe for <strong>${p1} people</strong> uses <strong>${per * p1} ${unit}</strong> of ${ing}. How much is needed for <strong>${p2} people</strong>?`, steps: [
          { say: `Find the amount for one person: divide by ${p1}.`, show: `${per * p1} ÷ ${p1} = ${per} ${unit}`, ask: num(per, { suffix: unit }) },
          { say: `Multiply by ${p2} for ${p2} people.`, show: `${per} × ${p2} = <strong>${per * p2} ${unit}</strong>`, ask: num(per * p2, { suffix: unit }) },
          { say: `Check it makes sense: ${p2 > p1 ? "more people need more" : "fewer people need less"}.`, show: `${p2 > p1 ? `${per * p2} is more than ${per * p1} ✓` : `${per * p2} is less than ${per * p1} ✓`}` },
        ] };
      },
    },
    bestbuy: {
      idea: "To compare value, find the <strong>cost of the same amount</strong> for each pack (for example, the cost per 100 g). The lower cost per unit is the better buy.",
      make(r) {
        for (;;) {
          const s1 = pick(r, [200, 300, 400, 500]), s2 = pick(r, [600, 750, 800, 1000]), u1 = ri(r, 30, 90), u2 = u1 + pick(r, [-8, -5, 5, 8]);
          const p1 = (u1 * s1) / 100, p2 = (u2 * s2) / 100; if (!Number.isInteger(p1) || !Number.isInteger(p2)) continue;
          return { q: `Rice: <strong>Pack A</strong> is ${s1} g for ${money(p1 / 100)}. <strong>Pack B</strong> is ${s2} g for ${money(p2 / 100)}. Which is better value?`, steps: [
            { say: `Pack A: how many lots of 100 g are there in ${s1} g?`, show: `${s1} ÷ 100 = ${s1 / 100}`, ask: num(s1 / 100) },
            { say: `Pack A: cost per 100 g = price ÷ ${s1 / 100}.`, show: `${p1}p ÷ ${s1 / 100} = ${u1}p per 100 g`, ask: num(u1, { suffix: "p" }) },
            { say: `Pack B: cost per 100 g = ${p2}p ÷ ${s2 / 100}.`, show: `${p2}p ÷ ${s2 / 100} = ${u2}p per 100 g`, ask: num(u2, { suffix: "p" }) },
            { say: `Which pack costs less per 100 g?`, show: `<strong>Pack ${u1 < u2 ? "A" : "B"}</strong> is better value`, ask: { type: "mc", options: ["Pack A", "Pack B"], answer: u1 < u2 ? 0 : 1 } },
          ] };
        }
      },
    },
    share: {
      idea: "To share in a ratio: <strong>add the parts</strong>, find what <strong>one part</strong> is worth, then multiply for each person.",
      make(r) {
        const [a, b] = coprime(r, 1, 9), m = ri(r, 2, 15), T = (a + b) * m, [x, y] = pick(r, [["Amy", "Ben"], ["Leo", "Maya"], ["Zara", "Josh"]]);
        return { q: `${x} and ${y} share <strong>£${T}</strong> in the ratio <strong>${a} : ${b}</strong>. How much does each get?`, steps: [
          { say: `Add the parts of the ratio to find the total number of parts.`, show: `${a} + ${b} = ${a + b} parts`, ask: num(a + b, { suffix: "parts" }) },
          { say: `Find one part: divide the total by the number of parts.`, show: `£${T} ÷ ${a + b} = £${m}`, ask: num(m, { prefix: "£" }) },
          { say: `${x} gets ${a} part${a > 1 ? "s" : ""}.`, show: `${a} × £${m} = £${a * m}`, ask: num(a * m, { prefix: "£" }) },
          { say: `${y} gets ${b} parts.`, show: `${b} × £${m} = £${b * m}`, ask: num(b * m, { prefix: "£" }) },
          { say: `Check: do the shares add up to the total?`, show: `£${a * m} + £${b * m} = £${T} ✓` },
        ] };
      },
    },
    ratiofraction: {
      idea: "In a ratio a : b there are <strong>a + b parts</strong> altogether, so the fraction that are 'b' is <strong>b ÷ (a + b)</strong>.",
      make(r) {
        const [a, b] = coprime(r, 1, 9);
        return { q: `The ratio of boys to girls in a club is <strong>${a} : ${b}</strong>. What fraction of the club are girls?`, steps: [
          { say: `How many parts are there altogether?`, show: `${a} + ${b} = ${a + b}`, ask: num(a + b) },
          { say: `How many of those parts are girls?`, show: `${b}`, ask: num(b) },
          { say: `Write girls over the total as a fraction.`, show: `<strong>${b}/${a + b}</strong>`, ask: { type: "frac", answer: [b, a + b], options: [`${b}/${a + b}`, `${b}/${a}`, `${a}/${a + b}`, `${a}/${b}`] } },
        ] };
      },
    },
    exchange: {
      idea: "Pounds → other currency: <strong>multiply</strong> by the rate. Other currency → pounds: <strong>divide</strong> by the rate. Check: you should get fewer pounds than euros.",
      make(r) {
        const rate = pick(r, [1.1, 1.15, 1.2, 1.25]), amt = ri(r, 4, 40) * 10, back = r() < 0.6;
        if (!back) { const ans = round2(amt * rate);
          return { q: `£1 = €${rate.toFixed(2)}. Change <strong>£${amt}</strong> into euros.`, steps: [
            { say: `Are you going from pounds to euros, or euros to pounds?`, show: `Pounds → euros`, ask: { type: "mc", options: ["Pounds → euros", "Euros → pounds"], answer: 0 } },
            { say: `Pounds to euros means multiply by the rate.`, show: `Multiply`, ask: { type: "mc", options: ["Multiply by " + rate.toFixed(2), "Divide by " + rate.toFixed(2)], answer: 0 } },
            { say: `Work it out.`, show: `${amt} × ${rate.toFixed(2)} = <strong>€${ans.toFixed(2)}</strong>`, ask: num(ans, { prefix: "€", tol: 0.011 }) },
          ] }; }
        const ans = round2(amt / rate);
        return { q: `£1 = €${rate.toFixed(2)}. Change <strong>€${amt}</strong> into pounds, to the nearest penny.`, steps: [
          { say: `Are you going from pounds to euros, or euros to pounds?`, show: `Euros → pounds`, ask: { type: "mc", options: ["Pounds → euros", "Euros → pounds"], answer: 1 } },
          { say: `Each £1 is worth €${rate.toFixed(2)}, so to get back to pounds you divide.`, show: `Divide by ${rate.toFixed(2)}`, ask: { type: "mc", options: ["Multiply by " + rate.toFixed(2), "Divide by " + rate.toFixed(2)], answer: 1 }, hint: `Going back the other way means doing the inverse (opposite) operation.` },
          { say: `Work it out and round to 2 decimal places.`, show: `${amt} ÷ ${rate.toFixed(2)} = ${(amt / rate).toFixed(4)}… = <strong>£${ans.toFixed(2)}</strong>`, ask: num(ans, { prefix: "£", tol: 0.011 }) },
          { say: `Check: is the number of pounds smaller than the number of euros?`, show: `£${ans.toFixed(2)} is less than €${amt} ✓` },
        ] };
      },
    },
    ratioparts: {
      idea: "If you know how much one side of the ratio is, use it to find <strong>one part</strong>, then scale up to anything else.",
      make(r) {
        const [a, b] = coprime(r, 1, 9), m = ri(r, 2, 12);
        return { q: `The ratio of red to blue counters is <strong>${a} : ${b}</strong>. There are <strong>${a * m} red</strong> counters. How many counters are there altogether?`, steps: [
          { say: `The red counters are ${a} part${a > 1 ? "s" : ""}. Find one part.`, show: `${a * m} ÷ ${a} = ${m}`, ask: num(m) },
          { say: `How many parts are there altogether?`, show: `${a} + ${b} = ${a + b}`, ask: num(a + b) },
          { say: `Multiply the number of parts by the value of one part.`, show: `${a + b} × ${m} = <strong>${(a + b) * m}</strong>`, ask: num((a + b) * m) },
        ] };
      },
    },
    propgraph: {
      idea: "<strong>Direct proportion:</strong> y ÷ x is always the same, and the graph is a straight line through (0, 0). <strong>Inverse proportion:</strong> x × y is always the same, and the graph is a curve.",
      make(r) {
        const inv = r() < 0.5, k = inv ? pick(r, [12, 24, 36]) : ri(r, 2, 6), xs = [1, 2, 3, 4], ys = xs.map((x) => (inv ? k / x : k * x));
        const tbl = `<table><tr><th>x</th>${xs.map((x) => `<td>${x}</td>`).join("")}</tr><tr><th>y</th>${ys.map((y) => `<td>${y}</td>`).join("")}</tr></table>`;
        return { q: `Does this table show direct or inverse proportion?${tbl}`, steps: [
          { say: `Work out y ÷ x for the first pair.`, show: `${ys[0]} ÷ ${xs[0]} = ${ys[0] / xs[0]}`, ask: num(ys[0] / xs[0]) },
          { say: `Now y ÷ x for the second pair. Is it the same?`, show: `${ys[1]} ÷ ${xs[1]} = ${ys[1] / xs[1]}`, ask: num(ys[1] / xs[1]) },
          { say: `Now try x × y for the second pair.`, show: `${xs[1]} × ${ys[1]} = ${xs[1] * ys[1]}`, ask: num(xs[1] * ys[1]) },
          { say: `So which is it?`, show: `<strong>${inv ? "Inverse" : "Direct"} proportion</strong>: ${inv ? `x × y is always ${k}` : `y ÷ x is always ${k}`}`, ask: { type: "mc", options: ["Direct proportion", "Inverse proportion"], answer: inv ? 1 : 0 } },
        ] };
      },
    },
    inverseword: {
      idea: "In inverse proportion, <strong>more of one means less of the other</strong>. Work out the total job (workers × days), then divide by the new number of workers.",
      make(r) {
        for (;;) { const w1 = ri(r, 2, 8), d1 = ri(r, 2, 12), W = w1 * d1, opts = []; for (let w = 2; w <= 12; w++) if (W % w === 0 && w !== w1) opts.push(w); if (!opts.length) continue; const w2 = pick(r, opts);
          return { q: `<strong>${w1} builders</strong> take <strong>${d1} days</strong> to build a wall. How long would <strong>${w2} builders</strong> take?`, steps: [
            { say: `Will more builders take more time or less time?`, show: `${w2 > w1 ? "Less" : "More"} time – this is inverse proportion`, ask: { type: "mc", options: ["More time", "Less time"], answer: w2 > w1 ? 1 : 0 } },
            { say: `Work out the total amount of work in "builder-days": builders × days.`, show: `${w1} × ${d1} = ${W} builder-days`, ask: num(W) },
            { say: `Share the work between ${w2} builders: divide by ${w2}.`, show: `${W} ÷ ${w2} = <strong>${W / w2} days</strong>`, ask: num(W / w2, { suffix: "days" }) },
          ] }; }
      },
    },
    propalg: {
      idea: "Write the proportion as a formula with a constant k (y = kx or y = k/x), use the values you're given to find k, then use the formula.",
      make(r) {
        const k = ri(r, 2, 9), x1 = ri(r, 2, 8); let x2; do { x2 = ri(r, 2, 12); } while (x2 === x1);
        return { q: `y is directly proportional to x. When x = ${x1}, y = ${k * x1}. Find y when x = ${x2}.`, steps: [
          { say: `Write the formula for direct proportion.`, show: `y = kx`, ask: { type: "mc", options: ["y = kx", "y = k/x", "y = x + k"], answer: 0 } },
          { say: `Substitute x = ${x1} and y = ${k * x1} to find k.`, show: `${k * x1} = k × ${x1}, so k = ${k}`, ask: num(k), hint: `Divide ${k * x1} by ${x1}.` },
          { say: `Now use y = ${k}x with x = ${x2}.`, show: `y = ${k} × ${x2} = <strong>${k * x2}</strong>`, ask: num(k * x2) },
        ] };
      },
    },
    proppowers: {
      idea: "'Proportional to the square of x' means y = kx². Find k using the values you know, then substitute the new x – square it first!",
      make(r) {
        const k = ri(r, 2, 5), x1 = ri(r, 2, 5); let x2; do { x2 = ri(r, 2, 8); } while (x2 === x1);
        return { q: `y is directly proportional to the square of x. When x = ${x1}, y = ${k * x1 * x1}. Find y when x = ${x2}.`, steps: [
          { say: `Write the formula.`, show: `y = kx²`, ask: { type: "mc", options: ["y = kx²", "y = kx", "y = k/x²"], answer: 0 } },
          { say: `Work out ${x1}².`, show: `${x1}² = ${x1 * x1}`, ask: num(x1 * x1) },
          { say: `Find k: ${k * x1 * x1} = k × ${x1 * x1}.`, show: `k = ${k * x1 * x1} ÷ ${x1 * x1} = ${k}`, ask: num(k) },
          { say: `Substitute x = ${x2}: y = ${k} × ${x2}².`, show: `y = ${k} × ${x2 * x2} = <strong>${k * x2 * x2}</strong>`, ask: num(k * x2 * x2) },
        ] };
      },
    },
    expgrowth: {
      idea: "For a percentage change every year, find the <strong>multiplier</strong> (e.g. +4% → 1.04, −15% → 0.85) and raise it to the power of the number of years.",
      make(r) {
        const P = ri(r, 5, 40) * 100, rate = pick(r, [2, 3, 4, 5]), n = ri(r, 2, 5), m = 1 + rate / 100, ans = round2(P * m ** n);
        return { q: `£${P} is invested at <strong>${rate}% compound interest</strong> per year. How much is there after <strong>${n} years</strong>?`, steps: [
          { say: `100% + ${rate}% = ${100 + rate}%. Write it as a decimal multiplier.`, show: `${m}`, ask: num(m), hint: `Divide ${100 + rate} by 100.` },
          { say: `Each year you multiply by ${m}. Over ${n} years that's ${m} to the power ${n}.`, show: `£${P} × ${m}<sup>${n}</sup>`, ask: { type: "mc", options: [`£${P} × ${m}^${n}`, `£${P} × ${m} × ${n}`, `£${P} + ${rate * n}%`], answer: 0 } },
          { say: `Use a calculator and round to the nearest penny.`, show: `<strong>${money(ans)}</strong>`, ask: num(ans, { prefix: "£", tol: 0.011 }) },
        ] };
      },
    },
    combine: {
      idea: "To combine a : b and b : c, make the <strong>b parts the same</strong> using their lowest common multiple.",
      make(r) {
        for (;;) { const [a, b1] = coprime(r, 1, 9), [b2, c] = coprime(r, 1, 9); if (b1 === b2 || b1 === 1 || b2 === 1) continue; const L = lcm(b1, b2), res = simplify([(a * L) / b1, L, (c * L) / b2]);
          return { q: `a : b = ${a} : ${b1} and b : c = ${b2} : ${c}. Find a : b : c.`, steps: [
            { say: `Find the lowest common multiple of the two b values, ${b1} and ${b2}.`, show: `LCM = ${L}`, ask: num(L) },
            { say: `Scale a : b = ${a} : ${b1} so b is ${L}. Multiply both by ${L / b1}. What is a now?`, show: `${a * L / b1} : ${L}`, ask: num((a * L) / b1) },
            { say: `Scale b : c = ${b2} : ${c} so b is ${L}. Multiply both by ${L / b2}. What is c now?`, show: `${L} : ${(c * L) / b2}`, ask: num((c * L) / b2) },
            { say: `Put them together (and simplify if you can).`, show: `<strong>${res.join(" : ")}</strong>`, ask: { type: "ratio", answer: res } },
          ] }; }
      },
    },
    growthreverse: {
      idea: "To go <strong>backwards</strong> from an amount after compound interest, divide by the multiplier to the power of the years.",
      make(r) {
        const P = ri(r, 20, 80) * 100, rate = pick(r, [3, 4, 5, 10]), n = ri(r, 2, 3), m = 1 + rate / 100, X = round2(P * m ** n);
        return { q: `After <strong>${n} years</strong> of <strong>${rate}% compound interest</strong> there is <strong>${money(X)}</strong>. How much was invested?`, steps: [
          { say: `Find the yearly multiplier.`, show: `${m}`, ask: num(m) },
          { say: `Going forwards you multiply by ${m}<sup>${n}</sup>. To go backwards, what do you do?`, show: `Divide by ${m}<sup>${n}</sup>`, ask: { type: "mc", options: [`Divide by ${m}^${n}`, `Multiply by ${m}^${n}`, `Subtract ${rate * n}%`], answer: 0 } },
          { say: `Work it out.`, show: `${money(X)} ÷ ${m}<sup>${n}</sup> = <strong>${money(P)}</strong>`, ask: num(P, { prefix: "£", tol: 0.5 }) },
        ] };
      },
    },
    ratiochange: {
      idea: "Use algebra: call one part n, write each amount in terms of n, make an equation from the new ratio and solve it.",
      make(r) {
        for (;;) { const [a, b] = coprime(r, 1, 6), k = ri(r, 2, 8), x = ri(r, 2, 12), [c, d] = simplify([a * k + x, b * k]); if (c > 9 || d > 9 || (c === a && d === b)) continue;
          return { q: `Red and blue counters are in the ratio <strong>${a} : ${b}</strong>. <strong>${x} red</strong> are added and the ratio becomes <strong>${c} : ${d}</strong>. How many blue counters are there?`, steps: [
            { say: `Let red = ${a}n and blue = ${b}n. After adding ${x} red, write the new ratio.`, show: `(${a}n + ${x}) : ${b}n = ${c} : ${d}` },
            { say: `Cross-multiply: ${d}(${a}n + ${x}) = ${c} × ${b}n. Expand the left side: what is the number term?`, show: `${d * a}n + ${d * x} = ${c * b}n`, ask: num(d * x) },
            { say: `Solve ${d * x} = ${c * b - d * a}n for n.`, show: `n = ${k}`, ask: num(k) },
            { say: `Blue counters = ${b}n.`, show: `${b} × ${k} = <strong>${b * k}</strong>`, ask: num(b * k) },
          ] }; }
      },
    },
  };
})();
