/* Statistical inquiry – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nfmt, mc, round2, shuffle } = window.Practice.util;
  const D = window.Diagrams;
  const list = (r, n, lo, hi) => Array.from({ length: n }, () => ri(r, lo, hi));
  const med = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

  const skills = [
    {
      id: "modemedian", name: "Mode and median", grade: 1,
      gen(r) {
        if (r() < 0.5) { let a; do { a = list(r, 7, 1, 12); a.push(a[ri(r, 0, 6)]); } while ((() => { const c = {}; a.forEach((x) => (c[x] = (c[x] || 0) + 1)); const m = Math.max(...Object.values(c)); return Object.values(c).filter((v) => v === m).length !== 1; })());
          const c = {}; a.forEach((x) => (c[x] = (c[x] || 0) + 1)); const mode = +Object.keys(c).find((k) => c[k] === Math.max(...Object.values(c)));
          return { q: `Find the <strong>mode</strong> of: <strong>${a.join(", ")}</strong>`, type: "num", answer: mode, method: `The mode is the most common value. ${mode} appears ${c[mode]} times: <strong>${mode}</strong>.` }; }
        const a = list(r, pick(r, [5, 7, 9]), 2, 40), s = a.slice().sort((x, y) => x - y);
        return { q: `Find the <strong>median</strong> of: <strong>${a.join(", ")}</strong>`, type: "num", answer: med(a), method: `Put them in order: ${s.join(", ")}.<br>The middle value is <strong>${med(a)}</strong>.` };
      },
    },
    {
      id: "meanrange", name: "Mean, range and median of an even set", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const n = ri(r, 4, 7); let a; do { a = list(r, n, 2, 30); } while (a.reduce((x, y) => x + y) % n); const sum = a.reduce((x, y) => x + y);
          return { q: `Find the <strong>mean</strong> of: <strong>${a.join(", ")}</strong>`, type: "num", answer: sum / n, method: `Add them up: ${sum}. Divide by how many there are (${n}): ${sum} ÷ ${n} = <strong>${sum / n}</strong>.` }; }
        if (v === 1) { const a = list(r, ri(r, 6, 9), 1, 60); return { q: `Find the <strong>range</strong> of: <strong>${a.join(", ")}</strong>`, type: "num", answer: Math.max(...a) - Math.min(...a), method: `Range = largest − smallest = ${Math.max(...a)} − ${Math.min(...a)} = <strong>${Math.max(...a) - Math.min(...a)}</strong>.` }; }
        const a = list(r, pick(r, [6, 8]), 1, 30), s = a.slice().sort((x, y) => x - y), n = s.length;
        return { q: `Find the <strong>median</strong> of: <strong>${a.join(", ")}</strong>`, type: "num", answer: med(a), method: `In order: ${s.join(", ")}. There are two middle values, ${s[n / 2 - 1]} and ${s[n / 2]}. The median is halfway: <strong>${nfmt(med(a))}</strong>.` };
      },
    },
    {
      id: "compare", name: "Comparing distributions", grade: 3,
      gen(r) {
        const m1 = ri(r, 40, 70), m2 = m1 + ri(r, 3, 12) * pick(r, [1, -1]), r1 = ri(r, 8, 30), r2 = Math.max(3, r1 + ri(r, 4, 15) * pick(r, [1, -1]));
        const better = m1 > m2 ? "Class A" : "Class B", consistent = r1 < r2 ? "Class A" : "Class B", other = (c) => (c === "Class A" ? "Class B" : "Class A");
        const correct = `${better} did better on average; ${consistent} was more consistent`;
        return { q: `Two classes sat the same test.<br>Class A: mean <strong>${m1}</strong>, range <strong>${r1}</strong><br>Class B: mean <strong>${m2}</strong>, range <strong>${r2}</strong><br>Which statement is correct?`,
          ...mc(r, correct, [`${other(better)} did better on average; ${consistent} was more consistent`, `${better} did better on average; ${other(consistent)} was more consistent`, `${other(better)} did better on average; ${other(consistent)} was more consistent`]),
          method: `A higher <strong>mean</strong> means better on average: ${better} (${Math.max(m1, m2)}). A smaller <strong>range</strong> means more consistent: ${consistent} (${Math.min(r1, r2)}).` };
      },
    },
    {
      id: "changedata", name: "How averages change when the data changes", grade: 3,
      gen(r) {
        const n = ri(r, 4, 6), data = []; for (let i = 0; i < n; i++) data.push(ri(r, 2, 20));
        const sum = data.reduce((a, b) => a + b, 0), mean = sum / n, range = Math.max(...data) - Math.min(...data);
        if (sum % n) data[0] += n - (sum % n);
        const s2 = data.reduce((a, b) => a + b, 0), m = s2 / n, rg = Math.max(...data) - Math.min(...data), list = data.join(", ");
        const v = ri(r, 0, 3);
        if (v === 0) { const k = ri(r, 2, 10);
          return { q: `The mean of <strong>${list}</strong> is ${nfmt(m)}. Every number is increased by <strong>${k}</strong>. What is the new mean?`, type: "num", answer: m + k,
            method: `Adding ${k} to every value adds ${k} to the mean: ${nfmt(m)} + ${k} = <strong>${nfmt(m + k)}</strong>.<br>(The range stays the same, ${rg}, because everything moves together.)` }; }
        if (v === 1) { const k = pick(r, [2, 3, 10]);
          return { q: `The range of <strong>${list}</strong> is ${rg}. Every number is <strong>multiplied by ${k}</strong>. What is the new range?`, type: "num", answer: rg * k,
            method: `Multiplying every value by ${k} multiplies the spread by ${k} too: ${rg} × ${k} = <strong>${rg * k}</strong>. (The mean is also multiplied by ${k}.)` }; }
        if (v === 2) { const extra = pick(r, [Math.round(m) + ri(r, 8, 30), Math.max(0, Math.round(m) - ri(r, 4, 8)), m]), ans = extra > m ? "It goes up" : extra < m ? "It goes down" : "It stays the same";
          return { q: `The mean of <strong>${list}</strong> is ${nfmt(m)}. The number <strong>${nfmt(extra)}</strong> is added to the list. What happens to the mean?`, ...mc(r, ans, ["It goes up", "It goes down", "It stays the same"].filter((x) => x !== ans)),
            method: `${nfmt(extra)} is ${extra > m ? "bigger than" : extra < m ? "smaller than" : "equal to"} the mean of ${nfmt(m)}, so the mean ${ans === "It stays the same" ? "stays the same" : ans === "It goes up" ? "goes up" : "goes down"}.` }; }
        const out = Math.max(...data) + ri(r, 25, 60), all = [...data, out], newR = Math.max(...data) - Math.min(...data);
        return { q: `In the data <strong>${all.join(", ")}</strong>, the value ${out} is an <strong>outlier</strong>. What is the range once the outlier is removed?`, type: "num", answer: newR,
          method: `Without ${out}: largest ${Math.max(...data)}, smallest ${Math.min(...data)}. Range = ${Math.max(...data)} − ${Math.min(...data)} = <strong>${newR}</strong>.<br>One extreme value can make the range (and the mean) very misleading.` };
      },
    },
    {
      id: "choosestats", name: "Choosing averages and charts", grade: 3,
      gen(r) {
        const [qq, ans, wrong, why] = pick(r, [
          ["House prices in a street: £180k, £195k, £200k, £210k, £1.2m. Which average best describes a typical house?", "The median", ["The mean", "The range", "The mode"], "The £1.2m outlier drags the mean up; the median isn't affected by it."],
          ["A class records their favourite sport. Which average can you use?", "The mode", ["The mean", "The median", "The range"], "Sports are categories, not numbers, so only the mode (most common) makes sense."],
          ["Which chart is best to show how the temperature changed over a day?", "A line graph", ["A pie chart", "A pictogram", "A scatter graph"], "A line graph shows how something changes over time."],
          ["Which chart is best to show what fraction of a budget is spent on each thing?", "A pie chart", ["A line graph", "A scatter graph", "A stem-and-leaf diagram"], "A pie chart shows how a whole is split into parts."],
          ["You want to see whether taller people have bigger hand spans. Which chart should you draw?", "A scatter graph", ["A bar chart", "A pie chart", "A line graph"], "A scatter graph shows whether two sets of measurements are related (correlation)."],
          ["Two players' scores have the same mean. How can you tell which player is more consistent?", "Compare the ranges", ["Compare the modes", "Compare the totals", "Compare the number of games"], "The smaller range shows the more consistent player."],
          ["Which chart lets you see every individual value and also the shape of the data?", "A stem-and-leaf diagram", ["A pie chart", "A bar chart of the mean", "A line graph"], "A stem-and-leaf diagram keeps every value while showing the distribution."],
          ["You want to compare the numbers of boys and girls choosing each club. Which chart is best?", "A dual (side-by-side) bar chart", ["A pie chart", "A scatter graph", "A line graph"], "A dual bar chart puts the two groups side by side for each category."],
          ["A survey asks 'How many pets do you have?' Which pair of measures best summarises the answers?", "The mean or median, and the range", ["The mode only", "A pie chart only", "The total only"], "Use an average for a typical value and the range for the spread."]]);
        return { q: qq, ...mc(r, ans, wrong), method: `${why}<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "datatypes", name: "Types of data, sampling and questionnaires", grade: 4,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const items = [["favourite colour", "Qualitative"], ["number of pets", "Discrete"], ["height of a plant", "Continuous"], ["shoe size", "Discrete"], ["time to run 100 m", "Continuous"], ["type of car", "Qualitative"], ["number of goals scored", "Discrete"], ["mass of an apple", "Continuous"]];
          const [d, t] = pick(r, items); return { q: `What type of data is <strong>${d}</strong>?`, ...mc(r, t, ["Qualitative", "Discrete", "Continuous"].filter((x) => x !== t)), method: `Qualitative: words, not numbers. Discrete: numbers you count, with set values. Continuous: numbers you measure, which can take any value.<br>Answer: <strong>${t}</strong>.` }; }
        if (v === 1) { const items = [["Every person in the population has an equal chance of being chosen, e.g. names drawn from a hat.", "Random"], ["Every 10th name on a list is chosen.", "Systematic"], ["The sample has the same proportions of each group as the population.", "Stratified"], ["The first 20 people who walk past are asked.", "Convenience (opportunity)"]];
          const [d, t] = pick(r, items); return { q: `Which sampling method is this? <strong>${d}</strong>`, ...mc(r, t, ["Random", "Systematic", "Stratified", "Convenience (opportunity)"].filter((x) => x !== t)), method: `Answer: <strong>${t}</strong>.` }; }
        return { q: `A survey asks: <strong>"How much TV do you watch? A lot / Some / Not much"</strong>. What is the main problem with this question?`, ...mc(r, "The answer options are vague and have no time period", ["It is a leading question", "It asks for personal information", "It has too many options"]),
          method: `Good questions have a time frame and clear, non-overlapping options, e.g. "How many hours of TV did you watch yesterday? 0–1, 1–2, 2–3, more than 3".` };
      },
    },
    {
      id: "freqmean", name: "Mean from a frequency table", grade: 5,
      gen(r) {
        const xs = [0, 1, 2, 3, 4], fs = xs.map(() => ri(r, 1, 12)), n = fs.reduce((a, b) => a + b), tot = xs.reduce((s, x, i) => s + x * fs[i], 0);
        const ans = round2(tot / n);
        return { q: `The table shows the number of pets owned by some students.<table><tr><th>Pets</th>${xs.map((x) => `<td>${x}</td>`).join("")}</tr><tr><th>Frequency</th>${fs.map((f) => `<td>${f}</td>`).join("")}</tr></table>Work out the mean number of pets. Give your answer to 2 decimal places if needed.`, type: "num", answer: ans, tol: 0.006,
          method: `Multiply each value by its frequency and add: ${xs.map((x, i) => `${x}×${fs[i]}`).join(" + ")} = ${tot}.<br>Total frequency = ${n}. Mean = ${tot} ÷ ${n} = <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "stratified", name: "Stratified sampling", grade: 5,
      gen(r) {
        const groups = [["Year 7", ri(r, 10, 30) * 5], ["Year 8", ri(r, 10, 30) * 5], ["Year 9", ri(r, 10, 30) * 5]], T = groups.reduce((s, g) => s + g[1], 0), n = pick(r, [40, 50, 60, 80]);
        const i = ri(r, 0, 2), exact = (groups[i][1] / T) * n, ans = Math.round(exact);
        return { q: `A school has ${groups.map((g) => `${g[1]} students in ${g[0]}`).join(", ")}. A stratified sample of <strong>${n}</strong> students is taken. How many should be from <strong>${groups[i][0]}</strong>?`, type: "num", answer: ans,
          method: `Total = ${T}. ${groups[i][0]}: ${groups[i][1]}/${T} × ${n} = ${nfmt(exact)} ≈ <strong>${ans}</strong>.` };
      },
    },
    {
      id: "timeseries", name: "Time series graphs", grade: 5,
      gen(r) {
        const base = ri(r, 20, 40), trend = pick(r, [2, -2, 3, -3]), vals = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => base + trend * i + [0, 6, -4, 2][i % 4]);
        const g = D.axes({ xmin: 1, xmax: 8, ymin: 0, ymax: Math.ceil((Math.max(...vals) + 5) / 10) * 10, xstep: 1, ystep: 10, xlabel: "Quarter", ylabel: "Sales (£1000s)", lines: [vals.map((v, i) => [i + 1, v])] });
        const up = trend > 0;
        return { q: `The time series graph shows a shop's sales each quarter.${g}Describe the overall trend.`, ...mc(r, up ? "Sales are generally increasing" : "Sales are generally decreasing", [up ? "Sales are generally decreasing" : "Sales are generally increasing", "Sales stay the same", "There is no pattern at all"]),
          method: `Ignore the ups and downs between quarters and look at the overall direction: sales are <strong>generally ${up ? "increasing" : "decreasing"}</strong>. A moving average makes the trend clearer.` };
      },
    },
    {
      id: "grouped", name: "Estimating the mean from grouped data", grade: 6,
      gen(r) {
        const w = pick(r, [5, 10, 20]), start = pick(r, [0, 10, 20]), fs = [0, 1, 2, 3, 4].map(() => ri(r, 1, 15)), mids = fs.map((_, i) => start + w * i + w / 2), n = fs.reduce((a, b) => a + b), tot = mids.reduce((s, m, i) => s + m * fs[i], 0);
        const v = ri(r, 0, 2), groups = fs.map((_, i) => `${start + w * i} < t ≤ ${start + w * (i + 1)}`);
        const table = `<table><tr><th>Time, t (minutes)</th><th>Frequency</th></tr>${fs.map((f, i) => `<tr><td>${groups[i]}</td><td>${f}</td></tr>`).join("")}</table>`;
        if (v === 0) return { q: `The table shows how long some people waited.${table}Estimate the mean waiting time, to 1 decimal place.`, type: "num", answer: Math.round((tot / n) * 10) / 10, tol: 0.051, suffix: "minutes",
          method: `Use the midpoints: ${mids.join(", ")}.<br>Σ(midpoint × frequency) = ${tot}, total frequency = ${n}.<br>Estimated mean = ${tot} ÷ ${n} = <strong>${(tot / n).toFixed(1)} minutes</strong>. It's an estimate because we don't know the exact values.` };
        if (v === 1) { const mi = fs.indexOf(Math.max(...fs)); if (fs.filter((f) => f === fs[mi]).length > 1) return this.gen(r);
          return { q: `The table shows how long some people waited.${table}Which is the <strong>modal class</strong>?`, ...mc(r, groups[mi], groups.filter((_, i) => i !== mi).slice(0, 3)), method: `The modal class has the highest frequency (${fs[mi]}): <strong>${groups[mi]}</strong>.` }; }
        let c = 0, k = 0; const pos = (n + 1) / 2; while (c + fs[k] < pos) { c += fs[k]; k++; }
        return { q: `The table shows how long some ${n} people waited.${table}Which class contains the <strong>median</strong>?`, ...mc(r, groups[k], groups.filter((_, i) => i !== k).slice(0, 3)),
          method: `The median is the ${nfmt(pos)}th value. Running totals: ${fs.map((_, i) => fs.slice(0, i + 1).reduce((a, b) => a + b)).join(", ")}. The ${nfmt(pos)}th value is in <strong>${groups[k]}</strong>.` };
      },
    },
    {
      id: "capture", name: "Capture–recapture", grade: 7,
      gen(r) {
        const M = ri(r, 2, 8) * 10, m = ri(r, 2, 10), k = pick(r, [4, 5, 6, 8, 10]), n = m * k, N = (M * n) / m;
        return { q: `Scientists catch and tag <strong>${M} fish</strong> in a lake, then release them. Later they catch <strong>${n} fish</strong>, and <strong>${m}</strong> of them are tagged. Estimate the number of fish in the lake.`, type: "num", answer: N,
          method: `The proportion tagged in the second sample should match the lake: ${m}/${n} = ${M}/N.<br>N = ${M} × ${n} ÷ ${m} = <strong>${N}</strong>.<br>This assumes the fish mix well and the population doesn't change.` };
      },
    },
  ];

  window.TOPIC = {
    id: "statistical-inquiry", title: "Statistical inquiry", strand: "Statistics",
    intro: "Averages and range, comparing data, sampling, frequency tables, grouped data and capture–recapture.",
    skills,
  };
})();
