/* Fractions, decimals and percentages – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, gcd, lcm, fmt, nfmt, money, round2, mc, shuffle } = window.Practice.util;
  const fr = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const fs = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
  const mixed = ([n, d]) => (d === 1 ? String(n) : n > d ? `${Math.floor(n / d)} ${n % d}/${d}` : `${n}/${d}`);
  const properPair = (r, maxD = 12) => { let a, b; do { b = ri(r, 3, maxD); a = ri(r, 1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; };

  const skills = [
    {
      id: "equivfrac", name: "Equivalent fractions", grade: 1,
      gen(r) {
        const [a, b] = properPair(r, 9), k = ri(r, 2, 8);
        return { q: `Fill in the missing number: <strong>${a}/${b} = ?/${b * k}</strong>`, type: "num", answer: a * k,
          method: `${b} × ${k} = ${b * k}, so multiply the top by ${k} too: ${a} × ${k} = <strong>${a * k}</strong>.` };
      },
    },
    {
      id: "fracsense", name: "Understanding fractions (wholes, improper fractions, decimals)", grade: 1,
      gen(r) {
        const v = ri(r, 0, 5);
        if (v === 5) {
          const [b, d, l] = pick(r, [[3, 4, 12], [2, 5, 10], [4, 6, 12], [3, 5, 15], [2, 3, 6], [6, 8, 24]]), right = `Write both as ${l}ths, then add the numerators`;
          return { q: `What's the first step to work out <strong>1/${b} + 1/${d}</strong>?`, ...mc(r, right, ["Add the tops and add the bottoms", `Multiply 1/${b} by 1/${d}`, `Change both to ${b + d}ths`]),
            method: `You can only add fractions of the same size. ${l} is a common multiple of ${b} and ${d}: 1/${b} = ${l / b}/${l} and 1/${d} = ${l / d}/${l}, so the answer is ${l / b + l / d}/${l}.<br><strong>${right}</strong>.` };
        }
        if (v === 0) {
          const n = ri(r, 2, 15);
          return { q: `Fill in the missing number: <strong>1 = ?/${n}</strong>`, type: "num", answer: n,
            method: `A whole one is ${n} out of ${n} equal parts: 1 = ${n}/${n}, so ? = <strong>${n}</strong>. Any fraction with the same top and bottom equals 1.` };
        }
        if (v === 1) {
          const d = ri(r, 2, 9), w = ri(r, 1, 4), p = ri(r, 1, d - 1), n = w * d + p, toMixed = r() < 0.5;
          return toMixed ? { q: `Write <strong>${n}/${d}</strong> as a mixed number.`, type: "frac", answer: [n, d], show: `${w} ${p}/${d}`, placeholder: "e.g. 2 3/4",
              method: `${n} ÷ ${d} = ${w} remainder ${p}, so ${n}/${d} = <strong>${w} ${p}/${d}</strong>. It's more than 1 because the top is bigger than the bottom.` }
            : { q: `Write <strong>${w} ${p}/${d}</strong> as an improper fraction.`, type: "frac", answer: [n, d], show: `${n}/${d}`,
              method: `${w} whole ones = ${w * d}/${d}. Add ${p}/${d}: <strong>${n}/${d}</strong>.` };
        }
        if (v === 2) {
          const [f, dec, rec] = pick(r, [["1/3", 0.333, true], ["2/3", 0.667, true], ["1/6", 0.167, true], ["1/9", 0.111, true], ["5/6", 0.833, true], ["1/8", 0.125, false], ["3/8", 0.375, false], ["1/5", 0.2, false], ["7/20", 0.35, false], ["1/7", 0.143, true]]);
          return { q: `Type <strong>${f}</strong> into a calculator as a division. What is it as a decimal, to 3 decimal places?`, type: "num", answer: dec,
            method: `${f.replace("/", " ÷ ")} = ${rec ? `${(+f.split("/")[0] / +f.split("/")[1]).toFixed(8)}… which goes on for ever (it recurs), so the calculator has to cut it off` : nfmt(dec) + " exactly"}. To 3 dp: <strong>${nfmt(dec)}</strong>.` };
        }
        if (v === 3) {
          const vals = shuffle(r, [[-ri(r, 1, 4) / 4, null], [-ri(r, 1, 9) / 10, null], [ri(r, 1, 4) / 5, null], [-ri(r, 11, 19) / 10, null]].map(([x]) => x)).filter((x, i, a) => a.indexOf(x) === i);
          if (vals.length < 4) return this.gen(r);
          const show = (x) => (Number.isInteger(x * 4) && x * 4 % 2 ? `${x < 0 ? "−" : ""}${Math.abs(x * 4)}/4` : nfmt(x).replace("-", "−"));
          const asc = vals.slice().sort((a, b) => a - b), right = asc.map(show).join(", ");
          return { q: `Put these in order, <strong>smallest first</strong>: ${vals.map(show).join(", ")}`, ...mc(r, right, [vals.slice().sort((a, b) => Math.abs(a) - Math.abs(b)).map(show).join(", "), asc.slice().reverse().map(show).join(", "), [asc[1], asc[0], ...asc.slice(2)].map(show).join(", ")].filter((x) => x !== right)),
            method: `Change them to decimals: ${vals.map((x) => nfmt(x)).join(", ")}. With negatives, the one furthest below zero is smallest: <strong>${right}</strong>.` };
        }
        const a = ri(r, 1, 4), b = ri(r, 5, 9), c = ri(r, 1, 4), d = ri(r, 5, 9), right = `${a}/${b} of ${c}/${d}`;
        return { q: `What does <strong>${a}/${b} × ${c}/${d}</strong> mean?`, ...mc(r, right, [`${a}/${b} add ${c}/${d}`, `${a}/${b} shared between ${c}/${d}`, `How many ${c}/${d}s are in ${a}/${b}`]),
          method: `Multiplying by a fraction means finding that fraction <strong>of</strong> the other: ${right} = ${a * c}/${b * d}. (Division asks "how many … are in …?")` };
      },
    },
    {
      id: "simplifyfrac", name: "Simplifying fractions", grade: 1,
      gen(r) {
        const [a, b] = properPair(r, 12), k = ri(r, 2, 9);
        return { q: `Write <strong>${a * k}/${b * k}</strong> in its simplest form.`, type: "frac", answer: [a, b], simplest: true,
          method: `The highest common factor of ${a * k} and ${b * k} is ${k}. Divide top and bottom by ${k}: <strong>${a}/${b}</strong>.` };
      },
    },
    {
      id: "orderdec", name: "Ordering decimals", grade: 1,
      gen(r) {
        const base = ri(r, 1, 9), set = new Set();
        while (set.size < 4) set.add(+(base + pick(r, [ri(r, 1, 9) / 10, ri(r, 1, 99) / 100, ri(r, 1, 999) / 1000, 0])).toFixed(3));
        const vals = [...set], big = r() < 0.5, ans = big ? Math.max(...vals) : Math.min(...vals);
        return { q: `Which number is the <strong>${big ? "largest" : "smallest"}</strong>?`, ...mc(r, nfmt(ans), vals.filter((v) => v !== ans).map(nfmt)),
          method: `Write them all with the same number of decimal places: ${vals.map((v) => v.toFixed(3)).join(", ")}.<br>Compare digit by digit from the left. The ${big ? "largest" : "smallest"} is <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "between", name: "A number between two numbers", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) {
          const dp = pick(r, [1, 2]), step = 10 ** -dp, a = +(ri(r, 10, 99) * step).toFixed(dp), b = +(a + step).toFixed(dp), mid = +((a + b) / 2).toFixed(dp + 1);
          return { q: `Write down a number that is <strong>between ${a.toFixed(dp)} and ${b.toFixed(dp)}</strong>.`, type: "num", answer: mid, tol: (step / 2) * 0.999, show: `${mid} (or any number between them)`,
            hint: "There's always a number in between: try adding another decimal place.",
            method: `Add another decimal place: ${a.toFixed(dp)} = ${a.toFixed(dp + 1)} and ${b.toFixed(dp)} = ${b.toFixed(dp + 1)}. Any number in between works, e.g. <strong>${mid}</strong>.` };
        }
        if (v === 1) {
          const dp = pick(r, [0, 1, 2]), step = 10 ** -dp, a = +(ri(r, 1, 99) * step).toFixed(dp), b = +(a + step * ri(r, 1, 3)).toFixed(dp), mid = +((a + b) / 2).toFixed(dp + 1);
          return { q: `What number is <strong>exactly halfway</strong> between ${nfmt(a)} and ${nfmt(b)}?`, type: "num", answer: mid,
            method: `Add them and halve: (${nfmt(a)} + ${nfmt(b)}) ÷ 2 = ${nfmt(+(a + b).toFixed(dp))} ÷ 2 = <strong>${nfmt(mid)}</strong>.` };
        }
        if (v === 2) {
          const fv = (t) => { const [n, d] = t.split("/"); return n / d; };
          const [a, b, right, wrong] = pick(r, [["1/3", "1/2", "5/12", ["1/4", "2/3", "1/6"]], ["1/4", "1/3", "7/24", ["1/5", "1/2", "2/5"]], ["2/5", "1/2", "9/20", ["1/3", "3/5", "3/10"]], ["3/4", "4/5", "31/40", ["7/10", "5/6", "2/3"]], ["1/5", "1/4", "9/40", ["1/6", "1/3", "3/10"]]]);
          return { q: `Which fraction is <strong>between ${a} and ${b}</strong>?`, ...mc(r, right, wrong),
            method: `Use a common denominator, or change to decimals: ${a} = ${nfmt(+fv(a).toFixed(3))}, ${b} = ${nfmt(+fv(b).toFixed(3))}, and ${right} = ${nfmt(+fv(right).toFixed(3))}, which is in between.<br>Answer: <strong>${right}</strong>.` };
        }
        const [a, b] = pick(r, [["0.1", "0.2"], ["3", "4"], ["0.99", "1"], ["1/2", "3/4"], ["2.5", "2.6"]]);
        return { q: `How many numbers are there between <strong>${a}</strong> and <strong>${b}</strong>?`, ...mc(r, "Infinitely many", ["None", "9", "10"]),
          method: `Between any two different numbers there's always another one (for example, halfway between them), and then another between that and either end, for ever. So there are <strong>infinitely many</strong>.` };
      },
    },
    {
      id: "fracof", name: "Fractions of amounts", grade: 2,
      gen(r) {
        const [a, b] = properPair(r, 10), k = ri(r, 3, 15);
        return { q: `Work out <strong>${a}/${b} of ${b * k}</strong>.`, type: "num", answer: a * k,
          method: `Divide by the bottom: ${b * k} ÷ ${b} = ${k}. Multiply by the top: ${k} × ${a} = <strong>${a * k}</strong>.` };
      },
    },
    {
      id: "fracdivide", name: "Dividing with fractions, and reverse fractions", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) {
          const n = ri(r, 1, 5), d = ri(r, n + 1, 9), w = ri(r, 2, 5);
          return { q: `Work out <strong>${n}/${d} ÷ ${w}</strong>.`, type: "frac", answer: [n, d * w], show: `${n}/${d * w}`,
            method: `Sharing ${n}/${d} into ${w} equal parts makes each part ${w} times smaller: ${n}/${d} ÷ ${w} = ${n}/${d} × 1/${w} = <strong>${n}/${d * w}</strong>.` };
        }
        if (v === 1) {
          const w = ri(r, 2, 6), d = ri(r, 2, 5), name = { 2: "halves", 3: "thirds", 4: "quarters", 5: "fifths" }[d];
          return { q: `How many <strong>${name}</strong> are there in <strong>${w}</strong>? (That's ${w} ÷ 1/${d}.)`, type: "num", answer: w * d,
            method: `Each whole has ${d} ${name}, so ${w} wholes have ${w} × ${d} = <strong>${w * d}</strong>.<br>Dividing by 1/${d} is the same as multiplying by ${d}.` };
        }
        if (v === 2) {
          const d = ri(r, 3, 8), n = ri(r, 1, d - 1), unit = ri(r, 3, 12), part = n * unit, whole = d * unit;
          return { q: `<strong>${n}/${d}</strong> of a number is <strong>${part}</strong>. What is the number?`, type: "num", answer: whole,
            method: `${n}/${d} is ${part}, so 1/${d} is ${part} ÷ ${n} = ${unit}. The whole is ${d}/${d}: ${unit} × ${d} = <strong>${whole}</strong>.` };
        }
        const b = ri(r, 6, 40), a = ri(r, 1, b - 1), g = gcd(a, b), ctx = pick(r, [["pupils in a class", "wear glasses"], ["sweets in a bag", "are red"], ["days", "were sunny"], ["questions", "were right"]]);
        return { q: `${a} out of ${b} ${ctx[0]} ${ctx[1]}. What fraction ${ctx[1]}? Give it in its simplest form.`, type: "frac", answer: [a / g, b / g], simplest: true, show: `${a / g}/${b / g}`,
          method: `As a fraction: ${a}/${b}${g > 1 ? `. Divide top and bottom by ${g}: <strong>${a / g}/${b / g}</strong>` : `, which is already in its simplest form: <strong>${a}/${b}</strong>`}.` };
      },
    },
    {
      id: "pcof", name: "One number as a percentage of another", grade: 2,
      gen(r) {
        const v = ri(r, 0, 1), b = pick(r, [20, 25, 40, 50, 80, 200, 250, 400, 500]), p = pick(r, [5, 10, 15, 20, 30, 35, 40, 60, 75, 80, 90]), a = (b * p) / 100;
        if (!Number.isInteger(a)) return this.gen(r);
        if (v === 0) return { q: `Write <strong>${a}</strong> as a percentage of <strong>${b}</strong>.`, type: "num", answer: p, suffix: "%",
          method: `${a} out of ${b} = ${a}/${b}. × 100: ${a} ÷ ${b} × 100 = <strong>${p}%</strong>.` };
        const [what, of] = pick(r, [["scored", "marks in a test"], ["sold", "tickets"], ["saved", "pounds of their target"]]);
        return { q: `Sam ${what} <strong>${a}</strong> out of <strong>${b}</strong> ${of}. What percentage is that?`, type: "num", answer: p, suffix: "%",
          method: `${a} ÷ ${b} = ${nfmt(a / b)}. × 100 = <strong>${p}%</strong>.` };
      },
    },
    {
      id: "fdpconvert", name: "Converting fractions, decimals and percentages", grade: 2,
      gen(r) {
        const [n, d] = pick(r, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [11, 20], [1, 25], [6, 25], [1, 8], [3, 8], [3, 50], [17, 50]]);
        const dec = n / d, pc = +(dec * 100).toPrecision(6), v = ri(r, 0, 3);
        if (v === 0) return { q: `Write <strong>${n}/${d}</strong> as a decimal.`, type: "num", answer: dec, method: `${n} ÷ ${d} = <strong>${nfmt(dec)}</strong>.${100 % d === 0 ? ` (Or make the bottom 100: ${n * (100 / d)}/100 = ${nfmt(dec)}.)` : ""}` };
        if (v === 1) return { q: `Write <strong>${n}/${d}</strong> as a percentage.`, type: "num", answer: pc, suffix: "%", method: `${n}/${d} = ${nfmt(dec)}, and × 100 gives <strong>${nfmt(pc)}%</strong>.` };
        if (v === 2) return { q: `Write <strong>${nfmt(dec)}</strong> as a percentage.`, type: "num", answer: pc, suffix: "%", method: `Multiply by 100: ${nfmt(dec)} × 100 = <strong>${nfmt(pc)}%</strong>.` };
        return { q: `Write <strong>${nfmt(pc)}%</strong> as a fraction in its simplest form.`, type: "frac", answer: [n, d], simplest: true, method: `${nfmt(pc)}% = ${nfmt(pc)}/100${Number.isInteger(pc) ? "" : ` = ${pc * 10}/1000`}. Simplify: <strong>${n}/${d}</strong>.` };
      },
    },
    {
      id: "percentof", name: "Percentages of amounts", grade: 2,
      gen(r) {
        const p = pick(r, [5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 12.5, 2.5, 1]), amt = ri(r, 2, 40) * pick(r, [10, 20, 4]);
        const ans = round2((p / 100) * amt);
        return { q: `Work out <strong>${p}% of ${amt}</strong>.`, type: "num", answer: ans,
          method: `10% of ${amt} is ${nfmt(amt / 10)}${p % 10 === 5 ? ` and 5% is ${nfmt(amt / 20)}` : ""}${p === 1 ? ` and 1% is ${nfmt(amt / 100)}` : ""}.<br>Build up to ${p}% (or use ${nfmt(p / 100)} × ${amt}): <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "fracops", name: "Adding, subtracting, multiplying and dividing fractions", grade: 3,
      gen(r) {
        const [a, b] = properPair(r, 9), [c, d] = properPair(r, 9), op = pick(r, ["+", "−", "×", "÷"]);
        if (op === "+") { const L = lcm(b, d), ans = fr(a * (L / b) + c * (L / d), L); return { q: `Work out <strong>${a}/${b} + ${c}/${d}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true, method: `Common denominator ${L}: ${a * (L / b)}/${L} + ${c * (L / d)}/${L} = ${a * (L / b) + c * (L / d)}/${L} = <strong>${fs(ans)}</strong>${ans[0] > ans[1] ? ` (= ${mixed(ans)})` : ""}.` }; }
        if (op === "−") { let [x, y, z, w] = a / b >= c / d ? [a, b, c, d] : [c, d, a, b]; if (x / y === z / w) return this.gen(r); const L = lcm(y, w), ans = fr(x * (L / y) - z * (L / w), L); return { q: `Work out <strong>${x}/${y} − ${z}/${w}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true, method: `Common denominator ${L}: ${x * (L / y)}/${L} − ${z * (L / w)}/${L} = <strong>${fs(ans)}</strong>.` }; }
        if (op === "×") { const ans = fr(a * c, b * d); return { q: `Work out <strong>${a}/${b} × ${c}/${d}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true, method: `Multiply the tops and the bottoms: ${a * c}/${b * d} = <strong>${fs(ans)}</strong>.` }; }
        const ans = fr(a * d, b * c);
        return { q: `Work out <strong>${a}/${b} ÷ ${c}/${d}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true, method: `Keep, change, flip: ${a}/${b} × ${d}/${c} = ${a * d}/${b * c} = <strong>${fs(ans)}</strong>${ans[0] > ans[1] ? ` (= ${mixed(ans)})` : ""}.` };
      },
    },
    {
      id: "decimalops", name: "Multiplying and dividing decimals", grade: 3,
      gen(r) {
        if (r() < 0.5) { const a = ri(r, 2, 9), b = ri(r, 2, 9), pa = ri(r, 1, 2), pb = ri(r, 0, 2) || 1; const A = a / 10 ** pa, B = b / 10 ** pb, ans = +(A * B).toPrecision(6);
          return { q: `Work out <strong>${nfmt(A)} × ${nfmt(B)}</strong>.`, type: "num", answer: ans, method: `Ignore the decimal points: ${a} × ${b} = ${a * b}. There are ${pa + pb} decimal places in the question, so put ${pa + pb} in the answer: <strong>${nfmt(ans)}</strong>.` }; }
        const b = ri(r, 2, 9), q = ri(r, 2, 12), sc = pick(r, [10, 100]), B = b / sc, A = +(b * q / sc).toPrecision(6);
        return { q: `Work out <strong>${nfmt(A)} ÷ ${nfmt(B)}</strong>.`, type: "num", answer: q, method: `Multiply both numbers by ${sc} so you divide by a whole number: ${nfmt(A * sc)} ÷ ${b} = <strong>${q}</strong>.` };
      },
    },
    {
      id: "pcincdec", name: "Percentage increase and decrease", grade: 3,
      gen(r) {
        const p = pick(r, [5, 10, 12, 15, 20, 25, 30, 35, 40, 8, 3]), amt = ri(r, 4, 60) * 10, inc = r() < 0.5;
        const ans = round2(amt * (1 + (inc ? p : -p) / 100));
        return { q: `${inc ? "Increase" : "Decrease"} <strong>${money(amt)}</strong> by <strong>${p}%</strong>.`, type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.005,
          method: `Multiplier: 100% ${inc ? "+" : "−"} ${p}% = ${100 + (inc ? p : -p)}% = ${nfmt(1 + (inc ? p : -p) / 100)}.<br>${money(amt)} × ${nfmt(1 + (inc ? p : -p) / 100)} = <strong>${money(ans)}</strong>.` };
      },
    },
    {
      id: "comparefdp", name: "Comparing fractions, decimals and percentages", grade: 3,
      gen(r) {
        for (;;) {
          const [a, b] = properPair(r, 9), dec = ri(r, 10, 95) / 100, pc = ri(r, 10, 95);
          const items = [[`${a}/${b}`, a / b], [nfmt(dec), dec], [`${pc}%`, pc / 100]];
          const vals = items.map((x) => x[1]); if (new Set(vals.map((v) => v.toFixed(4))).size < 3) continue;
          const big = items.reduce((m, x) => (x[1] > m[1] ? x : m));
          return { q: `Which is the <strong>largest</strong>?`, ...mc(r, big[0], items.filter((x) => x !== big).map((x) => x[0])),
            method: `Change them all to decimals: ${a}/${b} = ${(a / b).toFixed(3)}…, ${nfmt(dec)} = ${dec.toFixed(3)}, ${pc}% = ${(pc / 100).toFixed(3)}.<br>The largest is <strong>${big[0]}</strong>.` };
        }
      },
    },
    {
      id: "pcchange", name: "Percentage change", grade: 4,
      gen(r) {
        const old = ri(r, 4, 50) * 10, p = pick(r, [5, 10, 15, 20, 25, 30, 40, 12, 35]), up = r() < 0.5, nw = old * (1 + (up ? p : -p) / 100);
        const item = pick(r, ["A bike", "A phone", "A ticket", "A coat"]);
        return { q: `${item} costs <strong>${money(old)}</strong>. Its price changes to <strong>${money(nw)}</strong>.<br>Work out the percentage ${up ? "increase" : "decrease"}.`, type: "num", answer: p, suffix: "%",
          method: `Change: ${money(Math.abs(nw - old))}. Percentage change = change ÷ original × 100 = ${nfmt(Math.abs(nw - old))} ÷ ${old} × 100 = <strong>${p}%</strong>.` };
      },
    },
    {
      id: "mixednum", name: "Calculating with mixed numbers", grade: 4,
      gen(r) {
        const w1 = ri(r, 1, 4), w2 = ri(r, 1, 3), [a, b] = properPair(r, 6), [c, d] = properPair(r, 6), op = pick(r, ["+", "−", "×"]);
        const A = [w1 * b + a, b], B = [w2 * d + c, d];
        let ans, how;
        if (op === "+") { const L = lcm(b, d); ans = fr(A[0] * (L / b) + B[0] * (L / d), L); how = `Make them top-heavy: ${A[0]}/${b} + ${B[0]}/${d}. Common denominator ${L}: ${A[0] * (L / b)}/${L} + ${B[0] * (L / d)}/${L} = ${A[0] * (L / b) + B[0] * (L / d)}/${L}.`; }
        else if (op === "−") { if (A[0] / b <= B[0] / d) return this.gen(r); const L = lcm(b, d); ans = fr(A[0] * (L / b) - B[0] * (L / d), L); how = `Make them top-heavy: ${A[0]}/${b} − ${B[0]}/${d}. Common denominator ${L}: ${A[0] * (L / b)}/${L} − ${B[0] * (L / d)}/${L}.`; }
        else { ans = fr(A[0] * B[0], b * d); how = `Make them top-heavy: ${A[0]}/${b} × ${B[0]}/${d} = ${A[0] * B[0]}/${b * d}.`; }
        return { q: `Work out <strong>${w1} ${a}/${b} ${op} ${w2} ${c}/${d}</strong>. Give your answer as a mixed number.`, type: "frac", answer: ans, simplest: true, show: mixed(ans), placeholder: "e.g. 3 1/4",
          method: `${how}<br>Simplify and write as a mixed number: <strong>${mixed(ans)}</strong>.` };
      },
    },
    {
      id: "reversepc", name: "Reverse percentages", grade: 5,
      gen(r) {
        const orig = ri(r, 4, 60) * 5, p = pick(r, [10, 15, 20, 25, 30, 40, 5, 12]), up = r() < 0.5, nw = round2(orig * (1 + (up ? p : -p) / 100));
        const m = 1 + (up ? p : -p) / 100;
        return { q: `${up ? "A price is increased" : "In a sale, a price is reduced"} by <strong>${p}%</strong>. The new price is <strong>${money(nw)}</strong>.<br>What was the original price?`,
          type: "num", answer: orig, prefix: "£", cur: "£", tol: 0.005,
          method: `The new price is ${100 + (up ? p : -p)}% of the original, so original × ${nfmt(m)} = ${money(nw)}.<br>Divide: ${money(nw)} ÷ ${nfmt(m)} = <strong>${money(orig)}</strong>.<br>(Not ${money(round2(nw * (up ? 1 - p / 100 : 1 + p / 100)))}: you can't just take ${p}% off the new price.)` };
      },
    },
    {
      id: "compound", name: "Compound interest and depreciation", grade: 5,
      gen(r) {
        const P = ri(r, 5, 60) * 100, rate = pick(r, [2, 3, 4, 5, 10, 15, 20]), n = ri(r, 2, 5), up = rate <= 5 ? true : r() < 0.3;
        const m = 1 + (up ? rate : -rate) / 100, ans = round2(P * m ** n);
        return { q: up ? `<strong>${money(P)}</strong> is invested at <strong>${rate}% compound interest</strong> per year. How much is it worth after <strong>${n} years</strong>?` : `A van worth <strong>${money(P)}</strong> loses <strong>${rate}%</strong> of its value each year. What is it worth after <strong>${n} years</strong>?`,
          type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.011,
          method: `Multiplier ${nfmt(m)} each year. ${money(P)} × ${nfmt(m)}<sup>${n}</sup> = <strong>${money(ans)}</strong> (to the nearest penny).` };
      },
    },
    {
      id: "recurring", name: "Recurring decimals and fractions", grade: 6,
      gen(r) {
        if (r() < 0.6) {
          const two = r() < 0.6;
          if (two) { let ab; do { ab = ri(r, 10, 98); } while (ab % 11 === 0); const ans = fr(ab, 99), s = String(ab).padStart(2, "0");
            return { q: `Write <strong>0.${s[0]}̇${s[1]}̇</strong> (that is 0.${s.repeat(3)}…) as a fraction in its simplest form.`, type: "frac", answer: ans, simplest: true,
              method: `Let x = 0.${s.repeat(3)}…<br>100x = ${s}.${s.repeat(2)}…<br>Subtract: 99x = ${ab}, so x = ${ab}/99 = <strong>${fs(ans)}</strong>.` }; }
          const a = ri(r, 1, 8), ans = fr(a, 9);
          return { q: `Write <strong>0.${a}̇</strong> (that is 0.${String(a).repeat(4)}…) as a fraction in its simplest form.`, type: "frac", answer: ans, simplest: true,
            method: `Let x = 0.${String(a).repeat(4)}…<br>10x = ${a}.${String(a).repeat(3)}…<br>Subtract: 9x = ${a}, so x = <strong>${fs(ans)}</strong>.` };
        }
        const a = ri(r, 1, 8), b = ri(r, 1, 9); if (a === b) return this.gen(r);
        const ans = fr(10 * a + b - a, 90);
        return { q: `Write <strong>0.${a}${b}̇</strong> (that is 0.${a}${String(b).repeat(4)}…) as a fraction in its simplest form.`, type: "frac", answer: ans, simplest: true,
          method: `Let x = 0.${a}${String(b).repeat(4)}…<br>100x = ${a}${b}.${String(b).repeat(3)}… and 10x = ${a}.${String(b).repeat(4)}…<br>Subtract: 90x = ${10 * a + b} − ${a} = ${10 * a + b - a}, so x = ${10 * a + b - a}/90 = <strong>${fs(ans)}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "fractions-decimals-and-percentages", title: "Fractions, decimals and percentages", strand: "Number",
    intro: "Equivalent fractions, the four operations with fractions and decimals, percentages, reverse percentages and recurring decimals.",
    skills,
  };
})();
