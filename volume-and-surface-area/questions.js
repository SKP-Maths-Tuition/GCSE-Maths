/* Volume and surface area – question makers. Tiers follow grade: Foundation 1–5, Higher 3–9. */
(function () {
  "use strict";
  const { ri, pick, nfmt, mc } = window.Practice.util;
  const D = window.Diagrams;
  const r1 = (x) => Math.round(x * 10) / 10;
  const PI = Math.PI;

  // A simple cuboid sketch with three labelled edges.
  function cuboid(l, w, h) {
    const W = 300, H = 200, x0 = 50, y0 = 160, L = 150, Ht = 80, dx = 50, dy = -36;
    const P = (x, y) => `${x},${y}`;
    let b = `<polygon points="${P(x0, y0)} ${P(x0 + L, y0)} ${P(x0 + L, y0 - Ht)} ${P(x0, y0 - Ht)}" fill="#eef7fd" stroke="#1d2445" stroke-width="2"/>`;
    b += `<polygon points="${P(x0, y0 - Ht)} ${P(x0 + L, y0 - Ht)} ${P(x0 + L + dx, y0 - Ht + dy)} ${P(x0 + dx, y0 - Ht + dy)}" fill="#dbeefa" stroke="#1d2445" stroke-width="2"/>`;
    b += `<polygon points="${P(x0 + L, y0)} ${P(x0 + L + dx, y0 + dy)} ${P(x0 + L + dx, y0 - Ht + dy)} ${P(x0 + L, y0 - Ht)}" fill="#c9e4f6" stroke="#1d2445" stroke-width="2"/>`;
    b += D.txt(x0 + L / 2, y0 + 16, l, { bold: true, size: 13 }) + D.txt(x0 + L + dx / 2 + 16, y0 + dy / 2 + 6, w, { bold: true, size: 13, anchor: "start" }) + D.txt(x0 - 8, y0 - Ht / 2, h, { bold: true, size: 13, anchor: "end" });
    return D.svg(W, H, b, "Cuboid");
  }

  const skills = [
    {
      id: "cuboid", name: "Volume and surface area of cuboids", grade: 3,
      gen(r) {
        const l = ri(r, 3, 12), w = ri(r, 2, 9), h = ri(r, 2, 10), v = ri(r, 0, 2);
        const fig = cuboid(`${l} cm`, `${w} cm`, `${h} cm`);
        if (v === 0) return { q: `Work out the <strong>volume</strong> of this cuboid.${fig}`, type: "num", answer: l * w * h, suffix: "cm³", method: `Volume = length × width × height = ${l} × ${w} × ${h} = <strong>${l * w * h} cm³</strong>.` };
        if (v === 1) { const sa = 2 * (l * w + l * h + w * h); return { q: `Work out the <strong>surface area</strong> of this cuboid.${fig}`, type: "num", answer: sa, suffix: "cm²",
          method: `There are 3 pairs of matching faces: ${l} × ${w} = ${l * w}, ${l} × ${h} = ${l * h}, ${w} × ${h} = ${w * h}.<br>Surface area = 2 × (${l * w} + ${l * h} + ${w * h}) = <strong>${sa} cm²</strong>.` }; }
        return { q: `A cuboid has a volume of <strong>${l * w * h} cm³</strong>. Its length is ${l} cm and its width is ${w} cm. What is its height?`, type: "num", answer: h, suffix: "cm",
          method: `Volume = length × width × height, so height = ${l * w * h} ÷ (${l} × ${w}) = ${l * w * h} ÷ ${l * w} = <strong>${h} cm</strong>.` };
      },
    },
    {
      id: "prism", name: "Triangular prisms", grade: 4,
      gen(r) {
        const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), L = ri(r, 4, 20);
        if (r() < 0.6) return { q: `A prism has a right-angled triangle as its cross-section, with shorter sides <strong>${a} cm</strong> and <strong>${b} cm</strong>. The prism is <strong>${L} cm</strong> long.<br>Work out its volume.`, type: "num", answer: 0.5 * a * b * L, suffix: "cm³",
          method: `Area of the cross-section = ½ × ${a} × ${b} = ${nfmt(0.5 * a * b)} cm².<br>Volume = cross-section × length = ${nfmt(0.5 * a * b)} × ${L} = <strong>${nfmt(0.5 * a * b * L)} cm³</strong>.` };
        const sa = a * b + (a + b + c) * L;
        return { q: `A prism has a right-angled triangle as its cross-section, with sides <strong>${a} cm, ${b} cm and ${c} cm</strong>. The prism is <strong>${L} cm</strong> long.<br>Work out its total surface area.`, type: "num", answer: sa, suffix: "cm²",
          method: `Two triangles: 2 × ½ × ${a} × ${b} = ${a * b} cm².<br>Three rectangles: (${a} + ${b} + ${c}) × ${L} = ${(a + b + c) * L} cm².<br>Total = <strong>${sa} cm²</strong>.` };
      },
    },
    {
      id: "cylinder", name: "Cylinders", grade: 4,
      gen(r) {
        const rad = ri(r, 2, 10), h = ri(r, 3, 20);
        if (r() < 0.55) { const ans = r1(PI * rad * rad * h);
          return { q: `A cylinder has radius <strong>${rad} cm</strong> and height <strong>${h} cm</strong>. Work out its volume to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm³", show: `${ans.toFixed(1)} cm³`,
            method: `Volume = πr²h = π × ${rad}² × ${h} = ${(PI * rad * rad * h).toFixed(3)}… = <strong>${ans.toFixed(1)} cm³</strong>.` }; }
        const ans = r1(2 * PI * rad * rad + 2 * PI * rad * h);
        return { q: `A closed cylinder has radius <strong>${rad} cm</strong> and height <strong>${h} cm</strong>. Work out its total surface area to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm²", show: `${ans.toFixed(1)} cm²`,
          method: `Two circles: 2πr² = 2 × π × ${rad}² = ${(2 * PI * rad * rad).toFixed(3)}.<br>Curved surface: 2πrh = 2 × π × ${rad} × ${h} = ${(2 * PI * rad * h).toFixed(3)}.<br>Total = <strong>${ans.toFixed(1)} cm²</strong>.` };
      },
    },
    {
      id: "planelev", name: "Plans and elevations", grade: 4,
      gen(r) {
        const v = r();
        if (v < 0.2) {
          const [solid, view, ans, wrong] = pick(r, [
            ["cylinder standing on its end", "plan", "Circle", ["Rectangle", "Triangle", "Square"]],
            ["cylinder standing on its end", "front elevation", "Rectangle", ["Circle", "Triangle", "Square"]],
            ["cone standing on its base", "front elevation", "Triangle", ["Circle", "Rectangle", "Square"]],
            ["cone standing on its base", "plan", "Circle with a dot in the centre", ["Triangle", "Square", "Rectangle"]],
            ["square-based pyramid", "plan", "Square with its diagonals drawn", ["Triangle", "Square with no lines inside", "Circle"]],
            ["square-based pyramid", "front elevation", "Triangle", ["Square", "Rectangle", "Circle"]],
            ["sphere", "side elevation", "Circle", ["Semicircle", "Square", "Oval"]],
            ["cube", "plan", "Square", ["Cube", "Rectangle", "Triangle"]]]);
          return { q: `What shape is the <strong>${view}</strong> of a <strong>${solid}</strong>?`, ...mc(r, ans, wrong),
            method: `The plan is the view from <strong>above</strong>; the front and side elevations are the views from the front and the side.<br>The ${view} of a ${solid} is: <strong>${ans.toLowerCase()}</strong>.` };
        }
        if (v < 0.35) {
          const l = ri(r, 3, 12), w = ri(r, 2, 9), h = ri(r, 2, 10), [view, a, how] = pick(r, [["plan", l * w, `length × width = ${l} × ${w}`], ["front elevation", l * h, `length × height = ${l} × ${h}`], ["side elevation", w * h, `width × height = ${w} × ${h}`]]);
          return { q: `A cuboid is <strong>${l} cm</strong> long, <strong>${w} cm</strong> wide and <strong>${h} cm</strong> high. Work out the area of its <strong>${view}</strong>.`, type: "num", answer: a, suffix: "cm²",
            method: `The ${view} is a rectangle: ${how} = <strong>${a} cm²</strong>.` };
        }
        for (let tries = 0; tries < 50; tries++) {
          const nx = ri(r, 2, 3), ny = ri(r, 2, 3), hh = [];
          for (let x = 0; x < nx; x++) { hh.push([]); for (let y = 0; y < ny; y++) hh[x].push(Math.min(3, Math.max(x ? hh[x - 1][y] : 0, y ? hh[x][y - 1] : 0) + (r() < 0.55 ? 1 : 0))); }
          const cubes = hh.flat().reduce((a, b) => a + b, 0), maxz = Math.max(...hh.flat());
          if (cubes < 4 || cubes > 16 || maxz < 2) continue;
          const plan = [], front = [], side = [], back = [];
          for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) if (hh[x][y]) plan.push([x, y]);
          for (let x = 0; x < nx; x++) { const f = Math.max(...hh[x]); for (let z = 0; z < f; z++) front.push([x, z]); }
          for (let y = 0; y < ny; y++) { const f = Math.max(...hh.map((c) => c[y])); for (let z = 0; z < f; z++) side.push([ny - 1 - y, z]); }
          // Each view: its cells on squared paper, cropped to fit. key() spots views that would look the same.
          const view = (cells) => { const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])), cs = cells.map(([a, b]) => [a - mx, b - my]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
            return { cells: cs, w: Math.max(...cs.map((c) => c[0])) + 1, h: Math.max(...cs.map((c) => c[1])) + 1 }; };
          const key = (v) => JSON.stringify([v.w, v.h, v.cells]), pic = (v) => D.squares(v.cells, v.w, v.h);
          const flip = (cells, w) => cells.map(([a, b]) => [w - 1 - a, b]);
          const views = { plan: view(plan, nx), "front elevation": view(front, nx), "side elevation (from the left)": view(side, ny) };
          const which = pick(r, Object.keys(views)), right = views[which];
          const extra = which === "plan" ? view(plan.map(([a, b]) => [a, ny - 1 - b]), nx) : which === "front elevation" ? view(flip(front, nx), nx) : view(flip(side, ny), ny);
          const seen = new Set([key(right)]), others = [];
          for (const v of [...Object.values(views), extra]) if (!seen.has(key(v))) { seen.add(key(v)); others.push(pic(v)); }
          const ans = pic(right);
          if (others.length < 2) continue;
          return { q: `This solid is made from centimetre cubes. Which drawing is its <strong>${which}</strong>?${D.cubes(hh)}`, ...mc(r, ans, others),
            method: `The <strong>plan</strong> is the view from directly above (front at the bottom). The <strong>front elevation</strong> is the view from the front, along the arrow. The <strong>side elevation</strong> here is the view from the left.<br>For each column, look at the tallest stack you'd see from that direction.` };
        }
        return this.gen(r);
      },
    },
    {
      id: "pyramidsphere", name: "Pyramids, cones and spheres", grade: 5,
      gen(r) {
        const v = ri(r, 0, 3);
        if (v === 0) { const b = ri(r, 3, 12), h = ri(r, 3, 15) * 1; const ans = (b * b * h) / 3;
          return { q: `A square-based pyramid has base edges of <strong>${b} cm</strong> and a perpendicular height of <strong>${h} cm</strong>. Work out its volume.`, type: "num", answer: ans, tol: 0.051, suffix: "cm³", show: `${nfmt(r1(ans))} cm³`,
            method: `Volume of a pyramid = ⅓ × base area × height = ⅓ × ${b * b} × ${h} = <strong>${nfmt(r1(ans))} cm³</strong>${Number.isInteger(ans) ? "" : " (1 d.p.)"}.` }; }
        if (v === 1) { const rad = ri(r, 2, 10), ans = r1((4 / 3) * PI * rad ** 3);
          return { q: `A sphere has radius <strong>${rad} cm</strong>. Work out its volume to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm³", show: `${ans.toFixed(1)} cm³`,
            method: `Volume of a sphere = ⁴⁄₃πr³ = ⁴⁄₃ × π × ${rad}³ = <strong>${ans.toFixed(1)} cm³</strong>.` }; }
        if (v === 2) { const rad = ri(r, 2, 12), ans = r1(4 * PI * rad * rad);
          return { q: `A sphere has radius <strong>${rad} cm</strong>. Work out its surface area to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm²", show: `${ans.toFixed(1)} cm²`,
            method: `Surface area of a sphere = 4πr² = 4 × π × ${rad}² = <strong>${ans.toFixed(1)} cm²</strong>.` }; }
        const rad = ri(r, 2, 9), h = ri(r, 3, 15), ans = r1((PI * rad * rad * h) / 3);
        return { q: `A cone has base radius <strong>${rad} cm</strong> and perpendicular height <strong>${h} cm</strong>. Work out its volume to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm³", show: `${ans.toFixed(1)} cm³`,
          method: `Volume of a cone = ⅓πr²h = ⅓ × π × ${rad}² × ${h} = <strong>${ans.toFixed(1)} cm³</strong>.` };
      },
    },
    {
      id: "frustum", name: "Frustums", grade: 5,
      gen(r) {
        const R = ri(r, 4, 10), k = pick(r, [2, 3, 4]), H = R * pick(r, [2, 3]), rr = R / k, hh = H / k;
        const big = (PI * R * R * H) / 3, small = (PI * rr * rr * hh) / 3, ans = r1(big - small);
        return { q: `A cone has base radius <strong>${R} cm</strong> and height <strong>${H} cm</strong>. The top is cut off to leave a frustum. The small cone removed has radius <strong>${nfmt(rr)} cm</strong> and height <strong>${nfmt(hh)} cm</strong>.<br>Work out the volume of the frustum to 1 decimal place.`, type: "num", answer: ans, tol: 0.051, suffix: "cm³", show: `${ans.toFixed(1)} cm³`,
          method: `Big cone: ⅓ × π × ${R}² × ${H} = ${big.toFixed(3)}.<br>Small cone: ⅓ × π × ${nfmt(rr)}² × ${nfmt(hh)} = ${small.toFixed(3)}.<br>Frustum = big − small = <strong>${ans.toFixed(1)} cm³</strong>.` };
      },
    },
    {
      id: "vsaproblems", name: "Volume problems", grade: 5,
      gen(r) {
        const v = ri(r, 0, 1);
        if (v === 0) { const l = ri(r, 2, 6) * 10, w = ri(r, 2, 5) * 10, h = ri(r, 2, 5) * 10, litres = (l * w * h) / 1000;
          return { q: `A fish tank is a cuboid <strong>${l} cm</strong> long, <strong>${w} cm</strong> wide and <strong>${h} cm</strong> high. How many <strong>litres</strong> of water does it hold when full? (1 litre = 1000 cm³)`, type: "num", answer: litres, suffix: "litres",
            method: `Volume = ${l} × ${w} × ${h} = ${l * w * h} cm³.<br>${l * w * h} ÷ 1000 = <strong>${nfmt(litres)} litres</strong>.` }; }
        const s = ri(r, 2, 5), L = s * ri(r, 3, 6);
        return { q: `How many cubes of side <strong>${s} cm</strong> fit exactly into a box that is a cube of side <strong>${L} cm</strong>?`, type: "num", answer: (L / s) ** 3,
          method: `Along each edge: ${L} ÷ ${s} = ${L / s} cubes.<br>Total: ${L / s} × ${L / s} × ${L / s} = <strong>${(L / s) ** 3}</strong> cubes.` };
      },
    },
  ];

  window.TOPIC = {
    id: "volume-and-surface-area", title: "Volume and surface area", strand: "Geometry and measures",
    intro: "Cuboids, prisms, cylinders, pyramids, cones, spheres and frustums.",
    skills,
  };
})();
