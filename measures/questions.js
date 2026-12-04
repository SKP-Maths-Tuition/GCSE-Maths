/* Measures – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nfmt, round2, mc } = window.Practice.util;
  const D = window.Diagrams;
  const hm = (mins) => `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

  function scale(min, max, major, minorPerMajor, value, unit) {
    const W = 340, H = 80, L = 20, R = 20, X = (v) => L + ((v - min) / (max - min)) * (W - L - R);
    let b = `<line x1="${L}" y1="40" x2="${W - R}" y2="40" stroke="#1d2445" stroke-width="2"/>`;
    const step = major / minorPerMajor;
    for (let v = min; v <= max + 1e-9; v += step) {
      const isMajor = Math.abs(((v - min) / major) - Math.round((v - min) / major)) < 1e-6;
      b += `<line x1="${X(v).toFixed(1)}" y1="${isMajor ? 26 : 32}" x2="${X(v).toFixed(1)}" y2="40" stroke="#1d2445" stroke-width="${isMajor ? 2 : 1}"/>`;
      if (isMajor) b += D.txt(X(v), 56, nfmt(v), { size: 12 });
    }
    b += `<path d="M${X(value).toFixed(1)},22 l-7,-14 h14 Z" fill="#ef6014"/>`;
    b += D.txt(W - R, 72, unit, { size: 11, anchor: "end", fill: "#545b78" });
    return D.svg(W, H, b, "Scale");
  }

  const skills = [
    {
      id: "scales", name: "Reading scales", grade: 1,
      gen(r) {
        const [major, minor, unit] = pick(r, [[10, 5, "kg"], [100, 4, "ml"], [20, 4, "°C"], [1, 10, "cm"], [50, 5, "g"], [200, 4, "g"]]);
        const min = 0, max = major * 5, step = major / minor, value = +(step * ri(r, 1, 5 * minor - 1)).toPrecision(6);
        if (Number.isInteger(value / major)) return this.gen(r);
        return { q: `What value is the arrow pointing to?${scale(min, max, major, minor, value, unit)}`, type: "num", answer: value, suffix: unit,
          method: `Between ${0} and ${major} there are ${minor} small gaps, so each small mark is ${major} ÷ ${minor} = ${nfmt(step)} ${unit}.<br>Count on from the last labelled mark: <strong>${nfmt(value)} ${unit}</strong>.` };
      },
    },
    {
      id: "timetable", name: "Reading timetables", grade: 1,
      gen(r) {
        const stops = ["Redditch", "Bromsgrove", "Barnt Green", "Birmingham"], start = ri(r, 6 * 60, 18 * 60);
        const gaps = [ri(r, 12, 25), ri(r, 6, 15), ri(r, 15, 30)], times = [start]; gaps.forEach((g) => times.push(times[times.length - 1] + g));
        let a = ri(r, 0, 2), b = ri(r, a + 1, 3);
        return { q: `Here is part of a bus timetable.<table><tr>${stops.map((s) => `<th>${s}</th>`).join("")}</tr><tr>${times.map((t) => `<td>${hm(t)}</td>`).join("")}</tr></table>How many minutes does the bus take from <strong>${stops[a]}</strong> to <strong>${stops[b]}</strong>?`, type: "num", answer: times[b] - times[a], suffix: "minutes",
          method: `It leaves ${stops[a]} at ${hm(times[a])} and arrives at ${stops[b]} at ${hm(times[b])}.<br>Count on from ${hm(times[a])} to ${hm(times[b])}: <strong>${times[b] - times[a]} minutes</strong>.` };
      },
    },
    {
      id: "metric", name: "Converting metric units", grade: 2,
      gen(r) {
        const [big, small, f] = pick(r, [["m", "cm", 100], ["cm", "mm", 10], ["km", "m", 1000], ["kg", "g", 1000], ["litres", "ml", 1000], ["m", "mm", 1000]]);
        if (r() < 0.5) { const v = ri(r, 2, 95) / pick(r, [1, 10, 100]); return { q: `Convert <strong>${nfmt(v)} ${big}</strong> into <strong>${small}</strong>.`, type: "num", answer: +(v * f).toPrecision(8), suffix: small, method: `1 ${big.replace(/s$/, "")} = ${f} ${small}, so multiply by ${f}: <strong>${nfmt(v * f)} ${small}</strong>.` }; }
        const v = ri(r, 5, 9500); return { q: `Convert <strong>${v} ${small}</strong> into <strong>${big}</strong>.`, type: "num", answer: +(v / f).toPrecision(8), suffix: big, method: `1 ${big.replace(/s$/, "")} = ${f} ${small}, so divide by ${f}: <strong>${nfmt(v / f)} ${big}</strong>.` };
      },
    },
    {
      id: "speed1", name: "Speed, distance and time", grade: 3,
      gen(r) {
        const s = ri(r, 3, 14) * 5, t = ri(r, 2, 6), d = s * t, v = ri(r, 0, 2);
        if (v === 0) return { q: `A car travels <strong>${d} miles</strong> in <strong>${t} hours</strong>. What is its average speed?`, type: "num", answer: s, suffix: "mph", method: `Speed = distance ÷ time = ${d} ÷ ${t} = <strong>${s} mph</strong>.` };
        if (v === 1) return { q: `A train travels at <strong>${s} km/h</strong> for <strong>${t} hours</strong>. How far does it go?`, type: "num", answer: d, suffix: "km", method: `Distance = speed × time = ${s} × ${t} = <strong>${d} km</strong>.` };
        return { q: `A cyclist travels <strong>${d} km</strong> at <strong>${s} km/h</strong>. How many hours does it take?`, type: "num", answer: t, suffix: "hours", method: `Time = distance ÷ speed = ${d} ÷ ${s} = <strong>${t} hours</strong>.` };
      },
    },
    {
      id: "compound", name: "Compound measures: speed and density", grade: 4,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const dens = pick(r, [0.8, 1.5, 2.7, 7.9, 11.3, 19.3]), vol = ri(r, 2, 40) * 5, m = round2(dens * vol); return { q: `A metal has a density of <strong>${dens} g/cm³</strong>. A block has a volume of <strong>${vol} cm³</strong>. What is its mass?`, type: "num", answer: m, suffix: "g", tol: 0.01, method: `Mass = density × volume = ${dens} × ${vol} = <strong>${nfmt(m)} g</strong>.` }; }
        if (v === 1) { const vol = ri(r, 4, 40) * 5, dens = ri(r, 2, 12), m = vol * dens; return { q: `An object has a mass of <strong>${m} g</strong> and a volume of <strong>${vol} cm³</strong>. Work out its density.`, type: "num", answer: dens, suffix: "g/cm³", method: `Density = mass ÷ volume = ${m} ÷ ${vol} = <strong>${dens} g/cm³</strong>.` }; }
        const s = ri(r, 4, 16) * 5, mins = pick(r, [15, 20, 30, 45, 12, 6]), d = (s * mins) / 60;
        return { q: `A bus travels at <strong>${s} km/h</strong> for <strong>${mins} minutes</strong>. How far does it travel?`, type: "num", answer: d, suffix: "km", method: `Change minutes into hours: ${mins} min = ${nfmt(mins / 60)} h (${mins} ÷ 60).<br>Distance = ${s} × ${nfmt(mins / 60)} = <strong>${nfmt(d)} km</strong>.` };
      },
    },
    {
      id: "pressurepay", name: "Pressure and rates of pay", grade: 4,
      gen(r) {
        const v = ri(r, 0, 4);
        if (v === 0) {
          const A = pick(r, [0.5, 2, 4, 5, 0.25, 8, 2.5]), P = ri(r, 4, 60) * 10, F = P * A;
          return { q: `A force of <strong>${nfmt(F)} N</strong> acts on an area of <strong>${nfmt(A)} m²</strong>. Work out the pressure.`, type: "num", answer: P, suffix: "N/m²",
            method: `Pressure = force ÷ area = ${nfmt(F)} ÷ ${nfmt(A)} = <strong>${nfmt(P)} N/m²</strong>.` };
        }
        if (v === 1) {
          const A = ri(r, 2, 30), P = ri(r, 3, 40), F = P * A, findF = r() < 0.5;
          return findF ? { q: `A box exerts a pressure of <strong>${P} N/cm²</strong> on the floor. The area in contact with the floor is <strong>${A} cm²</strong>. Work out the force.`, type: "num", answer: F, suffix: "N",
              method: `Force = pressure × area = ${P} × ${A} = <strong>${F} N</strong>.` }
            : { q: `A force of <strong>${F} N</strong> gives a pressure of <strong>${P} N/cm²</strong>. Work out the area it acts on.`, type: "num", answer: A, suffix: "cm²",
              method: `Area = force ÷ pressure = ${F} ÷ ${P} = <strong>${A} cm²</strong>.` };
        }
        if (v === 2) {
          const rate = ri(r, 1050, 1890) / 100, h = pick(r, [6, 7.5, 8, 12, 15, 20, 24, 35, 37.5]), pay = round2(rate * h);
          return { q: `Sam is paid <strong>£${rate.toFixed(2)} per hour</strong>. How much does Sam earn for <strong>${nfmt(h)} hours</strong>?`, type: "num", answer: pay, prefix: "£", cur: "£", tol: 0.005,
            method: `Pay = rate × hours = £${rate.toFixed(2)} × ${nfmt(h)} = <strong>£${pay.toFixed(2)}</strong>.` };
        }
        if (v === 3) {
          const rate = ri(r, 42, 76) / 4, h = pick(r, [8, 12, 16, 20, 25, 30, 36, 40]), pay = round2(rate * h), mins = r() < 0.5;
          if (mins) { const m = pick(r, [15, 30, 45, 20, 40]), ans = round2((rate * m) / 60);
            return { q: `Priya is paid <strong>£${rate.toFixed(2)} per hour</strong>. How much does she earn for <strong>${m} minutes</strong>?`, type: "num", answer: ans, prefix: "£", cur: "£", tol: 0.006,
              method: `${m} minutes = ${m}/60 = ${nfmt(m / 60)} of an hour.<br>£${rate.toFixed(2)} × ${nfmt(m / 60)} = <strong>£${ans.toFixed(2)}</strong>.` }; }
          return { q: `Jo earns <strong>£${pay.toFixed(2)}</strong> for working <strong>${h} hours</strong>. What is Jo's rate of pay per hour?`, type: "num", answer: rate, prefix: "£", cur: "£", tol: 0.005,
            method: `Rate of pay = pay ÷ hours = £${pay.toFixed(2)} ÷ ${h} = <strong>£${rate.toFixed(2)} per hour</strong>.` };
        }
        let a, hb, pb, b; do { a = ri(r, 1100, 1600) / 100; hb = pick(r, [6, 8, 20, 25]); pb = round2(hb * ri(r, 1100, 1600) / 100); b = pb / hb; } while (Math.abs(a - b) < 0.05);
        const right = a > b ? "Job A" : "Job B";
        return { q: `<strong>Job A</strong> pays £${a.toFixed(2)} per hour. <strong>Job B</strong> pays £${pb.toFixed(2)} for a ${hb}-hour shift. Which job pays more per hour?`, ...mc(r, right, ["Job A", "Job B", "They pay the same"].filter((x) => x !== right)),
          method: `Job B: £${pb.toFixed(2)} ÷ ${hb} = £${b.toFixed(2)} per hour. Job A: £${a.toFixed(2)} per hour.<br><strong>${right}</strong> pays more.` };
      },
    },
    {
      id: "dtgraph", name: "Distance–time graphs", grade: 4,
      gen(r) {
        const t1 = ri(r, 1, 3), d1 = ri(r, 2, 6) * 5, rest = ri(r, 1, 2), t2 = ri(r, 1, 3);
        const pts = [[0, 0], [t1, d1], [t1 + rest, d1], [t1 + rest + t2, 0]], T = t1 + rest + t2;
        const ask = ri(r, 0, 2);
        const g = D.axes({ xmax: T, ymax: Math.ceil(d1 / 10) * 10 + 10, xstep: 1, ystep: 10, xlabel: "Time (hours)", ylabel: "Distance from home (km)", lines: [pts] });
        if (ask === 0) return { q: `The graph shows a walk.${g}What was the speed for the <strong>first part</strong> of the journey?`, type: "num", answer: d1 / t1, suffix: "km/h", method: `It goes ${d1} km in ${t1} hour${t1 > 1 ? "s" : ""}. Speed = gradient = ${d1} ÷ ${t1} = <strong>${nfmt(d1 / t1)} km/h</strong>.` };
        if (ask === 1) return { q: `The graph shows a walk.${g}For how many hours did they <strong>stop</strong>?`, type: "num", answer: rest, suffix: "hours", method: `The flat section (distance not changing) runs from ${t1} to ${t1 + rest} hours: <strong>${rest} hour${rest > 1 ? "s" : ""}</strong>.` };
        return { q: `The graph shows a walk.${g}What was the speed on the way <strong>back home</strong>?`, type: "num", answer: d1 / t2, suffix: "km/h", method: `The return journey covers ${d1} km in ${t2} hour${t2 > 1 ? "s" : ""}: ${d1} ÷ ${t2} = <strong>${nfmt(d1 / t2)} km/h</strong>.` };
      },
    },
    {
      id: "similar", name: "Missing lengths in similar shapes", grade: 5,
      gen(r) {
        const a = ri(r, 3, 9), b = ri(r, 3, 12), k = pick(r, [1.5, 2, 2.5, 3, 4]);
        return { q: `Two rectangles are <strong>similar</strong>. The small one is ${a} cm by ${b} cm. The large one is ${nfmt(a * k)} cm by <strong>x</strong> cm.<br>Find x.`, type: "num", answer: b * k, suffix: "cm",
          method: `Scale factor = ${nfmt(a * k)} ÷ ${a} = ${nfmt(k)}.<br>x = ${b} × ${nfmt(k)} = <strong>${nfmt(b * k)} cm</strong>.` };
      },
    },
    {
      id: "avgspeed", name: "Average speed over a whole journey", grade: 5,
      gen(r) {
        const s1 = ri(r, 4, 12) * 5, t1 = ri(r, 1, 3), s2 = ri(r, 4, 12) * 5, t2 = ri(r, 1, 3), D1 = s1 * t1, D2 = s2 * t2, ans = round2((D1 + D2) / (t1 + t2));
        return { q: `A car drives at <strong>${s1} mph for ${t1} hour${t1 > 1 ? "s" : ""}</strong>, then at <strong>${s2} mph for ${t2} hour${t2 > 1 ? "s" : ""}</strong>.<br>Work out its average speed for the whole journey. Give your answer to 2 decimal places if needed.`, type: "num", answer: ans, suffix: "mph", tol: 0.006,
          method: `Distances: ${s1} × ${t1} = ${D1} miles and ${s2} × ${t2} = ${D2} miles. Total ${D1 + D2} miles in ${t1 + t2} hours.<br>Average speed = ${D1 + D2} ÷ ${t1 + t2} = <strong>${nfmt(ans)} mph</strong> (not the average of the two speeds!).` };
      },
    },
    {
      id: "similarav", name: "Area and volume of similar shapes", grade: 6,
      gen(r) {
        const k = pick(r, [2, 3, 1.5, 4, 5]), A = ri(r, 3, 30), vol = r() < 0.5;
        if (!vol) return { q: `Two shapes are similar. The lengths of the larger shape are <strong>${nfmt(k)} times</strong> the lengths of the smaller one.<br>The smaller shape has area <strong>${A} cm²</strong>. What is the area of the larger shape?`, type: "num", answer: A * k * k, suffix: "cm²",
          method: `Length scale factor ${nfmt(k)}, so area scale factor ${nfmt(k)}² = ${nfmt(k * k)}.<br>${A} × ${nfmt(k * k)} = <strong>${nfmt(A * k * k)} cm²</strong>.` };
        return { q: `Two solids are similar. The lengths of the larger solid are <strong>${nfmt(k)} times</strong> the lengths of the smaller one.<br>The smaller solid has volume <strong>${A} cm³</strong>. What is the volume of the larger solid?`, type: "num", answer: A * k ** 3, suffix: "cm³",
          method: `Length scale factor ${nfmt(k)}, so volume scale factor ${nfmt(k)}³ = ${nfmt(k ** 3)}.<br>${A} × ${nfmt(k ** 3)} = <strong>${nfmt(A * k ** 3)} cm³</strong>.` };
      },
    },
    {
      id: "vtgraph", name: "Velocity–time graphs: acceleration", grade: 7,
      gen(r) {
        const t1 = ri(r, 2, 5), v1 = ri(r, 2, 6) * 2, t2 = ri(r, 2, 4), t3 = ri(r, 2, 4), T = t1 + t2 + t3;
        const g = D.axes({ xmax: T, ymax: v1 + 2, xstep: 1, ystep: 2, xlabel: "Time (s)", ylabel: "Velocity (m/s)", lines: [[[0, 0], [t1, v1], [t1 + t2, v1], [T, 0]]] });
        if (r() < 0.5) return { q: `The velocity–time graph shows a cyclist's journey.${g}Work out the <strong>acceleration</strong> in the first ${t1} seconds.`, type: "num", answer: round2(v1 / t1), tol: 0.006, suffix: "m/s²", method: `Acceleration = gradient = change in velocity ÷ time = ${v1} ÷ ${t1} = <strong>${nfmt(v1 / t1)} m/s²</strong> (to 2 d.p. if needed).` };
        return { q: `The velocity–time graph shows a cyclist's journey.${g}Work out the <strong>deceleration</strong> in the last ${t3} seconds.`, type: "num", answer: round2(v1 / t3), tol: 0.006, suffix: "m/s²", method: `The velocity drops from ${v1} to 0 in ${t3} s. Deceleration = ${v1} ÷ ${t3} = <strong>${nfmt(v1 / t3)} m/s²</strong> (to 2 d.p. if needed).` };
      },
    },
    {
      id: "vtarea", name: "Distance from the area under a velocity–time graph", grade: 8,
      gen(r) {
        const t1 = ri(r, 2, 5), v1 = ri(r, 2, 6) * 2, t2 = ri(r, 2, 6), t3 = ri(r, 2, 4), T = t1 + t2 + t3;
        const g = D.axes({ xmax: T, ymax: v1 + 2, xstep: 1, ystep: 2, xlabel: "Time (s)", ylabel: "Velocity (m/s)", lines: [[[0, 0], [t1, v1], [t1 + t2, v1], [T, 0]]] });
        const dist = 0.5 * t1 * v1 + t2 * v1 + 0.5 * t3 * v1;
        return { q: `The velocity–time graph shows a journey.${g}Work out the <strong>total distance</strong> travelled.`, type: "num", answer: dist, suffix: "m",
          method: `Distance = area under the graph. It's a trapezium: ½ × (${t2} + ${T}) × ${v1} = <strong>${nfmt(dist)} m</strong>.<br>(Or split it: triangle ${nfmt(0.5 * t1 * v1)} + rectangle ${t2 * v1} + triangle ${nfmt(0.5 * t3 * v1)}.)` };
      },
    },
  ];

  window.TOPIC = {
    id: "measures", title: "Measures", strand: "Geometry and measures",
    intro: "Reading scales and timetables, metric units, speed, density, similar shapes and real-life graphs.",
    skills,
  };
})();
