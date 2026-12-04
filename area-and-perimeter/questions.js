/* Area and perimeter – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nfmt, round2, mc } = window.Practice.util;
  const D = window.Diagrams;
  const r1 = (x) => Math.round(x * 10) / 10;

  const skills = [
    {
      id: "rectangle", name: "Area and perimeter of rectangles and squares", grade: 1,
      gen(r) {
        const w = ri(r, 3, 15), h = ri(r, 2, 12), area = r() < 0.5, u = pick(r, ["cm", "m"]);
        const fig = D.polygon([[0, 0], [w, 0], [w, h], [0, h]], [`${w} ${u}`, `${h} ${u}`, "", ""]);
        if (area) return { q: `Work out the <strong>area</strong> of this rectangle.${fig}`, type: "num", answer: w * h, suffix: `${u}²`, method: `Area = length × width = ${w} × ${h} = <strong>${w * h} ${u}²</strong>.` };
        return { q: `Work out the <strong>perimeter</strong> of this rectangle.${fig}`, type: "num", answer: 2 * (w + h), suffix: u, method: `Perimeter = distance all the way round = ${w} + ${h} + ${w} + ${h} = <strong>${2 * (w + h)} ${u}</strong>.` };
      },
    },
    {
      id: "polyperim", name: "Perimeter of polygons", grade: 1,
      gen(r) {
        const v = ri(r, 0, 2), POLY = [["equilateral triangle", 3], ["square", 4], ["regular pentagon", 5], ["regular hexagon", 6], ["regular octagon", 8]];
        if (v === 0) { const [name, n] = pick(r, POLY), s = ri(r, 3, 15);
          return { q: `A <strong>${name}</strong> has sides of <strong>${s} cm</strong>. What is its perimeter?`, type: "num", answer: n * s, suffix: "cm",
            method: `A ${name} has ${n} equal sides: ${n} × ${s} = <strong>${n * s} cm</strong>.` }; }
        if (v === 1) { const [name, n] = pick(r, POLY), s = ri(r, 3, 15);
          return { q: `A <strong>${name}</strong> has a perimeter of <strong>${n * s} cm</strong>. How long is each side?`, type: "num", answer: s, suffix: "cm",
            method: `${n} equal sides: ${n * s} ÷ ${n} = <strong>${s} cm</strong>.` }; }
        const [name, sides, know] = pick(r, [["isosceles triangle", (a, b) => [a, a, b], "two equal sides of"], ["rhombus", (a) => [a, a, a, a], "a side of"], ["kite", (a, b) => [a, a, b, b], "two short sides of"], ["parallelogram", (a, b) => [a, b, a, b], "sides of"]]);
        const a = ri(r, 4, 12), b = ri(r, 3, 14), list = sides(a, b), P = list.reduce((x, y) => x + y, 0);
        return { q: `A <strong>${name}</strong> has ${name === "rhombus" ? `a side of ${a} cm` : name === "isosceles triangle" ? `two equal sides of ${a} cm and a base of ${b} cm` : name === "kite" ? `two short sides of ${a} cm and two long sides of ${b} cm` : `sides of ${a} cm and ${b} cm`}. Work out its perimeter.`, type: "num", answer: P, suffix: "cm",
          method: `Use the shape's properties to find all the sides: ${list.join(" + ")} = <strong>${P} cm</strong>.` };
      },
    },
    {
      id: "shapes", name: "Area of triangles, parallelograms, trapezia and kites", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) { const b = ri(r, 4, 16), h = ri(r, 3, 12), o = ri(r, 1, b - 1);
          return { q: `Work out the area of this triangle.${D.polygon([[0, 0], [b, 0], [o, h]], [`${b} cm`, "", ""], { dashed: [[2, [o, 0]]] })}<p class="hint">The perpendicular height is ${h} cm.</p>`, type: "num", answer: (b * h) / 2, suffix: "cm²",
            method: `Area of a triangle = ½ × base × perpendicular height = ½ × ${b} × ${h} = <strong>${nfmt((b * h) / 2)} cm²</strong>.` }; }
        if (v === 1) { const b = ri(r, 5, 14), h = ri(r, 3, 10), s = ri(r, 2, 4);
          return { q: `Work out the area of this parallelogram.${D.polygon([[0, 0], [b, 0], [b + s, h], [s, h]], [`${b} cm`, "", "", ""], { dashed: [[3, [s, 0]]] })}<p class="hint">The perpendicular height is ${h} cm.</p>`, type: "num", answer: b * h, suffix: "cm²",
            method: `Area of a parallelogram = base × perpendicular height = ${b} × ${h} = <strong>${b * h} cm²</strong>. (Don't use the slanted side.)` }; }
        if (v === 2) { const a = ri(r, 3, 9), b = a + ri(r, 2, 8), h = ri(r, 2, 10), o = ri(r, 0, b - a);
          return { q: `Work out the area of this trapezium.${D.polygon([[0, 0], [b, 0], [o + a, h], [o, h]], [`${b} cm`, "", `${a} cm`, ""], { dashed: [[3, [o, 0]]] })}<p class="hint">The perpendicular height is ${h} cm.</p>`, type: "num", answer: ((a + b) / 2) * h, suffix: "cm²",
            method: `Area of a trapezium = ½(a + b) × h = ½ × (${a} + ${b}) × ${h} = <strong>${nfmt(((a + b) / 2) * h)} cm²</strong>.` }; }
        const d1 = ri(r, 4, 14), d2 = ri(r, 4, 12);
        return { q: `A kite has diagonals of <strong>${d1} cm</strong> and <strong>${d2} cm</strong>. Work out its area.`, type: "num", answer: (d1 * d2) / 2, suffix: "cm²",
          method: `Area of a kite = ½ × diagonal × diagonal = ½ × ${d1} × ${d2} = <strong>${nfmt((d1 * d2) / 2)} cm²</strong>.` };
      },
    },
    {
      id: "compound", name: "Compound shapes", grade: 3,
      gen(r) {
        const W = ri(r, 8, 16), H = ri(r, 7, 14), w = ri(r, Math.ceil(W / 3), W - 3), h = ri(r, Math.ceil(H / 3), H - 3);
        const pts = [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
        const labels = [`${W}`, `${H - h}`, `${w}`, `${h}`, `${W - w}`, `${H}`].map((s) => s + " cm");
        const area = W * H - w * h, per = 2 * (W + H);
        if (r() < 0.6) return { q: `Work out the <strong>area</strong> of this shape. All corners are right angles.${D.polygon(pts, labels)}`, type: "num", answer: area, suffix: "cm²",
          method: `Split it into rectangles, or take the missing corner away from the big rectangle: ${W} × ${H} − ${w} × ${h} = ${W * H} − ${w * h} = <strong>${area} cm²</strong>.` };
        return { q: `Work out the <strong>perimeter</strong> of this shape. All corners are right angles.${D.polygon(pts, labels)}`, type: "num", answer: per, suffix: "cm",
          method: `Add every side: ${labels.map((l) => l.replace(" cm", "")).join(" + ")} = <strong>${per} cm</strong>.` };
      },
    },
    {
      id: "circles", name: "Area and circumference of circles", grade: 4,
      gen(r) {
        const rad = ri(r, 2, 15), useD = r() < 0.4, area = r() < 0.5, exact = r() < 0.3;
        const fig = useD ? D.circle({ diameter: `${2 * rad} cm` }) : D.circle({ r: `${rad} cm` });
        if (area) {
          if (exact) return { q: `Work out the <strong>area</strong> of this circle. Give your answer in terms of π.${fig}`, type: "expr", expr: `${rad * rad}*p`, show: `${rad * rad}π cm²`, keys: ["π"], placeholder: "e.g. 25π",
            method: `${useD ? `Radius = ${2 * rad} ÷ 2 = ${rad} cm. ` : ""}Area = πr² = π × ${rad}² = <strong>${rad * rad}π cm²</strong>.` };
          const ans = r1(Math.PI * rad * rad);
          return { q: `Work out the <strong>area</strong> of this circle. Give your answer to 1 decimal place.${fig}`, type: "num", answer: ans, tol: 0.051, suffix: "cm²", show: `${ans.toFixed(1)} cm²`,
            method: `${useD ? `Radius = ${2 * rad} ÷ 2 = ${rad} cm. ` : ""}Area = πr² = π × ${rad}² = ${(Math.PI * rad * rad).toFixed(3)}… = <strong>${ans.toFixed(1)} cm²</strong>.` };
        }
        if (exact) return { q: `Work out the <strong>circumference</strong> of this circle. Give your answer in terms of π.${fig}`, type: "expr", expr: `${2 * rad}*p`, show: `${2 * rad}π cm`, keys: ["π"], placeholder: "e.g. 10π",
          method: `Circumference = πd = π × ${2 * rad} = <strong>${2 * rad}π cm</strong>.` };
        const ans = r1(2 * Math.PI * rad);
        return { q: `Work out the <strong>circumference</strong> of this circle. Give your answer to 1 decimal place.${fig}`, type: "num", answer: ans, tol: 0.051, suffix: "cm", show: `${ans.toFixed(1)} cm`,
          method: `Circumference = πd = π × ${2 * rad} = ${(2 * Math.PI * rad).toFixed(3)}… = <strong>${ans.toFixed(1)} cm</strong>.` };
      },
    },
    {
      id: "sectors", name: "Arcs and sectors", grade: 5,
      gen(r) {
        const rad = ri(r, 3, 15), ang = pick(r, [30, 40, 45, 60, 72, 80, 90, 100, 120, 135, 150, 210, 240, 270]), fig = D.circle({ r: `${rad} cm`, angle: ang });
        const frac = `${ang}/360`;
        if (r() < 0.5) { const ans = r1((ang / 360) * Math.PI * rad * rad);
          return { q: `Work out the <strong>area</strong> of this sector. Give your answer to 1 decimal place.${fig}`, type: "num", answer: ans, tol: 0.051, suffix: "cm²", show: `${ans.toFixed(1)} cm²`,
            method: `Sector area = ${frac} × πr² = ${frac} × π × ${rad}² = <strong>${ans.toFixed(1)} cm²</strong>.` }; }
        const arc = (ang / 360) * 2 * Math.PI * rad, per = r() < 0.5;
        const ans = r1(per ? arc + 2 * rad : arc);
        return { q: `Work out the <strong>${per ? "perimeter of this sector" : "arc length"}</strong>. Give your answer to 1 decimal place.${fig}`, type: "num", answer: ans, tol: 0.051, suffix: "cm", show: `${ans.toFixed(1)} cm`,
          method: `Arc length = ${frac} × πd = ${frac} × π × ${2 * rad} = ${arc.toFixed(3)}…${per ? `<br>Perimeter = arc + 2 radii = ${arc.toFixed(3)} + ${2 * rad}` : ""} = <strong>${ans.toFixed(1)} cm</strong>.` };
      },
    },
    {
      id: "exactpi", name: "Exact answers in terms of π", grade: 5,
      gen(r) {
        const v = ri(r, 0, 4), hint = "Give your answer in terms of π: type the number in front of π (typing π as well is fine).";
        const ans = (k, unit, how) => ({ type: "num", answer: k, suffix: `π ${unit}`, show: `${nfmt(k)}π ${unit}`, hint, method: `${how} = <strong>${nfmt(k)}π ${unit}</strong>.<br>Leaving π in the answer keeps it exact: no rounding.` });
        if (v === 0) { const rad = ri(r, 2, 15), d = r() < 0.5;
          return { q: `Work out the <strong>circumference</strong> of this circle. Give your answer in terms of π.${d ? D.circle({ diameter: `${2 * rad} cm` }) : D.circle({ r: `${rad} cm` })}`, ...ans(2 * rad, "cm", d ? `C = πd = π × ${2 * rad}` : `C = 2πr = 2 × π × ${rad}`) }; }
        if (v === 1) { const rad = ri(r, 2, 12), d = r() < 0.4;
          return { q: `Work out the <strong>area</strong> of this circle. Give your answer in terms of π.${d ? D.circle({ diameter: `${2 * rad} cm` }) : D.circle({ r: `${rad} cm` })}`, ...ans(rad * rad, "cm²", `${d ? `Radius = ${2 * rad} ÷ 2 = ${rad} cm.<br>` : ""}A = πr² = π × ${rad}²`) }; }
        if (v === 2) { const rad = ri(r, 1, 6) * 2;
          return { q: `A <strong>semicircle</strong> has radius <strong>${rad} cm</strong>. Work out its area in terms of π.`, ...ans((rad * rad) / 2, "cm²", `Area = ½ × πr² = ½ × π × ${rad}² = ½ × ${rad * rad}π`) }; }
        if (v === 3) {
          const [ang, rads] = pick(r, [[90, [2, 4, 6, 8, 10]], [60, [6, 12]], [120, [3, 6, 9]], [45, [4, 8]], [30, [6, 12]], [270, [2, 4, 6]]]), rad = pick(r, rads), arcQ = r() < 0.5;
          const k = arcQ ? (ang / 360) * 2 * rad : (ang / 360) * rad * rad;
          return { q: `Work out the <strong>${arcQ ? "arc length" : "area"}</strong> of this sector in terms of π.${D.circle({ r: `${rad} cm`, angle: ang })}`,
            ...ans(k, arcQ ? "cm" : "cm²", arcQ ? `Arc length = ${ang}/360 × 2πr = ${ang}/360 × ${2 * rad}π` : `Area = ${ang}/360 × πr² = ${ang}/360 × ${rad * rad}π`) };
        }
        const rad = ri(r, 2, 12), circ = r() < 0.5;
        return { q: `A circle has ${circ ? "circumference" : "area"} <strong>${circ ? 2 * rad : rad * rad}π cm${circ ? "" : "²"}</strong>. Work out its radius.`, type: "num", answer: rad, suffix: "cm",
          method: circ ? `2πr = ${2 * rad}π, so 2r = ${2 * rad} and r = <strong>${rad} cm</strong>.` : `πr² = ${rad * rad}π, so r² = ${rad * rad} and r = √${rad * rad} = <strong>${rad} cm</strong>.` };
      },
    },
    {
      id: "problems", name: "Area and perimeter problems", grade: 5,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const w = ri(r, 3, 12), l = ri(r, 4, 15); return { q: `A rectangle has an area of <strong>${w * l} cm²</strong> and a width of <strong>${w} cm</strong>. What is its perimeter?`, type: "num", answer: 2 * (w + l), suffix: "cm",
          method: `Length = area ÷ width = ${w * l} ÷ ${w} = ${l} cm.<br>Perimeter = 2 × (${l} + ${w}) = <strong>${2 * (w + l)} cm</strong>.` }; }
        if (v === 1) { const L = ri(r, 4, 12), W = ri(r, 3, 8), cov = pick(r, [5, 6, 8, 10]), price = pick(r, [12, 15, 18, 22]); const tins = Math.ceil((L * W) / cov);
          return { q: `A wall is <strong>${L} m</strong> long and <strong>${W} m</strong> high. One tin of paint covers <strong>${cov} m²</strong> and costs <strong>£${price}</strong>.<br>How much does it cost to buy enough paint for the wall?`, type: "num", answer: tins * price, prefix: "£", cur: "£",
            method: `Area = ${L} × ${W} = ${L * W} m². Tins: ${L * W} ÷ ${cov} = ${nfmt((L * W) / cov)}, so you need <strong>${tins}</strong> tins (round up).<br>Cost: ${tins} × £${price} = <strong>£${tins * price}</strong>.` }; }
        const s = ri(r, 4, 14), rad = s / 2, ans = r1(s * s - Math.PI * rad * rad);
        return { q: `A circle fits exactly inside a square of side <strong>${s} cm</strong>. Work out the area of the square <strong>not</strong> covered by the circle, to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm²", show: `${ans.toFixed(1)} cm²`,
          method: `Square: ${s}² = ${s * s} cm². Circle radius ${nfmt(rad)} cm: π × ${nfmt(rad)}² = ${(Math.PI * rad * rad).toFixed(3)} cm².<br>Difference: <strong>${ans.toFixed(1)} cm²</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "area-and-perimeter", title: "Area and perimeter", strand: "Geometry and measures",
    intro: "Rectangles, triangles, parallelograms, trapezia, compound shapes, circles, arcs and sectors.",
    skills,
  };
})();
