/* Probability – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, gcd, nfmt, mc, round2 } = window.Practice.util;
  const fr = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
  const fs = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
  const COLS = ["red", "blue", "green", "yellow"];

  function venn(onlyA, both, onlyB, neither, A = "A", B = "B") {
    const D = window.Diagrams, W = 300, H = 170;
    let b = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="#fff" stroke="#1d2445" stroke-width="1.5" rx="6"/>`;
    b += `<circle cx="115" cy="85" r="58" fill="#1183c4" fill-opacity=".15" stroke="#1183c4" stroke-width="2"/><circle cx="185" cy="85" r="58" fill="#ef6014" fill-opacity=".15" stroke="#ef6014" stroke-width="2"/>`;
    b += D.txt(70, 22, A, { bold: true, fill: "#1183c4" }) + D.txt(232, 22, B, { bold: true, fill: "#ef6014" });
    b += D.txt(90, 88, onlyA, { bold: true }) + D.txt(150, 88, both, { bold: true }) + D.txt(210, 88, onlyB, { bold: true }) + D.txt(275, 150, neither, { bold: true });
    return D.svg(W, H, b, "Venn diagram");
  }

  const skills = [
    {
      id: "scale", name: "The language and scale of probability", grade: 1,
      gen(r) {
        const items = [["rolling a 7 on an ordinary dice", "Impossible"], ["getting heads or tails when you flip a coin", "Certain"], ["getting heads when you flip a fair coin", "Even chance"], ["rolling a 6 on an ordinary dice", "Unlikely"], ["rolling a number less than 6 on an ordinary dice", "Likely"], ["picking a red card from a normal pack", "Even chance"], ["the sun rising tomorrow", "Certain"]];
        const [e, w] = pick(r, items);
        return { q: `How likely is <strong>${e}</strong>?`, ...mc(r, w, ["Impossible", "Unlikely", "Even chance", "Likely", "Certain"].filter((x) => x !== w).slice(0, 3)),
          method: `Impossible = 0, certain = 1, even chance = ½. Less than ½ is unlikely and more than ½ is likely.<br>Answer: <strong>${w}</strong>.` };
      },
    },
    {
      id: "listing", name: "Listing outcomes", grade: 1,
      gen(r) {
        const a = ri(r, 2, 5), b = ri(r, 2, 5), c = r() < 0.4 ? ri(r, 2, 4) : 0;
        return { q: `A café menu has <strong>${a} starters</strong> and <strong>${b} main courses</strong>${c ? ` and <strong>${c} desserts</strong>` : ""}. How many different meals of ${c ? "a starter, main and dessert" : "one starter and one main"} are possible?`, type: "num", answer: a * b * (c || 1),
          method: `List them systematically, or multiply the number of choices: ${a} × ${b}${c ? ` × ${c}` : ""} = <strong>${a * b * (c || 1)}</strong>.` };
      },
    },
    {
      id: "listing3", name: "Listing outcomes for three or more events", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const n = ri(r, 3, 4);
          return { q: `${n} coins are flipped. How many different outcomes are there (like ${"HHHH".slice(0, n)}, ${"HHTH".slice(0, n)}, …)?`, type: "num", answer: 2 ** n,
            method: `Each coin has 2 outcomes: ${Array(n).fill(2).join(" × ")} = <strong>${2 ** n}</strong>. List them systematically: HHH, HHT, HTH, HTT, THH, …` }; }
        if (v === 1) { const a = ri(r, 2, 4), b = ri(r, 2, 4), c = ri(r, 2, 3);
          return { q: `A café has ${a} sandwiches, ${b} drinks and ${c} snacks. A meal deal is one of each. How many different meal deals are there?`, type: "num", answer: a * b * c,
            method: `For each sandwich there are ${b} drinks, and for each of those ${c} snacks: ${a} × ${b} × ${c} = <strong>${a * b * c}</strong>.` }; }
        const n = 3, all = ["HHH", "HHT", "HTH", "HTT", "THH", "THT", "TTH", "TTT"], k = ri(r, 0, 3), count = all.filter((s) => s.split("H").length - 1 === k).length;
        return { q: `Three coins are flipped. List all the outcomes. How many have exactly <strong>${k} head${k === 1 ? "" : "s"}</strong>?`, type: "num", answer: count,
          method: `The 8 outcomes: ${all.join(", ")}. Exactly ${k} head${k === 1 ? "" : "s"}: ${all.filter((s) => s.split("H").length - 1 === k).join(", ")} → <strong>${count}</strong>.` };
      },
    },
    {
      id: "fraction", name: "Probability as a fraction", grade: 2,
      gen(r) {
        const n = [ri(r, 1, 8), ri(r, 1, 8), ri(r, 1, 8)], T = n[0] + n[1] + n[2], i = ri(r, 0, 2);
        return { q: `A bag has <strong>${n[0]} red</strong>, <strong>${n[1]} blue</strong> and <strong>${n[2]} green</strong> counters. One is picked at random. What is the probability it is <strong>${COLS[i]}</strong>?`, type: "frac", answer: [n[i], T],
          method: `There are ${T} counters and ${n[i]} are ${COLS[i]}. P(${COLS[i]}) = <strong>${n[i]}/${T}</strong>${gcd(n[i], T) > 1 ? ` = ${fs(fr(n[i], T))}` : ""}.` };
      },
    },
    {
      id: "sumto1", name: "Probabilities that add up to 1", grade: 2,
      gen(r) {
        const p = [ri(r, 5, 40), ri(r, 5, 30), ri(r, 5, 30)]; if (p[0] + p[1] + p[2] >= 95) return this.gen(r);
        const last = 100 - p[0] - p[1] - p[2], cols = ["Red", "Blue", "Green", "Yellow"];
        return { q: `A spinner can land on four colours.<table><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr><tr>${p.map((x) => `<td>${nfmt(x / 100)}</td>`).join("")}<td><strong>?</strong></td></tr></table>What is the probability it lands on Yellow?`, type: "num", answer: last / 100,
          method: `The probabilities of all the outcomes add up to 1: 1 − ${p.map((x) => nfmt(x / 100)).join(" − ")} = <strong>${nfmt(last / 100)}</strong>.` };
      },
    },
    {
      id: "twoway", name: "Two-way tables", grade: 2,
      gen(r) {
        const a = ri(r, 5, 25), b = ri(r, 5, 25), c = ri(r, 5, 25), d = ri(r, 5, 25), T = a + b + c + d;
        const ask = ri(r, 0, 1);
        const table = `<table><tr><th></th><th>Football</th><th>Netball</th><th>Total</th></tr><tr><th>Year 9</th><td>${a}</td><td>${b}</td><td>${a + b}</td></tr><tr><th>Year 10</th><td>${c}</td><td>${ask === 0 ? "?" : d}</td><td>${c + d}</td></tr><tr><th>Total</th><td>${a + c}</td><td>${b + d}</td><td>${T}</td></tr></table>`;
        if (ask === 0) return { q: `This two-way table shows the sports chosen by students.${table}Find the missing number.`, type: "num", answer: d, method: `Year 10 total is ${c + d}, and ${c} chose football: ${c + d} − ${c} = <strong>${d}</strong>. (Check: netball total ${b + d} − ${b} = ${d}.)` };
        return { q: `This two-way table shows the sports chosen by students.${table}A student is picked at random. What is the probability they are in Year 10 and chose netball?`, type: "frac", answer: [d, T], method: `${d} students are Year 10 and netball, out of ${T}: <strong>${d}/${T}</strong>${gcd(d, T) > 1 ? ` = ${fs(fr(d, T))}` : ""}.` };
      },
    },
    {
      id: "relfreq", name: "Relative frequency and expected outcomes", grade: 3,
      gen(r) {
        if (r() < 0.5) { const n = pick(r, [20, 25, 40, 50, 80, 100, 200]), k = ri(r, 1, n - 1);
          return { q: `A drawing pin is dropped <strong>${n} times</strong>. It lands point up <strong>${k} times</strong>. What is the relative frequency of landing point up? Give it as a decimal.`, type: "num", answer: k / n,
            method: `Relative frequency = number of times it happened ÷ number of trials = ${k} ÷ ${n} = <strong>${nfmt(k / n)}</strong>.` }; }
        const p = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.15, 0.35]), n = pick(r, [40, 60, 80, 100, 200, 300, 500]);
        return { q: `The probability a spinner lands on 5 is <strong>${p}</strong>. It is spun <strong>${n} times</strong>. How many times would you expect it to land on 5?`, type: "num", answer: round2(p * n),
          method: `Expected number = probability × number of trials = ${p} × ${n} = <strong>${nfmt(p * n)}</strong>.` };
      },
    },
    {
      id: "samplespace", name: "Sample space diagrams", grade: 3,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const s = ri(r, 3, 11); let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) c++;
          return { q: `Two fair dice are rolled and the scores are added. What is the probability the total is <strong>${s}</strong>?`, type: "frac", answer: [c, 36], method: `A 6 × 6 sample space has 36 outcomes. ${c} of them total ${s}. P = <strong>${c}/36</strong>${gcd(c, 36) > 1 ? ` = ${fs(fr(c, 36))}` : ""}.` }; }
        if (v === 1) { let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i === j) c++;
          return { q: `Two fair dice are rolled. What is the probability of rolling a <strong>double</strong> (both the same)?`, type: "frac", answer: [6, 36], method: `There are 6 doubles out of 36 outcomes: <strong>6/36 = 1/6</strong>.` }; }
        const k = ri(r, 1, 6);
        return { q: `A coin is flipped and a dice is rolled. What is the probability of getting <strong>heads and a ${k}</strong>?`, type: "frac", answer: [1, 12], method: `The sample space has 2 × 6 = 12 equally likely outcomes, and only (H, ${k}) works: <strong>1/12</strong>.` };
      },
    },
    {
      id: "fair", name: "Comparing experiments and fairness", grade: 4,
      gen(r) {
        const n = pick(r, [60, 120, 300, 600]), exp = n / 6, k = r() < 0.5 ? Math.round(exp * pick(r, [0.95, 1.05, 1])) : Math.round(exp * pick(r, [1.8, 2.2, 0.3]));
        const fair = Math.abs(k - exp) / exp < 0.2;
        return { q: `A dice is rolled <strong>${n} times</strong>. It lands on 6 <strong>${k} times</strong>. Is there evidence that the dice is biased?`, ...mc(r, fair ? "No – it's close to the expected number" : "Yes – it's far from the expected number", [fair ? "Yes – it's far from the expected number" : "No – it's close to the expected number", "You can't tell anything from an experiment"]),
          method: `For a fair dice, expect ${n} × 1/6 = ${nfmt(exp)} sixes. ${k} is ${fair ? "close to" : "a long way from"} ${nfmt(exp)}${fair ? "" : ", so the dice is probably biased"}. More trials give a more reliable estimate.` };
      },
    },
    {
      id: "independent", name: "Tree diagrams: independent events", grade: 5,
      gen(r) {
        const [a, b] = pick(r, [[1, 4], [2, 5], [3, 10], [1, 3], [2, 3], [3, 4], [1, 5], [3, 5]]), v = ri(r, 0, 2);
        const p = a / b, q = 1 - p;
        const ctx = `The probability that it rains on any day is <strong>${a}/${b}</strong>. Rain on one day is independent of the next.`;
        if (v === 0) return { q: `${ctx}<br>What is the probability it rains on <strong>both</strong> of two days?`, type: "frac", answer: fr(a * a, b * b), method: `Multiply along the branches: ${a}/${b} × ${a}/${b} = <strong>${fs(fr(a * a, b * b))}</strong>.` };
        if (v === 1) return { q: `${ctx}<br>What is the probability it rains on <strong>exactly one</strong> of two days?`, type: "frac", answer: fr(2 * a * (b - a), b * b), method: `Rain then dry: ${a}/${b} × ${b - a}/${b}. Dry then rain: ${b - a}/${b} × ${a}/${b}. Add them: <strong>${fs(fr(2 * a * (b - a), b * b))}</strong>.` };
        return { q: `${ctx}<br>What is the probability it rains on <strong>at least one</strong> of two days?`, type: "frac", answer: fr(b * b - (b - a) ** 2, b * b), method: `P(at least one) = 1 − P(no rain on either) = 1 − ${b - a}/${b} × ${b - a}/${b} = 1 − ${(b - a) ** 2}/${b * b} = <strong>${fs(fr(b * b - (b - a) ** 2, b * b))}</strong>.` };
      },
    },
    {
      id: "vennprob", name: "Venn diagrams", grade: 5,
      gen(r) {
        const oA = ri(r, 2, 15), both = ri(r, 1, 10), oB = ri(r, 2, 15), nei = ri(r, 1, 10), T = oA + both + oB + nei;
        const v = ri(r, 0, 2);
        const fig = venn(oA, both, oB, nei, "Cats", "Dogs");
        const intro = `The Venn diagram shows how many of ${T} people own cats and dogs.${fig}`;
        if (v === 0) return { q: `${intro}A person is chosen at random. What is P(owns a cat <strong>and</strong> a dog)?`, type: "frac", answer: [both, T], method: `The overlap (both) has ${both} people out of ${T}: <strong>${both}/${T}</strong>.` };
        if (v === 1) return { q: `${intro}A person is chosen at random. What is P(owns a cat <strong>or</strong> a dog, or both)?`, type: "frac", answer: [oA + both + oB, T], method: `Add everything inside the circles: ${oA} + ${both} + ${oB} = ${oA + both + oB}. P = <strong>${oA + both + oB}/${T}</strong>.` };
        return { q: `${intro}A person is chosen at random. What is P(owns <strong>neither</strong>)?`, type: "frac", answer: [nei, T], method: `${nei} people are outside both circles: <strong>${nei}/${T}</strong>.` };
      },
    },
    {
      id: "dependent", name: "Tree diagrams: dependent events (without replacement)", grade: 6,
      gen(r) {
        const R = ri(r, 2, 7), B = ri(r, 2, 7), T = R + B, v = ri(r, 0, 1);
        const intro = `A bag has <strong>${R} red</strong> and <strong>${B} blue</strong> sweets. Two are taken at random <strong>without replacement</strong>.`;
        if (v === 0) return { q: `${intro}<br>What is the probability both are red?`, type: "frac", answer: fr(R * (R - 1), T * (T - 1)),
          method: `First red: ${R}/${T}. Then there are ${R - 1} red out of ${T - 1}: ${R - 1}/${T - 1}.<br>${R}/${T} × ${R - 1}/${T - 1} = ${R * (R - 1)}/${T * (T - 1)} = <strong>${fs(fr(R * (R - 1), T * (T - 1)))}</strong>.` };
        return { q: `${intro}<br>What is the probability they are <strong>different colours</strong>?`, type: "frac", answer: fr(2 * R * B, T * (T - 1)),
          method: `Red then blue: ${R}/${T} × ${B}/${T - 1}. Blue then red: ${B}/${T} × ${R}/${T - 1}.<br>Add: ${2 * R * B}/${T * (T - 1)} = <strong>${fs(fr(2 * R * B, T * (T - 1)))}</strong>.` };
      },
    },
    {
      id: "productrule", name: "The product rule for counting", grade: 6,
      gen(r) {
        const v = ri(r, 0, 4);
        if (v === 0) {
          const [s, m, d] = [ri(r, 3, 6), ri(r, 4, 8), ri(r, 2, 5)], n = s * m * d;
          return { q: `A menu has <strong>${s} starters</strong>, <strong>${m} mains</strong> and <strong>${d} desserts</strong>. How many different three-course meals are there?`, type: "num", answer: n,
            method: `Product rule: multiply the number of choices at each stage. ${s} × ${m} × ${d} = <strong>${n}</strong>.` };
        }
        if (v === 1) {
          const len = ri(r, 3, 5), rep = r() < 0.5, n = rep ? 10 ** len : [...Array(len)].reduce((a, _, i) => a * (10 - i), 1);
          return { q: `A code has <strong>${len} digits</strong>, each from 0 to 9. ${rep ? "Digits can be repeated." : "<strong>No digit can be used more than once.</strong>"} How many different codes are there?`, type: "num", answer: n,
            method: rep ? `Each of the ${len} places has 10 choices: 10${["", "", "²", "³", "⁴", "⁵"][len]} = <strong>${n.toLocaleString("en-GB")}</strong>.` : `The choices go down by one each time: ${[...Array(len)].map((_, i) => 10 - i).join(" × ")} = <strong>${n.toLocaleString("en-GB")}</strong>.` };
        }
        if (v === 2) {
          const L = ri(r, 1, 2), Dg = ri(r, 2, 3), n = 26 ** L * 10 ** Dg;
          return { q: `A password is <strong>${L} letter${L > 1 ? "s" : ""}</strong> (A to Z) followed by <strong>${Dg} digits</strong> (0 to 9). Letters and digits can be repeated. How many different passwords are there?`, type: "num", answer: n,
            method: `${Array(L).fill(26).concat(Array(Dg).fill(10)).join(" × ")} = <strong>${n.toLocaleString("en-GB")}</strong>.` };
        }
        if (v === 3) {
          const n = ri(r, 3, 6), f = [...Array(n)].reduce((a, _, i) => a * (n - i), 1), what = pick(r, ["books on a shelf", "people in a queue", "different coloured beads in a row"]);
          return { q: `In how many different orders can <strong>${n} ${what}</strong> be arranged?`, type: "num", answer: f,
            method: `${n} choices for the first place, ${n - 1} for the next, and so on: ${[...Array(n)].map((_, i) => n - i).join(" × ")} = <strong>${f}</strong>.` };
        }
        const odd = r() < 0.5, n = 9 * 10 * (odd ? 5 : 5);
        return { q: `How many <strong>3-digit ${odd ? "odd" : "even"} numbers</strong> are there (from 100 to 999)?`, type: "num", answer: n,
          method: `First digit: 1 to 9 (9 choices). Middle digit: 0 to 9 (10 choices). Last digit: ${odd ? "1, 3, 5, 7 or 9" : "0, 2, 4, 6 or 8"} (5 choices).<br>9 × 10 × 5 = <strong>${n}</strong>.` };
      },
    },
    {
      id: "conditional", name: "Conditional probability", grade: 7,
      gen(r) {
        const oA = ri(r, 2, 15), both = ri(r, 1, 10), oB = ri(r, 2, 15), nei = ri(r, 1, 10), T = oA + both + oB + nei;
        const fig = venn(oA, both, oB, nei, "A", "B");
        if (r() < 0.5) return { q: `The Venn diagram shows the numbers in sets A and B, with ξ = ${T}.${fig}Find <strong>P(A | B)</strong>: the probability of A, given B.`, type: "frac", answer: [both, both + oB],
          method: `Given B means only look inside B: ${both} + ${oB} = ${both + oB}. Of those, ${both} are also in A.<br>P(A | B) = <strong>${both}/${both + oB}</strong>.` };
        return { q: `The Venn diagram shows the numbers in sets A and B, with ξ = ${T}.${fig}Find <strong>P(A ∩ B′)</strong>.`, type: "frac", answer: [oA, T],
          method: `A ∩ B′ means in A but not in B: ${oA}. P = <strong>${oA}/${T}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "probability", title: "Probability", strand: "Probability",
    intro: "The probability scale, sample spaces, two-way tables, relative frequency, tree diagrams, Venn diagrams and conditional probability.",
    skills,
  };
})();
