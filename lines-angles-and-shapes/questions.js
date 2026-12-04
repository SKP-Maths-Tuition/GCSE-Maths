/* Lines, angles and shapes – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, mc, shuffle } = window.Practice.util;
  const D = window.Diagrams;

  const skills = [
    {
      id: "angletypes", name: "Types of angles and triangles", grade: 1,
      gen(r) {
        if (r() < 0.5) { const a = pick(r, [ri(r, 5, 85), ri(r, 95, 175), ri(r, 185, 355), 90]); const t = a < 90 ? "Acute" : a === 90 ? "Right angle" : a < 180 ? "Obtuse" : "Reflex";
          return { q: `What type of angle is <strong>${a}°</strong>?`, ...mc(r, t, ["Acute", "Obtuse", "Reflex", "Right angle"].filter((x) => x !== t)),
            method: `Acute: less than 90°. Right angle: exactly 90°. Obtuse: between 90° and 180°. Reflex: between 180° and 360°.<br>${a}° is <strong>${t.toLowerCase()}</strong>.` }; }
        const v = ri(r, 0, 2);
        const [desc, t] = v === 0 ? ["all three sides are equal", "Equilateral"] : v === 1 ? [`two angles are ${ri(r, 30, 75)}° and one is different`, "Isosceles"] : ["one angle is exactly 90°", "Right-angled"];
        return { q: `In a triangle, <strong>${desc}</strong>. What type of triangle is it?`, ...mc(r, t, ["Equilateral", "Isosceles", "Right-angled", "Scalene"].filter((x) => x !== t)),
          method: `Equilateral: 3 equal sides and angles (60°). Isosceles: 2 equal sides and 2 equal angles. Right-angled: one 90° angle. Scalene: all different.<br>Answer: <strong>${t}</strong>.` };
      },
    },
    {
      id: "anglefacts", name: "Angles on a line, around a point and in a triangle", grade: 2,
      gen(r) {
        const v = ri(r, 0, 2);
        if (v === 0) { const a = ri(r, 20, 160); return { q: `Two angles lie on a <strong>straight line</strong>. One is <strong>${a}°</strong>. What is the other angle, x?`, type: "num", answer: 180 - a, suffix: "°", method: `Angles on a straight line add up to 180°: x = 180 − ${a} = <strong>${180 - a}°</strong>.` }; }
        if (v === 1) { const a = ri(r, 40, 150), b = ri(r, 40, 300 - a); return { q: `Three angles meet at a <strong>point</strong>. Two of them are <strong>${a}°</strong> and <strong>${b}°</strong>. Find the third angle, x.`, type: "num", answer: 360 - a - b, suffix: "°", method: `Angles around a point add up to 360°: x = 360 − ${a} − ${b} = <strong>${360 - a - b}°</strong>.` }; }
        const a = ri(r, 25, 100), b = ri(r, 20, 150 - a);
        return { q: `Find angle x in this triangle.${D.triangle([[0, 0], [8, 0], [3, 5]], [], [`${a}°`, `${b}°`, "x"])}`, type: "num", answer: 180 - a - b, suffix: "°", method: `Angles in a triangle add up to 180°: x = 180 − ${a} − ${b} = <strong>${180 - a - b}°</strong>.` };
      },
    },
    {
      id: "georeason", name: "Geometric reasoning: proof, congruence and prisms", grade: 3,
      gen(r) {
        const [qq, ans, wrong, why] = pick(r, [
          ["Why do the angles in a triangle add up to 180°? Draw a line through one corner parallel to the opposite side. Then…", "The three angles make a straight line, using alternate angles", ["The angles are all 60°", "A triangle is half a square", "You can measure them with a protractor"], "The two angles next to the parallel line are alternate angles equal to the triangle's other two angles, and all three sit on a straight line (180°)."],
          ["Two triangles have all three pairs of sides equal. Which congruence condition is that?", "SSS", ["SAS", "ASA", "AAA"], "Three sides equal (SSS) means the triangles are congruent."],
          ["Two triangles have two sides and the angle between them equal. Which condition is that?", "SAS", ["SSS", "ASA", "RHS"], "Two sides and the included angle (SAS) means congruent."],
          ["Two triangles both have the same three angles. Must they be congruent?", "No, they could be different sizes", ["Yes, always", "Only if they're right-angled", "Only if they're isosceles"], "Equal angles (AAA) means similar, not necessarily congruent: one could be an enlargement."],
          ["Two right-angled triangles have equal hypotenuses and one other pair of equal sides. Which condition is that?", "RHS", ["SAS", "SSS", "ASA"], "Right angle, hypotenuse and side (RHS) means congruent."],
          ["Which of these solids is a prism?", "A triangular-based solid with the same triangle all the way through", ["A cone", "A square-based pyramid", "A sphere"], "A prism has two identical parallel ends joined by flat faces: the same cross-section all the way through."],
          ["A prism has a hexagon at each end. How many faces does it have?", "8", ["6", "12", "7"], "2 hexagonal ends + 6 rectangles joining them = 8 faces."],
          ["For any circle, circumference ÷ diameter is always…", "π (about 3.14)", ["2", "The radius", "Different for each circle"], "Every circle's circumference is π times its diameter, so C ÷ d = π."],
          ["In a right-angled triangle, the longest side is called…", "The hypotenuse", ["The adjacent", "The base", "The diagonal"], "The longest side, opposite the right angle, is the hypotenuse. Pythagoras' theorem links it to the other two sides: a² + b² = c²."]]);
        return { q: qq, ...mc(r, ans, wrong), method: `${why}<br>Answer: <strong>${ans}</strong>.` };
      },
    },
    {
      id: "parallel", name: "Angles in parallel lines", grade: 3,
      gen(r) {
        const rel = pick(r, ["corresponding", "alternate", "co-interior", "vertically opposite"]);
        // Positions at each crossing: 0 top-left, 1 top-right, 2 bottom-right, 3 bottom-left.
        // The transversal slopes down to the right, so 0 and 2 are acute and 1 and 3 are obtuse.
        const p = ri(r, 0, 3), acute = ri(r, 35, 80), a = p % 2 === 0 ? acute : 180 - acute;
        let at, pos, ans, reason;
        if (rel === "corresponding") { at = 1; pos = p; ans = a; reason = "Corresponding angles are equal (F shape)."; }
        else if (rel === "alternate") { if (p === 0 || p === 1) return this.gen(r); at = 1; pos = (p + 2) % 4; ans = a; reason = "Alternate angles are equal (Z shape)."; }
        else if (rel === "co-interior") { if (p === 0 || p === 1) return this.gen(r); at = 1; pos = p === 2 ? 1 : 0; ans = 180 - a; reason = "Co-interior angles add up to 180° (C shape)."; }
        else { at = 0; pos = (p + 2) % 4; ans = a; reason = "Vertically opposite angles are equal."; }
        return { q: `Find the angle x. The arrows show the lines are parallel.${D.parallel([{ at: 0, pos: p, label: a + "°" }, { at, pos, label: "x" }])}`, type: "num", answer: ans, suffix: "°",
          method: `${reason}<br>x = <strong>${ans}°</strong>.` };
      },
    },
    {
      id: "isosceles", name: "Angle problems with triangles", grade: 3,
      gen(r) {
        if (r() < 0.5) { const top = ri(r, 10, 70) * 2; return { q: `An isosceles triangle has one angle of <strong>${top}°</strong> between its two equal sides. Find each of the other two angles.`, type: "num", answer: (180 - top) / 2, suffix: "°",
          method: `The other two angles are equal: (180 − ${top}) ÷ 2 = <strong>${(180 - top) / 2}°</strong>.` }; }
        const a = ri(r, 30, 80), b = ri(r, 30, 80);
        return { q: `In triangle ABC, angle A = <strong>${a}°</strong> and angle B = <strong>${b}°</strong>. Side BC is extended past C. Find the <strong>exterior angle</strong> at C.`, type: "num", answer: a + b, suffix: "°",
          method: `The exterior angle of a triangle equals the sum of the two opposite interior angles: ${a} + ${b} = <strong>${a + b}°</strong>.<br>(Or: angle C = 180 − ${a} − ${b} = ${180 - a - b}°, then 180 − ${180 - a - b} = ${a + b}°.)` };
      },
    },
    {
      id: "polygons", name: "Interior and exterior angles of polygons", grade: 4,
      gen(r) {
        const [n, name] = pick(r, [[5, "pentagon"], [6, "hexagon"], [8, "octagon"], [9, "nonagon"], [10, "decagon"], [12, "dodecagon"], [15, "15-sided polygon"], [20, "20-sided polygon"]]);
        const v = ri(r, 0, 3);
        if (v === 0) return { q: `Work out the size of each <strong>exterior angle</strong> of a regular ${name}.`, type: "num", answer: 360 / n, suffix: "°", method: `Exterior angles add up to 360°: 360 ÷ ${n} = <strong>${+(360 / n).toFixed(2)}°</strong>.` };
        if (v === 1) return { q: `Work out the size of each <strong>interior angle</strong> of a regular ${name}.`, type: "num", answer: 180 - 360 / n, suffix: "°", method: `Exterior angle = 360 ÷ ${n} = ${+(360 / n).toFixed(2)}°. Interior = 180 − ${+(360 / n).toFixed(2)} = <strong>${+(180 - 360 / n).toFixed(2)}°</strong>.` };
        if (v === 2) return { q: `Work out the <strong>sum of the interior angles</strong> of a ${name}.`, type: "num", answer: (n - 2) * 180, suffix: "°", method: `Sum = (n − 2) × 180 = (${n} − 2) × 180 = <strong>${(n - 2) * 180}°</strong>.` };
        const ext = pick(r, [10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72]);
        return { q: `Each exterior angle of a regular polygon is <strong>${ext}°</strong>. How many sides does it have?`, type: "num", answer: 360 / ext, suffix: "sides", method: `Number of sides = 360 ÷ exterior angle = 360 ÷ ${ext} = <strong>${360 / ext}</strong>.` };
      },
    },
    {
      id: "bearings", name: "Bearings", grade: 4,
      gen(r) {
        const v = ri(r, 0, 4), three = (b) => String(b).padStart(3, "0") + "°";
        if (v === 0) {
          const b = ri(r, 19, 35) * 10 + pick(r, [0, 5]), t = 360 - b;
          return { q: `Work out the <strong>bearing of B from A</strong>. The angle marked is measured anticlockwise from North.${D.bearing({ b, mark: "acw", label: t + "°" })}`, type: "num", answer: b, suffix: "°", show: three(b),
            method: `Bearings are measured <strong>clockwise from North</strong>. The angle marked goes the other way, so the bearing is 360 − ${t} = <strong>${three(b)}</strong>.` };
        }
        if (v === 1) {
          const b = ri(r, 2, 17) * 10 + pick(r, [0, 5]);
          return { q: `Write down the <strong>bearing of B from A</strong>. Give it as three figures.${D.bearing({ b, mark: "bearing" })}`, type: "num", answer: b, suffix: "°", show: three(b),
            method: `Start facing North at A and turn clockwise to the line AB: ${b}°. Bearings always have three figures, so it's <strong>${three(b)}</strong>.` };
        }
        if (v === 2) {
          const b = ri(r, 1, 34) * 10 + pick(r, [0, 5]), back = (b + 180) % 360;
          return { q: `The bearing of B from A is <strong>${three(b)}</strong>. Work out the <strong>bearing of A from B</strong>.${D.bearing({ b, mark: "bearing", label: three(b), northAtB: true })}`, type: "num", answer: back, suffix: "°", show: three(back),
            method: `The two bearings differ by 180° (the North lines are parallel).<br>${b < 180 ? `${b} + 180` : `${b} − 180`} = <strong>${three(back)}</strong>.` };
        }
        if (v === 3) {
          const [dir, b] = pick(r, [["north-east", 45], ["east", 90], ["south-east", 135], ["south", 180], ["south-west", 225], ["west", 270], ["north-west", 315]]);
          return { q: `A ship sails due <strong>${dir}</strong>. What bearing is that?`, type: "num", answer: b, suffix: "°", show: three(b),
            method: `Measure clockwise from North: East is 090°, South is 180°, West is 270°, and the in-between directions are halfway.<br>${dir[0].toUpperCase() + dir.slice(1)} is <strong>${three(b)}</strong>.` };
        }
        const b = ri(r, 1, 9) * 10 - pick(r, [0, 5]), c = three(b);
        return { q: `Which is the correct way to write a bearing of <strong>${b}°</strong>?`, ...mc(r, c, [`${b}°`, `${b}0°`, `${360 - b}°`, `0${b}0°`]),
          method: `Bearings are always written with <strong>three figures</strong>, so ${b}° is written <strong>${c}</strong>.` };
      },
    },
    {
      id: "constructions", name: "Constructions and loci", grade: 4,
      gen(r) {
        const v = ri(r, 0, 4);
        if (v === 0) {
          const [kind, ans] = pick(r, [["perp", "The perpendicular bisector of AB"], ["angle", "The bisector of the angle at O"], ["point", "The perpendicular from P to the line"], ["triangle", "A triangle from three given side lengths"]]);
          return { q: `The orange arcs were drawn with compasses. What has been constructed (in blue)?${D.construction(kind)}`, ...mc(r, ans, ["The perpendicular bisector of AB", "The bisector of the angle at O", "The perpendicular from P to the line", "A triangle from three given side lengths"].filter((x) => x !== ans).slice(0, 3)),
            method: `${{ perp: "Equal arcs from A and B meet above and below the line; joining them gives the perpendicular bisector (it cuts AB in half at 90°).", angle: "An arc from O cuts both arms; equal arcs from those points meet inside the angle; joining to O bisects the angle.", point: "An arc from P cuts the line twice; equal arcs from those points meet below; joining to P gives the perpendicular.", triangle: "Arcs of the two given lengths from A and B meet at the third corner." }[kind]}<br>Answer: <strong>${ans}</strong>.<br>Each of these makes a rhombus from four equal arcs.` };
        }
        if (v === 1) {
          const d = ri(r, 2, 9), right = `A circle, centre A, radius ${d} cm`;
          return { q: `What is the locus of all points exactly <strong>${d} cm from a point A</strong>?${D.construction("locus", { r: `${d} cm` })}`, ...mc(r, right, [`A straight line ${d} cm long`, `A square with sides ${d} cm`, `A circle, centre A, radius ${2 * d} cm`]),
            method: `Every point on a circle is the same distance from the centre, so the locus is <strong>${right.toLowerCase()}</strong>.` };
        }
        if (v === 2) {
          const ang = ri(r, 25, 75) * 2, half = ang / 2, ask = pick(r, ["half", "cross", "other"]);
          if (ask === "cross") return { q: `The two diagonals of a rhombus cross each other. What is the angle between them?`, type: "num", answer: 90, suffix: "°",
            method: `The diagonals of a rhombus always cross at <strong>90°</strong> and cut each other in half. That's why compass constructions (which make a rhombus) give perpendicular lines.` };
          if (ask === "other") return { q: `A rhombus has an angle of <strong>${ang}°</strong>. What is the size of the angle next to it?`, type: "num", answer: 180 - ang, suffix: "°",
            method: `Next-door angles in a rhombus (a parallelogram) add up to 180°: 180 − ${ang} = <strong>${180 - ang}°</strong>.` };
          return { q: `A rhombus has an angle of <strong>${ang}°</strong>. A diagonal is drawn from that corner. What angle does it make with each side?`, type: "num", answer: half, suffix: "°",
            method: `The diagonals of a rhombus <strong>bisect</strong> its angles: ${ang} ÷ 2 = <strong>${half}°</strong>. That's why the angle-bisector construction works.` };
        }
        if (v === 3) {
          const ab = ri(r, 6, 10), ac = ri(r, 4, ab), bc = ri(r, Math.max(ab - ac + 1, 3), Math.min(ab + ac - 1, 9)), from = pick(r, ["A", "B"]), ans = from === "A" ? ac : bc;
          return { q: `To construct triangle ABC with <strong>AB = ${ab} cm, AC = ${ac} cm and BC = ${bc} cm</strong>, you draw AB first. What should the compasses be set to when you draw the arc from <strong>${from}</strong>?`, type: "num", answer: ans, suffix: "cm",
            method: `The arc from ${from} finds all points ${from === "A" ? "AC" : "BC"} away from ${from}: set the compasses to <strong>${ans} cm</strong>. Where the two arcs cross is C.` };
        }
        const len = ri(r, 4, 12) * 2;
        return { q: `The perpendicular bisector of a line AB is constructed. AB is <strong>${len} cm</strong> long. How far from A does the bisector cross AB?`, type: "num", answer: len / 2, suffix: "cm",
          method: `The perpendicular bisector cuts AB exactly in half (at 90°): ${len} ÷ 2 = <strong>${len / 2} cm</strong>.` };
      },
    },
    {
      id: "circleparts", name: "Parts of a circle", grade: 4,
      gen(r) {
        const parts = [["Tangent", "a straight line that touches the circle at exactly one point"], ["Chord", "a straight line joining two points on the circle"], ["Arc", "part of the circumference"], ["Sector", "a 'pizza slice' region between two radii and an arc"], ["Segment", "the region between a chord and an arc"], ["Radius", "a line from the centre to the circumference"]];
        const [name, desc] = pick(r, parts);
        return { q: `What is the name for <strong>${desc}</strong>?`, ...mc(r, name, shuffle(r, parts.filter((p) => p[0] !== name).map((p) => p[0])).slice(0, 3)), method: `A <strong>${name.toLowerCase()}</strong> is ${desc}.` };
      },
    },
    {
      id: "congruence", name: "Congruence and similarity", grade: 5,
      gen(r) {
        const cases = [["SSS", "all three sides of one triangle are equal to all three sides of the other"], ["SAS", "two sides and the angle between them are equal"], ["ASA", "two angles and the side between them are equal"], ["RHS", "both have a right angle, equal hypotenuses and one other equal side"]];
        if (r() < 0.75) { const [c, d] = pick(r, cases); return { q: `Two triangles are congruent because <strong>${d}</strong>. Which condition is this?`, ...mc(r, c, ["SSS", "SAS", "ASA", "RHS", "AAA"].filter((x) => x !== c).slice(0, 3)),
          method: `SSS: three sides. SAS: two sides and the included angle. ASA (or AAS): two angles and a side. RHS: right angle, hypotenuse, side.<br>Answer: <strong>${c}</strong>. (AAA shows triangles are similar, not congruent.)` }; }
        return { q: `Two triangles have all three angles equal, but different side lengths. What are they?`, ...mc(r, "Similar but not congruent", ["Congruent", "Neither similar nor congruent", "Congruent and similar"]), method: `Equal angles mean the same shape (<strong>similar</strong>); different sizes mean they are not congruent.` };
      },
    },
    {
      id: "tangentradius", name: "Tangents and radii", grade: 6,
      gen(r) {
        const a = ri(r, 20, 70);
        if (r() < 0.5) return { q: `PT is a tangent to a circle with centre O, touching it at T. Angle TOP = <strong>${a}°</strong>. Find angle OPT.`, type: "num", answer: 90 - a, suffix: "°",
          method: `A tangent meets a radius at 90°, so angle OTP = 90°.<br>Angles in triangle OTP: 180 − 90 − ${a} = <strong>${90 - a}°</strong>.` };
        const b = ri(r, 20, 80) * 2;
        return { q: `Two tangents from a point P touch a circle with centre O at A and B. Angle APB = <strong>${b}°</strong>. Find angle AOB.`, type: "num", answer: 180 - b, suffix: "°",
          method: `Angles OAP and OBP are 90° (tangent meets radius). The angles in quadrilateral OAPB add up to 360°: 360 − 90 − 90 − ${b} = <strong>${180 - b}°</strong>.` };
      },
    },
    {
      id: "circletheorems", name: "Circle theorems", grade: 7,
      gen(r) {
        const v = ri(r, 0, 4);
        if (v === 0) { const c = ri(r, 25, 85); return { q: `A, B and C are on a circle with centre O. Angle ACB (at the circumference) = <strong>${c}°</strong>. Find the angle AOB at the centre.`, type: "num", answer: 2 * c, suffix: "°", method: `The angle at the centre is twice the angle at the circumference: 2 × ${c} = <strong>${2 * c}°</strong>.` }; }
        if (v === 1) { const c = ri(r, 20, 80); return { q: `A, B, C and D lie on a circle. Angle ACB = <strong>${c}°</strong>. C and D are on the same side of AB. Find angle ADB.`, type: "num", answer: c, suffix: "°", method: `Angles in the same segment are equal: angle ADB = <strong>${c}°</strong>.` }; }
        if (v === 2) { const a = ri(r, 50, 130); return { q: `ABCD is a cyclic quadrilateral. Angle A = <strong>${a}°</strong>. Find angle C.`, type: "num", answer: 180 - a, suffix: "°", method: `Opposite angles in a cyclic quadrilateral add up to 180°: 180 − ${a} = <strong>${180 - a}°</strong>.` }; }
        if (v === 3) { const a = ri(r, 20, 70); return { q: `AB is a diameter of a circle and C is a point on the circle. Angle CAB = <strong>${a}°</strong>. Find angle CBA.`, type: "num", answer: 90 - a, suffix: "°", method: `The angle in a semicircle is 90°, so angle ACB = 90°. Then 180 − 90 − ${a} = <strong>${90 - a}°</strong>.` }; }
        const a = ri(r, 30, 75);
        return { q: `A tangent touches a circle at A. AB is a chord, and the angle between the tangent and AB is <strong>${a}°</strong>. C is on the circle in the other segment. Find angle ACB.`, type: "num", answer: a, suffix: "°", method: `Alternate segment theorem: the angle between a tangent and a chord equals the angle in the alternate segment. Angle ACB = <strong>${a}°</strong>.` };
      },
    },
    {
      id: "proofs", name: "Geometric proof", grade: 8,
      gen(r) {
        const items = [
          ["Why is the angle in a semicircle 90°?", "The angle at the centre (180°, a straight line) is twice the angle at the circumference", ["Opposite angles in a cyclic quadrilateral add to 180°", "A tangent meets a radius at 90°", "Base angles of an isosceles triangle are equal"]],
          ["In a proof that the angle at the centre is twice the angle at the circumference, why are the triangles formed with the centre isosceles?", "Two of their sides are radii, so they are equal", ["They contain a right angle", "They are similar triangles", "Their angles add up to 180°"]],
          ["ABCD is a parallelogram. Which condition proves triangle ABC is congruent to triangle CDA?", "SSS: AB = CD, BC = DA and AC is shared", ["AAA: all angles are equal", "RHS: they have right angles", "They have the same area"]],
          ["Which fact proves opposite angles of a cyclic quadrilateral add to 180°?", "The angles at the centre for the two arcs add up to 360°, and each angle at the circumference is half of one", ["Angles in a triangle add to 180°", "Alternate angles are equal", "Angles in the same segment are equal"]],
        ];
        const [q, c, w] = pick(r, items);
        return { q, ...mc(r, c, w), method: `<strong>${c}</strong>.<br>In a written proof, give a reason for every step, using the correct names for the facts and theorems.` };
      },
    },
  ];

  window.TOPIC = {
    id: "lines-angles-and-shapes", title: "Lines, angles and shapes", strand: "Geometry and measures",
    intro: "Angle facts, parallel lines, polygons, congruence and circle theorems.",
    skills,
  };
})();
