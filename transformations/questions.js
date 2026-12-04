/* Transformations – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nz, mc, nfmt, shuffle } = window.Practice.util;
  const D = window.Diagrams;
  const tri = (r) => { const x = ri(r, 1, 3), y = ri(r, 1, 3); return [[x, y], [x + ri(r, 2, 3), y], [x, y + ri(r, 2, 3)]]; };
  const G = (shapes, points = [], lines = [], range = 6) => D.grid({ xmin: -range, xmax: range, ymin: -range, ymax: range, unit: 20, shapes, points, lines });
  const vec = (a, b) => `(${a}, ${b})`;

  const skills = [
    {
      id: "symmetry", name: "Lines of symmetry and rotational symmetry", grade: 1,
      gen(r) {
        const SH = [["a square", 4, 4], ["a rectangle (not a square)", 2, 2], ["an equilateral triangle", 3, 3], ["a regular hexagon", 6, 6], ["an isosceles triangle", 1, 1], ["a parallelogram (not a rectangle)", 0, 2], ["a regular pentagon", 5, 5], ["a kite", 1, 1], ["a rhombus (not a square)", 2, 2]];
        const [n, lines, rot] = pick(r, SH);
        if (r() < 0.5) return { q: `How many <strong>lines of symmetry</strong> does ${n} have?`, type: "num", answer: lines, method: `A line of symmetry splits a shape into two mirror-image halves. ${n[0].toUpperCase() + n.slice(1)} has <strong>${lines}</strong>.` };
        return { q: `What is the <strong>order of rotational symmetry</strong> of ${n}?`, type: "num", answer: rot, method: `Count how many times it looks the same during one full turn. ${n[0].toUpperCase() + n.slice(1)} has order <strong>${rot}</strong>.${rot === 1 ? " (Order 1 means no rotational symmetry.)" : ""}` };
      },
    },
    {
      id: "ks3transform", name: "Translations and what transformations change", grade: 2,
      gen(r) {
        const v = ri(r, 0, 3);
        const tri = (x, y) => [[x, y], [x + 2, y], [x, y + 2]];
        if (v === 0) {
          const x = ri(r, -4, 0), y = ri(r, -4, 0); let a, b; do { a = nz(r, -3, 4); b = nz(r, -3, 3); } while (Math.abs(a) < 3 && Math.abs(b) < 3);
          const say = (n, p, m) => `${Math.abs(n)} ${n > 0 ? p : m}`;
          return { q: `Shape A is translated to shape B. Describe the translation.${D.grid({ xmin: -5, xmax: 6, ymin: -5, ymax: 5, unit: 22, shapes: [{ pts: tri(x, y), label: "A" }, { pts: tri(x + a, y + b), label: "B", color: "#ef6014" }] })}`,
            ...mc(r, `${say(a, "right", "left")} and ${say(b, "up", "down")}`, [`${say(-a, "right", "left")} and ${say(b, "up", "down")}`, `${say(a, "right", "left")} and ${say(-b, "up", "down")}`, `${say(b, "right", "left")} and ${say(a, "up", "down")}`]),
            method: `Pick one corner of A and the matching corner of B. Count across, then up or down: <strong>${say(a, "right", "left")} and ${say(b, "up", "down")}</strong>. That's the vector (${a}, ${b}). A translation only needs these two numbers.` };
        }
        if (v === 1) {
          const x = ri(r, -4, 3), y = ri(r, -4, 3), a = nz(r, -4, 4), b = nz(r, -4, 4);
          return { q: `The point (${x}, ${y}) is translated <strong>${Math.abs(a)} ${a > 0 ? "right" : "left"}</strong> and <strong>${Math.abs(b)} ${b > 0 ? "up" : "down"}</strong>. Where does it end up?`, type: "coord", answer: [x + a, y + b],
            method: `Add ${a} to x and ${b} to y: <strong>(${x + a}, ${y + b})</strong>.` };
        }
        if (v === 2) {
          const [t, ans, wrong] = pick(r, [
            ["translation", "Its position only", ["Its size", "Its shape", "Which way it faces"]],
            ["reflection", "Its position and which way round it faces", ["Its size", "Its angles", "Its side lengths"]],
            ["rotation", "Its position and which way it faces", ["Its size", "Its angles", "Its side lengths"]],
            ["enlargement (scale factor 2)", "Its size and position, but not its angles", ["Only its position", "Its angles", "Nothing at all"]]]);
          return { q: `A shape is transformed by a <strong>${t}</strong>. What can change?`, ...mc(r, ans, wrong),
            method: `Translations, reflections and rotations keep the shape and size the same (congruent). An enlargement changes the size but keeps the angles (similar).<br>For a ${t}: <strong>${ans.toLowerCase()}</strong>.` };
        }
        const [t, ans, wrong] = pick(r, [
          ["rotation", "The centre, the angle and the direction", ["Only the angle", "The angle and the direction", "A vector"]],
          ["translation", "A vector (how far across and how far up or down)", ["A centre and an angle", "A mirror line", "A scale factor"]],
          ["reflection", "The mirror line", ["A centre and an angle", "A vector", "A scale factor"]],
          ["enlargement", "The scale factor and the centre", ["Only the scale factor", "A mirror line", "An angle and a direction"]]]);
        return { q: `What information do you need to fully describe a <strong>${t}</strong>?`, ...mc(r, ans, wrong),
          method: `A ${t} is described by <strong>${ans.toLowerCase()}</strong>.` };
      },
    },
    {
      id: "scalefactor", name: "Scale factors of enlargements", grade: 2,
      gen(r) {
        const a = ri(r, 2, 8), k = pick(r, [2, 3, 4, 5]), b = ri(r, 2, 9);
        if (r() < 0.5) return { q: `A shape is enlarged. A side of length <strong>${a} cm</strong> becomes <strong>${a * k} cm</strong>. What is the scale factor?`, type: "num", answer: k, method: `Scale factor = new length ÷ old length = ${a * k} ÷ ${a} = <strong>${k}</strong>.` };
        return { q: `A rectangle ${a} cm by ${b} cm is enlarged by scale factor <strong>${k}</strong>. What is the length of the longer side of the new rectangle?`, type: "num", answer: Math.max(a, b) * k, suffix: "cm", method: `Multiply every length by ${k}: ${Math.max(a, b)} × ${k} = <strong>${Math.max(a, b) * k} cm</strong>.` };
      },
    },
    {
      id: "reflectaxes", name: "Reflecting in the axes", grade: 3,
      gen(r) {
        const t = tri(r), inX = r() < 0.5, [x, y] = t[0];
        return { q: `Triangle T is reflected in the <strong>${inX ? "x-axis" : "y-axis"}</strong>. Vertex A is at (${x}, ${y}). Where does A end up?${G([{ pts: t, label: "T" }], [{ x, y, label: "A" }])}`, type: "coord", answer: inX ? [x, -y] : [-x, y],
          method: `Reflecting in the ${inX ? "x-axis changes the sign of the y-coordinate" : "y-axis changes the sign of the x-coordinate"}: (${x}, ${y}) → <strong>(${inX ? x : -x}, ${inX ? -y : y})</strong>.` };
      },
    },
    {
      id: "enlarge1", name: "Enlarging by a positive scale factor", grade: 3,
      gen(r) {
        const k = pick(r, [2, 3]), x = ri(r, 1, 2), y = ri(r, 1, 2);
        return { q: `Triangle T is enlarged by scale factor <strong>${k}</strong> with centre of enlargement the origin (0, 0). Vertex A is at (${x}, ${y}). Where does A end up?${G([{ pts: [[x, y], [x + 1, y], [x, y + 1]], label: "" }], [{ x, y, label: "A" }, { x: 0, y: 0, label: "O" }])}`, type: "coord", answer: [k * x, k * y],
          method: `From the centre (0, 0), A is ${x} across and ${y} up. Multiply by ${k}: ${k * x} across and ${k * y} up. Image: <strong>(${k * x}, ${k * y})</strong>.` };
      },
    },
    {
      id: "reflectlines", name: "Reflecting in lines like x = 2 and y = −1", grade: 4,
      gen(r) {
        const k = nz(r, -3, 3), vert = r() < 0.5, x = ri(r, -5, 5), y = ri(r, -5, 5);
        const ans = vert ? [2 * k - x, y] : [x, 2 * k - y];
        if ((vert && x === k) || (!vert && y === k) || Math.abs(ans[0]) > 6 || Math.abs(ans[1]) > 6) return this.gen(r);
        const line = vert ? { x1: k, y1: -6, x2: k, y2: 6, label: `x = ${k}` } : { x1: -6, y1: k, x2: 6, y2: k, label: `y = ${k}` };
        return { q: `Point A (${x}, ${y}) is reflected in the line <strong>${vert ? "x" : "y"} = ${k}</strong>. What are the coordinates of its image?${G([], [{ x, y, label: "A" }], [line])}`, type: "coord", answer: ans,
          method: `A is ${Math.abs((vert ? x : y) - k)} unit${Math.abs((vert ? x : y) - k) > 1 ? "s" : ""} ${vert ? (x < k ? "left of" : "right of") : y < k ? "below" : "above"} the mirror line, so the image is the same distance on the other side.<br>Image: <strong>(${ans[0]}, ${ans[1]})</strong>.` };
      },
    },
    {
      id: "rotateorigin", name: "Rotating about the origin", grade: 4,
      gen(r) {
        const x = nz(r, -5, 5), y = nz(r, -5, 5), t = pick(r, ["90° clockwise", "90° anticlockwise", "180°"]);
        const ans = t === "180°" ? [-x, -y] : t === "90° clockwise" ? [y, -x] : [-y, x];
        return { q: `Point A (${x}, ${y}) is rotated <strong>${t}</strong> about the origin. Where does it end up?${G([], [{ x, y, label: "A" }, { x: 0, y: 0, label: "O" }])}`, type: "coord", answer: ans,
          method: `Use tracing paper, or the rules: 90° clockwise (x, y) → (y, −x); 90° anticlockwise (x, y) → (−y, x); 180° (x, y) → (−x, −y).<br>Image: <strong>(${ans[0]}, ${ans[1]})</strong>.` };
      },
    },
    {
      id: "enlargecentre", name: "Enlarging from a given centre", grade: 4,
      gen(r) {
        const k = pick(r, [2, 3]), cx = ri(r, -3, 1), cy = ri(r, -3, 1), dx = ri(r, -1, 2), dy = ri(r, -1, 2);
        if (!dx && !dy) return this.gen(r);
        const x = cx + dx, y = cy + dy, ans = [cx + k * dx, cy + k * dy];
        return { q: `Point A (${x}, ${y}) is enlarged by scale factor <strong>${k}</strong>, centre <strong>(${cx}, ${cy})</strong>. Find the image of A.`, type: "coord", answer: ans,
          method: `From the centre to A: ${dx} across, ${dy} up. Multiply by ${k}: ${k * dx} across, ${k * dy} up from the centre.<br>Image: (${cx} + ${k * dx}, ${cy} + ${k * dy}) = <strong>(${ans[0]}, ${ans[1]})</strong>.` };
      },
    },
    {
      id: "translate", name: "Translations, reflections in y = ±x, and rotations about any point", grade: 5,
      gen(r) {
        const x = nz(r, -4, 4), y = nz(r, -4, 4), v = ri(r, 0, 2);
        if (v === 0) { const a = nz(r, -4, 4), b = nz(r, -4, 4); return { q: `Point A (${x}, ${y}) is translated by the vector <strong>${vec(a, b)}</strong> (written as a column vector: ${a} across, ${b} up). Where does A end up?`, type: "coord", answer: [x + a, y + b],
          method: `Add the top number to x and the bottom number to y: (${x} + ${a}, ${y} + ${b}) = <strong>(${x + a}, ${y + b})</strong>.` }; }
        if (v === 1) { const neg = r() < 0.5, ans = neg ? [-y, -x] : [y, x]; return { q: `Point A (${x}, ${y}) is reflected in the line <strong>y = ${neg ? "−x" : "x"}</strong>. Find its image.`, type: "coord", answer: ans,
          method: `Reflecting in y = ${neg ? "−x swaps the coordinates and changes both signs" : "x swaps the coordinates"}: <strong>(${ans[0]}, ${ans[1]})</strong>.` }; }
        const cx = ri(r, -2, 2), cy = ri(r, -2, 2), dx = x - cx, dy = y - cy, ans = [cx + dy, cy - dx];
        return { q: `Point A (${x}, ${y}) is rotated <strong>90° clockwise</strong> about the point <strong>(${cx}, ${cy})</strong>. Find its image.`, type: "coord", answer: ans,
          method: `From the centre, A is (${dx}, ${dy}). Rotating 90° clockwise turns (a, b) into (b, −a): (${dy}, ${-dx}).<br>Add the centre back on: <strong>(${ans[0]}, ${ans[1]})</strong>.` };
      },
    },
    {
      id: "enlargefrac", name: "Fractional and negative scale factors", grade: 6,
      gen(r) {
        if (r() < 0.5) { const x = pick(r, [-4, -2, 2, 4, 6]), y = pick(r, [-4, 2, 4, 6]);
          return { q: `Point A (${x}, ${y}) is enlarged by scale factor <strong>½</strong>, centre (0, 0). Find its image.`, type: "coord", answer: [x / 2, y / 2],
            method: `Multiply the distance from the centre by ½: <strong>(${x / 2}, ${y / 2})</strong>. A fractional scale factor makes the shape smaller.` }; }
        const k = pick(r, [-1, -2, -3]), x = nz(r, -2, 2), y = nz(r, -2, 2);
        return { q: `Point A (${x}, ${y}) is enlarged by scale factor <strong>${k}</strong>, centre (0, 0). Find its image.`, type: "coord", answer: [k * x, k * y],
          method: `A negative scale factor goes through the centre and out the other side: multiply both coordinates by ${k}: <strong>(${k * x}, ${k * y})</strong>.` };
      },
    },
    {
      id: "combined", name: "Combined transformations", grade: 7,
      gen(r) {
        const items = [
          ["A reflection in the x-axis followed by a reflection in the y-axis", "Rotation 180° about the origin", ["Reflection in y = x", "Rotation 90° clockwise about the origin", "Translation by (0, 0)"]],
          ["A rotation of 90° clockwise followed by another rotation of 90° clockwise, both about the origin", "Rotation 180° about the origin", ["Reflection in the x-axis", "Rotation 90° anticlockwise about the origin", "Reflection in y = −x"]],
          ["A reflection in the line x = 1 followed by a reflection in the line x = 4", "Translation by vector (6, 0)", ["Translation by vector (3, 0)", "Reflection in x = 5", "Rotation 180° about (2.5, 0)"]],
          ["A translation by (2, 3) followed by a translation by (−5, 1)", "Translation by vector (−3, 4)", ["Translation by vector (7, 2)", "Translation by vector (−3, 2)", "Rotation 90° about the origin"]],
        ];
        const [q, c, w] = pick(r, items);
        return { q: `Which <strong>single transformation</strong> is the same as: ${q}?`, ...mc(r, c, w), method: `Try it on a point, e.g. (2, 1), and see where it ends up.<br>Answer: <strong>${c}</strong>.` };
      },
    },
    {
      id: "vectors", name: "Adding, subtracting and multiplying vectors", grade: 7,
      gen(r) {
        const a = [nz(r, -5, 5), nz(r, -5, 5)], b = [nz(r, -5, 5), nz(r, -5, 5)], m = ri(r, 2, 4), n = pick(r, [1, 2, 3]), sub = r() < 0.5;
        const ans = [m * a[0] + (sub ? -n : n) * b[0], m * a[1] + (sub ? -n : n) * b[1]];
        return { q: `<strong>a</strong> = ${vec(...a)} and <strong>b</strong> = ${vec(...b)} (column vectors, written as (top, bottom)).<br>Work out <strong>${m}a ${sub ? "−" : "+"} ${n === 1 ? "" : n}b</strong>.`, type: "coord", answer: ans, placeholder: "e.g. (3, −2)",
          method: `${m}a = ${vec(m * a[0], m * a[1])} and ${n === 1 ? "" : n}b = ${vec(n * b[0], n * b[1])}.<br>${sub ? "Subtract" : "Add"} the tops and the bottoms: <strong>${vec(...ans)}</strong>.` };
      },
    },
    {
      id: "parallelvec", name: "Parallel vectors", grade: 8,
      gen(r) {
        const a = [nz(r, -4, 5), nz(r, -4, 5)], k = pick(r, [2, 3, -2, 4, 0.5]);
        if (k === 0.5 && (a[0] % 2 || a[1] % 2)) return this.gen(r);
        return { q: `The vector ${vec(a[0] * k, "p")} is parallel to ${vec(...a)}. Find p.`, type: "num", answer: a[1] * k,
          method: `Parallel vectors are multiples of each other. ${a[0] * k} ÷ ${a[0]} = ${nfmt(k)}, so p = ${a[1]} × ${nfmt(k)} = <strong>${nfmt(a[1] * k)}</strong>.` };
      },
    },
  ];

  window.TOPIC = {
    id: "transformations", title: "Transformations", strand: "Geometry and measures",
    intro: "Symmetry, reflections, rotations, translations, enlargements and vectors.",
    skills,
  };
})();
