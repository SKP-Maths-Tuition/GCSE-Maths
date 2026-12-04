/* Data and interpreting results – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nfmt, mc, round2, shuffle } = window.Practice.util;
  const D = window.Diagrams;
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  function stemLeaf(vals) {
    const s = vals.slice().sort((a, b) => a - b), rows = {};
    s.forEach((v) => { const st = Math.floor(v / 10); (rows[st] = rows[st] || []).push(v % 10); });
    const keys = Object.keys(rows).map(Number), lo = Math.min(...keys), hi = Math.max(...keys);
    let h = `<table><tr><th>Stem</th><th style="text-align:left">Leaf</th></tr>`;
    for (let k = lo; k <= hi; k++) h += `<tr><td>${k}</td><td style="text-align:left;letter-spacing:.4em">${(rows[k] || []).join(" ")}</td></tr>`;
    return h + `</table><p class="hint">Key: ${lo} | ${rows[lo][0]} means ${lo * 10 + rows[lo][0]}</p>`;
  }

  const skills = [
    {
      id: "pictogram", name: "Pictograms and tally charts", grade: 1,
      gen(r) {
        const key = pick(r, [2, 4, 10]), counts = DAYS.map(() => ri(r, 1, 6) * key / (r() < 0.3 ? 2 : 1)), i = ri(r, 0, 4);
        const icon = (n) => "●".repeat(Math.floor(n / key)) + (n % key ? "◐" : "");
        return { q: `The pictogram shows books borrowed from a library. <strong>● = ${key} books</strong> (◐ = ${key / 2} book${key === 2 ? "" : "s"})<table>${DAYS.map((d, j) => `<tr><th>${d}</th><td style="text-align:left;color:#1183c4;font-size:1.2em;letter-spacing:.1em">${icon(counts[j])}</td></tr>`).join("")}</table>How many books were borrowed on <strong>${DAYS[i]}</strong>?`, type: "num", answer: counts[i],
          method: `${DAYS[i]} has ${Math.floor(counts[i] / key)} whole symbol${Math.floor(counts[i] / key) === 1 ? "" : "s"}${counts[i] % key ? " and a half" : ""}: ${Math.floor(counts[i] / key)} × ${key}${counts[i] % key ? ` + ${key / 2}` : ""} = <strong>${counts[i]}</strong>.` };
      },
    },
    {
      id: "drawcharts", name: "Constructing charts from data", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) {
          const total = pick(r, [18, 20, 24, 30, 36, 40, 45, 60, 72, 90]), f = pick(r, [...Array(total).keys()].filter((k) => k > 0 && (360 * k) % total === 0 && k < total));
          const item = pick(r, ["chose football", "walk to school", "have a dog", "chose blue"]);
          return { q: `In a pie chart of <strong>${total}</strong> people, <strong>${f}</strong> ${item}. What angle should their sector be?`, type: "num", answer: (360 * f) / total, suffix: "°",
            method: `Each person gets 360 ÷ ${total} = ${nfmt(360 / total)}°. ${f} × ${nfmt(360 / total)} = <strong>${(360 * f) / total}°</strong>.` };
        }
        if (v === 1) {
          const key = pick(r, [2, 4, 5, 10]), n = key * ri(r, 1, 6) + pick(r, [0, key / 2]);
          return { q: `In a pictogram, one symbol stands for <strong>${key}</strong> people. How many symbols should you draw for <strong>${n}</strong> people?`, type: "num", answer: n / key,
            method: `${n} ÷ ${key} = <strong>${nfmt(n / key)}</strong> symbols${n % key ? " (draw a half symbol for the part)" : ""}.` };
        }
        if (v === 2) {
          const data = shuffle(r, ["red", "red", "red", "blue", "blue", "green", "green", "green", "green", "yellow"]).slice(0, ri(r, 7, 10)), c = pick(r, [...new Set(data)]), h = data.filter((x) => x === c).length;
          return { q: `These are the favourite colours in a group: <strong>${data.join(", ")}</strong>. How tall should the bar for <strong>${c}</strong> be on a bar chart?`, type: "num", answer: h,
            method: `Count (tally) the ${c}s: <strong>${h}</strong>. Each bar's height is its frequency; bars have equal widths and gaps between them.` };
        }
        const pts = [[ri(r, 1, 9), ri(r, 1, 9)], [ri(r, 1, 9), ri(r, 1, 9)]], [x, y] = pts[0], right = `Across ${x} on the x-axis, then up ${y}`;
        return { q: `On a scatter graph, how do you plot the point for a student with <strong>${x} hours</strong> revision (x-axis) and a score of <strong>${y}</strong> (y-axis)?`, ...mc(r, right, [`Across ${y}, then up ${x}`, `Draw a bar ${x} high`, `Draw a line from ${x} to ${y}`]),
          method: `Each person is one cross at (x, y): <strong>${right.toLowerCase()}</strong>. Don't join the points.` };
      },
    },
    {
      id: "stemleaf", name: "Stem and leaf diagrams", grade: 1,
      gen(r) {
        const vals = Array.from({ length: pick(r, [9, 11, 13]) }, () => ri(r, 12, 58)), s = vals.slice().sort((a, b) => a - b);
        if (r() < 0.5) return { q: `The stem and leaf diagram shows some test scores.${stemLeaf(vals)}Find the <strong>median</strong>.`, type: "num", answer: s[(s.length - 1) / 2],
          method: `There are ${s.length} values, so the median is the ${(s.length + 1) / 2}th. The diagram is already in order: count along to <strong>${s[(s.length - 1) / 2]}</strong>.` };
        return { q: `The stem and leaf diagram shows some test scores.${stemLeaf(vals)}Find the <strong>range</strong>.`, type: "num", answer: s[s.length - 1] - s[0], method: `Largest ${s[s.length - 1]}, smallest ${s[0]}: range = <strong>${s[s.length - 1] - s[0]}</strong>.` };
      },
    },
    {
      id: "barchart", name: "Bar charts", grade: 2,
      gen(r) {
        const vals = DAYS.map(() => ri(r, 1, 12) * 2), i = ri(r, 0, 4), j = (i + ri(r, 1, 4)) % 5;
        const fig = D.bars({ labels: DAYS, values: vals, ylabel: "Number of visitors", step: 4 });
        if (r() < 0.5) return { q: `The bar chart shows visitors to a museum.${fig}How many more visitors were there on <strong>${DAYS[i]}</strong> than on <strong>${DAYS[j]}</strong>?`.replace("more", vals[i] >= vals[j] ? "more" : "fewer"), type: "num", answer: Math.abs(vals[i] - vals[j]),
          method: `${DAYS[i]}: ${vals[i]}, ${DAYS[j]}: ${vals[j]}. Difference = <strong>${Math.abs(vals[i] - vals[j])}</strong>.` };
        return { q: `The bar chart shows visitors to a museum.${fig}How many visitors were there <strong>altogether</strong>?`, type: "num", answer: vals.reduce((a, b) => a + b), method: `Read each bar and add: ${vals.join(" + ")} = <strong>${vals.reduce((a, b) => a + b)}</strong>.` };
      },
    },
    {
      id: "piechart", name: "Pie charts", grade: 3,
      gen(r) {
        const total = pick(r, [36, 60, 72, 90, 120, 180, 360]), unit = 360 / total;
        let counts; do { const a = ri(r, 2, total / 3), b = ri(r, 2, total / 3), c = ri(r, 2, total / 3); counts = [a, b, c, total - a - b - c]; } while (counts[3] < 2 || counts.some((x) => Number.isInteger(x * unit) === false));
        const labels = ["Walk", "Car", "Bus", "Cycle"], angles = counts.map((c) => c * unit), i = ri(r, 0, 3);
        if (r() < 0.5) return { q: `${total} students were asked how they travel to school. The pie chart shows the results.${D.pie({ labels, angles })}How many students <strong>${labels[i].toLowerCase()}</strong> to school?`, type: "num", answer: counts[i],
          method: `360° represents ${total} students, so each student is 360 ÷ ${total} = ${nfmt(unit)}°.<br>${labels[i]}: ${angles[i]}° ÷ ${nfmt(unit)} = <strong>${counts[i]}</strong>.` };
        return { q: `In a survey of ${total} students, <strong>${counts[i]}</strong> said they ${labels[i].toLowerCase()} to school. What angle would this be on a pie chart?`, type: "num", answer: angles[i], suffix: "°",
          method: `Angle = ${counts[i]}/${total} × 360 = <strong>${angles[i]}°</strong>.` };
      },
    },
    {
      id: "correlation", name: "Scatter graphs and correlation", grade: 3,
      gen(r) {
        const kind = ri(r, 0, 2), pts = [];
        for (let i = 0; i < 12; i++) { const x = ri(r, 1, 19); const y = kind === 0 ? 2 + 0.8 * x + ri(r, -2, 2) : kind === 1 ? 18 - 0.8 * x + ri(r, -2, 2) : ri(r, 2, 18); pts.push([x, Math.max(0.5, Math.min(19.5, y))]); }
        const names = ["Positive correlation", "Negative correlation", "No correlation"];
        return { q: `What type of correlation does this scatter graph show?${D.axes({ xmax: 20, ymax: 20, xstep: 5, ystep: 5, dots: pts, xlabel: "x", ylabel: "y" })}`, ...mc(r, names[kind], names.filter((_, i) => i !== kind)),
          method: `Positive: as x increases, y tends to increase. Negative: as x increases, y tends to decrease. None: no pattern.<br>Answer: <strong>${names[kind]}</strong>.` };
      },
    },
    {
      id: "bestfit", name: "Lines of best fit", grade: 4,
      gen(r) {
        const m = pick(r, [2, 3, 4]), c = ri(r, 5, 20), pts = [];
        for (let i = 0; i < 10; i++) { const x = ri(r, 1, 10); pts.push([x, m * x + c + ri(r, -3, 3)]); }
        const X = ri(r, 3, 9) + 0.5, ans = m * X + c;
        return { q: `The scatter graph shows hours of revision (x) and test score (y). A line of best fit would be roughly <strong>y = ${m}x + ${c}</strong>.${D.axes({ xmax: 11, ymax: Math.ceil((m * 11 + c) / 10) * 10, xstep: 1, ystep: 10, dots: pts, xlabel: "Revision (hours)", ylabel: "Score" })}Estimate the score for someone who revised for <strong>${X} hours</strong>.`, type: "num", answer: ans, tol: 3,
          method: `Go up from ${X} on the x-axis to the line of best fit, then across: about ${m} × ${X} + ${c} = <strong>${nfmt(ans)}</strong>. (Answers within a few marks are fine.)<br>Only estimate inside the range of the data (interpolation): outside it is unreliable.` };
      },
    },
    {
      id: "freqtable", name: "Mean from a frequency table", grade: 5,
      gen(r) {
        const xs = [1, 2, 3, 4, 5], fs = xs.map(() => ri(r, 1, 10)), n = fs.reduce((a, b) => a + b), tot = xs.reduce((s, x, i) => s + x * fs[i], 0), ans = round2(tot / n);
        return { q: `The table shows the number of people in some cars.<table><tr><th>People</th>${xs.map((x) => `<td>${x}</td>`).join("")}</tr><tr><th>Frequency</th>${fs.map((f) => `<td>${f}</td>`).join("")}</tr></table>Work out the mean number of people per car, to 2 decimal places if needed.`, type: "num", answer: ans, tol: 0.006,
          method: `Σ(x × f) = ${xs.map((x, i) => `${x}×${fs[i]}`).join(" + ")} = ${tot}. Σf = ${n}.<br>Mean = ${tot} ÷ ${n} = <strong>${nfmt(ans)}</strong>.` };
      },
    },
    {
      id: "groupedmean", name: "Estimating the mean from grouped data", grade: 6,
      gen(r) {
        const w = 10, fs = [0, 1, 2, 3].map(() => ri(r, 2, 15)), mids = [5, 15, 25, 35], n = fs.reduce((a, b) => a + b), tot = mids.reduce((s, m, i) => s + m * fs[i], 0);
        return { q: `The table shows the masses of some parcels.<table><tr><th>Mass, m (kg)</th><th>Frequency</th></tr>${fs.map((f, i) => `<tr><td>${i * w} < m ≤ ${(i + 1) * w}</td><td>${f}</td></tr>`).join("")}</table>Estimate the mean mass, to 1 decimal place.`, type: "num", answer: Math.round((tot / n) * 10) / 10, tol: 0.051, suffix: "kg",
          method: `Midpoints: 5, 15, 25, 35. Σ(midpoint × f) = ${tot}, Σf = ${n}.<br>Estimate = ${tot} ÷ ${n} = <strong>${(tot / n).toFixed(1)} kg</strong>.` };
      },
    },
    {
      id: "boxplot", name: "Cumulative frequency and box plots", grade: 7,
      gen(r) {
        if (r() < 0.5) {
          const mn = ri(r, 5, 20), lq = mn + ri(r, 3, 10), md = lq + ri(r, 2, 10), uq = md + ri(r, 2, 10), mx = uq + ri(r, 3, 12);
          return { q: `A box plot shows: minimum <strong>${mn}</strong>, lower quartile <strong>${lq}</strong>, median <strong>${md}</strong>, upper quartile <strong>${uq}</strong>, maximum <strong>${mx}</strong>.<br>Find the <strong>interquartile range</strong>.`, type: "num", answer: uq - lq,
            method: `IQR = upper quartile − lower quartile = ${uq} − ${lq} = <strong>${uq - lq}</strong>. It measures the spread of the middle 50%.` };
        }
        const mA = ri(r, 40, 60), mB = mA + ri(r, 4, 12) * pick(r, [1, -1]), iA = ri(r, 8, 20), iB = Math.max(2, iA + ri(r, 4, 10) * pick(r, [1, -1]));
        const hi = mA > mB ? "A" : "B", cons = iA < iB ? "A" : "B";
        const correct = `Group ${hi} has a higher median; group ${cons} is more consistent (smaller IQR)`;
        return { q: `Two box plots compare groups A and B.<br>A: median <strong>${mA}</strong>, IQR <strong>${iA}</strong>. &nbsp; B: median <strong>${mB}</strong>, IQR <strong>${iB}</strong>.<br>Which comparison is correct?`,
          ...mc(r, correct, [`Group ${hi === "A" ? "B" : "A"} has a higher median; group ${cons} is more consistent (smaller IQR)`, `Group ${hi} has a higher median; group ${cons === "A" ? "B" : "A"} is more consistent (smaller IQR)`, "They have the same average"]),
          method: `Compare an average (the median) and a spread (the IQR). Higher median: group ${hi}. Smaller IQR, so more consistent: group ${cons}.` };
      },
    },
    {
      id: "histogram", name: "Histograms and moving averages", grade: 8,
      gen(r) {
        if (r() < 0.6) {
          const w = pick(r, [5, 10, 20, 15]), fd = pick(r, [0.4, 0.6, 1.2, 1.5, 2, 2.4, 3, 0.8]), f = round2(fd * w);
          if (r() < 0.5) return { q: `In a histogram, a bar for the class <strong>${20} < t ≤ ${20 + w}</strong> has a frequency density of <strong>${fd}</strong>. What is the frequency?`, type: "num", answer: f,
            method: `Frequency = frequency density × class width = ${fd} × ${w} = <strong>${nfmt(f)}</strong>.` };
          return { q: `The class <strong>${20} < t ≤ ${20 + w}</strong> has a frequency of <strong>${nfmt(f)}</strong>. What frequency density would you plot on a histogram?`, type: "num", answer: fd,
            method: `Frequency density = frequency ÷ class width = ${nfmt(f)} ÷ ${w} = <strong>${fd}</strong>.` };
        }
        const vals = [0, 1, 2, 3, 4, 5].map(() => ri(r, 10, 40)), k = 4, ans = (vals[2] + vals[3] + vals[4] + vals[5]) / 4;
        return { q: `Quarterly sales (in £1000s) were: <strong>${vals.join(", ")}</strong>.<br>Work out the <strong>last 4-point moving average</strong>.`, type: "num", answer: ans,
          method: `Average the last four values: (${vals.slice(2).join(" + ")}) ÷ 4 = ${vals.slice(2).reduce((a, b) => a + b)} ÷ 4 = <strong>${nfmt(ans)}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "data-and-interpreting-results", title: "Data and interpreting results", strand: "Statistics",
    intro: "Pictograms, stem and leaf, bar and pie charts, scatter graphs, frequency tables, box plots and histograms.",
    skills,
  };
})();
