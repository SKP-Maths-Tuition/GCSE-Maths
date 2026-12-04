/* Calculations and accuracy – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, fmt, nfmt, money, round2, mc, shuffle } = window.Practice.util;
  const sgn = (n) => (n < 0 ? `(−${-n})` : String(n));
  const roundDp = (x, dp) => Math.round((x + Math.sign(x) * 1e-12) * 10 ** dp) / 10 ** dp;
  const roundSf = (x, sf) => { if (!x) return 0; const e = Math.floor(Math.log10(Math.abs(x))); const f = 10 ** (e - sf + 1); return Math.round(x / f) * f; };
  const sf1 = (x) => +roundSf(x, 1).toPrecision(6);
  const ORD = ["", "first", "second", "third", "fourth"];

  const skills = [
    {
      id: "fourops", name: "Written methods: +, −, ×, ÷", grade: 1,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) { const a = ri(r, 120, 899), b = ri(r, 120, 899); return { q: `Work out <strong>${a} + ${b}</strong>.`, type: "num", answer: a + b, method: `Line up the place values and add, carrying where needed: ${a} + ${b} = <strong>${a + b}</strong>.` }; }
        if (v === 1) { const a = ri(r, 400, 999), b = ri(r, 120, a - 50); return { q: `Work out <strong>${a} − ${b}</strong>.`, type: "num", answer: a - b, method: `Line up the place values and subtract, exchanging where needed: ${a} − ${b} = <strong>${a - b}</strong>.<br>Check with the inverse: ${a - b} + ${b} = ${a}.` }; }
        if (v === 2) { const a = ri(r, 12, 89), b = ri(r, 12, 49); return { q: `Work out <strong>${a} × ${b}</strong>.`, type: "num", answer: a * b, method: `Grid method: ${a} × ${b} = ${a} × ${b - (b % 10)} + ${a} × ${b % 10} = ${a * (b - (b % 10))} + ${a * (b % 10)} = <strong>${a * b}</strong>.` }; }
        const b = ri(r, 3, 9), q = ri(r, 21, 140); return { q: `Work out <strong>${b * q} ÷ ${b}</strong>.`, type: "num", answer: q, method: `Bus stop method: ${b * q} ÷ ${b} = <strong>${q}</strong>.<br>Check with the inverse: ${q} × ${b} = ${b * q}.` };
      },
    },
    {
      id: "directed", name: "Negative numbers", grade: 1,
      gen(r) {
        const a = ri(r, -12, 12) || -3, b = ri(r, -12, 12) || 5, op = pick(r, ["+", "−", "×", "÷"]);
        if (op === "+") return { q: `Work out <strong>${a} + ${sgn(b)}</strong>.`, type: "num", answer: a + b, method: `${b < 0 ? `Adding a negative is the same as subtracting: ${a} − ${-b}` : `Start at ${a} and go up ${b}`} = <strong>${a + b}</strong>.` };
        if (op === "−") return { q: `Work out <strong>${a} − ${sgn(b)}</strong>.`, type: "num", answer: a - b, method: `${b < 0 ? `Subtracting a negative is the same as adding: ${a} + ${-b}` : `Start at ${a} and go down ${b}`} = <strong>${a - b}</strong>.` };
        const rule = "Same signs give a positive answer; different signs give a negative answer.";
        if (op === "×") return { q: `Work out <strong>${a} × ${sgn(b)}</strong>.`, type: "num", answer: a * b, method: `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}. ${rule}<br>Answer: <strong>${a * b}</strong>.` };
        const d = b || 2, p = a * d;
        return { q: `Work out <strong>${p} ÷ ${sgn(d)}</strong>.`, type: "num", answer: a, method: `${Math.abs(p)} ÷ ${Math.abs(d)} = ${Math.abs(a)}. ${rule}<br>Answer: <strong>${a}</strong>.` };
      },
    },
    {
      id: "placevalue", name: "Place value", grade: 1,
      gen(r) {
        const digits = [ri(r, 1, 9), ri(r, 0, 9), ri(r, 1, 9), ri(r, 0, 9), ri(r, 1, 9)];
        const point = ri(r, 1, 3), str = digits.slice(0, point).join("") + "." + digits.slice(point).join("");
        let pos; do { pos = ri(r, 0, 4); } while (digits[pos] === 0 || digits.indexOf(digits[pos]) !== pos);
        const value = digits[pos] * 10 ** (point - 1 - pos);
        const names = { 3: "thousands", 2: "hundreds", 1: "tens", 0: "ones", "-1": "tenths", "-2": "hundredths", "-3": "thousandths", "-4": "ten-thousandths" };
        return { q: `What is the value of the digit <strong>${digits[pos]}</strong> in <strong>${str}</strong>?`, type: "num", answer: value, placeholder: "e.g. 0.07",
          method: `The ${digits[pos]} is in the <strong>${names[point - 1 - pos]}</strong> column, so its value is <strong>${nfmt(value)}</strong>.` };
      },
    },
    {
      id: "decplace", name: "Decimal place value and measures", grade: 1,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) {
          const [col, frac, pow] = pick(r, [["tenths", "1/10", "10⁻¹"], ["hundredths", "1/100", "10⁻²"], ["thousandths", "1/1000", "10⁻³"]]), form = pick(r, ["fraction", "power"]);
          const right = form === "fraction" ? frac : pow, all = form === "fraction" ? ["1/10", "1/100", "1/1000", "10"] : ["10⁻¹", "10⁻²", "10⁻³", "10²"];
          return { q: `The <strong>${col}</strong> column is worth what, written as a ${form === "fraction" ? "fraction" : "power of 10"}?`, ...mc(r, right, all.filter((x) => x !== right)),
            method: `Each column to the right of the decimal point is ten times smaller: tenths = 1/10 = 10⁻¹, hundredths = 1/100 = 10⁻², thousandths = 1/1000 = 10⁻³.<br>So ${col} = <strong>${right}</strong>.` };
        }
        if (v === 1) {
          const digits = [ri(r, 1, 9), ri(r, 1, 9), ri(r, 1, 9), ri(r, 1, 9)], n = +(`${digits[0]}.${digits[1]}${digits[2]}${digits[3]}`), k = ri(r, 1, 3), val = digits[k] / 10 ** k;
          return { q: `What is the value of the digit <strong>${digits[k]}</strong> in the ${["", "first", "second", "third"][k]} decimal place of <strong>${n.toFixed(3)}</strong>? Give it as a decimal.`, type: "num", answer: val,
            method: `It's in the ${["", "tenths", "hundredths", "thousandths"][k]} column, so it's worth ${digits[k]} × 1/${10 ** k} = <strong>${nfmt(val)}</strong>.` };
        }
        if (v === 2) {
          const [big, small, f] = pick(r, [["m", "cm", 100], ["kg", "g", 1000], ["km", "m", 1000], ["L", "ml", 1000], ["cm", "mm", 10]]), a = ri(r, 11, 99) / 10, b = Math.round(a * f + pick(r, [-1, 1]) * ri(r, 1, Math.max(1, f / 10)));
          const sign = a * f > b ? ">" : a * f < b ? "<" : "=";
          return { q: `Which sign goes in the box?<br><strong>${nfmt(a)} ${big} &nbsp;☐&nbsp; ${b} ${small}</strong>`, ...mc(r, sign, ["<", ">", "="].filter((x) => x !== sign)),
            method: `Use the same units: ${nfmt(a)} ${big} = ${nfmt(a * f)} ${small}. ${nfmt(a * f)} ${sign} ${b}, so <strong>${sign}</strong>.` };
        }
        const [big, small, f] = pick(r, [["m", "cm", 100], ["kg", "g", 1000], ["km", "m", 1000]]), vals = shuffle(r, [ri(r, 11, 29) / 10, ri(r, 31, 49) / 10]).map((x) => x), list = [[vals[0], big], [Math.round(vals[1] * f), small], [Math.round((vals[0] + 0.05) * f), small]];
        const sorted = list.slice().sort((p, q) => (p[1] === big ? p[0] * f : p[0]) - (q[1] === big ? q[0] * f : q[0])), right = sorted.map((p) => `${nfmt(p[0])} ${p[1]}`).join(", ");
        const wrong = [list.slice().sort((p, q) => p[0] - q[0]).map((p) => `${nfmt(p[0])} ${p[1]}`).join(", "), sorted.slice().reverse().map((p) => `${nfmt(p[0])} ${p[1]}`).join(", "), [sorted[1], sorted[0], sorted[2]].map((p) => `${nfmt(p[0])} ${p[1]}`).join(", ")];
        return { q: `Put these in order, <strong>smallest first</strong>: ${list.map((p) => `${nfmt(p[0])} ${p[1]}`).join(", ")}`, ...mc(r, right, wrong),
          method: `Change them all to ${small}: ${list.map((p) => `${nfmt(p[1] === big ? p[0] * f : p[0])} ${small}`).join(", ")}. Smallest first: <strong>${right}</strong>.` };
      },
    },
    {
      id: "laws", name: "Laws of arithmetic (commutative, associative, distributive)", grade: 1,
      gen(r) {
        const v = ri(r, 0, 4);
        if (v === 0) {
          const a = ri(r, 3, 9), b = ri(r, 12, 89), op = pick(r, ["×", "+"]), right = `${b} ${op} ${a}`;
          return { q: `Which calculation gives the same answer as <strong>${a} ${op} ${b}</strong>?`, ...mc(r, right, [`${b} ${op === "×" ? "÷" : "−"} ${a}`, `${a} ${op === "×" ? "+" : "×"} ${b}`, `${b} − ${a}`]),
            method: `The <strong>commutative law</strong>: you can swap the numbers in an addition or a multiplication and get the same answer. So ${a} ${op} ${b} = <strong>${right}</strong>.<br>It doesn't work for subtraction or division: ${b} − ${a} isn't the same as ${a} − ${b}.` };
        }
        if (v === 1) {
          const [x, y] = pick(r, [[25, 4], [5, 20], [50, 2], [125, 8], [4, 25]]), m = ri(r, 3, 39), ans = x * y * m, order = shuffle(r, [x, y, m]);
          return { q: `Work out <strong>${order.join(" × ")}</strong> without a calculator. Look for an easy pair first.`, type: "num", answer: ans,
            method: `The <strong>associative</strong> and <strong>commutative</strong> laws mean you can multiply in any order. ${x} × ${y} = ${x * y} first, then ${x * y} × ${m} = <strong>${ans}</strong>.` };
        }
        if (v === 2) {
          const a = ri(r, 11, 49) / 10, b = 10 - a, c = ri(r, 11, 59) / 10, ans = +(a + b + c).toFixed(1), order = shuffle(r, [a, c, b]);
          return { q: `Work out <strong>${order.map(nfmt).join(" + ")}</strong> without a calculator. Look for numbers that make a whole number.`, type: "num", answer: ans,
            method: `Add in any order (associative and commutative laws): ${nfmt(a)} + ${nfmt(b)} = 10, then 10 + ${nfmt(c)} = <strong>${nfmt(ans)}</strong>.` };
        }
        if (v === 3) {
          const a = ri(r, 6, 48), [m, near, diff] = pick(r, [[99, 100, -1], [101, 100, 1], [19, 20, -1], [21, 20, 1], [49, 50, -1], [51, 50, 1], [998, 1000, -2]]), ans = a * m;
          return { q: `Work out <strong>${a} × ${m}</strong> without a calculator, using the distributive law.`, type: "num", answer: ans,
            method: `${m} = ${near} ${diff < 0 ? "−" : "+"} ${Math.abs(diff)}, so ${a} × ${m} = ${a} × ${near} ${diff < 0 ? "−" : "+"} ${a} × ${Math.abs(diff)} = ${a * near} ${diff < 0 ? "−" : "+"} ${a * Math.abs(diff)} = <strong>${ans}</strong>.` };
        }
        const a = ri(r, 3, 9), b = ri(r, 2, 9), c = ri(r, 2, 9);
        const [eq, law] = pick(r, [[`${a} × (${b * 10} + ${c}) = ${a} × ${b * 10} + ${a} × ${c}`, "Distributive law"], [`${a} × ${b} = ${b} × ${a}`, "Commutative law"], [`(${a} × ${b}) × ${c} = ${a} × (${b} × ${c})`, "Associative law"], [`${a} + ${b * 10} = ${b * 10} + ${a}`, "Commutative law"], [`(${a} + ${b}) + ${c * 10} = ${a} + (${b} + ${c * 10})`, "Associative law"]]);
        return { q: `Which law does this show?<br><strong>${eq}</strong>`, ...mc(r, law, ["Distributive law", "Commutative law", "Associative law", "None of these"].filter((x) => x !== law).slice(0, 3)),
          method: `<strong>Commutative</strong>: swap the order. <strong>Associative</strong>: change which pair you do first (move the brackets). <strong>Distributive</strong>: multiply each part of a bracket.<br>This is the <strong>${law.toLowerCase()}</strong>.` };
      },
    },
    {
      id: "powersten", name: "Multiplying and dividing with multiples of 10", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) {
          const a = ri(r, 2, 9), b = ri(r, 2, 9), p = ri(r, 1, 3), q = ri(r, 1, 3), A = a * 10 ** p, B = b * 10 ** q, ans = A * B;
          return { q: `Work out <strong>${A.toLocaleString("en-GB")} × ${B.toLocaleString("en-GB")}</strong> without a calculator.`, type: "num", answer: ans,
            method: `${A} = ${a} × ${10 ** p} and ${B} = ${b} × ${10 ** q}. So ${a} × ${b} = ${a * b}, then × ${10 ** p} × ${10 ** q} = ${(10 ** (p + q)).toLocaleString("en-GB")}: <strong>${ans.toLocaleString("en-GB")}</strong>.` };
        }
        if (v === 1) {
          const a = ri(r, 2, 9), b = ri(r, 2, 9), A = a / 10, B = b / pick(r, [10, 100]), ans = +(A * B).toPrecision(6);
          return { q: `Work out <strong>${nfmt(A)} × ${nfmt(B)}</strong> without a calculator.`, type: "num", answer: ans,
            method: `Ignore the decimal points: ${a} × ${b} = ${a * b}. There are ${String(A).split(".")[1].length + String(B).split(".")[1].length} decimal places in the question, so the answer has the same: <strong>${nfmt(ans)}</strong>.` };
        }
        const b = ri(r, 2, 9), k = ri(r, 2, 9), A = +(b * k / 10).toFixed(2), B = +(b / 100).toFixed(2), ans = +(A / B).toPrecision(6);
        return { q: `Work out <strong>${nfmt(A)} ÷ ${nfmt(B)}</strong> without a calculator.`, type: "num", answer: ans,
          method: `Multiply both numbers by 100 so you're dividing by a whole number: ${nfmt(A)} ÷ ${nfmt(B)} = ${nfmt(+(A * 100).toFixed(2))} ÷ ${b} = <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "sensible", name: "Sensible accuracy, estimates and checking", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) {
          const [qq, ans, wrong] = pick(r, [
            ["A room is measured as 4.2 m long. A calculator says its area is 17.6400 m². What's the most sensible way to give the area?", "17.6 m²", ["17.6400 m²", "20 m²", "17.64000 m²"]],
            ["£50 is shared equally between 3 people. The calculator shows 16.66666667. What should you write?", "£16.67", ["£16.66666667", "£16.6", "£17"]],
            ["The average number of goals per match is 2.384615385. What's a sensible answer?", "2.4 goals", ["2.384615385 goals", "2 goals exactly", "3 goals"]],
            ["A builder needs 3.2 bags of cement. How many bags must they buy?", "4", ["3", "3.2", "3.5"]],
            ["A minibus holds 15. How many minibuses are needed for 62 people? (62 ÷ 15 = 4.13…)", "5", ["4", "4.13", "4.1"]]]);
          return { q: qq, ...mc(r, ans, wrong), method: `Give answers to an accuracy that makes sense in the context${/bags|minibus/.test(qq) ? " – here you need a whole number and must round up" : ""}: <strong>${ans}</strong>.` };
        }
        if (v === 1) {
          const a = ri(r, 21, 89), b = ri(r, 21, 89), real = a * b, right = real.toLocaleString("en-GB"), wrong = [(real * 10).toLocaleString("en-GB"), Math.round(real / 10).toLocaleString("en-GB"), (real + 1000).toLocaleString("en-GB")];
          return { q: `Without working it out exactly, which is the right answer to <strong>${a} × ${b}</strong>? Estimate first.`, ...mc(r, right, wrong),
            method: `Estimate: ${Math.round(a / 10) * 10} × ${Math.round(b / 10) * 10} = ${Math.round(a / 10) * 10 * Math.round(b / 10) * 10}. Only <strong>${right}</strong> is close to that.` };
        }
        const a = ri(r, 12, 98) + pick(r, [0.2, 0.3, 0.7, 0.8]), b = ri(r, 2, 9) + pick(r, [0.1, 0.3, 0.7, 0.9]), op = pick(r, ["×", "+"]);
        const ra = Math.round(a), rb = Math.round(b), upA = ra > a, upB = rb > b, ans = upA && upB ? "An overestimate" : !upA && !upB ? "An underestimate" : "You can't tell without working it out";
        return { q: `To estimate <strong>${nfmt(a)} ${op} ${nfmt(b)}</strong>, Kim rounds to ${ra} ${op} ${rb}. Is the estimate an overestimate or an underestimate?`, ...mc(r, ans, ["An overestimate", "An underestimate", "You can't tell without working it out"].filter((x) => x !== ans)),
          method: `${nfmt(a)} was rounded ${upA ? "up" : "down"} and ${nfmt(b)} was rounded ${upB ? "up" : "down"}. ${ans === "You can't tell without working it out" ? "One went up and one went down, so you can't be sure." : `Both went ${upA ? "up" : "down"}, so the answer is <strong>${ans.toLowerCase()}</strong>.`}` };
      },
    },
    {
      id: "bidmas", name: "Order of operations (BIDMAS)", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3), a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 2, 9);
        if (v === 0) return { q: `Work out <strong>${a} + ${b} × ${c}</strong>.`, type: "num", answer: a + b * c, method: `Multiply before adding: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = <strong>${a + b * c}</strong>.` };
        if (v === 1) return { q: `Work out <strong>(${a} + ${b}) × ${c}</strong>.`, type: "num", answer: (a + b) * c, method: `Brackets first: ${a} + ${b} = ${a + b}, then × ${c} = <strong>${(a + b) * c}</strong>.` };
        if (v === 2) { const big = a + b + c; return { q: `Work out <strong>${big * 2} − ${a}²</strong>.`, type: "num", answer: big * 2 - a * a, method: `Indices before subtracting: ${a}² = ${a * a}, then ${big * 2} − ${a * a} = <strong>${big * 2 - a * a}</strong>.` }; }
        return { q: `Work out <strong>${a * c} ÷ ${c} + ${b} × 2</strong>.`, type: "num", answer: a + 2 * b, method: `Divide and multiply first: ${a * c} ÷ ${c} = ${a} and ${b} × 2 = ${2 * b}. Then add: <strong>${a + 2 * b}</strong>.` };
      },
    },
    {
      id: "money", name: "Money problems", grade: 2,
      gen(r) {
        const items = [["a sandwich", ri(r, 185, 395)], ["a drink", ri(r, 85, 189)], ["a cake", ri(r, 120, 260)], ["a magazine", ri(r, 250, 450)]];
        const n = ri(r, 2, 3), pickd = items.slice(0, n), qty = pickd.map(() => ri(r, 1, 3));
        const total = pickd.reduce((s, [, p], i) => s + p * qty[i], 0);
        const paid = total <= 1000 ? 1000 : total <= 2000 ? 2000 : 5000;
        return { q: `${pick(r, ["Ella", "Kai", "Maya", "Josh"])} buys ${pickd.map(([it, p], i) => `${qty[i]} × ${it} at ${money(p / 100)}`).join(", ")}.<br>They pay with a <strong>${money(paid / 100)}</strong> note. How much change do they get?`,
          type: "num", answer: (paid - total) / 100, prefix: "£", cur: "£", tol: 0.005,
          method: `Total: ${pickd.map(([, p], i) => `${qty[i]} × ${money(p / 100)}`).join(" + ")} = ${money(total / 100)}.<br>Change: ${money(paid / 100)} − ${money(total / 100)} = <strong>${money((paid - total) / 100)}</strong>.` };
      },
    },
    {
      id: "rounddp", name: "Rounding to decimal places", grade: 2,
      gen(r) {
        const x = ri(r, 1000, 99999) / 10000 * pick(r, [1, 10]), dp = ri(r, 1, 3);
        const ans = roundDp(x, dp);
        return { q: `Round <strong>${nfmt(x)}</strong> to <strong>${dp} decimal place${dp > 1 ? "s" : ""}</strong>.`, type: "num", answer: ans, show: ans.toFixed(dp),
          method: `Look at the digit in decimal place ${dp + 1}: it is ${String(x.toFixed(6)).split(".")[1][dp]}. ${+String(x.toFixed(6)).split(".")[1][dp] >= 5 ? "5 or more, so round up" : "Less than 5, so round down"}.<br>Answer: <strong>${ans.toFixed(dp)}</strong>.` };
      },
    },
    {
      id: "roundsf", name: "Rounding to significant figures", grade: 3,
      gen(r) {
        const big = r() < 0.5, sf = ri(r, 1, 3);
        const x = big ? ri(r, 1000, 999999) : ri(r, 1001, 9999) / 10 ** ri(r, 5, 7);
        const ans = +roundSf(x, sf).toPrecision(sf);
        return { q: `Round <strong>${nfmt(x)}</strong> to <strong>${sf} significant figure${sf > 1 ? "s" : ""}</strong>.`, type: "num", answer: ans,
          method: `The first significant figure is the first non-zero digit. Count ${sf} significant figure${sf > 1 ? "s" : ""} from there and look at the next digit to decide whether to round up.<br>${big ? "Fill the rest of the places with zeros." : "Don't write zeros after the last significant figure."}<br>Answer: <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "changes", name: "Using one calculation to find another", grade: 3,
      gen(r) {
        const a = ri(r, 12, 89), b = ri(r, 12, 89), p = a * b;
        const sa = pick(r, [1, 10, 100, 0.1]), sb = pick(r, [10, 0.1, 0.01, 1]);
        if (sa === 1 && sb === 1) return this.gen(r);
        const A = +(a * sa).toPrecision(6), B = +(b * sb).toPrecision(6), ans = +(p * sa * sb).toPrecision(8);
        return { q: `You are told that <strong>${a} × ${b} = ${p}</strong>.<br>Use this to work out <strong>${nfmt(A)} × ${nfmt(B)}</strong>.`, type: "num", answer: ans,
          method: `${nfmt(A)} is ${a} × ${nfmt(sa)} and ${nfmt(B)} is ${b} × ${nfmt(sb)}.<br>So the answer is ${p} × ${nfmt(sa)} × ${nfmt(sb)} = <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "calculator", name: "Using a calculator", grade: 3,
      gen(r) {
        const a = ri(r, 105, 499) / 10, b = ri(r, 12, 79) / 10, c = ri(r, 21, 95) / 10;
        const val = (a + b * b) / Math.sqrt(c), ans = roundDp(val, 2);
        return { q: `Use a calculator to work out<br><strong>(${a} + ${b}²) ÷ √${c}</strong><br>Give your answer to 2 decimal places.`, type: "num", answer: ans, tol: 0.006, show: ans.toFixed(2),
          method: `Top: ${a} + ${b}² = ${a} + ${round2(b * b)} = ${round2(a + b * b)}.<br>Bottom: √${c} = ${Math.sqrt(c).toFixed(5)}…<br>Divide: ${val.toFixed(5)}… = <strong>${ans.toFixed(2)}</strong>. Use brackets on your calculator!` };
      },
    },
    {
      id: "estimate", name: "Estimating", grade: 4,
      gen(r) {
        const a = ri(r, 11, 99) / pick(r, [1, 10]), b = ri(r, 11, 99) / pick(r, [1, 10]), c = ri(r, 11, 99) / pick(r, [10, 100]);
        const A = sf1(a), B = sf1(b), C = sf1(c), ans = +(A * B / C).toPrecision(8);
        return { q: `By rounding each number to 1 significant figure, <strong>estimate</strong><br><strong>(${nfmt(a)} × ${nfmt(b)}) ÷ ${nfmt(c)}</strong>.`, type: "num", answer: ans,
          method: `Round each number to 1 s.f.: ${nfmt(a)} ≈ ${nfmt(A)}, ${nfmt(b)} ≈ ${nfmt(B)}, ${nfmt(c)} ≈ ${nfmt(C)}.<br>${nfmt(A)} × ${nfmt(B)} = ${nfmt(A * B)}, then ÷ ${nfmt(C)} = <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "truncate", name: "Truncating", grade: 4,
      gen(r) {
        const v = ri(r, 0, 3);
        const tr = (x, dp) => Math.floor(x * 10 ** dp + 1e-9) / 10 ** dp, rd = (x, dp) => Math.round(x * 10 ** dp) / 10 ** dp;
        if (v === 0) {
          const dp = pick(r, [0, 1, 2]), x = +(ri(r, 1000, 99999) / 1000).toFixed(3), t = tr(x, dp), what = dp ? `${dp} decimal place${dp > 1 ? "s" : ""}` : "a whole number";
          return { q: `Truncate <strong>${nfmt(x)}</strong> to ${what}.`, type: "num", answer: t,
            method: `Truncating means chopping off the digits after ${dp ? `the ${dp === 1 ? "1st" : "2nd"} decimal place` : "the decimal point"}, with no rounding up.<br>${nfmt(x)} → <strong>${dp ? t.toFixed(dp) : t}</strong>.` };
        }
        if (v === 1) {
          let x, dp; do { dp = pick(r, [0, 1]); x = +(ri(r, 1000, 99999) / 1000).toFixed(3); } while (tr(x, dp) === rd(x, dp));
          const t = tr(x, dp), rr = rd(x, dp), f = (y) => (dp ? y.toFixed(dp) : String(y)), what = dp ? "1 decimal place" : "a whole number";
          const ans = `Truncated: ${f(t)}, rounded: ${f(rr)}`;
          return { q: `<strong>${nfmt(x)}</strong> is truncated to ${what}, and also rounded to ${what}. Which is right?`, ...mc(r, ans, [`Truncated: ${f(rr)}, rounded: ${f(t)}`, `Truncated: ${f(t)}, rounded: ${f(t)}`, `Truncated: ${f(rr)}, rounded: ${f(rr)}`]),
            method: `Truncating chops the extra digits off: ${f(t)}. Rounding looks at the next digit, which is 5 or more, so it rounds up: ${f(rr)}.<br>Answer: <strong>${ans}</strong>.` };
        }
        if (v === 2) {
          const n = ri(r, 3, 60), vn = pick(r, ["x", "y", "m"]);
          return { q: `A number <strong>${vn}</strong> is truncated to a whole number. The result is <strong>${n}</strong>.<br>Write down the error interval for ${vn}.`, type: "ineq", ineq: `${n} ≤ ${vn} < ${n + 1}`, keys: ["≤", "<"], placeholder: `e.g. 4 ≤ ${vn} < 5`,
            method: `Truncating only ever chops digits off, so ${vn} could be ${n} itself or anything up to (but not including) ${n + 1}.<br>Answer: <strong>${n} ≤ ${vn} < ${n + 1}</strong>.<br>Compare rounding: then it would be ${n - 0.5} ≤ ${vn} < ${n + 0.5}.` };
        }
        const t = ri(r, 10, 99) / 10, hi = +(t + 0.1).toFixed(1), lo = +(t - 0.05).toFixed(2);
        return { q: `A length <strong>L cm</strong> is truncated to 1 decimal place, giving <strong>${t.toFixed(1)} cm</strong>. Which is the error interval for L?`, ...mc(r, `${t.toFixed(1)} ≤ L < ${hi.toFixed(1)}`, [`${lo} ≤ L < ${(t + 0.05).toFixed(2)}`, `${t.toFixed(1)} < L ≤ ${hi.toFixed(1)}`, `${(t - 0.1).toFixed(1)} < L ≤ ${t.toFixed(1)}`]),
          method: `After truncating to 1 dp, L is at least ${t.toFixed(1)} and less than ${hi.toFixed(1)}: <strong>${t.toFixed(1)} ≤ L < ${hi.toFixed(1)}</strong>.<br>(${lo} ≤ L < ${(t + 0.05).toFixed(2)} would be the interval for rounding.)` };
      },
    },
    {
      id: "roundingerror", name: "Rounding errors in calculations", grade: 4,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) {
          const n = pick(r, [2, 3, 5, 6, 7, 8, 10, 11]), rt = Math.round(Math.sqrt(n) * 10) / 10, sq = +(rt * rt).toFixed(2), err = +Math.abs(sq - n).toFixed(2);
          return { q: `A square has an area of <strong>${n} cm²</strong>, so its side is √${n} cm. Ali rounds √${n} to ${rt} and then squares it to get back to the area. By how much is Ali's area wrong?`, type: "num", answer: err, suffix: "cm²",
            method: `${rt}² = ${sq}, but the real area is ${n}. The rounding error is ${sq} − ${n} = <strong>${nfmt(Math.abs(sq - n) < 1e-9 ? 0 : err)} cm²</strong>${sq < n ? " (too small)" : " (too big)"}.<br>Keep the full value in your calculator until the end.` };
        }
        if (v === 1) {
          const p = ri(r, 1201, 1999) / 1000, rp = Math.round(p * 100) / 100, n = pick(r, [1000, 2000, 5000, 10000]), err = Math.round(Math.abs(rp - p) * n * 100) / 100;
          if (err === 0) return this.gen(r);
          return { q: `A factory works out the cost of one part as <strong>£${p.toFixed(3)}</strong>, but rounds it to £${rp.toFixed(2)} before multiplying by <strong>${n.toLocaleString("en-GB")}</strong> parts. How far out is the total?`, type: "num", answer: err, prefix: "£", cur: "£", tol: 0.005,
            method: `The rounding error on one part is £${rp.toFixed(2)} − £${p.toFixed(3)} = £${Math.abs(rp - p).toFixed(3)}.<br>Multiplied by ${n.toLocaleString("en-GB")}: ${Math.abs(rp - p).toFixed(3)} × ${n} = <strong>£${err.toFixed(2)}</strong>. A tiny rounding error grows when you multiply.` };
        }
        const [qq, ans, wrong] = pick(r, [
          ["Why should you avoid rounding in the middle of a calculation?", "Rounding errors can grow in the later steps", ["Calculators can't use long decimals", "It always makes the answer too big", "Rounded numbers are harder to type"]],
          ["You need to work out 3.14159² × 1000. Which way gives the most accurate answer?", "Use the full value until the end, then round", ["Round 3.14159 to 3.1 first", "Round 3.14159 to 3 first", "Round 1000 to 1 significant figure"]],
          ["A length is rounded to 2.5 cm and then multiplied by 400. Why might the answer be wrong by up to 20 cm?", "The 0.05 cm rounding error is also multiplied by 400", ["400 is not exact", "2.5 should be written as 5/2", "Lengths can't be multiplied"]]]);
        return { q: qq, ...mc(r, ans, wrong), method: `Each rounding adds a small error, and later steps (especially multiplying or powers) make it bigger. <strong>${ans}</strong>.` };
      },
    },
    {
      id: "bounds", name: "Upper and lower bounds", grade: 4,
      gen(r) {
        const [unit, acc, what] = pick(r, [["cm", 1, "the nearest cm"], ["kg", 0.1, "1 decimal place"], ["m", 10, "the nearest 10 m"], ["g", 5, "the nearest 5 g"], ["seconds", 0.1, "the nearest tenth of a second"]]);
        const v = +(ri(r, 3, 90) * acc).toPrecision(6), half = acc / 2, upper = r() < 0.5;
        const ans = +(upper ? v + half : v - half).toPrecision(8);
        return { q: `A measurement is <strong>${nfmt(v)} ${unit}</strong>, correct to ${what}.<br>What is the <strong>${upper ? "upper" : "lower"} bound</strong>?`, type: "num", answer: ans, suffix: unit,
          method: `Half of ${nfmt(acc)} ${unit} is ${nfmt(half)}. ${upper ? "Add" : "Subtract"} it: ${nfmt(v)} ${upper ? "+" : "−"} ${nfmt(half)} = <strong>${nfmt(ans)} ${unit}</strong>.` };
      },
    },
    {
      id: "errorint", name: "Error intervals", grade: 5,
      gen(r) {
        const vname = pick(r, ["x", "l", "m", "t"]);
        if (r() < 0.75) {
          const [acc, what] = pick(r, [[1, "the nearest whole number"], [0.1, "1 decimal place"], [10, "the nearest 10"], [0.01, "2 decimal places"]]);
          const v = +(ri(r, 3, 95) * acc).toPrecision(6), lo = +(v - acc / 2).toPrecision(8), hi = +(v + acc / 2).toPrecision(8);
          return { q: `A number <strong>${vname}</strong> is rounded to ${what}. The result is <strong>${nfmt(v)}</strong>.<br>Write down the error interval for ${vname}.`, type: "ineq", ineq: `${lo} ≤ ${vname} < ${hi}`, keys: ["≤", "<", "−"], placeholder: `e.g. 4.5 ≤ ${vname} < 5.5`,
            method: `Lower bound: ${nfmt(v)} − ${nfmt(acc / 2)} = ${nfmt(lo)} (included, so ≤).<br>Upper bound: ${nfmt(v)} + ${nfmt(acc / 2)} = ${nfmt(hi)} (would round up, so <).<br>Answer: <strong>${nfmt(lo)} ≤ ${vname} < ${nfmt(hi)}</strong>.` };
        }
        const v = ri(r, 20, 90) / 10;
        return { q: `A number <strong>${vname}</strong> is <strong>truncated</strong> to 1 decimal place. The result is <strong>${nfmt(v)}</strong>.<br>Write down the error interval for ${vname}.`, type: "ineq", ineq: `${v} ≤ ${vname} < ${+(v + 0.1).toFixed(1)}`, keys: ["≤", "<"], placeholder: `e.g. 4.5 ≤ ${vname} < 5.5`,
          method: `Truncating chops off the digits, so any number from ${nfmt(v)} up to (but not including) ${nfmt(v + 0.1)} becomes ${nfmt(v)}.<br>Answer: <strong>${nfmt(v)} ≤ ${vname} < ${nfmt(v + 0.1)}</strong>.` };
      },
    },
    {
      id: "boundscalc", name: "Bounds in calculations", grade: 6,
      gen(r) {
        const a = ri(r, 30, 90), b = ri(r, 5, 25), v = ri(r, 0, 3);
        const [aL, aU, bL, bU] = [a - 0.5, a + 0.5, b - 0.5, b + 0.5];
        const intro = `a = ${a} and b = ${b}, both correct to the nearest whole number.<br>`;
        const bnds = `Bounds: ${aL} ≤ a < ${aU} and ${bL} ≤ b < ${bU}.<br>`;
        if (v === 0) return { q: intro + `Work out the <strong>upper bound of a + b</strong>.`, type: "num", answer: aU + bU, method: bnds + `Biggest + biggest: ${aU} + ${bU} = <strong>${aU + bU}</strong>.` };
        if (v === 1) return { q: intro + `Work out the <strong>lower bound of a − b</strong>.`, type: "num", answer: aL - bU, method: bnds + `Smallest a minus biggest b: ${aL} − ${bU} = <strong>${aL - bU}</strong>.` };
        if (v === 2) { const ans = round2(aU / bL); return { q: intro + `Work out the <strong>upper bound of a ÷ b</strong>. Give your answer to 2 decimal places.`, type: "num", answer: ans, tol: 0.006, show: ans.toFixed(2), method: bnds + `Biggest a divided by smallest b: ${aU} ÷ ${bL} = ${(aU / bL).toFixed(4)}… = <strong>${ans.toFixed(2)}</strong>.` }; }
        return { q: intro + `Work out the <strong>lower bound of a × b</strong>.`, type: "num", answer: aL * bL, method: bnds + `Smallest × smallest: ${aL} × ${bL} = <strong>${nfmt(aL * bL)}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "calculations-and-accuracy", title: "Calculations and accuracy", strand: "Number",
    intro: "The four operations, negative numbers, BIDMAS, rounding, estimating and bounds.",
    skills,
  };
})();
