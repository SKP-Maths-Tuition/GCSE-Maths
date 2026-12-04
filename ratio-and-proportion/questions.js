/* Ratio and proportion question makers.
 * Each skill: id, name, grade, tiers ("F" Foundation 1–5, "H" Higher 3–9) and gen(r),
 * where r() is a seeded random number. gen returns a question:
 *   q       – question (HTML)
 *   type    – "num" | "ratio" | "frac" | "mc"
 *   answer  – number | [a, b(, c)] | [numerator, denominator] | index of the right option
 *   options – for "mc"
 *   prefix / suffix / cur / tol / hint – optional, for "num"
 *   method  – worked method (HTML), shown after answering and in the tutor report
 */
(function () {
  "use strict";
  const { ri, pick, gcd, lcm, gcdAll, round2, fmt, cur, money, simplify, mc, nfmt } = window.Practice.util;
  const D = window.Diagrams;

  const PEOPLE = [["Amy", "Ben"], ["Priya", "Tom"], ["Leo", "Maya"], ["Zara", "Josh"], ["Ella", "Sam"], ["Noah", "Isla"], ["Ava", "Kai"]];
  const THREE = [["Amy", "Ben", "Cara"], ["Priya", "Tom", "Ravi"], ["Leo", "Maya", "Finn"], ["Zara", "Josh", "Lily"]];
  const coprimePair = (r, lo, hi) => { for (;;) { const a = ri(r, lo, hi), b = ri(r, lo, hi); if (a !== b && gcd(a, b) === 1) return [a, b]; } };

  const skills = [
    /* ---------------- Grade 1 ---------------- */
    {
      id: "simplify", name: "Simplifying ratios", grade: 1, tiers: "F",
      gen(r) {
        const v = r();
        if (v < 0.25) {
          // Mixed units: pence and pounds
          for (let t = 0; t < 60; t++) {
            const [a, b] = coprimePair(r, 1, 9), k = pick(r, [5, 10, 20, 25, 50]);
            if ((b * k) % 100) continue;
            return {
              q: `Write <strong>${a * k}p : ${money((b * k) / 100)}</strong> as a ratio in its simplest form.`,
              type: "ratio", answer: [a, b],
              method: `Change to the same units first: ${money((b * k) / 100)} = ${b * k}p.<br>So the ratio is ${a * k} : ${b * k}.<br>The highest common factor of ${a * k} and ${b * k} is ${k}. Divide both by ${k}: <strong>${a} : ${b}</strong>.`,
            };
          }
        }
        if (v < 0.5) {
          let a, b, c;
          do { a = ri(r, 1, 9); b = ri(r, 1, 9); c = ri(r, 1, 9); } while (gcdAll([a, b, c]) !== 1 || (a === b && b === c));
          const k = ri(r, 2, 9);
          return {
            q: `Write <strong>${a * k} : ${b * k} : ${c * k}</strong> in its simplest form.`,
            type: "ratio", answer: [a, b, c],
            method: `Find the highest common factor of all three numbers: it is ${k}.<br>Divide every part by ${k}: ${a * k} ÷ ${k} = ${a}, ${b * k} ÷ ${k} = ${b}, ${c * k} ÷ ${k} = ${c}.<br>Answer: <strong>${a} : ${b} : ${c}</strong>.`,
          };
        }
        const [a, b] = coprimePair(r, 1, 11), k = ri(r, 2, 12);
        return {
          q: `Write <strong>${a * k} : ${b * k}</strong> in its simplest form.`,
          type: "ratio", answer: [a, b],
          method: `The highest common factor of ${a * k} and ${b * k} is ${k}.<br>Divide both parts by ${k}: ${a * k} ÷ ${k} = ${a} and ${b * k} ÷ ${k} = ${b}.<br>Answer: <strong>${a} : ${b}</strong>.`,
        };
      },
    },

    /* ---------------- Grade 2 ---------------- */
    {
      id: "ratiotable", name: "Ratio tables", grade: 1,
      gen(r) {
        const [l1, l2] = pick(r, [["Flour (g)", "Butter (g)"], ["Cups of rice", "Cups of water"], ["Red paint (ml)", "Blue paint (ml)"], ["Boys", "Girls"], ["£", "$"]]);
        const a = ri(r, 2, 6), b = ri(r, 2, 9), ks = pick(r, [[2, 5], [3, 10], [4, 6], [2, 7], [5, 10]]), miss = ri(r, 0, 2);
        const rows = [[a, b], [a * ks[0], b * ks[0]], [a * ks[1], b * ks[1]]];
        const col = r() < 0.5 ? 0 : 1, ans = rows[miss][col];
        const cell = (i, j) => (i === miss && j === col ? `<strong style="color:var(--orange)">?</strong>` : rows[i][j]);
        const table = `<table class="qtable" style="border-collapse:collapse;margin:8px 0"><tr><th style="border:1px solid #ccd;padding:4px 10px">${l1}</th>${rows.map((_, i) => `<td style="border:1px solid #ccd;padding:4px 12px;text-align:center">${cell(i, 0)}</td>`).join("")}</tr><tr><th style="border:1px solid #ccd;padding:4px 10px">${l2}</th>${rows.map((_, i) => `<td style="border:1px solid #ccd;padding:4px 12px;text-align:center">${cell(i, 1)}</td>`).join("")}</tr></table>`;
        return { q: `The two rows are in the same ratio, <strong>${a} : ${b}</strong>. Find the missing number.${table}`, type: "num", answer: ans,
          method: miss === 0 ? `Go back from another column: ${rows[1][1 - col]} ÷ ${ks[0]} = ${rows[0][1 - col]}, so every number in that column was × ${ks[0]}. ? = ${rows[1][col]} ÷ ${ks[0]} = <strong>${ans}</strong>.`
            : `The first column is ${a} : ${b}. This column is the first one × ${ks[miss - 1]} (${rows[0][1 - col]} × ${ks[miss - 1]} = ${rows[miss][1 - col]}). So ? = ${rows[0][col]} × ${ks[miss - 1]} = <strong>${ans}</strong>.` };
      },
    },
    {
      id: "unitary", name: "Unitary method (find one first)", grade: 2, tiers: "F",
      gen(r) {
        const item = pick(r, ["pens", "bread rolls", "notebooks", "cans of drink", "pencils", "tennis balls"]);
        const u = ri(r, 12, 95), n1 = ri(r, 3, 8);
        let n2; do { n2 = ri(r, 2, 12); } while (n2 === n1);
        const ans = (n2 * u) / 100;
        return {
          q: `${n1} ${item} cost <strong>${money((n1 * u) / 100)}</strong>.<br>How much do <strong>${n2}</strong> ${item} cost?`,
          type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.005,
          method: `Find the cost of one first: ${money((n1 * u) / 100)} ÷ ${n1} = ${money(u / 100)} (${u}p).<br>Then multiply by ${n2}: ${u}p × ${n2} = ${n2 * u}p = <strong>${money(ans)}</strong>.`,
        };
      },
    },
    {
      id: "multiplier", name: "Multipliers between two numbers", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        const M = [[2.5, 4], [1.5, 2], [0.5, 2], [1.25, 4], [0.25, 4], [3.5, 2], [0.75, 4], [1.2, 5], [0.4, 5]];
        if (v === 0) {
          const [k, d] = pick(r, M), a = d * ri(r, 1, 9), b = +(a * k).toFixed(2);
          return { q: `What do you multiply <strong>${a}</strong> by to get <strong>${nfmt(b)}</strong>?`, type: "num", answer: k, keys: ["/", "."],
            method: `The multiplier is the second number ÷ the first: ${nfmt(b)} ÷ ${a} = <strong>${nfmt(k)}</strong>.<br>Check: ${a} × ${nfmt(k)} = ${nfmt(b)}.` };
        }
        if (v === 1) {
          const d = pick(r, [3, 4, 5, 6, 7, 8]), b = ri(r, 1, d - 1), a = d * ri(r, 2, 4), t = (a / d) * b;
          return { q: `What do you multiply <strong>${a}</strong> by to get <strong>${t}</strong>? Give your answer as a fraction.`, type: "num", answer: t / a, tol: 1e-6, show: `${b}/${d}`, keys: ["/"],
            method: `Multiplier = ${t} ÷ ${a} = ${t}/${a}, which simplifies to <strong>${b}/${d}</strong>.<br>Check: ${a} × ${b}/${d} = ${t}.` };
        }
        if (v === 2) {
          const [k, d] = pick(r, M), a = d * ri(r, 1, 4), b = +(a * k).toFixed(2), c = d * ri(r, 5, 9), right = `${c} → ${nfmt(+(c * k).toFixed(2))}`;
          return { q: `<strong>${a} → ${nfmt(b)}</strong> has a multiplier of ${nfmt(k)}. Which pair has the <strong>same</strong> multiplier?`, ...mc(r, right, [`${c} → ${nfmt(c + (b - a))}`, `${c} → ${nfmt(+(c * (k + 0.5)).toFixed(2))}`, `${nfmt(+(c * k).toFixed(2))} → ${c}`]),
            method: `Check each pair: second ÷ first should be ${nfmt(k)}. ${nfmt(+(c * k).toFixed(2))} ÷ ${c} = ${nfmt(k)}, so <strong>${right}</strong>.<br>Adding the same amount (${nfmt(b - a)}) doesn't keep the multiplier. There are infinitely many pairs with the same multiplier.` };
        }
        const [k, d] = pick(r, M), a = d * ri(r, 1, 9), ans = +(a * k).toFixed(2);
        return { q: `The multiplier from one number to another is <strong>${nfmt(k)}</strong>. The first number is ${a}. What is the second number?`, type: "num", answer: ans,
          method: `${a} × ${nfmt(k)} = <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "doubleline", name: "Double number lines and scaling diagrams", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2);
        const CTX = [["cm", "g"], ["£", "$"], ["hours", "km"], ["litres", "£"], ["eggs", "g flour"], ["minutes", "pages"]];
        if (v < 2) {
          const [tu, bu] = pick(r, CTX), a = ri(r, 2, 8), k = pick(r, [2, 3, 4, 5, 1.5, 2.5, 10]), m = pick(r, [2, 3, 1.5, 0.5, 2.5].filter((x) => a * x === Math.round(a * x) && x !== 1));
          const b = +(a * k).toFixed(2), c = a * m, d = +(c * k).toFixed(2), askTop = v === 1, mx = Math.max(a, c);
          const ticks = [{ p: 0, top: "0", bottom: "0" }, { p: a / mx * 0.92, top: String(a), bottom: nfmt(b) }, { p: c / mx * 0.92, top: askTop ? "?" : String(c), bottom: askTop ? nfmt(d) : "?" }];
          return { q: `Use the double number line to find the missing value.${D.doubleLine({ top: tu, bottom: bu, ticks })}`, type: "num", answer: askTop ? c : d,
            method: askTop ? `Going from top to bottom always multiplies by ${nfmt(b)} ÷ ${a} = ${nfmt(k)}. So ? × ${nfmt(k)} = ${nfmt(d)}, and ? = ${nfmt(d)} ÷ ${nfmt(k)} = <strong>${c}</strong>.`
              : `Going from top to bottom multiplies by ${nfmt(b)} ÷ ${a} = ${nfmt(k)}. So ? = ${c} × ${nfmt(k)} = <strong>${nfmt(d)}</strong>.<br>(Or: ${a} → ${c} is × ${nfmt(m)}, so ${nfmt(b)} × ${nfmt(m)} = ${nfmt(d)}.)` };
        }
        const [k, d] = pick(r, [[2.5, 2], [1.5, 2], [3, 1], [4, 1], [0.5, 2], [1.25, 4], [0.75, 4]]), a = d * ri(r, 2, 6), b = +(a * k).toFixed(2), askM = r() < 0.5;
        return askM ? { q: `The scaling diagram shows ${a} being scaled to ${nfmt(b)}. What is the multiplier?${D.scaling({ a, b, la: String(a), lb: nfmt(b), mult: "× ?" })}`, type: "num", answer: k, keys: ["/", "."],
            method: `Multiplier = ${nfmt(b)} ÷ ${a} = <strong>${nfmt(k)}</strong>. ${k > 1 ? "It's bigger than 1, so the bar gets longer." : "It's less than 1, so the bar gets shorter."}` }
          : { q: `${a} is scaled by the multiplier shown. What is the result?${D.scaling({ a, b, la: String(a), lb: "?", mult: `× ${nfmt(k)}` })}`, type: "num", answer: b,
            method: `${a} × ${nfmt(k)} = <strong>${nfmt(b)}</strong>.` };
      },
    },
    {
      id: "recipes", name: "Recipes", grade: 2, tiers: "F",
      gen(r) {
        const [ing, unit] = pick(r, [["flour", "g"], ["sugar", "g"], ["butter", "g"], ["milk", "ml"], ["oats", "g"], ["cheese", "g"]]);
        const food = pick(r, ["cakes", "pancakes", "flapjacks", "biscuits", "scones"]);
        const p1 = pick(r, [2, 4, 5, 6, 8]);
        let p2; do { p2 = pick(r, [3, 6, 8, 9, 10, 12, 15]); } while (p2 === p1);
        const per = ri(r, 2, 12) * 5;
        return {
          q: `A recipe for ${food} for <strong>${p1} people</strong> uses <strong>${per * p1} ${unit}</strong> of ${ing}.<br>How much ${ing} is needed for <strong>${p2} people</strong>?`,
          type: "num", answer: per * p2, suffix: unit,
          method: `Find the amount for 1 person: ${per * p1} ÷ ${p1} = ${per} ${unit}.<br>Then multiply by ${p2}: ${per} × ${p2} = <strong>${per * p2} ${unit}</strong>.`,
        };
      },
    },
    {
      id: "bestbuy", name: "Best buys", grade: 2, tiers: "F",
      gen(r) {
        const [item, unit, sizes, per] = pick(r, [
          ["rice", "g", [500, 750, 1000, 2000], 100],
          ["orange juice", "ml", [500, 750, 1000, 1500], 100],
          ["tea bags", "bags", [40, 80, 120, 160], 1],
          ["eggs", "eggs", [6, 10, 12, 15], 1],
          ["pasta", "g", [250, 500, 1000], 100],
        ]);
        for (;;) {
          const s1 = pick(r, sizes); let s2; do { s2 = pick(r, sizes); } while (s2 === s1);
          const p1 = ri(r, 80, 600);
          const p2 = Math.round(((s2 * p1) / s1) * pick(r, [0.82, 0.88, 0.92, 1.08, 1.12, 1.18]));
          const u1 = (p1 / s1) * per, u2 = (p2 / s2) * per;
          if (Math.abs(u1 - u2) / u1 < 0.04 || p2 < 30) continue;
          const better = u1 < u2 ? 0 : 1;
          const label = per === 1 ? `per ${unit.replace(/s$/, "")}` : `per ${per} ${unit}`;
          const howPer = per === 1 ? `divide the price by the number of ${unit}` : `divide the price by the amount, then multiply by ${per}`;
          return {
            q: `${item[0].toUpperCase() + item.slice(1)} is sold in two sizes.<br><strong>Pack A:</strong> ${s1} ${unit} for ${money(p1 / 100)}<br><strong>Pack B:</strong> ${s2} ${unit} for ${money(p2 / 100)}<br>Which pack is better value for money?`,
            type: "mc", options: ["Pack A", "Pack B"], answer: better,
            method: `Work out the cost ${label} for each pack (${howPer}).<br>Pack A: ${p1}p ÷ ${s1}${per > 1 ? ` × ${per}` : ""} = ${fmt(u1)}p ${label}<br>Pack B: ${p2}p ÷ ${s2}${per > 1 ? ` × ${per}` : ""} = ${fmt(u2)}p ${label}<br>The lower cost is better value: <strong>Pack ${better ? "B" : "A"}</strong>.`,
          };
        }
      },
    },

    /* ---------------- Grade 3 ---------------- */
    {
      id: "share", name: "Sharing in a ratio", grade: 3, tiers: "FH",
      gen(r) {
        const three = r() < 0.3;
        const parts = three ? [ri(r, 1, 7), ri(r, 1, 7), ri(r, 1, 7)] : coprimePair(r, 1, 9);
        if (three && parts[0] === parts[1] && parts[1] === parts[2]) parts[2]++;
        const names = three ? pick(r, THREE) : pick(r, PEOPLE);
        const S = parts.reduce((a, b) => a + b), m = ri(r, 2, 20), total = S * m;
        const who = ri(r, 0, parts.length - 1);
        const isMoney = r() < 0.6;
        const thing = isMoney ? money(total) : `${total} sweets`;
        return {
          q: `${names.join(" and ").replace(/ and (?=.* and )/, ", ")} share <strong>${thing}</strong> in the ratio <strong>${parts.join(" : ")}</strong>.<br>${isMoney ? "How much" : "How many sweets"} does <strong>${names[who]}</strong> get?`,
          type: "num", answer: parts[who] * m, ...(isMoney ? { prefix: "£", cur: "£", tol: 0.005 } : { suffix: "sweets" }),
          method: `Total number of parts: ${parts.join(" + ")} = ${S}.<br>One part: ${isMoney ? money(total) : total} ÷ ${S} = ${isMoney ? money(m) : m}.<br>${names[who]} gets ${parts[who]} parts: ${parts[who]} × ${isMoney ? money(m) : m} = <strong>${isMoney ? money(parts[who] * m) : parts[who] * m + " sweets"}</strong>.`,
        };
      },
    },
    {
      id: "ratiofraction", name: "Ratios and fractions", grade: 3, tiers: "FH",
      gen(r) {
        const [a, b] = coprimePair(r, 1, 9);
        const [x, y, group] = pick(r, [["boys", "girls", "a club"], ["red counters", "blue counters", "a bag"], ["adults", "children", "a cinema"], ["cats", "dogs", "an animal shelter"]]);
        if (r() < 0.5) {
          return {
            q: `The ratio of ${x} to ${y} in ${group} is <strong>${a} : ${b}</strong>.<br>What fraction of them are ${y}?`,
            type: "frac", answer: [b, a + b], hint: "Type a fraction, for example 3/8",
            method: `Total parts: ${a} + ${b} = ${a + b}.<br>${y[0].toUpperCase() + y.slice(1)} are ${b} of those parts, so the fraction is <strong>${b}/${a + b}</strong>.`,
          };
        }
        return {
          q: `In ${group}, <strong>${a}/${a + b}</strong> are ${x} and the rest are ${y}.<br>Write the ratio of ${x} to ${y} in its simplest form.`,
          type: "ratio", answer: [a, b],
          method: `Out of every ${a + b}, ${a} are ${x}, so ${a + b} − ${a} = ${b} are ${y}.<br>The ratio ${x} : ${y} is <strong>${a} : ${b}</strong>.`,
        };
      },
    },
    {
      id: "exchange", name: "Exchange rates", grade: 3, tiers: "FH",
      gen(r) {
        const [sym, name, rates] = pick(r, [["€", "euros", [1.12, 1.15, 1.16, 1.18, 1.2]], ["$", "US dollars", [1.25, 1.27, 1.3, 1.32]]]);
        const rate = pick(r, rates);
        const amt = ri(r, 4, 60) * 5;
        if (r() < 0.5) {
          const ans = round2(amt * rate);
          return {
            q: `The exchange rate is <strong>£1 = ${sym}${rate.toFixed(2)}</strong>.<br>Change <strong>${money(amt)}</strong> into ${name}.`,
            type: "num", answer: ans, prefix: sym, cur: sym, tol: 0.011,
            method: `Pounds to ${name}: <strong>multiply</strong> by the rate.<br>${amt} × ${rate.toFixed(2)} = <strong>${cur(sym, ans)}</strong>.`,
          };
        }
        const ans = round2(amt / rate);
        return {
          q: `The exchange rate is <strong>£1 = ${sym}${rate.toFixed(2)}</strong>.<br>Change <strong>${sym}${amt}</strong> into pounds. Give your answer to the nearest penny.`,
          type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.011,
          method: `${name[0].toUpperCase() + name.slice(1)} back to pounds: <strong>divide</strong> by the rate (each £1 is worth ${sym}${rate.toFixed(2)}).<br>${amt} ÷ ${rate.toFixed(2)} = ${(amt / rate).toFixed(4)}… = <strong>${money(ans)}</strong> to the nearest penny.<br>Check: you should get fewer pounds than ${name}.`,
        };
      },
    },

    /* ---------------- Grade 4 ---------------- */
    {
      id: "ratioparts", name: "Ratio problems from one part", grade: 4, tiers: "FH",
      gen(r) {
        const [a, b] = coprimePair(r, 1, 9), m = ri(r, 2, 15);
        const [x, y, group] = pick(r, [["boys", "girls", "pupils in a club"], ["adults", "children", "people at a show"], ["red counters", "blue counters", "counters in a bag"], ["cats", "dogs", "animals at a rescue centre"]]);
        const v = ri(r, 0, 2);
        const intro = `The ratio of ${x} to ${y} is <strong>${a} : ${b}</strong>.`;
        if (v === 0) {
          return {
            q: `${intro}<br>There are <strong>${a * m} ${x}</strong>. How many ${y} are there?`,
            type: "num", answer: b * m,
            method: `${a === 1 ? `1 part = ${m}` : `${a} parts = ${a * m}, so 1 part = ${a * m} ÷ ${a} = ${m}`}.<br>${y[0].toUpperCase() + y.slice(1)} are ${b} parts: ${b} × ${m} = <strong>${b * m}</strong>.`,
          };
        }
        if (v === 1) {
          return {
            q: `${intro}<br>There are <strong>${b * m} ${y}</strong>. How many ${group} are there altogether?`,
            type: "num", answer: (a + b) * m,
            method: `${b === 1 ? `1 part = ${m}` : `${b} parts = ${b * m}, so 1 part = ${b * m} ÷ ${b} = ${m}`}.<br>Altogether there are ${a} + ${b} = ${a + b} parts: ${a + b} × ${m} = <strong>${(a + b) * m}</strong>.`,
          };
        }
        const more = b > a ? y : x, less = b > a ? x : y, d = Math.abs(a - b);
        return {
          q: `${intro}<br>There are <strong>${d * m} more ${more}</strong> than ${less}. How many ${group} are there altogether?`,
          type: "num", answer: (a + b) * m,
          method: `The difference between the parts is ${Math.max(a, b)} − ${Math.min(a, b)} = ${d} part${d > 1 ? "s" : ""}.<br>${d} part${d > 1 ? "s" : ""} = ${d * m}, so 1 part = ${m}.<br>Altogether: ${a + b} parts × ${m} = <strong>${(a + b) * m}</strong>.`,
        };
      },
    },
    {
      id: "propgraph", name: "Recognising direct and inverse proportion", grade: 4, tiers: "FH",
      gen(r) {
        const kind = ri(r, 0, 2); // 0 direct, 1 inverse, 2 neither
        const options = ["Direct proportion", "Inverse proportion", "Neither"];
        const why = [
          "In direct proportion, when x doubles, y doubles. The graph is a straight line through the origin (0, 0), and y ÷ x is always the same.",
          "In inverse proportion, when x doubles, y halves. The graph is a curve that gets closer to the axes, and x × y is always the same.",
          "This is not proportion. A straight line that doesn't go through the origin isn't direct proportion, because y ÷ x changes.",
        ];
        if (r() < 0.5) {
          // Table version
          let xs, ys;
          if (kind === 0) { const k = ri(r, 2, 9); xs = [1, 2, 4, 5]; ys = xs.map((x) => k * x); }
          else if (kind === 1) { const K = pick(r, [12, 24, 36, 48, 60]); const ds = [1, 2, 3, 4, 6, 12].filter((d) => K % d === 0); xs = ds.slice(0, 4); ys = xs.map((x) => K / x); }
          else { const m = ri(r, 2, 5), c = ri(r, 1, 6); xs = [1, 2, 4, 5]; ys = xs.map((x) => m * x + c); }
          return {
            q: `Look at this table of values.<table><tr><th>x</th>${xs.map((x) => `<td>${x}</td>`).join("")}</tr><tr><th>y</th>${ys.map((y) => `<td>${y}</td>`).join("")}</tr></table>Does it show direct proportion, inverse proportion, or neither?`,
            type: "mc", options, answer: kind,
            method: `${kind === 0 ? `y ÷ x is always ${ys[0] / xs[0]}.` : kind === 1 ? `x × y is always ${xs[0] * ys[0]}.` : `y ÷ x is not the same each time (${ys[0]} ÷ ${xs[0]} = ${fmt(ys[0] / xs[0])} but ${ys[1]} ÷ ${xs[1]} = ${fmt(ys[1] / xs[1])}), and x × y isn't the same either.`}<br>${why[kind]}<br>Answer: <strong>${options[kind]}</strong>.`,
          };
        }
        // Graph version
        const W = 240, H = 190, ox = 34, oy = 160, sx = 30, sy = 13; // 6 by 10 units
        const P = (x, y) => `${(ox + x * sx).toFixed(1)},${(oy - y * sy).toFixed(1)}`;
        let path;
        if (kind === 0) { const k = pick(r, [1, 1.5, 2]); path = `M${P(0, 0)} L${P(Math.min(6, 10 / k), Math.min(10, 6 * k))}`; }
        else if (kind === 1) { const K = pick(r, [4, 5, 6]); const pts = []; for (let x = K / 10; x <= 6.001; x += 0.1) pts.push(P(x, K / x)); path = "M" + pts.join(" L"); }
        else { const c = pick(r, [2, 3, 4]), m = pick(r, [1, 1.2]); path = `M${P(0, c)} L${P((10 - c) / m > 6 ? 6 : (10 - c) / m, Math.min(10, c + 6 * m))}`; }
        const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of y against x">
          <line x1="${ox}" y1="${oy}" x2="${ox + 6.4 * sx}" y2="${oy}" stroke="#1d2445" stroke-width="2"/>
          <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - 10.8 * sy}" stroke="#1d2445" stroke-width="2"/>
          <text x="${ox + 6.4 * sx + 4}" y="${oy + 5}" font-size="14" fill="#1d2445">x</text>
          <text x="${ox - 6}" y="${oy - 10.8 * sy - 4}" font-size="14" fill="#1d2445">y</text>
          <text x="${ox - 16}" y="${oy + 16}" font-size="13" fill="#545b78">0</text>
          <path d="${path}" fill="none" stroke="#ef6014" stroke-width="3"/></svg>`;
        return {
          q: `Look at this graph.${svg}Does it show direct proportion, inverse proportion, or neither?`,
          type: "mc", options, answer: kind,
          method: `${why[kind]}<br>Answer: <strong>${options[kind]}</strong>.`,
        };
      },
    },
    {
      id: "inverseword", name: "Inverse proportion problems", grade: 4, tiers: "FH",
      gen(r) {
        const ctx = pick(r, [
          ["builders", "build a wall", "days"],
          ["painters", "paint a school hall", "days"],
          ["pumps", "empty a pool", "hours"],
          ["volunteers", "pack the food parcels", "hours"],
        ]);
        for (;;) {
          const w1 = ri(r, 2, 8), d1 = ri(r, 2, 12), W = w1 * d1;
          const opts = []; for (let w = 1; w <= 12; w++) if (W % w === 0 && w !== w1) opts.push(w);
          if (!opts.length) continue;
          const w2 = pick(r, opts);
          return {
            q: `<strong>${w1} ${ctx[0]}</strong> take <strong>${d1} ${ctx[2]}</strong> to ${ctx[1]}.<br>How long would it take <strong>${w2} ${ctx[0]}</strong>, working at the same rate?`,
            type: "num", answer: W / w2, suffix: ctx[2],
            method: `More ${ctx[0]} means less time, so this is <strong>inverse</strong> proportion.<br>Total work: ${w1} × ${d1} = ${W} ${ctx[0].replace(/s$/, "")}-${ctx[2].replace(/s$/, "")}s.<br>With ${w2}: ${W} ÷ ${w2} = <strong>${fmt(W / w2)} ${ctx[2]}</strong>.`,
          };
        }
      },
    },

    /* ---------------- Grade 5 ---------------- */
    {
      id: "propalg", name: "Direct and inverse proportion with algebra", grade: 5, tiers: "FH",
      gen(r) {
        const v = ri(r, 0, 3);
        if (v < 2) {
          const k = ri(r, 2, 9), x1 = ri(r, 2, 10);
          let x2; do { x2 = ri(r, 2, 15); } while (x2 === x1);
          const start = `<strong>y is directly proportional to x</strong>.<br>When x = ${x1}, y = ${k * x1}.<br>`;
          const how = `y = kx. Substitute: ${k * x1} = k × ${x1}, so k = ${k * x1} ÷ ${x1} = ${k}. The formula is y = ${k}x.<br>`;
          if (v === 0) return { q: start + `Find y when x = ${x2}.`, type: "num", answer: k * x2, method: how + `y = ${k} × ${x2} = <strong>${k * x2}</strong>.` };
          return { q: start + `Find x when y = ${k * x2}.`, type: "num", answer: x2, method: how + `${k * x2} = ${k}x, so x = ${k * x2} ÷ ${k} = <strong>${x2}</strong>.` };
        }
        const K = pick(r, [12, 24, 36, 48, 60, 72, 120]);
        const ds = []; for (let d = 2; d <= 20; d++) if (K % d === 0) ds.push(d);
        const x1 = pick(r, ds); let x2; do { x2 = pick(r, ds); } while (x2 === x1);
        const start = `<strong>y is inversely proportional to x</strong>.<br>When x = ${x1}, y = ${K / x1}.<br>`;
        const how = `y = k/x. Substitute: ${K / x1} = k ÷ ${x1}, so k = ${K / x1} × ${x1} = ${K}. The formula is y = ${K}/x.<br>`;
        if (v === 2) return { q: start + `Find y when x = ${x2}.`, type: "num", answer: K / x2, method: how + `y = ${K} ÷ ${x2} = <strong>${K / x2}</strong>.` };
        return { q: start + `Find x when y = ${K / x2}.`, type: "num", answer: x2, method: how + `${K / x2} = ${K}/x, so x = ${K} ÷ ${K / x2} = <strong>${x2}</strong>.` };
      },
    },

    /* ---------------- Grade 6 ---------------- */
    {
      id: "proppowers", name: "Proportion with squares, cubes and roots", grade: 6, tiers: "H",
      gen(r) {
        const form = ri(r, 0, 3);
        if (form === 0) {
          const k = ri(r, 2, 5), x1 = ri(r, 2, 5); let x2; do { x2 = ri(r, 2, 10); } while (x2 === x1);
          return {
            q: `<strong>y is directly proportional to the square of x</strong>.<br>When x = ${x1}, y = ${k * x1 * x1}.<br>Find y when x = ${x2}.`,
            type: "num", answer: k * x2 * x2,
            method: `y = kx². Substitute: ${k * x1 * x1} = k × ${x1}² = ${x1 * x1}k, so k = ${k}.<br>y = ${k} × ${x2}² = ${k} × ${x2 * x2} = <strong>${k * x2 * x2}</strong>.`,
          };
        }
        if (form === 1) {
          const k = ri(r, 2, 4), x1 = ri(r, 1, 4); let x2; do { x2 = ri(r, 2, 5); } while (x2 === x1);
          return {
            q: `<strong>y is directly proportional to the cube of x</strong>.<br>When x = ${x1}, y = ${k * x1 ** 3}.<br>Find y when x = ${x2}.`,
            type: "num", answer: k * x2 ** 3,
            method: `y = kx³. Substitute: ${k * x1 ** 3} = k × ${x1}³ = ${x1 ** 3}k, so k = ${k}.<br>y = ${k} × ${x2}³ = ${k} × ${x2 ** 3} = <strong>${k * x2 ** 3}</strong>.`,
          };
        }
        if (form === 2) {
          const sq = [4, 9, 16, 25, 36, 49, 64, 81, 100], k = ri(r, 2, 9);
          const x1 = pick(r, sq); let x2; do { x2 = pick(r, sq); } while (x2 === x1);
          return {
            q: `<strong>y is directly proportional to the square root of x</strong>.<br>When x = ${x1}, y = ${k * Math.sqrt(x1)}.<br>Find y when x = ${x2}.`,
            type: "num", answer: k * Math.sqrt(x2),
            method: `y = k√x. Substitute: ${k * Math.sqrt(x1)} = k × √${x1} = ${Math.sqrt(x1)}k, so k = ${k}.<br>y = ${k} × √${x2} = ${k} × ${Math.sqrt(x2)} = <strong>${k * Math.sqrt(x2)}</strong>.`,
          };
        }
        const xs = [1, 2, 3, 4, 5]; const x1 = pick(r, xs); let x2; do { x2 = pick(r, xs); } while (x2 === x1);
        const K = ri(r, 1, 3) * (x1 * x2) ** 2;
        return {
          q: `<strong>y is inversely proportional to the square of x</strong>.<br>When x = ${x1}, y = ${K / (x1 * x1)}.<br>Find y when x = ${x2}.`,
          type: "num", answer: K / (x2 * x2),
          method: `y = k/x². Substitute: ${K / (x1 * x1)} = k ÷ ${x1 * x1}, so k = ${K / (x1 * x1)} × ${x1 * x1} = ${K}.<br>y = ${K} ÷ ${x2}² = ${K} ÷ ${x2 * x2} = <strong>${K / (x2 * x2)}</strong>.`,
        };
      },
    },
    {
      id: "expgrowth", name: "Exponential growth and decay", grade: 6, tiers: "H",
      gen(r) {
        if (r() < 0.5) {
          const P = ri(r, 5, 60) * 100, rate = pick(r, [2, 2.5, 3, 4, 5]), n = ri(r, 2, 6);
          const m = 1 + rate / 100, ans = round2(P * m ** n);
          return {
            q: `${pick(r, ["Jess", "Omar", "Ruby", "Dev"])} invests <strong>${money(P)}</strong> in a savings account that pays <strong>${rate}% compound interest</strong> per year.<br>How much is in the account after <strong>${n} years</strong>? Give your answer to the nearest penny.`,
            type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.011,
            method: `A ${rate}% increase means multiplying by ${m} each year (100% + ${rate}% = ${100 + rate}%).<br>After ${n} years: ${money(P)} × ${m}<sup>${n}</sup> = ${(P * m ** n).toFixed(4)}… = <strong>${money(ans)}</strong>.`,
          };
        }
        const V = ri(r, 8, 30) * 1000, rate = pick(r, [10, 12, 15, 20, 25]), n = ri(r, 2, 5);
        const m = 1 - rate / 100, ans = round2(V * m ** n);
        return {
          q: `A car is worth <strong>${money(V)}</strong>. Its value <strong>depreciates by ${rate}%</strong> each year.<br>What is it worth after <strong>${n} years</strong>? Give your answer to the nearest penny.`,
          type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.011,
          method: `A ${rate}% decrease means multiplying by ${m} each year (100% − ${rate}% = ${100 - rate}%).<br>After ${n} years: ${money(V)} × ${m}<sup>${n}</sup> = <strong>${money(ans)}</strong>.`,
        };
      },
    },

    /* ---------------- Grade 7 ---------------- */
    {
      id: "combine", name: "Combining ratios", grade: 7, tiers: "H",
      gen(r) {
        for (;;) {
          const [a, b1] = coprimePair(r, 1, 9), [b2, c] = coprimePair(r, 1, 9);
          if (b1 === b2 || b1 === 1 || b2 === 1) continue;
          const L = lcm(b1, b2);
          const res = simplify([(a * L) / b1, L, (c * L) / b2]);
          return {
            q: `<strong>a : b = ${a} : ${b1}</strong> and <strong>b : c = ${b2} : ${c}</strong>.<br>Write a : b : c in its simplest form.`,
            type: "ratio", answer: res,
            method: `Make the b parts the same. The lowest common multiple of ${b1} and ${b2} is ${L}.<br>a : b = ${a} : ${b1} = ${(a * L) / b1} : ${L} (× ${L / b1})<br>b : c = ${b2} : ${c} = ${L} : ${(c * L) / b2} (× ${L / b2})<br>So a : b : c = <strong>${res.join(" : ")}</strong>.`,
          };
        }
      },
    },

    /* ---------------- Grade 8 ---------------- */
    {
      id: "growthreverse", name: "Reverse and iterative growth problems", grade: 8, tiers: "H",
      gen(r) {
        if (r() < 0.5) {
          const P = ri(r, 20, 90) * 100, rate = pick(r, [3, 4, 5, 6, 8]), n = ri(r, 2, 4), m = 1 + rate / 100;
          const X = round2(P * m ** n);
          return {
            q: `Money is invested at <strong>${rate}% compound interest</strong> per year.<br>After <strong>${n} years</strong> there is <strong>${money(X)}</strong> in the account.<br>How much was invested at the start?`,
            type: "num", answer: P, prefix: "£", cur: "£", tol: 0.5,
            method: `Each year the money is multiplied by ${m}, so after ${n} years: start × ${m}<sup>${n}</sup> = ${money(X)}.<br>Work backwards by dividing: ${money(X)} ÷ ${m}<sup>${n}</sup> = <strong>${money(P)}</strong>.`,
          };
        }
        for (;;) {
          const V = ri(r, 10, 40) * 1000, rate = pick(r, [10, 15, 20, 25]), m = 1 - rate / 100, n0 = ri(r, 3, 7);
          const val = (k) => V * m ** k;
          let T = Math.ceil(val(n0) / 100) * 100;
          if (T >= val(n0 - 1)) T = Math.ceil(val(n0));
          if (T >= val(n0 - 1) || T <= val(n0)) continue;
          const rows = []; for (let k = 1; k <= n0; k++) rows.push(`After ${k} year${k > 1 ? "s" : ""}: ${money(round2(val(k)))}`);
          return {
            q: `A machine is worth <strong>${money(V)}</strong>. Its value goes down by <strong>${rate}%</strong> each year.<br>After how many whole years will it first be worth <strong>less than ${money(T)}</strong>?`,
            type: "num", answer: n0, suffix: "years",
            method: `Multiply by ${m} each year and keep going until the value drops below ${money(T)}:<br>${rows.join("<br>")}<br>It first falls below ${money(T)} after <strong>${n0} years</strong>.`,
          };
        }
      },
    },

    /* ---------------- Grade 9 ---------------- */
    {
      id: "ratiochange", name: "Ratio problems where the amounts change", grade: 9, tiers: "H",
      gen(r) {
        for (;;) {
          const [a, b] = coprimePair(r, 1, 7), k = ri(r, 2, 10), x = ri(r, 2, 20);
          const red = a * k, blue = b * k;
          const [c, d] = simplify([red + x, blue]);
          if (c > 12 || d > 12 || (c === a && d === b)) continue;
          return {
            q: `A bag contains red and blue counters in the ratio <strong>${a} : ${b}</strong>.<br><strong>${x} more red counters</strong> are added. The ratio of red to blue is now <strong>${c} : ${d}</strong>.<br>How many blue counters are in the bag?`,
            type: "num", answer: blue, suffix: "blue counters",
            method: `Let there be ${a}n red and ${b}n blue to start.<br>After adding: (${a}n + ${x}) : ${b}n = ${c} : ${d}.<br>Cross-multiply: ${d}(${a}n + ${x}) = ${c} × ${b}n<br>${d * a}n + ${d * x} = ${c * b}n<br>${d * x} = ${c * b - d * a}n, so n = ${k}.<br>Blue counters: ${b} × ${k} = <strong>${blue}</strong>.`,
          };
        }
      },
    },
  ];

  window.TOPIC = {
    id: "ratio-and-proportion",
    title: "Ratio and proportion",
    intro: "Simplifying ratios, best buys, recipes, sharing, exchange rates, and direct and inverse proportion.",
    skills,
  };
})();
