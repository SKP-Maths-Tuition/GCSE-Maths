/* Integers, powers and roots – question makers (see ratio-and-proportion/questions.js for the format). */
(function () {
  "use strict";
  const { ri, pick, gcd, lcm, fmt, nfmt, mc, shuffle } = window.Practice.util;
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const isPrime = (n) => PRIMES.includes(n);
  const SUP = (n) => String(n).replace(/-/g, "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const factorise = (n) => { const f = {}; for (let p = 2; n > 1; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } return f; };
  const pfShow = (f) => Object.entries(f).map(([p, e]) => (e > 1 ? p + SUP(e) : p)).join(" × ");
  const pfExpr = (f) => Object.entries(f).map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join("*");
  const factors = (n) => { const a = []; for (let k = 1; k <= n; k++) if (n % k === 0) a.push(k); return a; };
  const std = (m, e) => `${fmt(m)} × 10${SUP(e)}`;

  const skills = [
    {
      id: "fmp", name: "Factors, multiples and primes", grade: 1, tiers: "F",
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) {
          const n = pick(r, [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48]);
          const f = factors(n);
          return { q: `List <strong>all the factors of ${n}</strong>.`, type: "list", answer: f, placeholder: "e.g. 1, 2, 3",
            method: `Find factor pairs that multiply to ${n}: ${f.slice(0, Math.ceil(f.length / 2)).map((a) => `${a} × ${n / a}`).join(", ")}.<br>Factors: <strong>${f.join(", ")}</strong>.` };
        }
        if (v === 1) {
          const p = pick(r, PRIMES.filter((x) => x > 10));
          const wrong = shuffle(r, [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91]).slice(0, 3);
          return { q: `Which of these numbers is <strong>prime</strong>?`, ...mc(r, String(p), wrong.map(String)),
            method: `A prime number has exactly two factors: 1 and itself.<br>${wrong.map((w) => `${w} = ${Object.entries(factorise(w)).map(([a, e]) => (a + "×").repeat(e)).join("").slice(0, -1)}`).join(", ")}, so they are not prime.<br><strong>${p}</strong> only divides by 1 and ${p}.` };
        }
        const k = ri(r, 4, 12), lo = ri(r, 30, 80);
        const ans = Math.ceil((lo + 1) / k) * k;
        return { q: `What is the <strong>first multiple of ${k}</strong> that is greater than ${lo}?`, type: "num", answer: ans,
          method: `Multiples of ${k} go up in ${k}s: … ${ans - k}, <strong>${ans}</strong>, ${ans + k} …<br>${ans - k} is not greater than ${lo}, so the answer is <strong>${ans}</strong>.` };
      },
    },
    {
      id: "multreason", name: "Multiples, divisibility and index notation", grade: 1,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) {
          const d = pick(r, [2, 3, 4, 5, 6, 9, 10]), yes = r() < 0.5; let n; do n = ri(r, 100, 999); while ((n % d === 0) !== yes);
          const rule = { 2: "it's even (ends in 0, 2, 4, 6 or 8)", 3: `its digits add up to a multiple of 3 (${String(n).split("").join(" + ")} = ${String(n).split("").reduce((a, b) => a + +b, 0)})`, 4: `its last two digits (${n % 100}) make a multiple of 4`, 5: "it ends in 0 or 5", 6: "it's even and its digits add up to a multiple of 3", 9: `its digits add up to a multiple of 9 (${String(n).split("").reduce((a, b) => a + +b, 0)})`, 10: "it ends in 0" }[d];
          return { q: `Is <strong>${n}</strong> a multiple of <strong>${d}</strong>?`, ...mc(r, yes ? "Yes" : "No", [yes ? "No" : "Yes"]),
            method: `A number is a multiple of ${d} if ${rule.replace(/ \(.*\)$/, "")}. ${n} ÷ ${d} = ${nfmt(+(n / d).toFixed(3))}${yes ? ", a whole number" : ", not a whole number"}, so <strong>${yes ? "yes" : "no"}</strong>.` };
        }
        if (v === 1) {
          const b = ri(r, 2, 5), e = ri(r, 3, 6), sup = "⁰¹²³⁴⁵⁶⁷⁸⁹"[e];
          return { q: `Write <strong>${Array(e).fill(b).join(" × ")}</strong> using index notation, then work out its value.`, type: "num", answer: b ** e,
            method: `${b} is multiplied by itself ${e} times: ${b}${sup} = <strong>${b ** e}</strong>.` };
        }
        if (v === 2) {
          const e = ri(r, 3, 5); let b; do b = ri(r, 2, 6); while (b === e);
          const sup = "⁰¹²³⁴⁵⁶⁷⁸⁹"[e], right = Array(e).fill(b).join(" × ");
          return { q: `What does <strong>${b}${sup}</strong> mean?`, ...mc(r, right, [`${b} × ${e}`, Array(b).fill(e).join(" × "), Array(e).fill(b).join(" + ")]),
            method: `The small number (the index or power) says how many ${b}s are multiplied together: ${b}${sup} = <strong>${right}</strong> = ${b ** e}. It is not ${b} × ${e} = ${b * e}.` };
        }
        const n = pick(r, [12, 18, 20, 24, 28, 30, 36]), ms = [n, 2 * n, 3 * n], wrongs = [n + 2, n * 2 + 1, n / 2 + 1].map(String);
        return { q: `Which of these is <strong>not</strong> a multiple of ${n}?`, ...mc(r, wrongs[0], ms.map(String)),
          method: `Multiples of ${n} are ${n}, ${2 * n}, ${3 * n}, … (the ${n} times table). <strong>${wrongs[0]}</strong> isn't in it: ${wrongs[0]} ÷ ${n} isn't a whole number.` };
      },
    },
    {
      id: "primefactors", name: "Products of prime factors", grade: 1, tiers: "FH",
      gen(r) {
        let n, f;
        do { n = pick(r, [2, 2, 2, 3, 3, 5, 7]) * pick(r, [2, 3, 5]) * pick(r, [2, 3, 5, 7, 2]) * pick(r, [1, 2, 3, 5, 2]); f = factorise(n); } while (n < 24 || n > 600 || Object.keys(f).length < 2);
        return { q: `Write <strong>${n}</strong> as a product of its prime factors. Use powers where you can.`, type: "expr", expr: pfExpr(f), show: pfShow(f), form: "primes", placeholder: "e.g. 2³ × 3 × 5", keys: ["×", "²", "³", "^"],
          method: `Keep dividing by primes (a factor tree works too): ${n} → ${Object.entries(f).map(([p, e]) => Array(e).fill(p).join(" × ")).join(" × ")}.<br>With powers: <strong>${pfShow(f)}</strong>.` };
      },
    },
    {
      id: "squares", name: "Squares, cubes and roots", grade: 1, tiers: "F",
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) { const n = ri(r, 2, 15); return { q: `Work out <strong>√${n * n}</strong>.`, type: "num", answer: n, method: `${n} × ${n} = ${n * n}, so √${n * n} = <strong>${n}</strong>.` }; }
        if (v === 1) { const n = ri(r, 2, 6); return { q: `Work out <strong>${n}³</strong>.`, type: "num", answer: n ** 3, method: `${n}³ = ${n} × ${n} × ${n} = <strong>${n ** 3}</strong>.` }; }
        if (v === 2) { const n = ri(r, 2, 6); return { q: `Work out <strong>∛${n ** 3}</strong>.`, type: "num", answer: n, method: `${n} × ${n} × ${n} = ${n ** 3}, so the cube root is <strong>${n}</strong>.` }; }
        const n = ri(r, 11, 15);
        return { q: `Work out <strong>${n}²</strong>.`, type: "num", answer: n * n, method: `${n}² = ${n} × ${n} = <strong>${n * n}</strong>.` };
      },
    },
    {
      id: "numforms", name: "Writing a number in different forms", grade: 3,
      gen(r) {
        const n = pick(r, [ri(r, 11, 99), ri(r, 101, 999)]), F = [[10, "10"], [100, "100"], [0.1, "0.1"], [0.01, "0.01"], [0.1, "1/10"], [1000, "1000"], [0.001, "0.001"]];
        const [k, ks] = pick(r, F), other = n / k, os = nfmt(+other.toPrecision(12)), askOther = r() < 0.6;
        return askOther ? { q: `Fill in the missing number:<br><strong>${n} = ? × ${ks}</strong>`, type: "num", answer: +other.toPrecision(12),
            method: `? = ${n} ÷ ${ks}${k < 1 ? ` (dividing by ${ks} is the same as multiplying by ${nfmt(1 / k)})` : ""} = <strong>${os}</strong>.<br>Check: ${os} × ${ks} = ${n}.` }
          : { q: `Fill in the missing number:<br><strong>${n} = ${os} × ?</strong>`, type: "num", answer: k, keys: ["/", "."],
            method: `${os} needs to be multiplied by ${ks} to make ${n}: <strong>${nfmt(k)}</strong>${ks === "1/10" ? " (or 1/10)" : ""}.<br>The same number can be written in lots of ways, e.g. ${n} = ${nfmt(n / 10)} × 10 = ${nfmt(n * 10)} × 0.1 = ${nfmt(n * 100)} × 0.01.` };
      },
    },
    {
      id: "hcflcm", name: "HCF and LCM", grade: 2, tiers: "FH",
      gen(r) {
        let a, b; do { const g = ri(r, 2, 12); a = g * ri(r, 2, 9); b = g * ri(r, 2, 9); } while (a === b || a > 120 || b > 120);
        const H = gcd(a, b), L = lcm(a, b);
        if (r() < 0.5) return { q: `Find the <strong>highest common factor (HCF)</strong> of ${a} and ${b}.`, type: "num", answer: H,
          method: `Prime factors: ${a} = ${pfShow(factorise(a))}, ${b} = ${pfShow(factorise(b))}.<br>Multiply the primes they share: HCF = <strong>${H}</strong>.` };
        return { q: `Find the <strong>lowest common multiple (LCM)</strong> of ${a} and ${b}.`, type: "num", answer: L,
          method: `List multiples of ${Math.max(a, b)} until one divides by ${Math.min(a, b)}: ${[1, 2, 3, 4, 5, 6].map((k) => k * Math.max(a, b)).filter((x) => x <= L).join(", ")}.<br>LCM = <strong>${L}</strong>. (Or: ${a} × ${b} ÷ HCF ${H} = ${L}.)` };
      },
    },
    {
      id: "indexlaws", name: "Index laws (multiply and divide)", grade: 3, tiers: "FH",
      gen(r) {
        const v = pick(r, ["a", "x", "y", "m", "p"]), m = ri(r, 2, 9), n = ri(r, 2, 8);
        if (r() < 0.5) return { q: `Simplify <strong>${v}${SUP(m)} × ${v}${SUP(n)}</strong>.`, type: "expr", expr: `${v}^${m + n}`, show: v + SUP(m + n), form: "power", keys: ["^"], placeholder: `e.g. ${v}^5`,
          method: `When you multiply powers of the same base, <strong>add</strong> the indices: ${m} + ${n} = ${m + n}.<br>Answer: <strong>${v}${SUP(m + n)}</strong>.` };
        const big = m + n + ri(r, 1, 4);
        return { q: `Simplify <strong>${v}${SUP(big)} ÷ ${v}${SUP(n)}</strong>.`, type: "expr", expr: `${v}^${big - n}`, show: v + SUP(big - n), form: "power", keys: ["^"], placeholder: `e.g. ${v}^5`,
          method: `When you divide powers of the same base, <strong>subtract</strong> the indices: ${big} − ${n} = ${big - n}.<br>Answer: <strong>${v}${SUP(big - n)}</strong>.` };
      },
    },
    {
      id: "reciprocal", name: "Reciprocals", grade: 3, tiers: "FH",
      gen(r) {
        if (r() < 0.4) { const n = ri(r, 2, 12); return { q: `Write down the <strong>reciprocal of ${n}</strong>.`, type: "frac", answer: [1, n], method: `The reciprocal is 1 divided by the number: <strong>1/${n}</strong>.` }; }
        let a, b; do { a = ri(r, 1, 9); b = ri(r, 2, 11); } while (gcd(a, b) !== 1 || a === b);
        return { q: `Write down the <strong>reciprocal of ${a}/${b}</strong>.`, type: "frac", answer: [b, a], method: `Flip the fraction upside down: the reciprocal of ${a}/${b} is <strong>${b}/${a}</strong>.<br>Check: ${a}/${b} × ${b}/${a} = 1.` };
      },
    },
    {
      id: "negindices", name: "Powers of powers and negative indices", grade: 4, tiers: "FH",
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const x = pick(r, ["a", "x", "y", "t"]), m = ri(r, 2, 6), n = ri(r, 2, 5);
          return { q: `Simplify <strong>(${x}${SUP(m)})${SUP(n)}</strong>.`, type: "expr", expr: `${x}^${m * n}`, show: x + SUP(m * n), form: "power", keys: ["^"], placeholder: `e.g. ${x}^5`,
            method: `A power of a power: <strong>multiply</strong> the indices. ${m} × ${n} = ${m * n}.<br>Answer: <strong>${x}${SUP(m * n)}</strong>.` }; }
        const b = pick(r, [2, 3, 4, 5, 10]), e = b === 2 ? ri(r, 1, 5) : b === 10 ? ri(r, 1, 3) : ri(r, 1, 3);
        if (v === 1) return { q: `Write <strong>${b}${SUP(-e)}</strong> as a fraction.`, type: "frac", answer: [1, b ** e],
          method: `A negative index means "one over": ${b}${SUP(-e)} = 1/${b}${SUP(e)} = <strong>1/${b ** e}</strong>.` };
        return { q: `What is the value of <strong>${b}⁰</strong>?`, type: "num", answer: 1, method: `Any number (except 0) to the power 0 is <strong>1</strong>. For example ${b}³ ÷ ${b}³ = ${b}⁰ = 1.` };
      },
    },
    {
      id: "stdform", name: "Converting to and from standard form", grade: 4, tiers: "FH",
      gen(r) {
        const m = ri(r, 11, 99) / 10, big = r() < 0.5, e = big ? ri(r, 3, 8) : -ri(r, 2, 6);
        const val = +(m * 10 ** e).toPrecision(6);
        const ord = big ? val.toLocaleString("en-GB", { useGrouping: false }) : val.toFixed(-e + 1);
        if (r() < 0.5) return { q: `Write <strong>${ord}</strong> in standard form.`, type: "num", form: "std", answer: val, show: std(m, e),
          method: `Move the decimal point so the number is between 1 and 10: ${fmt(m)}.<br>It moved ${Math.abs(e)} place${Math.abs(e) > 1 ? "s" : ""} ${big ? "left, so the power is positive" : "right, so the power is negative"}: <strong>${std(m, e)}</strong>.` };
        return { q: `Write <strong>${std(m, e)}</strong> as an ordinary number.`, type: "num", answer: val, show: ord,
          method: `${big ? `Multiply by 10${SUP(e)}: move the decimal point ${e} places to the right.` : `10${SUP(e)} means divide by 10 ${-e} times: move the decimal point ${-e} places to the left.`}<br>Answer: <strong>${ord}</strong>.` };
      },
    },
    {
      id: "fracindices", name: "Fractional indices", grade: 5, tiers: "FH",
      gen(r) {
        const [base, root] = pick(r, [[4, 2], [9, 2], [16, 2], [25, 2], [36, 2], [49, 2], [64, 2], [100, 2], [8, 3], [27, 3], [64, 3], [125, 3], [1000, 3], [16, 4], [81, 4], [32, 5]]);
        const rt = Math.round(base ** (1 / root));
        const v = ri(r, 0, 2);
        if (v === 0) return { q: `Work out <strong>${base}</strong> to the power <strong>1/${root}</strong>.`, type: "num", answer: rt,
          method: `A power of 1/${root} means the ${root === 2 ? "square" : root === 3 ? "cube" : root + "th"} root: ${rt}${SUP(root)} = ${base}, so the answer is <strong>${rt}</strong>.` };
        const p = ri(r, 2, 3);
        if (v === 1) return { q: `Work out <strong>${base}</strong> to the power <strong>${p}/${root}</strong>.`, type: "num", answer: rt ** p,
          method: `Do the root first, then the power: the ${root === 2 ? "square" : root === 3 ? "cube" : root + "th"} root of ${base} is ${rt}, then ${rt}${SUP(p)} = <strong>${rt ** p}</strong>.` };
        return { q: `Work out <strong>${base}</strong> to the power <strong>−${p}/${root}</strong>. Give your answer as a fraction.`, type: "frac", answer: [1, rt ** p],
          method: `Negative means "one over": 1 ÷ ${base}^(${p}/${root}).<br>Root: ${rt}. Power: ${rt}${SUP(p)} = ${rt ** p}. Answer: <strong>1/${rt ** p}</strong>.` };
      },
    },
    {
      id: "stdcalc", name: "Calculating with standard form", grade: 5, tiers: "FH",
      gen(r) {
        const a = ri(r, 2, 9), b = ri(r, 2, 9), m = ri(r, 2, 8), n = ri(r, -6, 7);
        const mult = r() < 0.5, P = a * b, qm = P >= 10 ? P / 10 : P, qe = P >= 10 ? m + 1 : m;
        let val, work;
        if (mult) { val = P * 10 ** (m + n); work = `Multiply the numbers: ${a} × ${b} = ${P}. Add the powers: 10${SUP(m)} × 10${SUP(n)} = 10${SUP(m + n)}.<br>${P} × 10${SUP(m + n)}${P >= 10 ? ` = ${fmt(P / 10)} × 10${SUP(m + n + 1)}` : ""}.`; }
        else { val = a * 10 ** (m - n); work = `Divide the numbers: ${fmt(qm)} ÷ ${b} = ${fmt(qm / b)}. Subtract the powers: 10${SUP(qe)} ÷ 10${SUP(n)} = 10${SUP(qe - n)}.`; }
        val = +val.toPrecision(8);
        const e = Math.floor(Math.log10(val) + 1e-9), mm = +(val / 10 ** e).toPrecision(8);
        const q = mult ? `Work out <strong>(${a} × 10${SUP(m)}) × (${b} × 10${SUP(n)})</strong>.` : `Work out <strong>(${std(qm, qe)}) ÷ (${b} × 10${SUP(n)})</strong>.`;
        return { q: q + `<br>Give your answer in standard form.`, type: "num", form: "std", answer: val, show: std(mm, e), method: `${work}<br>In standard form: <strong>${std(mm, e)}</strong>.` };
      },
    },
    {
      id: "estpower", name: "Estimating powers and roots", grade: 6, tiers: "H",
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0 || v === 2) {
          const cube = v === 2, p = cube ? 3 : 2, a = ri(r, cube ? 2 : 3, cube ? 6 : 12), n = ri(r, a ** p + 1, (a + 1) ** p - 1), sym = cube ? "∛" : "√";
          const c = `${a} and ${a + 1}`;
          return { q: `<strong>${sym}${n}</strong> lies between which two whole numbers?`, ...mc(r, c, [`${a - 1} and ${a}`, `${a + 1} and ${a + 2}`, `${Math.floor(n / (cube ? 3 : 2))} and ${Math.floor(n / (cube ? 3 : 2)) + 1}`]),
            method: `${a}${cube ? "³" : "²"} = ${a ** p} and ${a + 1}${cube ? "³" : "²"} = ${(a + 1) ** p}. ${n} is between them, so ${sym}${n} is between <strong>${c}</strong>.` };
        }
        if (v === 1) {
          const a = ri(r, 3, 11), n = ri(r, a * a + 1, (a + 1) * (a + 1) - 1), val = Math.sqrt(n), ans = Math.round(val * 10) / 10;
          return { q: `Without a calculator, estimate <strong>√${n}</strong> to 1 decimal place.`, type: "num", answer: ans, tol: 0.15,
            method: `${a}² = ${a * a} and ${a + 1}² = ${(a + 1) * (a + 1)}. ${n} is ${n - a * a} of the ${2 * a + 1} steps from ${a * a} to ${(a + 1) * (a + 1)}, so √${n} ≈ ${a} + ${n - a * a}/${2 * a + 1} ≈ <strong>${ans}</strong> (anything from ${(ans - 0.1).toFixed(1)} to ${(ans + 0.1).toFixed(1)} is a good estimate).` };
        }
        const [b, k] = pick(r, [[3, 3], [2, 4], [2, 5], [4, 3], [5, 3], [3, 4], [10, 3], [6, 2], [9, 2], [20, 2], [2, 6]]);
        const x = +(b + pick(r, [-1, 1]) * pick(r, [0.1, 0.2, 0.03, 0.05, 0.08]) * (b >= 10 ? 4 : 1)).toFixed(2), ans = b ** k;
        return { q: `Estimate the value of <strong>${x}${["", "", "²", "³", "⁴", "⁵", "⁶"][k]}</strong> by rounding first.`, type: "num", answer: ans,
          method: `Round ${x} to ${b}: ${b}${["", "", "²", "³", "⁴", "⁵", "⁶"][k]} = <strong>${ans}</strong>.` };
      },
    },
    {
      id: "surds", name: "Simplifying surds", grade: 6, tiers: "H",
      gen(r) {
        const k = pick(r, [2, 3, 4, 5, 6, 10]), s = pick(r, [2, 3, 5, 6, 7]);
        if (r() < 0.6) return { q: `Simplify <strong>√${k * k * s}</strong>. Write it in the form a√b.`, type: "expr", expr: `${k}*sqrt(${s})`, show: `${k}√${s}`, form: "surd", keys: ["√"],
          method: `Find the biggest square number that divides ${k * k * s}: ${k * k}.<br>√${k * k * s} = √${k * k} × √${s} = <strong>${k}√${s}</strong>.` };
        let a, b; do { a = pick(r, [2, 3, 5, 6]); b = a * pick(r, [2, 3, 5, 6, 8]); } while (Number.isInteger(Math.sqrt(b)) || Number.isInteger(Math.sqrt(a * b)));
        const prod = a * b; let out = 1, inner = prod; for (let d = 10; d >= 2; d--) if (inner % (d * d) === 0) { out *= d; inner /= d * d; }
        return { q: `Simplify <strong>√${a} × √${b}</strong>.`, type: "expr", expr: inner === 1 ? String(out) : `${out}*sqrt(${inner})`, show: inner === 1 ? String(out) : `${out}√${inner}`, form: "surd", keys: ["√"],
          method: `√${a} × √${b} = √${prod}${inner === 1 ? ` = <strong>${out}</strong>` : ` = √${out * out} × √${inner} = <strong>${out}√${inner}</strong>`}.` };
      },
    },
    {
      id: "surdexpand", name: "Expanding surds and rationalising", grade: 7, tiers: "H",
      gen(r) {
        const s = pick(r, [2, 3, 5, 7]);
        if (r() < 0.5) {
          const a = ri(r, 1, 5), b = pick(r, [-1, 1]) * ri(r, 1, 3), c = ri(r, 1, 6), d = pick(r, [-1, 1]) * ri(r, 1, 3);
          const k = a * c + b * d * s, m = a * d + b * c;
          if (!m) return this.gen(r);
          const sh = (x, y) => `${x}${y < 0 ? " − " : " + "}${Math.abs(y) === 1 ? "" : Math.abs(y)}√${s}`;
          return { q: `Expand and simplify <strong>(${sh(a, b)})(${sh(c, d)})</strong>.<br>Write it in the form a + b√${s}.`, type: "expr", expr: `${k}+(${m})*sqrt(${s})`, show: sh(k, m), form: "surd", keys: ["√", "−"],
            method: `Multiply every term (FOIL):<br>${a} × ${c} = ${a * c}, ${a} × ${d}√${s} = ${a * d}√${s}, ${b}√${s} × ${c} = ${b * c}√${s}, ${b}√${s} × ${d}√${s} = ${b * d} × ${s} = ${b * d * s}.<br>Collect: ${a * c} + ${b * d * s} = ${k} and ${a * d} + ${b * c} = ${m}.<br>Answer: <strong>${sh(k, m)}</strong>.` };
        }
        const a = ri(r, 1, 9), g = gcd(a, s);
        const num = a / g, den = s / g;
        const show = `${num === 1 ? "" : num}√${s}${den === 1 ? "" : "/" + den}`;
        return { q: `Rationalise the denominator: <strong>${a}/√${s}</strong>.`, type: "expr", expr: `${a}*sqrt(${s})/${s}`, show, form: "surd", keys: ["√", "/"],
          method: `Multiply top and bottom by √${s}: (${a} × √${s}) / (√${s} × √${s}) = ${a}√${s}/${s}${g > 1 ? ` = <strong>${show}</strong>` : ""}.${g > 1 ? "" : `<br>Answer: <strong>${show}</strong>.`}` };
      },
    },
    {
      id: "rationalise2", name: "Rationalising harder denominators", grade: 8, tiers: "H",
      gen(r) {
        let a, s; do { a = ri(r, 2, 6); s = pick(r, [2, 3, 5, 7]); } while (a * a <= s);
        const sign = pick(r, [1, -1]), den = a * a - s, n = ri(r, 1, 4);
        const op = sign > 0 ? "+" : "−", conj = sign > 0 ? "−" : "+";
        return { q: `Rationalise the denominator: <strong>${n}/(${a} ${op} √${s})</strong>.`, type: "expr", expr: `${n}*(${a}${sign > 0 ? "-" : "+"}sqrt(${s}))/${den}`, show: `${n === 1 ? "" : n}(${a} ${conj} √${s})${den === 1 ? "" : "/" + den}`, form: "surd", keys: ["√", "(", ")", "/"],
          method: `Multiply top and bottom by the conjugate (${a} ${conj} √${s}).<br>Bottom: (${a} ${op} √${s})(${a} ${conj} √${s}) = ${a * a} − ${s} = ${den} (difference of two squares).<br>Answer: <strong>${n === 1 ? "" : n}(${a} ${conj} √${s})/${den}</strong>.` };
      },
    },
    {
      id: "proof", name: "Algebraic proof of number facts", grade: 8, tiers: "H",
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) return { q: `n is an integer. Which expression is <strong>always odd</strong>?`, ...mc(r, "2n + 1", ["n + 1", "2n", "3n"]),
          method: `2n is always even (a multiple of 2). Adding 1 to an even number makes it odd, so <strong>2n + 1</strong> is always odd. n + 1 and 3n can be even or odd.` };
        if (v === 1) return { q: `Prove that the sum of any two consecutive odd numbers is a multiple of 4.<br>Using 2n + 1 and 2n + 3, which line completes the proof?`, ...mc(r, "4n + 4 = 4(n + 1), which is a multiple of 4", ["4n + 4, which is even", "2n + 4 = 2(n + 2), which is a multiple of 2", "4n + 3, which is odd"]),
          method: `(2n + 1) + (2n + 3) = 4n + 4 = 4(n + 1). Because it can be written as 4 × (an integer), it is <strong>always a multiple of 4</strong>.` };
        if (v === 2) return { q: `Show that (n + 1)² − (n − 1)² is always a multiple of 4. What does it simplify to?`, type: "expr", expr: "4n", form: "simplified",
          method: `(n + 1)² = n² + 2n + 1 and (n − 1)² = n² − 2n + 1.<br>Subtract: (n² + 2n + 1) − (n² − 2n + 1) = <strong>4n</strong>, which is 4 × an integer.` };
        return { q: `Prove that the product of two consecutive even numbers is a multiple of 8. Using 2n and 2n + 2, the product is 4n² + 4n = 4n(n + 1). What is the key reason it is a multiple of 8?`,
          ...mc(r, "n(n + 1) is the product of consecutive integers, so it is even", ["4 is a factor", "n is always even", "4n² is a square number"]),
          method: `4n(n + 1): one of n and n + 1 must be even, so n(n + 1) = 2k. Then 4n(n + 1) = 8k, <strong>a multiple of 8</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "integers-powers-and-roots", title: "Integers, powers and roots", strand: "Number",
    intro: "Factors, multiples and primes, HCF and LCM, indices, standard form and surds.",
    skills,
  };
})();
