/* Arithmetic – question makers for the four operations with integers, decimals and fractions (non-calculator written methods).
   Used by the Arithmetic topic page and the Arithmetic programme (shared/arith.js). */
(function () {
  "use strict";
  const { ri, pick, gcd, lcm, nfmt, money, round2, mc } = window.Practice.util;
  const M = "−";
  const sn = (n) => (n < 0 ? M + nfmt(-n) : nfmt(n));            // signed number for display
  const br = (n) => (n < 0 ? `(${sn(n)})` : sn(n));                // negative numbers in brackets
  const fr = (n, d) => { const g = gcd(Math.abs(n), Math.abs(d)); return [n / g, d / g]; };
  const fs = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
  const mixed = ([n, d]) => (d === 1 ? String(n) : n > d ? `${Math.floor(n / d)} ${n % d}/${d}` : `${n}/${d}`);
  const showF = (f) => `${fs(f)}${f[0] > f[1] && f[1] !== 1 ? ` = ${mixed(f)}` : ""}`;
  const proper = (r, lo, hi) => { let a, b; do { b = ri(r, lo, hi); a = ri(r, 1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; };
  const fix = (x) => +(+x).toFixed(10);
  const dp = (x) => { const s = String(fix(x)); return s.includes(".") ? s.split(".")[1].length : 0; };
  // A written column sum for the methods: right-aligned lines in a fixed-width font.
  const col = (lines) => `<span style="display:inline-block;font-family:ui-monospace,Menlo,Consolas,monospace;white-space:pre;text-align:right;line-height:1.35;margin:4px 0">${lines.join("<br>")}</span>`;
  const pad = (s, w) => String(s).padStart(w, " ");

  const skills = [
    /* ---------- integers ---------- */
    {
      id: "addint", name: "Adding whole numbers (column method)", grade: 1,
      gen(r) {
        const three = r() < 0.3;
        const nums = three ? [ri(r, 120, 990), ri(r, 25, 990), ri(r, 105, 990)] : [ri(r, 1000, 9999), ri(r, 120, 9999)];
        const ans = nums.reduce((a, b) => a + b, 0), w = String(ans).length + 2;
        return { q: `Work out <strong>${nums.join(" + ")}</strong>.`, type: "num", answer: ans,
          method: `Line the numbers up by place value and add each column from the right, carrying any 10s into the next column:<br>${col([...nums.map((n, i) => (i ? "+ " : "  ") + pad(n, w - 2)), "─".repeat(w), pad(ans, w)])}<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "subint", name: "Subtracting whole numbers (column method)", grade: 1,
      gen(r) {
        for (;;) {
          const zero = r() < 0.3;
          const a = zero ? pick(r, [1000, 2000, 3000, 4005, 5003, 6000, 7008, 8004, 300, 500, 704]) : ri(r, 1000, 9999);
          const b = ri(r, 100, a - 50);
          // Make sure at least one column needs exchanging.
          const A = String(a).padStart(5, "0"), B = String(b).padStart(5, "0");
          if (![...A].some((d, i) => +d < +B[i]) || a - b < 10) continue;
          const w = String(a).length + 2;
          return { q: `Work out <strong>${a} ${M} ${b}</strong>.`, type: "num", answer: a - b,
            method: `Line up the numbers and subtract each column from the right. When the top digit is smaller, exchange 1 from the next column (a 10, 100…):<br>${col(["  " + pad(a, w - 2), M + " " + pad(b, w - 2), "─".repeat(w), pad(a - b, w)])}<br>Check: ${a - b} + ${b} = ${a}. Answer: <strong>${a - b}</strong>.` };
        }
      },
    },
    {
      id: "mulshort", name: "Multiplying by a single digit", grade: 1,
      gen(r) {
        const a = ri(r, 1, 3) === 1 ? ri(r, 23, 99) : ri(r, 104, 4999), b = ri(r, 3, 9), ans = a * b;
        const parts = String(a).split("").reverse().map((d, i) => +d * 10 ** i).filter(Boolean).reverse();
        return { q: `Work out <strong>${a} × ${b}</strong>.`, type: "num", answer: ans,
          method: `Multiply each part of ${a} by ${b}: ${parts.map((p) => `${p} × ${b} = ${p * b}`).join(", ")}.<br>Add them: ${parts.map((p) => p * b).join(" + ")} = <strong>${ans}</strong>.<br>(In the short method, you multiply each digit from the right and carry.)` };
      },
    },
    {
      id: "mullong", name: "Long multiplication", grade: 2,
      gen(r) {
        const a = r() < 0.5 ? ri(r, 23, 98) : ri(r, 104, 789), b = ri(r, 12, 98), t = Math.floor(b / 10) * 10, u = b % 10, ans = a * b;
        const w = String(ans).length + 2;
        return { q: `Work out <strong>${a} × ${b}</strong>.`, type: "num", answer: ans,
          method: `Split ${b} into ${t} and ${u}.<br>${a} × ${u} = ${a * u}<br>${a} × ${t} = ${a * t}<br>${col(["  " + pad(a, w - 2), "× " + pad(b, w - 2), "─".repeat(w), pad(a * u, w), "+ " + pad(a * t, w - 2), "─".repeat(w), pad(ans, w)])}<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "divshort", name: "Short division", grade: 1,
      gen(r) {
        const d = ri(r, 2, 9), q = r() < 0.4 ? ri(r, 12, 99) : ri(r, 102, 999), n = d * q;
        // Bus-stop steps.
        const steps = []; let rem = 0, started = false;
        for (const ch of String(n)) { const cur = rem * 10 + +ch, dig = Math.floor(cur / d); rem = cur % d; if (dig || started) { started = true; steps.push(`${cur} ÷ ${d} = ${dig}${rem ? ` remainder ${rem} (carry it)` : ""}`); } else steps.push(`${cur} ÷ ${d} = 0, carry ${cur}`); }
        return { q: `Work out <strong>${n} ÷ ${d}</strong>.`, type: "num", answer: q,
          method: `Use short division (the “bus stop”), working from the left:<br>${steps.join("<br>")}<br>Answer: <strong>${q}</strong>. Check: ${q} × ${d} = ${n}.` };
      },
    },
    {
      id: "divlong", name: "Long division", grade: 2,
      gen(r) {
        const d = pick(r, [12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 24, 25, 32, 35, 45]), q = r() < 0.5 ? ri(r, 12, 99) : ri(r, 102, 450), n = d * q;
        const mult = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `${k}×${d}=${k * d}`).join(", ");
        return { q: `Work out <strong>${n} ÷ ${d}</strong>.`, type: "num", answer: q,
          method: `Write out multiples of ${d} first: ${mult}.<br>Then divide from the left: how many ${d}s go into each part, subtract, bring down the next digit.<br>${n} ÷ ${d} = <strong>${q}</strong>. Check: ${q} × ${d} = ${n}.` };
      },
    },
    {
      id: "divcontext", name: "Division with remainders in problems", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2), d = ri(r, 4, 12);
        let n; do { n = ri(r, 3 * d, 15 * d); } while (n % d === 0);
        const q = Math.floor(n / d), rem = n % d;
        if (v === 0) return { q: `${n} people are going on a trip. Each minibus holds ${d} people. How many minibuses are needed?`, type: "num", answer: q + 1,
          method: `${n} ÷ ${d} = ${q} remainder ${rem}.<br>${q} minibuses take ${q * d} people, but ${rem} ${rem === 1 ? "person is" : "people are"} left over, so you need one more: <strong>${q + 1}</strong>.` };
        if (v === 1) return { q: `Eggs are packed in boxes of ${d}. There are ${n} eggs. How many <strong>full</strong> boxes can be made?`, type: "num", answer: q,
          method: `${n} ÷ ${d} = ${q} remainder ${rem}.<br>Only ${q} boxes can be filled (the ${rem} left over don't fill a box): <strong>${q}</strong>.` };
        return { q: `${n} sweets are shared equally between ${d} children. How many sweets are <strong>left over</strong>?`, type: "num", answer: rem,
          method: `${n} ÷ ${d} = ${q} remainder ${rem} (because ${q} × ${d} = ${q * d}, and ${n} ${M} ${q * d} = ${rem}).<br>Left over: <strong>${rem}</strong>.` };
      },
    },
    {
      id: "negaddsub", name: "Adding and subtracting negative numbers", grade: 1,
      gen(r) {
        for (;;) {
          const a = ri(r, -20, 20), b = ri(r, -20, 20), op = pick(r, ["+", M]);
          if (!a || !b || (a > 0 && b > 0)) continue;
          const ans = op === "+" ? a + b : a - b;
          const how = op === "+" ? (b < 0 ? `Adding ${br(b)} is the same as subtracting ${-b}: ${sn(a)} ${M} ${-b}` : `Start at ${sn(a)} and go up ${b}`)
            : (b < 0 ? `Subtracting a negative is the same as adding: ${sn(a)} + ${-b}` : `Start at ${sn(a)} and go down ${b}`);
          return { q: `Work out <strong>${sn(a)} ${op} ${br(b)}</strong>.`, type: "num", answer: ans,
            method: `${how} = <strong>${sn(ans)}</strong>. (A number line helps.)` };
        }
      },
    },
    {
      id: "negmuldiv", name: "Multiplying and dividing negative numbers", grade: 2,
      gen(r) {
        let a = ri(r, 2, 12), b = ri(r, 2, 12); const sa = r() < 0.5 ? -1 : 1, sb = sa > 0 || r() < 0.5 ? -1 : 1;
        const A = sa * a, B = sb * b, rule = (A < 0) === (B < 0) ? "Same signs give a positive answer" : "Different signs give a negative answer";
        if (r() < 0.5) return { q: `Work out <strong>${sn(A)} × ${br(B)}</strong>.`, type: "num", answer: A * B, method: `${a} × ${b} = ${a * b}. ${rule}: <strong>${sn(A * B)}</strong>.` };
        return { q: `Work out <strong>${sn(A * B)} ÷ ${br(B)}</strong>.`, type: "num", answer: A,
          method: `${a * b} ÷ ${b} = ${a}. ${rule}: <strong>${sn(A)}</strong>.` };
      },
    },
    {
      id: "order", name: "Order of operations with whole numbers", grade: 2,
      gen(r) {
        const a = ri(r, 2, 12), b = ri(r, 2, 9), c = ri(r, 2, 9), v = ri(r, 0, 5);
        if (v === 0) return { q: `Work out <strong>${a} + ${b} × ${c}</strong>.`, type: "num", answer: a + b * c, method: `Multiply first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} = <strong>${a + b * c}</strong>.` };
        if (v === 1) return { q: `Work out <strong>(${a} + ${b}) × ${c}</strong>.`, type: "num", answer: (a + b) * c, method: `Brackets first: ${a} + ${b} = ${a + b}. Then ${a + b} × ${c} = <strong>${(a + b) * c}</strong>.` };
        if (v === 2) { const p = b * c + a; return { q: `Work out <strong>${p} ${M} ${b * c} ÷ ${c}</strong>.`, type: "num", answer: p - b, method: `Divide first: ${b * c} ÷ ${c} = ${b}. Then ${p} ${M} ${b} = <strong>${p - b}</strong>.` }; }
        if (v === 3) return { q: `Work out <strong>${a}² ${M} ${b} × ${c}</strong>.`, type: "num", answer: a * a - b * c, method: `Powers first: ${a}² = ${a * a}. Then multiply: ${b} × ${c} = ${b * c}. Then ${a * a} ${M} ${b * c} = <strong>${sn(a * a - b * c)}</strong>.` };
        if (v === 4) { const t = a + b; return { q: `Work out <strong>${c * t} ÷ (${a} + ${b})</strong>.`, type: "num", answer: c, method: `Brackets first: ${a} + ${b} = ${t}. Then ${c * t} ÷ ${t} = <strong>${c}</strong>.` }; }
        return { q: `Work out <strong>${a} × ${b} ${M} ${c} × ${b}</strong>.`, type: "num", answer: a * b - c * b, method: `Both multiplications first: ${a * b} and ${c * b}. Then ${a * b} ${M} ${c * b} = <strong>${sn(a * b - c * b)}</strong>.` };
      },
    },
    {
      id: "intword", name: "Choosing the operation: whole number problems", grade: 2,
      gen(r) {
        const v = ri(r, 0, 4);
        if (v === 0) { const n = ri(r, 12, 48), p = ri(r, 13, 85); return { q: `A school buys ${n} books costing £${p} each. How much do they cost altogether?`, type: "num", answer: n * p, prefix: "£", cur: "£", method: `Multiply: ${n} × ${p} = <strong>£${n * p}</strong>.` }; }
        if (v === 1) { const d = ri(r, 3, 9), q = ri(r, 24, 160); return { q: `£${d * q} is shared equally between ${d} people. How much does each person get?`, type: "num", answer: q, prefix: "£", cur: "£", method: `Divide: ${d * q} ÷ ${d} = <strong>£${q}</strong>.` }; }
        if (v === 2) { const a = ri(r, 1200, 4800), b = ri(r, 300, a - 200); return { q: `A concert hall has ${a} seats. ${b} tickets have been sold. How many seats are still free?`, type: "num", answer: a - b, method: `Subtract: ${a} ${M} ${b} = <strong>${a - b}</strong>.` }; }
        if (v === 3) { const a = ri(r, 1, 5) * 100 + ri(r, 10, 99), b = ri(r, 150, 690), c = ri(r, 120, 480); return { q: `A shop sold ${a} items on Monday, ${b} on Tuesday and ${c} on Wednesday. How many is that in total?`, type: "num", answer: a + b + c, method: `Add: ${a} + ${b} + ${c} = <strong>${a + b + c}</strong>.` }; }
        const packs = ri(r, 6, 15), per = ri(r, 12, 24), eaten = ri(r, 10, 60);
        return { q: `There are ${packs} packs of ${per} biscuits. ${eaten} biscuits are eaten. How many are left?`, type: "num", answer: packs * per - eaten,
          method: `Total: ${packs} × ${per} = ${packs * per}. Then ${packs * per} ${M} ${eaten} = <strong>${packs * per - eaten}</strong>.` };
      },
    },

    /* ---------- decimals ---------- */
    {
      id: "dec10", name: "Multiplying and dividing by 10, 100 and 1000", grade: 1,
      gen(r) {
        const x = pick(r, [ri(r, 11, 999) / 100, ri(r, 11, 99) / 10, ri(r, 2, 999), ri(r, 1, 99) / 1000 + ri(r, 0, 9)]);
        const p = pick(r, [10, 100, 1000]), k = String(p).length - 1, mul = r() < 0.5, ans = fix(mul ? x * p : x / p);
        return { q: `Work out <strong>${nfmt(x)} ${mul ? "×" : "÷"} ${nfmt(p)}</strong>.`, type: "num", answer: ans,
          method: `${mul ? "Multiplying" : "Dividing"} by ${nfmt(p)} moves every digit ${k} place${k > 1 ? "s" : ""} to the ${mul ? "left" : "right"} (the number gets ${mul ? "bigger" : "smaller"}): <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "decaddsub", name: "Adding and subtracting decimals", grade: 1,
      gen(r) {
        for (;;) {
          const a = fix(ri(r, 10, 9999) / pick(r, [10, 100])), b = fix(ri(r, 1, 999) / pick(r, [1, 10, 100])), op = pick(r, ["+", M]);
          if (op === M && b >= a) continue;
          if (dp(a) === 0 && dp(b) === 0) continue;
          const ans = fix(op === "+" ? a + b : a - b), d = Math.max(dp(a), dp(b));
          const A = (+a).toFixed(d), B = (+b).toFixed(d), w = Math.max(A.length, B.length, ans.toFixed(d).length) + 2;
          return { q: `Work out <strong>${nfmt(a)} ${op} ${nfmt(b)}</strong>.`, type: "num", answer: ans,
            method: `Line up the decimal points, and fill gaps with zeros so both have ${d} decimal place${d > 1 ? "s" : ""}:<br>${col(["  " + pad(A, w - 2), (op === "+" ? "+ " : M + " ") + pad(B, w - 2), "─".repeat(w), pad(ans.toFixed(d), w)])}<br>Answer: <strong>${nfmt(ans)}</strong>.` };
        }
      },
    },
    {
      id: "decmulint", name: "Multiplying a decimal by a whole number", grade: 2,
      gen(r) {
        const k = pick(r, [10, 100]), m = ri(r, 2, k === 10 ? 99 : 99), x = fix(m / k), n = r() < 0.7 ? ri(r, 2, 9) : ri(r, 11, 25);
        if (m % 10 === 0) return this.gen(r);
        const ans = fix(x * n), places = String(k).length - 1;
        return { q: `Work out <strong>${nfmt(x)} × ${n}</strong>.`, type: "num", answer: ans,
          method: `Ignore the decimal point: ${m} × ${n} = ${m * n}.<br>${nfmt(x)} has ${places} decimal place${places > 1 ? "s" : ""}, so the answer has ${places} too: <strong>${nfmt(ans)}</strong>.<br>Estimate to check: about ${Math.round(x)} × ${n} = ${Math.round(x) * n}.` };
      },
    },
    {
      id: "decmuldec", name: "Multiplying decimals", grade: 3,
      gen(r) {
        const a = ri(r, 2, 35), b = ri(r, 2, 15), pa = ri(r, 1, 2), pb = ri(r, 1, 2);
        if (a % 10 === 0 || b % 10 === 0) return this.gen(r);
        const A = fix(a / 10 ** pa), B = fix(b / 10 ** pb), ans = fix(A * B);
        return { q: `Work out <strong>${nfmt(A)} × ${nfmt(B)}</strong>.`, type: "num", answer: ans,
          method: `Ignore the decimal points: ${a} × ${b} = ${a * b}.<br>Count the decimal places in the question: ${pa} + ${pb} = ${pa + pb}. Put ${pa + pb} decimal places in the answer: ${(a * b / 10 ** (pa + pb)).toFixed(pa + pb)}${dp(ans) < pa + pb ? ` = <strong>${nfmt(ans)}</strong>` : ""}.${dp(ans) < pa + pb ? "" : `<br>Answer: <strong>${nfmt(ans)}</strong>.`}` };
      },
    },
    {
      id: "decdivint", name: "Dividing a decimal by a whole number", grade: 2,
      gen(r) {
        if (r() < 0.3) { const [n, d] = pick(r, [[7, 4], [9, 4], [3, 8], [5, 8], [7, 5], [9, 2], [13, 4], [11, 8], [17, 5], [21, 8]]); const ans = fix(n / d);
          return { q: `Work out <strong>${n} ÷ ${d}</strong>. Give your answer as a decimal.`, type: "num", answer: ans,
            method: `Write ${n} as ${n}.000 and use short division, carrying remainders into the decimal places: ${n} ÷ ${d} = <strong>${nfmt(ans)}</strong>.` }; }
        const d = ri(r, 2, 9), q = fix(ri(r, 11, 299) / pick(r, [10, 100])), n = fix(q * d);
        return { q: `Work out <strong>${nfmt(n)} ÷ ${d}</strong>.`, type: "num", answer: q,
          method: `Use short division. Keep the decimal point in the answer directly above the one in ${nfmt(n)}: ${nfmt(n)} ÷ ${d} = <strong>${nfmt(q)}</strong>.<br>Check: ${nfmt(q)} × ${d} = ${nfmt(n)}.` };
      },
    },
    {
      id: "decdivdec", name: "Dividing by a decimal", grade: 3,
      gen(r) {
        const sc = pick(r, [10, 10, 100]), b = ri(r, 2, 9), B = fix(b / sc), q = r() < 0.7 ? ri(r, 2, 40) : fix(ri(r, 11, 99) / 10), A = fix(q * B);
        return { q: `Work out <strong>${nfmt(A)} ÷ ${nfmt(B)}</strong>.`, type: "num", answer: q,
          method: `Multiply both numbers by ${sc} so you're dividing by a whole number (the answer stays the same): ${nfmt(A)} ÷ ${nfmt(B)} = ${nfmt(fix(A * sc))} ÷ ${b}.<br>${nfmt(fix(A * sc))} ÷ ${b} = <strong>${nfmt(q)}</strong>.` };
      },
    },
    {
      id: "decword", name: "Decimal problems: money and measures", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) { const p = fix(ri(r, 105, 899) / 100), n = ri(r, 3, 9), ans = round2(p * n); return { q: `A sandwich costs ${money(p)}. How much do ${n} sandwiches cost?`, type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.005, method: `${money(p)} × ${n}: ${Math.round(p * 100)} × ${n} = ${Math.round(p * 100) * n}p = <strong>${money(ans)}</strong>.` }; }
        if (v === 1) { const items = [fix(ri(r, 105, 699) / 100), fix(ri(r, 45, 499) / 100), fix(ri(r, 99, 399) / 100)], tot = round2(items.reduce((a, b) => a + b, 0)), pay = tot < 10 ? 10 : 20, ans = round2(pay - tot);
          return { q: `Sam buys items costing ${items.map(money).join(", ")}. Sam pays with a £${pay} note. How much change should Sam get?`, type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.005, method: `Total: ${items.map(money).join(" + ")} = ${money(tot)}.<br>Change: £${pay} ${M} ${money(tot)} = <strong>${money(ans)}</strong>.` }; }
        if (v === 2) { const n = ri(r, 3, 6), each = fix(ri(r, 1050, 2899) / 100), bill = round2(each * n); return { q: `A meal costs ${money(bill)}. ${n} friends share the bill equally. How much does each pay?`, type: "num", answer: each, prefix: "£", cur: "£", tol: 0.005, method: `${money(bill)} ÷ ${n} = <strong>${money(each)}</strong>.` }; }
        const len = fix(ri(r, 25, 95) / 10), cut = fix(ri(r, 3, 9) / 10 + ri(r, 0, 1)), n = Math.floor(len / cut) > 1 ? ri(r, 2, Math.min(4, Math.floor(len / cut))) : 1, left = fix(len - n * cut);
        return { q: `A piece of wood is ${nfmt(len)} m long. ${n} pieces, each ${nfmt(cut)} m long, are cut from it. How much wood is left?`, type: "num", answer: left, suffix: "m",
          method: `Cut off: ${n} × ${nfmt(cut)} = ${nfmt(fix(n * cut))} m.<br>Left: ${nfmt(len)} ${M} ${nfmt(fix(n * cut))} = <strong>${nfmt(left)} m</strong>.` };
      },
    },

    /* ---------- fractions ---------- */
    {
      id: "improper", name: "Mixed numbers and improper fractions", grade: 1,
      gen(r) {
        const [a, b] = proper(r, 2, 9), w = ri(r, 1, 6), top = w * b + a;
        if (r() < 0.5) return { q: `Write <strong>${top}/${b}</strong> as a mixed number.`, type: "frac", answer: [top, b], show: `${w} ${a}/${b}`, placeholder: "e.g. 2 3/4",
          method: `How many ${b}s in ${top}? ${top} ÷ ${b} = ${w} remainder ${a}. So ${top}/${b} = <strong>${w} ${a}/${b}</strong>.` };
        return { q: `Write <strong>${w} ${a}/${b}</strong> as an improper (top-heavy) fraction.`, type: "frac", answer: [top, b],
          method: `${w} whole${w > 1 ? "s" : ""} = ${w * b}/${b}. Add ${a}/${b}: <strong>${top}/${b}</strong>.` };
      },
    },
    {
      id: "fracaddsame", name: "Adding and subtracting fractions with the same denominator", grade: 1,
      gen(r) {
        const d = ri(r, 3, 12), a = ri(r, 1, d - 1), b = ri(r, 1, d - 1), add = r() < 0.6;
        if (!add && a === b) return this.gen(r);
        const [x, y] = add ? [a, b] : [Math.max(a, b), Math.min(a, b)], ans = fr(add ? x + y : x - y, d);
        return { q: `Work out <strong>${x}/${d} ${add ? "+" : M} ${y}/${d}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true,
          method: `The denominators are the same, so ${add ? "add" : "subtract"} the numerators: ${add ? x + y : x - y}/${d}${fs(ans) !== `${add ? x + y : x - y}/${d}` ? `, which simplifies to ${showF(ans)}` : ""}.<br>Answer: <strong>${showF(ans)}</strong>.` };
      },
    },
    {
      id: "fracaddrel", name: "Adding and subtracting fractions (one denominator a multiple of the other)", grade: 2,
      gen(r) {
        const [a, b] = proper(r, 2, 6), k = ri(r, 2, 4), d = b * k, c = ri(r, 1, d - 1), add = r() < 0.55;
        const A = a * k; if (!add && A === c) return this.gen(r);
        const first = add || A > c, ans = fr(add ? A + c : Math.abs(A - c), d);
        const qt = add ? `${a}/${b} + ${c}/${d}` : first ? `${a}/${b} ${M} ${c}/${d}` : `${c}/${d} ${M} ${a}/${b}`;
        return { q: `Work out <strong>${qt}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true,
          method: `${d} is a multiple of ${b}, so change ${a}/${b} into ${d}ths: ${a}/${b} = ${A}/${d}.<br>Then ${add ? `${A}/${d} + ${c}/${d} = ${A + c}/${d}` : first ? `${A}/${d} ${M} ${c}/${d} = ${A - c}/${d}` : `${c}/${d} ${M} ${A}/${d} = ${c - A}/${d}`} = <strong>${showF(ans)}</strong>.` };
      },
    },
    {
      id: "fracadddiff", name: "Adding and subtracting fractions with different denominators", grade: 3,
      gen(r) {
        for (;;) {
          const [a, b] = proper(r, 2, 9), [c, d] = proper(r, 2, 9);
          if (b === d || b % d === 0 || d % b === 0) continue;
          const add = r() < 0.55, L = lcm(b, d), A = a * (L / b), C = c * (L / d);
          if (!add && A === C) continue;
          const [x, y, X, Y] = add || A > C ? [`${a}/${b}`, `${c}/${d}`, A, C] : [`${c}/${d}`, `${a}/${b}`, C, A];
          const ans = fr(add ? X + Y : X - Y, L);
          return { q: `Work out <strong>${x} ${add ? "+" : M} ${y}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true,
            method: `Find a common denominator: the lowest common multiple of ${b} and ${d} is ${L}.<br>${a}/${b} = ${A}/${L} and ${c}/${d} = ${C}/${L}.<br>${X}/${L} ${add ? "+" : M} ${Y}/${L} = ${add ? X + Y : X - Y}/${L} = <strong>${showF(ans)}</strong>.` };
        }
      },
    },
    {
      id: "fracmixaddsub", name: "Adding and subtracting mixed numbers", grade: 4,
      gen(r) {
        for (;;) {
          const w1 = ri(r, 1, 6), w2 = ri(r, 1, 5), [a, b] = proper(r, 2, 8), [c, d] = proper(r, 2, 8), add = r() < 0.5;
          const A = [w1 * b + a, b], B = [w2 * d + c, d], L = lcm(b, d), An = A[0] * (L / b), Bn = B[0] * (L / d);
          if (!add && An <= Bn) continue;
          const ans = fr(add ? An + Bn : An - Bn, L);
          const wholes = add ? w1 + w2 : w1 - w2, fa = a * (L / b), fc = c * (L / d);
          const alt = add ? `Or: add the wholes (${w1} + ${w2} = ${wholes}) and the fractions (${fa}/${L} + ${fc}/${L} = ${fa + fc}/${L}), then combine.`
            : fa >= fc ? `Or: subtract the wholes (${w1} ${M} ${w2} = ${wholes}) and the fractions (${fa}/${L} ${M} ${fc}/${L} = ${fa - fc}/${L}), then combine.`
            : `Or: ${fa}/${L} is smaller than ${fc}/${L}, so exchange 1 whole: ${w1} ${a}/${b} = ${w1 - 1} ${fa + L}/${L}, then subtract.`;
          return { q: `Work out <strong>${w1} ${a}/${b} ${add ? "+" : M} ${w2} ${c}/${d}</strong>. Give your answer as a mixed number.`, type: "frac", answer: ans, simplest: true, show: mixed(ans), placeholder: "e.g. 3 1/4",
            method: `Make them top-heavy: ${A[0]}/${b} ${add ? "+" : M} ${B[0]}/${d}.<br>Common denominator ${L}: ${An}/${L} ${add ? "+" : M} ${Bn}/${L} = ${add ? An + Bn : An - Bn}/${L} = <strong>${mixed(ans)}</strong>.<br>${alt}` };
        }
      },
    },
    {
      id: "fracmulint", name: "Multiplying a fraction by a whole number", grade: 2,
      gen(r) {
        const [a, b] = proper(r, 2, 12), n = ri(r, 2, 12), ans = fr(a * n, b), q = r() < 0.5 ? `${a}/${b} × ${n}` : `${n} × ${a}/${b}`;
        return { q: `Work out <strong>${q}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true, placeholder: "e.g. 2 1/3 or 7",
          method: `Multiply the numerator by ${n}: ${a} × ${n} = ${a * n}, so ${a * n}/${b}.${fs(ans) !== `${a * n}/${b}` ? `<br>Simplify: ${ans[1] === 1 ? ans[0] : fs(ans)}.` : ""}<br>Answer: <strong>${ans[1] === 1 ? ans[0] : showF(ans)}</strong>.` };
      },
    },
    {
      id: "fracmul", name: "Multiplying fractions", grade: 3,
      gen(r) {
        const [a, b] = proper(r, 2, 10), [c, d] = proper(r, 2, 10), ans = fr(a * c, b * d);
        const g1 = gcd(a, d), g2 = gcd(c, b);
        return { q: `Work out <strong>${a}/${b} × ${c}/${d}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true,
          method: `Multiply the numerators and multiply the denominators: ${a} × ${c} = ${a * c}, ${b} × ${d} = ${b * d}, so ${a * c}/${b * d}${fs(ans) !== `${a * c}/${b * d}` ? ` = <strong>${fs(ans)}</strong> in its simplest form` : ` = <strong>${fs(ans)}</strong>`}.${g1 > 1 || g2 > 1 ? `<br>Tip: you can cancel first${g1 > 1 ? ` (${a} and ${d} share a factor ${g1})` : ""}${g2 > 1 ? ` (${c} and ${b} share a factor ${g2})` : ""}.` : ""}` };
      },
    },
    {
      id: "fracdivint", name: "Dividing fractions and whole numbers", grade: 3,
      gen(r) {
        if (r() < 0.5) {
          const [a, b] = proper(r, 2, 9), n = ri(r, 2, 6), ans = fr(a, b * n);
          return { q: `Work out <strong>${a}/${b} ÷ ${n}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true,
            method: `Dividing by ${n} is the same as multiplying by 1/${n}: ${a}/${b} × 1/${n} = ${a}/${b * n}${fs(ans) !== `${a}/${b * n}` ? ` = ${fs(ans)}` : ""}.<br>Answer: <strong>${fs(ans)}</strong>.` };
        }
        const [a, b] = proper(r, 2, 6), n = ri(r, 2, 9), ans = fr(n * b, a);
        return { q: `Work out <strong>${n} ÷ ${a}/${b}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true, placeholder: "e.g. 12 or 4 1/2",
          method: `Keep, change, flip: ${n} × ${b}/${a} = ${n * b}/${a}${ans[1] === 1 ? ` = ${ans[0]}` : ans[0] > ans[1] ? ` = ${mixed(ans)}` : ""}.${a === 1 ? `<br>(How many ${b}ths are in ${n}? ${n} × ${b} = ${n * b}.)` : ""}<br>Answer: <strong>${ans[1] === 1 ? ans[0] : showF(ans)}</strong>.` };
      },
    },
    {
      id: "fracdiv", name: "Dividing fractions", grade: 3,
      gen(r) {
        const [a, b] = proper(r, 2, 10), [c, d] = proper(r, 2, 10);
        if (a === c && b === d) return this.gen(r);
        const ans = fr(a * d, b * c);
        return { q: `Work out <strong>${a}/${b} ÷ ${c}/${d}</strong>. Give your answer in its simplest form.`, type: "frac", answer: ans, simplest: true,
          method: `Keep the first fraction, change ÷ to ×, flip the second: ${a}/${b} × ${d}/${c} = ${a * d}/${b * c}${fs(ans) !== `${a * d}/${b * c}` || ans[0] > ans[1] ? ` = ${showF(ans)}` : ""}.<br>Answer: <strong>${showF(ans)}</strong>.` };
      },
    },
    {
      id: "fracmixmuldiv", name: "Multiplying and dividing mixed numbers", grade: 4,
      gen(r) {
        const w1 = ri(r, 1, 4), w2 = ri(r, 1, 3), [a, b] = proper(r, 2, 6), [c, d] = proper(r, 2, 6), mul = r() < 0.5;
        const A = [w1 * b + a, b], B = [w2 * d + c, d];
        const ans = mul ? fr(A[0] * B[0], b * d) : fr(A[0] * d, b * B[0]);
        return { q: `Work out <strong>${w1} ${a}/${b} ${mul ? "×" : "÷"} ${w2} ${c}/${d}</strong>. Give your answer as a mixed number${ans[0] < ans[1] ? " or fraction" : ""} in its simplest form.`, type: "frac", answer: ans, simplest: true, show: mixed(ans), placeholder: "e.g. 3 1/4",
          method: `Make them top-heavy first: ${A[0]}/${b} ${mul ? "×" : "÷"} ${B[0]}/${d}.<br>${mul ? `Multiply: ${A[0] * B[0]}/${b * d}` : `Keep, change, flip: ${A[0]}/${b} × ${d}/${B[0]} = ${A[0] * d}/${b * B[0]}`}.<br>Simplify and write as a mixed number: <strong>${mixed(ans)}</strong>.` };
      },
    },

    /* ---------- mixed ---------- */
    {
      id: "fdcalc", name: "Calculating with fractions and decimals together", grade: 3,
      gen(r) {
        const v = ri(r, 0, 3);
        const F = pick(r, [[1, 2, 0.5], [1, 4, 0.25], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4], [3, 5, 0.6], [4, 5, 0.8], [1, 10, 0.1], [3, 10, 0.3], [7, 10, 0.7], [1, 8, 0.125], [3, 8, 0.375]]);
        if (v === 0) { const x = fix(ri(r, 1, 49) / 10), ans = fix(F[2] + x); return { q: `Work out <strong>${F[0]}/${F[1]} + ${nfmt(x)}</strong>. Give your answer as a decimal.`, type: "num", answer: ans, method: `${F[0]}/${F[1]} = ${nfmt(F[2])}. Then ${nfmt(F[2])} + ${nfmt(x)} = <strong>${nfmt(ans)}</strong>.` }; }
        if (v === 1) { const n = ri(r, 2, 40) * F[1], x = fix(n / 10), ans = fix(x * F[0] / F[1]); return { q: `Work out <strong>${F[0]}/${F[1]} of ${nfmt(x)}</strong>.`, type: "num", answer: ans, method: `Divide by ${F[1]}, then multiply by ${F[0]}: ${nfmt(x)} ÷ ${F[1]} = ${nfmt(fix(x / F[1]))}, × ${F[0]} = <strong>${nfmt(ans)}</strong>.` }; }
        if (v === 2) { const x = fix(ri(r, 11, 99) / 10), ans = fix(x * F[2]); if (dp(ans) > 3) return this.gen(r); return { q: `Work out <strong>${nfmt(x)} × ${F[0]}/${F[1]}</strong>. Give your answer as a decimal.`, type: "num", answer: ans, method: `${F[0]}/${F[1]} = ${nfmt(F[2])}, or divide by ${F[1]} and multiply by ${F[0]}: <strong>${nfmt(ans)}</strong>.` }; }
        const [a, b] = proper(r, 2, 5), x = pick(r, [0.5, 0.25, 0.75, 0.2]), xf = fr(Math.round(x * 100), 100), ans = fr(a * xf[1] + xf[0] * b, b * xf[1]);
        return { q: `Work out <strong>${a}/${b} + ${nfmt(x)}</strong>. Give your answer as a fraction in its simplest form.`, type: "frac", answer: ans, simplest: true,
          method: `${nfmt(x)} = ${fs(xf)}. Then ${a}/${b} + ${fs(xf)}: common denominator ${lcm(b, xf[1])} gives <strong>${showF(ans)}</strong>.` };
      },
    },
  ];

  // Whole-number fraction answers show as "18", not "18/1".
  skills.forEach((sk) => { const g = sk.gen; sk.gen = function (r) { const q = g.call(this, r); if (q.type === "frac" && q.answer[1] === 1 && !q.show) q.show = String(q.answer[0]); return q; }; });

  window.TOPIC = {
    id: "arithmetic", title: "Arithmetic", strand: "Number",
    intro: "Written methods for the four operations with whole numbers, negative numbers, decimals and fractions. No calculator!",
    skills,
  };
})();
