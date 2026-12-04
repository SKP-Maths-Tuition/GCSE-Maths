/* Pythagoras' theorem and trigonometry – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nfmt, mc } = window.Practice.util;
  const D = window.Diagrams;
  const r1 = (x) => Math.round(x * 10) / 10;
  const rad = (d) => (d * Math.PI) / 180, deg = (x) => (x * 180) / Math.PI;
  const S = (d) => Math.sin(rad(d)), C = (d) => Math.cos(rad(d)), T = (d) => Math.tan(rad(d));
  const one = (x, unit = "cm") => ({ type: "num", answer: r1(x), tol: 0.051, suffix: unit, show: `${r1(x).toFixed(1)} ${unit}` });

  const skills = [
    {
      id: "hyp", name: "Pythagoras: finding the hypotenuse", grade: 4,
      gen(r) {
        const a = ri(r, 3, 15), b = ri(r, 3, 15), h = Math.hypot(a, b);
        return { q: `Find the length x. Give your answer to 1 decimal place if needed.${D.triangle([[0, 0], [4, 0], [0, 3]], [`${b} cm`, "x", `${a} cm`], [], 0)}`, ...one(h),
          method: `x² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}.<br>x = √${a * a + b * b} = <strong>${nfmt(r1(h))} cm</strong>.` };
      },
    },
    {
      id: "short", name: "Pythagoras: finding a shorter side", grade: 4,
      gen(r) {
        const a = ri(r, 3, 12), h = a + ri(r, 2, 10), b = Math.sqrt(h * h - a * a);
        if (r() < 0.6) return { q: `Find the length x. Give your answer to 1 decimal place if needed.${D.triangle([[0, 0], [4, 0], [0, 3]], ["x", `${h} cm`, `${a} cm`], [], 0)}`, ...one(b),
          method: `x is a shorter side, so subtract: x² = ${h}² − ${a}² = ${h * h} − ${a * a} = ${h * h - a * a}.<br>x = √${h * h - a * a} = <strong>${nfmt(r1(b))} cm</strong>.` };
        const base = ri(r, 3, 8) * 2, side = base / 2 + ri(r, 2, 8), ht = Math.sqrt(side * side - (base / 2) ** 2);
        return { q: `An isosceles triangle has two sides of <strong>${side} cm</strong> and a base of <strong>${base} cm</strong>. Find its perpendicular height to 1 decimal place.`, ...one(ht),
          method: `The height splits the base in half: a right-angled triangle with hypotenuse ${side} and base ${base / 2}.<br>h² = ${side}² − ${base / 2}² = ${side * side - (base / 2) ** 2}, h = <strong>${nfmt(r1(ht))} cm</strong>.` };
      },
    },
    {
      id: "distance", name: "Pythagoras: distances and real problems", grade: 5,
      gen(r) {
        if (r() < 0.5) { const x1 = ri(r, -5, 3), y1 = ri(r, -5, 3), x2 = x1 + ri(r, 1, 8), y2 = y1 + ri(r, -6, 8); const d = Math.hypot(x2 - x1, y2 - y1);
          return { q: `Find the distance between <strong>(${x1}, ${y1})</strong> and <strong>(${x2}, ${y2})</strong>, to 1 decimal place.`, ...one(d, "units"),
            method: `Across ${x2 - x1}, up ${y2 - y1}. Distance = √(${x2 - x1}² + ${y2 - y1}²) = √${(x2 - x1) ** 2 + (y2 - y1) ** 2} = <strong>${nfmt(r1(d))}</strong>.` }; }
        const L = ri(r, 5, 12), foot = ri(r, 1, L - 2), h = Math.sqrt(L * L - foot * foot);
        return { q: `A ladder <strong>${L} m</strong> long leans against a wall. Its foot is <strong>${foot} m</strong> from the wall. How high up the wall does it reach? Give your answer to 1 decimal place.`, ...one(h, "m"),
          method: `The ladder is the hypotenuse: h² = ${L}² − ${foot}² = ${L * L - foot * foot}, so h = <strong>${nfmt(r1(h))} m</strong>.` };
      },
    },
    {
      id: "unitcircle", name: "Trigonometry and the unit circle", grade: 5,
      gen(r) {
        const t = pick(r, [20, 25, 30, 35, 40, 50, 55, 60, 65, 70]), s = +Math.sin((t * Math.PI) / 180).toFixed(3), c = +Math.cos((t * Math.PI) / 180).toFixed(3), v = ri(r, 0, 3);
        if (v === 0) { const ask = pick(r, ["x", "y"]);
          return { q: `P is on a circle of radius 1. OP makes an angle of ${t}° with the x-axis. sin ${t}° = ${s} and cos ${t}° = ${c}. What is the <strong>${ask}-coordinate</strong> of P?${D.unitCircle(t, { opp: "", adj: "" })}`, type: "num", answer: ask === "x" ? c : s,
            method: `In a circle of radius 1, the point at angle θ is (cos θ, sin θ). So the ${ask}-coordinate is ${ask === "x" ? "cos" : "sin"} ${t}° = <strong>${ask === "x" ? c : s}</strong>.` }; }
        if (v === 1) { const h = ri(r, 2, 15), useSin = r() < 0.5, k = useSin ? s : c, ans = +(h * k).toFixed(2);
          return { q: `In the unit circle, the triangle with angle ${t}° has hypotenuse 1, ${useSin ? `opposite side sin ${t}° = ${s}` : `adjacent side cos ${t}° = ${c}`}. A similar triangle has the same angle and a hypotenuse of <strong>${h} cm</strong>. How long is its <strong>${useSin ? "opposite" : "adjacent"}</strong> side?${D.unitCircle(t)}`, type: "num", answer: ans, suffix: "cm", tol: 0.01,
            method: `The triangle is scaled up by ${h}, so every side is multiplied by ${h}: ${h} × ${k} = <strong>${ans} cm</strong>.<br>That's where ${useSin ? "opposite = hypotenuse × sin θ" : "adjacent = hypotenuse × cos θ"} comes from.` }; }
        if (v === 2) { const which = pick(r, ["sin", "cos"]), right = which === "sin" ? "The vertical side (the height of P)" : "The horizontal side (along the x-axis)";
          return { q: `In this unit circle triangle (hypotenuse 1), which side has length <strong>${which} ${t}°</strong>?${D.unitCircle(t, { opp: "", adj: "" })}`, ...mc(r, right, ["The vertical side (the height of P)", "The horizontal side (along the x-axis)", "The hypotenuse OP", "The radius of the circle"].filter((x) => x !== right).slice(0, 3)),
            method: `With hypotenuse 1, sin θ = opposite ÷ 1 = the vertical side, and cos θ = adjacent ÷ 1 = the horizontal side. So ${which} ${t}° is <strong>${right.toLowerCase()}</strong>.` }; }
        const tn = +(s / c).toFixed(3);
        return { q: `In the unit circle, sin ${t}° = ${s} and cos ${t}° = ${c}. Use these to work out <strong>tan ${t}°</strong> to 2 decimal places.`, type: "num", answer: +(s / c).toFixed(2), tol: 0.011,
          method: `tan θ = opposite ÷ adjacent = sin θ ÷ cos θ = ${s} ÷ ${c} = <strong>${(s / c).toFixed(2)}</strong>.` };
      },
    },
    {
      id: "sohcahtoa", name: "Trigonometry (SOH CAH TOA)", grade: 5,
      gen(r) {
        const ang = ri(r, 20, 70), v = ri(r, 0, 3), side = ri(r, 4, 20);
        // Triangle: right angle at B (index 1); angle θ at A (index 0). A=(0,0), B=(b,0), C=(b,a)
        const P = [[0, 0], [10, 0], [10, 10 * T(ang)]];
        if (v === 0) { const x = side * S(ang); return { q: `Find x to 1 decimal place.${D.triangle(P, ["", "x", `${side} cm`], [`${ang}°`, "", ""], 1)}`, ...one(x), method: `x is <strong>opposite</strong> the angle and ${side} is the <strong>hypotenuse</strong>: use SOH. sin ${ang}° = x/${side}, so x = ${side} × sin ${ang}° = <strong>${r1(x).toFixed(1)} cm</strong>.` }; }
        if (v === 1) { const x = side * C(ang); return { q: `Find x to 1 decimal place.${D.triangle(P, ["x", "", `${side} cm`], [`${ang}°`, "", ""], 1)}`, ...one(x), method: `x is <strong>adjacent</strong> to the angle and ${side} is the <strong>hypotenuse</strong>: use CAH. x = ${side} × cos ${ang}° = <strong>${r1(x).toFixed(1)} cm</strong>.` }; }
        if (v === 2) { const x = side * T(ang); return { q: `Find x to 1 decimal place.${D.triangle(P, [`${side} cm`, "x", ""], [`${ang}°`, "", ""], 1)}`, ...one(x), method: `x is <strong>opposite</strong> and ${side} is <strong>adjacent</strong>: use TOA. x = ${side} × tan ${ang}° = <strong>${r1(x).toFixed(1)} cm</strong>.` }; }
        const o = ri(r, 3, 12), a = ri(r, 3, 12), th = deg(Math.atan(o / a));
        return { q: `Find the angle θ to 1 decimal place.${D.triangle([[0, 0], [a, 0], [a, o]], [`${a} cm`, `${o} cm`, ""], ["θ", "", ""], 1)}`, ...one(th, "°"), show: `${r1(th).toFixed(1)}°`,
          method: `Opposite = ${o}, adjacent = ${a}: use TOA. tan θ = ${o}/${a}, so θ = tan⁻¹(${o}/${a}) = <strong>${r1(th).toFixed(1)}°</strong>.` };
      },
    },
    {
      id: "exact", name: "Exact trigonometric values", grade: 5,
      gen(r) {
        const tbl = [["sin 30°", "1/2"], ["cos 60°", "1/2"], ["sin 90°", "1"], ["cos 0°", "1"], ["tan 45°", "1"], ["sin 0°", "0"], ["cos 90°", "0"], ["tan 0°", "0"], ["sin 60°", "√3/2"], ["cos 30°", "√3/2"], ["sin 45°", "√2/2"], ["cos 45°", "√2/2"], ["tan 60°", "√3"], ["tan 30°", "√3/3"]];
        const [f, val] = pick(r, tbl);
        return { q: `Write down the exact value of <strong>${f}</strong>.`, ...mc(r, val, ["1/2", "√3/2", "√2/2", "1", "0", "√3", "√3/3"].filter((x) => x !== val).slice(0, 4)),
          method: `Learn the table of exact values (or use the special triangles: half an equilateral triangle, and a right-angled isosceles triangle).<br>${f} = <strong>${val}</strong>.` };
      },
    },
    {
      id: "pyth3d", name: "3D Pythagoras and angles with planes", grade: 6,
      gen(r) {
        const l = ri(r, 3, 12), w = ri(r, 2, 9), h = ri(r, 2, 10), d = Math.sqrt(l * l + w * w + h * h);
        if (r() < 0.6) return { q: `A cuboid measures <strong>${l} cm × ${w} cm × ${h} cm</strong>. Find the length of its longest diagonal (corner to opposite corner), to 1 decimal place.`, ...one(d),
          method: `d² = ${l}² + ${w}² + ${h}² = ${l * l + w * w + h * h}, so d = <strong>${r1(d).toFixed(1)} cm</strong>.<br>(Or find the base diagonal first, then use Pythagoras again with the height.)` };
        const base = Math.sqrt(l * l + w * w), ang = deg(Math.atan(h / base));
        return { q: `A cuboid measures <strong>${l} cm × ${w} cm × ${h} cm</strong> (length × width × height). Find the angle between the longest diagonal and the base, to 1 decimal place.`, ...one(ang, "°"), show: `${r1(ang).toFixed(1)}°`,
          method: `Base diagonal = √(${l}² + ${w}²) = ${base.toFixed(3)}.<br>tan θ = height ÷ base diagonal = ${h} ÷ ${base.toFixed(3)}, so θ = <strong>${r1(ang).toFixed(1)}°</strong>.` };
      },
    },
    {
      id: "areaabsinc", name: "Area = ½ab sin C", grade: 6,
      gen(r) {
        const a = ri(r, 4, 15), b = ri(r, 4, 15), c = ri(r, 25, 140), A = 0.5 * a * b * S(c);
        return { q: `A triangle has sides <strong>${a} cm</strong> and <strong>${b} cm</strong> with an angle of <strong>${c}°</strong> between them. Find its area to 1 decimal place.`, ...one(A, "cm²"),
          method: `Area = ½ab sin C = ½ × ${a} × ${b} × sin ${c}° = <strong>${r1(A).toFixed(1)} cm²</strong>.` };
      },
    },
    {
      id: "sinerule", name: "The sine rule", grade: 7,
      gen(r) {
        const A = ri(r, 30, 80), B = ri(r, 30, 80), a = ri(r, 5, 15);
        if (A + B >= 160) return this.gen(r);
        const b = (a * S(B)) / S(A);
        return { q: `In triangle ABC, angle A = <strong>${A}°</strong>, angle B = <strong>${B}°</strong> and side a (opposite A) = <strong>${a} cm</strong>.<br>Find side b to 1 decimal place.`, ...one(b),
          method: `Sine rule: a/sin A = b/sin B.<br>b = ${a} × sin ${B}° ÷ sin ${A}° = <strong>${r1(b).toFixed(1)} cm</strong>.` };
      },
    },
    {
      id: "cosrule", name: "The cosine rule", grade: 7,
      gen(r) {
        const b = ri(r, 4, 14), c = ri(r, 4, 14), A = ri(r, 30, 130);
        if (r() < 0.6) { const a = Math.sqrt(b * b + c * c - 2 * b * c * C(A));
          return { q: `In triangle ABC, b = <strong>${b} cm</strong>, c = <strong>${c} cm</strong> and the angle between them, A = <strong>${A}°</strong>. Find side a to 1 decimal place.`, ...one(a),
            method: `Cosine rule: a² = b² + c² − 2bc cos A = ${b * b} + ${c * c} − 2 × ${b} × ${c} × cos ${A}° = ${(a * a).toFixed(3)}.<br>a = <strong>${r1(a).toFixed(1)} cm</strong>.` }; }
        let x, y, z; do { x = ri(r, 4, 12); y = ri(r, 4, 12); z = ri(r, 4, 12); } while (x + y <= z || x + z <= y || y + z <= x);
        const ang = deg(Math.acos((y * y + z * z - x * x) / (2 * y * z)));
        return { q: `A triangle has sides <strong>${x} cm, ${y} cm and ${z} cm</strong>. Find the angle opposite the ${x} cm side, to 1 decimal place.`, ...one(ang, "°"), show: `${r1(ang).toFixed(1)}°`,
          method: `cos A = (b² + c² − a²) ÷ 2bc = (${y * y} + ${z * z} − ${x * x}) ÷ ${2 * y * z} = ${((y * y + z * z - x * x) / (2 * y * z)).toFixed(4)}.<br>A = cos⁻¹(…) = <strong>${r1(ang).toFixed(1)}°</strong>.` };
      },
    },
    {
      id: "choose", name: "Choosing the rule, and trig graphs", grade: 8,
      gen(r) {
        if (r() < 0.5) {
          const items = [["two sides and the angle between them, and you want the third side", "Cosine rule"], ["all three sides, and you want an angle", "Cosine rule"], ["two angles and one side, and you want another side", "Sine rule"], ["two sides and the angle between them, and you want the area", "½ab sin C"], ["a right-angled triangle with two sides, and you want an angle", "SOH CAH TOA"]];
          const [d, c] = pick(r, items);
          return { q: `You know <strong>${d}</strong>. What should you use?`, ...mc(r, c, ["Sine rule", "Cosine rule", "½ab sin C", "SOH CAH TOA"].filter((x) => x !== c)), method: `Sine rule: pairs of opposite sides and angles. Cosine rule: SAS for a side, or SSS for an angle. Right-angled triangles: SOH CAH TOA.<br>Answer: <strong>${c}</strong>.` };
        }
        const [fn, val, sols] = pick(r, [["sin x", "0.5", [30, 150]], ["cos x", "0.5", [60, 300]], ["sin x", "−0.5", [210, 330]], ["tan x", "1", [45, 225]], ["cos x", "−0.5", [120, 240]], ["sin x", "1", [90]], ["cos x", "0", [90, 270]]]);
        return { q: `Solve <strong>${fn} = ${val}</strong> for 0° ≤ x ≤ 360°.`, type: "list", answer: sols, suffix: "", placeholder: "e.g. 30, 150",
          method: `Use your calculator for the first solution, then the symmetry of the ${fn.split(" ")[0]} graph to find the others in 0°–360°.<br>Answer: <strong>x = ${sols.join("° or ")}°</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "pythagoras-and-trigonometry", title: "Pythagoras' theorem and trigonometry", strand: "Geometry and measures",
    intro: "Pythagoras' theorem, SOH CAH TOA, exact values, 3D problems, the sine and cosine rules and trig graphs.",
    skills,
  };
})();
