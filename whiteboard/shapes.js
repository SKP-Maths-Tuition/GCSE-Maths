/* Shapes for the whiteboard. Each shape is a list of paths: { p: [[x, y], …], c: closed?, d: dashed (hidden edge)? }.
   Shapes are made roughly by hand, then centred and scaled so the longest side of the box is 2. */
(function () {
  "use strict";
  const ell = (cx, cy, rx, ry, a0, a1, n) => { const out = []; n = n || 48; for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; out.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return out; };
  const poly = (n, r, rot) => Array.from({ length: n }, (_, i) => { const t = (rot || -Math.PI / 2) + (2 * Math.PI * i) / n; return [r * Math.cos(t), r * Math.sin(t)]; });
  const P = (p, c, d) => ({ p, c: !!c, d: !!d });
  const add = (a, o) => [a[0] + o[0], a[1] + o[1]];
  const PI = Math.PI;

  // Box drawn with the back corner hidden (cube / cuboid).
  function box(w, h, o) {
    const F = [[0, 0], [w, 0], [w, h], [0, h]], B = F.map((q) => add(q, o));
    return [P(F, true), P([F[0], B[0], B[1], B[2], F[2]]), P([F[1], B[1]]), P([B[0], B[3], B[2]], false, true), P([F[3], B[3]], false, true)];
  }

  const SHAPES = {
    // 2D
    square: { name: "Square", dim: 2, make: () => [P([[-1, -1], [1, -1], [1, 1], [-1, 1]], true)] },
    rectangle: { name: "Rectangle", dim: 2, make: () => [P([[-1.5, -.8], [1.5, -.8], [1.5, .8], [-1.5, .8]], true)] },
    equilateral: { name: "Equilateral triangle", dim: 2, make: () => [P(poly(3, 1.2), true)] },
    isosceles: { name: "Isosceles triangle", dim: 2, make: () => [P([[0, -1.3], [.75, 1], [-.75, 1]], true)] },
    rightTri: { name: "Right-angled triangle", dim: 2, make: () => [P([[-1, -1], [-1, 1], [1.2, 1]], true), P([[-1, .8], [-.8, .8], [-.8, 1]])] },
    scalene: { name: "Scalene triangle", dim: 2, make: () => [P([[-1.2, 1], [1.3, 1], [.3, -.9]], true)] },
    parallelogram: { name: "Parallelogram", dim: 2, make: () => [P([[-1.4, .8], [.7, .8], [1.4, -.8], [-.7, -.8]], true)] },
    rhombus: { name: "Rhombus", dim: 2, make: () => [P([[0, -1.3], [.85, 0], [0, 1.3], [-.85, 0]], true)] },
    kite: { name: "Kite", dim: 2, make: () => [P([[0, -1], [.75, -.35], [0, 1.4], [-.75, -.35]], true)] },
    trapezium: { name: "Trapezium", dim: 2, make: () => [P([[-1.4, .8], [1.4, .8], [.7, -.8], [-.7, -.8]], true)] },
    circle: { name: "Circle", dim: 2, make: () => [P(ell(0, 0, 1, 1, 0, 2 * PI, 96), true)] },
    semicircle: { name: "Semicircle", dim: 2, make: () => [P(ell(0, 0, 1, 1, PI, 2 * PI, 64), true)] },
    sector: { name: "Sector", dim: 2, make: () => [P([[0, 0], ...ell(0, 0, 1.4, 1.4, -PI / 2 - .6, -PI / 2 + .6, 40)], true)] },
    pentagon: { name: "Pentagon", dim: 2, make: () => [P(poly(5, 1), true)] },
    hexagon: { name: "Hexagon", dim: 2, make: () => [P(poly(6, 1, 0), true)] },
    octagon: { name: "Octagon", dim: 2, make: () => [P(poly(8, 1, PI / 8), true)] },
    // 3D
    cube: { name: "Cube", dim: 3, make: () => box(1.6, 1.6, [.7, -.6]) },
    cuboid: { name: "Cuboid", dim: 3, make: () => box(2.4, 1.2, [.8, -.6]) },
    triPrism: { name: "Triangular prism", dim: 3, make: () => {
      const F = [[0, 1.2], [1.2, 1.2], [.6, 0]], o = [1.6, -.6], B = F.map((q) => add(q, o));
      return [P(F, true), P([F[2], B[2], B[1], F[1]]), P([F[0], B[0], B[1]], false, true), P([B[0], B[2]], false, true)];
    } },
    cylinder: { name: "Cylinder", dim: 3, make: () => [P(ell(0, -1, 1, .3, 0, 2 * PI, 72), true), P(ell(0, 1, 1, .3, 0, PI, 40)), P(ell(0, 1, 1, .3, PI, 2 * PI, 40), false, true), P([[-1, -1], [-1, 1]]), P([[1, -1], [1, 1]])] },
    cone: { name: "Cone", dim: 3, make: () => [P([[-1, 1], [0, -1.3], [1, 1]]), P(ell(0, 1, 1, .3, 0, PI, 40)), P(ell(0, 1, 1, .3, PI, 2 * PI, 40), false, true)] },
    sphere: { name: "Sphere", dim: 3, make: () => [P(ell(0, 0, 1, 1, 0, 2 * PI, 96), true), P(ell(0, 0, 1, .28, 0, PI, 40)), P(ell(0, 0, 1, .28, PI, 2 * PI, 40), false, true)] },
    hemisphere: { name: "Hemisphere", dim: 3, make: () => [P(ell(0, .3, 1, 1, PI, 2 * PI, 64)), P(ell(0, .3, 1, .3, 0, 2 * PI, 72), true)] },
    pyramid: { name: "Square-based pyramid", dim: 3, make: () => {
      const A = [-1, .8], B = [.6, .8], C = [1.1, .25], D = [-.5, .25], E = [.05, -1.2];
      return [P([A, B, C]), P([E, A]), P([E, B]), P([E, C]), P([C, D, A], false, true), P([E, D], false, true)];
    } },
    triPyramid: { name: "Triangular-based pyramid", dim: 3, make: () => {
      const A = [-1, .8], B = [1, .8], C = [.3, .2], E = [-.1, -1.2];
      return [P([A, B]), P([E, A]), P([E, B]), P([A, C, B], false, true), P([E, C], false, true)];
    } },
  };

  // Centre on (0, 0) and scale so the bigger side of the box is 2.
  function make(id) {
    const s = SHAPES[id]; if (!s) return null;
    const paths = s.make().map((q) => ({ ...q, p: q.p.map((pt) => pt.slice()) }));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    paths.forEach((q) => q.p.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
    const k = 2 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    paths.forEach((q) => (q.p = q.p.map(([x, y]) => [(x - cx) * k, (y - cy) * k])));
    return paths;
  }
  // Small picture for the shape menu.
  function svg(id, colour) {
    const paths = make(id); if (!paths) return "";
    const d = (q) => "M" + q.p.map(([x, y]) => `${(x * 20 + 26).toFixed(1)} ${(y * 20 + 26).toFixed(1)}`).join("L") + (q.c ? "Z" : "");
    return `<svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">${paths.map((q) => `<path d="${d(q)}" fill="none" stroke="${colour || "currentColor"}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${q.d ? ' stroke-dasharray="4 3"' : ""}/>`).join("")}</svg>`;
  }
  const list = (dim) => Object.keys(SHAPES).filter((k) => SHAPES[k].dim === dim).map((k) => ({ id: k, name: SHAPES[k].name }));
  const api = { make, svg, list2D: list(2), list3D: list(3) };
  if (typeof window !== "undefined") window.WBShapes = api;
  if (typeof module !== "undefined") module.exports = api;
})();
