/* SKP Maths Tuition – simple SVG diagrams used by the question makers.
 * Every function returns an SVG string. Diagrams are "not drawn accurately" style sketches,
 * except grids and charts, which are to scale.
 */
(function () {
  "use strict";
  const INK = "#1d2445", MUTED = "#8b90a6", ORANGE = "#ef6014", BLUE = "#1183c4", GREEN = "#449731", AMBER = "#f39a12";
  let clipN = 0;
  const COLS = [BLUE, ORANGE, GREEN, AMBER, "#7a4fc9", "#c2185b"];
  const f1 = (n) => +n.toFixed(1);
  const txt = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.size || 14}" fill="${o.fill || INK}" text-anchor="${o.anchor || "middle"}" dominant-baseline="middle"${o.bold ? ' font-weight="700"' : ""}${o.italic ? ' font-style="italic"' : ""}>${s}</text>`;
  const svg = (w, h, body, label = "Diagram") => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" style="max-width:100%;height:auto;font-family:Verdana,sans-serif">${body}</svg>`;
  const note = (w, h) => txt(w - 4, h - 8, "Not drawn accurately", { size: 10, fill: MUTED, anchor: "end" });

  /* Coordinate grid. opts: {xmin,xmax,ymin,ymax, unit, shapes:[{pts:[[x,y]..], label, color, dashed}], points:[{x,y,label}], lines:[{x1,y1,x2,y2,label,color}], curves:[{f, color}] } */
  function grid(o) {
    const u = o.unit || 26, pad = 22;
    const W = (o.xmax - o.xmin) * u + 2 * pad, H = (o.ymax - o.ymin) * u + 2 * pad;
    const X = (x) => pad + (x - o.xmin) * u, Y = (y) => pad + (o.ymax - y) * u;
    const cid = "clip" + o.xmin + o.xmax + o.ymin + o.ymax + (++clipN);
    let b = `<defs><clipPath id="${cid}"><rect x="${X(o.xmin)}" y="${Y(o.ymax)}" width="${X(o.xmax) - X(o.xmin)}" height="${Y(o.ymin) - Y(o.ymax)}"/></clipPath></defs><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    for (let x = o.xmin; x <= o.xmax; x++) b += `<line x1="${X(x)}" y1="${Y(o.ymin)}" x2="${X(x)}" y2="${Y(o.ymax)}" stroke="#e3e6ef" stroke-width="1"/>`;
    for (let y = o.ymin; y <= o.ymax; y++) b += `<line x1="${X(o.xmin)}" y1="${Y(y)}" x2="${X(o.xmax)}" y2="${Y(y)}" stroke="#e3e6ef" stroke-width="1"/>`;
    if (o.ymin <= 0 && o.ymax >= 0) b += `<line x1="${X(o.xmin)}" y1="${Y(0)}" x2="${X(o.xmax)}" y2="${Y(0)}" stroke="${INK}" stroke-width="1.6"/>` + txt(X(o.xmax) + 10, Y(0), "x", { italic: true });
    if (o.xmin <= 0 && o.xmax >= 0) b += `<line x1="${X(0)}" y1="${Y(o.ymin)}" x2="${X(0)}" y2="${Y(o.ymax)}" stroke="${INK}" stroke-width="1.6"/>` + txt(X(0), Y(o.ymax) - 11, "y", { italic: true });
    const step = o.labelStep || (o.xmax - o.xmin > 14 ? 2 : 1);
    if (o.ymin <= 0 && o.ymax >= 0) for (let x = o.xmin; x <= o.xmax; x++) if (x && x % step === 0) b += txt(X(x), Y(0) + 11, x, { size: 10, fill: MUTED });
    if (o.xmin <= 0 && o.xmax >= 0) for (let y = o.ymin; y <= o.ymax; y++) if (y && y % step === 0) b += txt(X(0) - 9, Y(y), y, { size: 10, fill: MUTED, anchor: "end" });
    b += `<g clip-path="url(#${cid})">`;
    (o.shapes || []).forEach((s, i) => {
      const col = s.color || COLS[i % COLS.length];
      b += `<polygon points="${s.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="${col}" fill-opacity=".25" stroke="${s.noStroke ? "none" : col}" stroke-width="2.2"${s.dashed ? ' stroke-dasharray="6 4"' : ""}/>`;
      if (s.label) { const cx = s.pts.reduce((a, p) => a + p[0], 0) / s.pts.length, cy = s.pts.reduce((a, p) => a + p[1], 0) / s.pts.length; b += txt(X(cx), Y(cy), s.label, { bold: true, fill: col }); }
    });
    for (const c of o.curves || []) {
      let d = "", pen = false;
      for (let x = o.xmin; x <= o.xmax + 1e-9; x += 0.02) {
        const y = c.f(x);
        if (isFinite(y) && y >= o.ymin - 0.3 && y <= o.ymax + 0.3) { d += `${pen ? "L" : "M"}${f1(X(x))},${f1(Y(y))} `; pen = true; } else pen = false;
      }
      b += `<path d="${d}" fill="none" stroke="${c.color || ORANGE}" stroke-width="2.5"/>`;
    }
    for (const l of o.lines || []) b += `<line x1="${X(l.x1)}" y1="${Y(l.y1)}" x2="${X(l.x2)}" y2="${Y(l.y2)}" stroke="${l.color || GREEN}" stroke-width="2.2"${l.dashed ? ' stroke-dasharray="6 4"' : ""}/>` + (l.label ? txt(X(l.x2) + 4, Y(l.y2) - 8, l.label, { size: 12, fill: l.color || GREEN, anchor: "start" }) : "");
    b += `</g>`;
    for (const p of o.points || []) b += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="${p.color || ORANGE}"/>` + (p.label ? txt(X(p.x) + 8, Y(p.y) - 10, p.label, { size: 13, bold: true, anchor: "start" }) : "");
    return svg(W + 12, H + 4, b, "Coordinate grid");
  }

  /* Triangle sketch. pts in any units (scaled to fit), sides: labels for side opposite... no: sides[i] labels the side from pts[i] to pts[i+1]. angles[i] labels the angle at pts[i]. right: index of right angle. */
  function triangle(pts, sides = [], angles = [], right = -1, o = {}) {
    const W = o.w || 300, H = o.h || 210, pad = 46;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const sc = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs) || 1), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1));
    const P = pts.map(([x, y]) => [pad + (x - Math.min(...xs)) * sc, H - pad - (y - Math.min(...ys)) * sc]);
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    let b = `<polygon points="${P.map((p) => p.map(f1).join(",")).join(" ")}" fill="#eef7fd" stroke="${INK}" stroke-width="2"/>`;
    let a2 = 0; P.forEach((p, i) => { const q = P[(i + 1) % 3]; a2 += p[0] * q[1] - q[0] * p[1]; });
    const orient = a2 > 0 ? 1 : -1;
    sides.forEach((s, i) => {
      if (!s) return;
      const a = P[i], c = P[(i + 1) % 3], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      let nx = (c[1] - a[1]) * orient, ny = -(c[0] - a[0]) * orient; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
      b += txt(mx + nx * 10, my + ny * 12, s, { bold: true, anchor: Math.abs(nx) < 0.35 ? "middle" : nx > 0 ? "start" : "end", fill: s === "x" || s === "y" || s === "?" ? ORANGE : INK });
    });
    angles.forEach((s, i) => {
      if (!s) return;
      const p = P[i], dx = cx - p[0], dy = cy - p[1], d = Math.hypot(dx, dy) || 1;
      b += txt(p[0] + (dx / d) * 30, p[1] + (dy / d) * 26, s, { size: 13, fill: s === "x" || s === "θ" || s === "?" ? ORANGE : INK });
    });
    if (right >= 0) {
      const p = P[right], a = P[(right + 1) % 3], c = P[(right + 2) % 3];
      const ua = [(a[0] - p[0]) / Math.hypot(a[0] - p[0], a[1] - p[1]), (a[1] - p[1]) / Math.hypot(a[0] - p[0], a[1] - p[1])];
      const uc = [(c[0] - p[0]) / Math.hypot(c[0] - p[0], c[1] - p[1]), (c[1] - p[1]) / Math.hypot(c[0] - p[0], c[1] - p[1])];
      const k = 12;
      b += `<polyline points="${f1(p[0] + ua[0] * k)},${f1(p[1] + ua[1] * k)} ${f1(p[0] + (ua[0] + uc[0]) * k)},${f1(p[1] + (ua[1] + uc[1]) * k)} ${f1(p[0] + uc[0] * k)},${f1(p[1] + uc[1] * k)}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
    }
    (o.vertex || []).forEach((s, i) => { if (!s) return; const p = P[i], dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; b += txt(p[0] + (dx / d) * 14, p[1] + (dy / d) * 14, s, { bold: true, size: 13 }); });
    return svg(W, H, b + note(W, H), "Triangle");
  }

  /* Any polygon sketch with side labels. pts in units; labels[i] for side i→i+1 */
  function polygon(pts, labels = [], o = {}) {
    const W = o.w || 340, H = o.h || 250, pad = 52;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const sc = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs) || 1), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1));
    const P = pts.map(([x, y]) => [pad + (x - Math.min(...xs)) * sc, H - pad - (y - Math.min(...ys)) * sc]);
    let area2 = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area2 += p[0] * q[1] - q[0] * p[1]; });
    const orient = area2 > 0 ? 1 : -1;
    let b = `<polygon points="${P.map((p) => p.map(f1).join(",")).join(" ")}" fill="#eef7fd" stroke="${INK}" stroke-width="2"/>`;
    (o.dashed || []).forEach(([a, c]) => { b += `<line x1="${f1(P[a][0])}" y1="${f1(P[a][1])}" x2="${f1(c[0] !== undefined && Array.isArray(c) ? pad + (c[0] - Math.min(...xs)) * sc : P[c][0])}" y2="${f1(Array.isArray(c) ? H - pad - (c[1] - Math.min(...ys)) * sc : P[c][1])}" stroke="${INK}" stroke-dasharray="5 4"/>`; });
    labels.forEach((s, i) => {
      if (!s) return;
      const a = P[i], c = P[(i + 1) % P.length], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      // Outward normal from the polygon's winding direction (works for L-shapes too).
      let nx = (c[1] - a[1]) * orient, ny = -(c[0] - a[0]) * orient; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
      const horiz = Math.abs(ny) > Math.abs(nx);
      b += txt(mx + nx * (horiz ? 0 : 8), my + ny * (horiz ? 12 : 0), s, { bold: true, size: 13, anchor: horiz ? "middle" : nx > 0 ? "start" : "end", fill: s.includes("?") || s === "x" ? ORANGE : INK });
    });
    for (const l of o.inner || []) b += txt(...l);
    return svg(W, H, b + (o.accurate ? "" : note(W, H)), "Shape");
  }

  /* Circle / sector sketch. o: {r label, angle (deg) for sector, sector:true} */
  function circle(o = {}) {
    const W = 220, H = 200, cx = 110, cy = 100, R = 72;
    let b = "";
    if (o.angle) {
      const a = (o.angle * Math.PI) / 180, x1 = cx + R, y1 = cy, x2 = cx + R * Math.cos(-a), y2 = cy + R * Math.sin(-a);
      b += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#c9cfe0" stroke-dasharray="4 4"/>`;
      b += `<path d="M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${o.angle > 180 ? 1 : 0},0 ${f1(x2)},${f1(y2)} Z" fill="#eef7fd" stroke="${INK}" stroke-width="2"/>`;
      b += txt(cx + 26 * Math.cos(-a / 2), cy + 22 * Math.sin(-a / 2), o.angle + "°", { size: 12 });
      b += txt(cx + R / 2, cy + 12, o.r, { bold: true, size: 13 });
    } else {
      b += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#eef7fd" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3" fill="${INK}"/>`;
      if (o.diameter) b += `<line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="${ORANGE}" stroke-width="2"/>` + txt(cx, cy - 12, o.diameter, { bold: true, size: 13 });
      else b += `<line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="${ORANGE}" stroke-width="2"/>` + txt(cx + R / 2, cy - 12, o.r, { bold: true, size: 13 });
    }
    return svg(W, H, b + note(W, H), "Circle");
  }

  /* Two parallel lines cut by a transversal. Angle positions at each crossing: 0 top-left, 1 top-right, 2 bottom-right, 3 bottom-left.
     marks: [{at: 0|1 (upper/lower crossing), pos: 0..3, label}] */
  function parallel(marks) {
    const W = 300, H = 200;
    const y1 = 60, y2 = 140, xa = 120, xb = 180; // crossings at (xa,y1) and (xb,y2) -> transversal slopes right-down
    let b = `<line x1="20" y1="${y1}" x2="280" y2="${y1}" stroke="${INK}" stroke-width="2"/><line x1="20" y1="${y2}" x2="280" y2="${y2}" stroke="${INK}" stroke-width="2"/>`;
    b += `<path d="M150,${y1 - 5} l8,5 l-8,5 M150,${y2 - 5} l8,5 l-8,5" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
    const dx = (xb - xa) / (y2 - y1);
    b += `<line x1="${xa - dx * 45}" y1="${y1 - 45}" x2="${xb + dx * 45}" y2="${y2 + 45}" stroke="${INK}" stroke-width="2"/>`;
    const th = Math.atan2(y2 - y1, xb - xa); // direction of transversal going down
    for (const m of marks) {
      const cx = m.at ? xb : xa, cy = m.at ? y2 : y1;
      // bisector directions for the 4 angles
      const ang = { 0: (Math.PI + (th + Math.PI)) / 2, 1: (th + Math.PI + 2 * Math.PI) / 2, 2: th / 2, 3: (th + Math.PI) / 2 };
      const a = ang[m.pos];
      b += txt(cx + Math.cos(a) * 26, cy + Math.sin(a) * 22, m.label, { size: 13, bold: true, fill: m.label === "x" || m.label === "y" ? ORANGE : INK });
    }
    return svg(W, H, b + note(W, H), "Parallel lines");
  }

  /* Bar chart. o: {labels, values, ylabel, step} */
  function bars(o) {
    const W = 320, H = 220, L = 44, B = 36, T = 14, R = 10;
    const max = Math.max(...o.values), step = o.step || Math.max(1, Math.ceil(max / 5)), top = Math.ceil(max / step) * step;
    const Y = (v) => H - B - (v / top) * (H - B - T);
    let b = "";
    for (let v = 0; v <= top; v += step) b += `<line x1="${L}" y1="${f1(Y(v))}" x2="${W - R}" y2="${f1(Y(v))}" stroke="#e3e6ef"/>` + txt(L - 6, Y(v), v, { size: 11, anchor: "end", fill: MUTED });
    const bw = (W - L - R) / o.values.length;
    o.values.forEach((v, i) => {
      b += `<rect x="${f1(L + i * bw + bw * 0.18)}" y="${f1(Y(v))}" width="${f1(bw * 0.64)}" height="${f1(Y(0) - Y(v))}" fill="${BLUE}"/>`;
      b += txt(L + i * bw + bw / 2, H - B + 14, o.labels[i], { size: 11 });
    });
    b += `<line x1="${L}" y1="${Y(0)}" x2="${W - R}" y2="${Y(0)}" stroke="${INK}"/><line x1="${L}" y1="${T}" x2="${L}" y2="${Y(0)}" stroke="${INK}"/>`;
    if (o.ylabel) b += `<text x="12" y="${(H - B) / 2}" font-size="11" fill="${MUTED}" transform="rotate(-90 12 ${(H - B) / 2})" text-anchor="middle">${o.ylabel}</text>`;
    return svg(W, H, b, "Bar chart");
  }

  /* Line graph / scatter on numeric axes. o: {xmax, ymax, xstep, ystep, xlabel, ylabel, lines:[[[x,y],...]], dots:[[x,y]], xmin, ymin, w, h} */
  function axes(o) {
    const W = o.w || 340, H = o.h || 240, L = 46, B = 40, T = 12, R = 14;
    const xmin = o.xmin || 0, ymin = o.ymin || 0;
    const X = (x) => L + ((x - xmin) / (o.xmax - xmin)) * (W - L - R), Y = (y) => H - B - ((y - ymin) / (o.ymax - ymin)) * (H - B - T);
    let b = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    for (let x = xmin; x <= o.xmax + 1e-9; x += o.xstep) b += `<line x1="${f1(X(x))}" y1="${T}" x2="${f1(X(x))}" y2="${Y(ymin)}" stroke="#e3e6ef"/>` + txt(X(x), H - B + 13, +x.toFixed(2), { size: 10, fill: MUTED });
    for (let y = ymin; y <= o.ymax + 1e-9; y += o.ystep) b += `<line x1="${L}" y1="${f1(Y(y))}" x2="${W - R}" y2="${f1(Y(y))}" stroke="#e3e6ef"/>` + txt(L - 6, Y(y), +y.toFixed(2), { size: 10, fill: MUTED, anchor: "end" });
    b += `<line x1="${L}" y1="${Y(ymin)}" x2="${W - R}" y2="${Y(ymin)}" stroke="${INK}"/><line x1="${L}" y1="${T}" x2="${L}" y2="${Y(ymin)}" stroke="${INK}"/>`;
    for (const [i, ln] of (o.lines || []).entries()) b += `<polyline points="${ln.map(([x, y]) => `${f1(X(x))},${f1(Y(y))}`).join(" ")}" fill="none" stroke="${COLS[(i + 1) % COLS.length]}" stroke-width="2.5"/>`;
    for (const [x, y] of o.dots || []) b += `<path d="M${f1(X(x) - 4)},${f1(Y(y) - 4)} l8,8 m0,-8 l-8,8" stroke="${BLUE}" stroke-width="2"/>`;
    if (o.xlabel) b += txt((L + W - R) / 2, H - 10, o.xlabel, { size: 11, fill: MUTED });
    if (o.ylabel) b += `<text x="12" y="${(H - B) / 2}" font-size="11" fill="${MUTED}" transform="rotate(-90 12 ${(H - B) / 2})" text-anchor="middle">${o.ylabel}</text>`;
    return svg(W, H, b, "Graph");
  }

  /* Pie chart. o: {labels, angles} */
  function pie(o) {
    const W = 300, H = 200, cx = 100, cy = 100, R = 80;
    let b = "", a0 = -90;
    o.angles.forEach((ang, i) => {
      const a1 = a0 + ang, r0 = (a0 * Math.PI) / 180, r1 = (a1 * Math.PI) / 180;
      b += `<path d="M${cx},${cy} L${f1(cx + R * Math.cos(r0))},${f1(cy + R * Math.sin(r0))} A${R},${R} 0 ${ang > 180 ? 1 : 0},1 ${f1(cx + R * Math.cos(r1))},${f1(cy + R * Math.sin(r1))} Z" fill="${COLS[i % COLS.length]}" fill-opacity=".8" stroke="#fff" stroke-width="2"/>`;
      if (o.showAngles !== false) { const m = ((a0 + ang / 2) * Math.PI) / 180; b += txt(cx + R * 0.62 * Math.cos(m), cy + R * 0.62 * Math.sin(m), ang + "°", { size: 11, fill: "#fff", bold: true }); }
      b += `<rect x="200" y="${30 + i * 24}" width="14" height="14" fill="${COLS[i % COLS.length]}"/>` + txt(220, 37 + i * 24, o.labels[i], { size: 12, anchor: "start" });
      a0 = a1;
    });
    return svg(W, H, b, "Pie chart");
  }

  /* Number line with an inequality: o: {lo, hi, loIn, hiIn, min, max} (lo/hi may be ±Infinity) */
  function numberLine(o) {
    const W = 330, H = 70, L = 20, R = 20, n = o.max - o.min;
    const X = (v) => L + ((v - o.min) / n) * (W - L - R);
    let b = `<line x1="${L - 10}" y1="40" x2="${W - R + 10}" y2="40" stroke="${INK}" stroke-width="1.6"/>`;
    for (let v = o.min; v <= o.max; v++) b += `<line x1="${X(v)}" y1="35" x2="${X(v)}" y2="45" stroke="${INK}"/>` + txt(X(v), 58, v, { size: 11 });
    const a = o.lo === -Infinity ? L - 10 : X(o.lo), c = o.hi === Infinity ? W - R + 10 : X(o.hi);
    b += `<line x1="${a}" y1="22" x2="${c}" y2="22" stroke="${ORANGE}" stroke-width="3"/>`;
    if (o.lo === -Infinity) b += `<path d="M${a + 8},16 l-8,6 l8,6" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
    if (o.hi === Infinity) b += `<path d="M${c - 8},16 l8,6 l-8,6" fill="none" stroke="${ORANGE}" stroke-width="3"/>`;
    if (o.lo !== -Infinity) b += `<circle cx="${a}" cy="22" r="6" fill="${o.loIn ? ORANGE : "#fff"}" stroke="${ORANGE}" stroke-width="2.5"/>`;
    if (o.hi !== Infinity) b += `<circle cx="${c}" cy="22" r="6" fill="${o.hiIn ? ORANGE : "#fff"}" stroke="${ORANGE}" stroke-width="2.5"/>`;
    return svg(W, H, b, "Number line");
  }

  /* Bearing sketch: a North line at A and a line to B on bearing b (degrees, drawn to scale).
     o: { b, from: "A", to: "B", mark: "bearing" (arc from North, clockwise) | "acw" (arc from North, anticlockwise, labelled 360 − b) | "none", label, northAtB } */
  function bearing(o) {
    const cx = 0, cy = 0, R = 92, rad = ((o.b - 90) * Math.PI) / 180;
    const bx = cx + R * Math.cos(rad), by = cy + R * Math.sin(rad);
    const xs = [cx - 30, cx + 30, bx - 26, bx + 26], ys = [cy - 120, cy + 28, by - 22, by + 22];
    const north = (x, y, len) => { xs.push(x - 14, x + 14); ys.push(y - len - 22); return `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - len)}" stroke="${INK}" stroke-width="1.8"/><path d="M${f1(x - 6)},${f1(y - len + 10)} L${f1(x)},${f1(y - len)} L${f1(x + 6)},${f1(y - len + 10)}" fill="none" stroke="${INK}" stroke-width="1.8"/>` + txt(x, y - len - 10, "N", { bold: true, size: 13 }); };
    let b = north(cx, cy, 100);
    b += `<line x1="${cx}" y1="${cy}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${BLUE}" stroke-width="2.4"/>`;
    b += `<circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="4" fill="${INK}"/>`;
    b += txt(cx - 12, cy + 14, o.from || "A", { bold: true }) + txt(bx + (bx >= cx ? 14 : -14), by + (by >= cy ? 12 : -10), o.to || "B", { bold: true });
    if (o.northAtB) b += north(bx, by, 50);
    const r = 30, arc = (a0, a1) => { const p = (a) => [cx + r * Math.cos(((a - 90) * Math.PI) / 180), cy + r * Math.sin(((a - 90) * Math.PI) / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `<path d="M${f1(x0)},${f1(y0)} A${r},${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0},1 ${f1(x1)},${f1(y1)}" fill="none" stroke="${ORANGE}" stroke-width="2"/>`; };
    const label = (mid, span, t, side) => { const m = ((mid - 90) * Math.PI) / 180, d = span < 50 ? 44 : 48, x = cx + d * Math.cos(m) + (span < 50 ? side * 42 : 0), y = cy + d * Math.sin(m) + (span < 50 ? 8 : 0); xs.push(x - 26, x + 26); ys.push(y - 10, y + 10); return txt(x, y, t, { size: 13, bold: true, fill: ORANGE }); };
    if (o.mark === "bearing") b += arc(0, o.b) + label(o.b / 2, o.b, o.label || o.b + "°", 1);
    if (o.mark === "acw") b += arc(o.b, 360) + label((o.b + 360) / 2, 360 - o.b, o.label || 360 - o.b + "°", -1);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
    return svg(Math.round(W), Math.round(H), `<g transform="translate(${f1(-x0)},${f1(-y0)})">${b}</g>`, "Bearing diagram");
  }

  /* Isometric drawing of a solid made of cubes. h[x][y] = height of the column at x (left to right) and y (front to back).
     The front is the face nearest the bottom right, marked with an arrow. */
  function cubes(h, o = {}) {
    const a = o.size || 22, c = a * Math.cos(Math.PI / 6), nx = h.length, ny = h[0].length, maxz = Math.max(...h.flat());
    const P = (x, y, z) => [(x - y) * c, -(x + y) * a * 0.5 - z * a];
    const all = [];
    for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < h[x][y]; z++) all.push([x, y, z]);
    all.sort((p, q) => q[0] + q[1] - (p[0] + p[1]) || p[2] - q[2]);
    const minX = P(0, ny, 0)[0] - 10, maxX = P(nx, 0, 0)[0] + 10, minY = P(nx, ny, maxz)[1] - 10, maxY = P(0, 0, 0)[1] + 40;
    const T = ([X, Y]) => `${f1(X - minX)},${f1(Y - minY)}`;
    const face = (pts, fill) => `<polygon points="${pts.map((p) => T(p)).join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
    let b = "";
    for (const [x, y, z] of all) {
      b += face([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], "#ffffff");
      b += face([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)], "#cfe6f6");
      b += face([P(x, y, z), P(x, y + 1, z), P(x, y + 1, z + 1), P(x, y, z + 1)], "#8fc3e6");
    }
    const [fx, fy] = P(nx / 2, 0, 0), ax = fx - minX + 18, ay = fy - minY + 24;
    b += `<line x1="${f1(ax + 22)}" y1="${f1(ay + 12)}" x2="${f1(ax + 4)}" y2="${f1(ay + 2)}" stroke="${ORANGE}" stroke-width="2.4"/><path d="M${f1(ax + 3)},${f1(ay + 11)} L${f1(ax)},${f1(ay)} L${f1(ax + 11)},${f1(ay - 1)}" fill="none" stroke="${ORANGE}" stroke-width="2.4"/>` + txt(ax + 40, ay + 16, "Front", { size: 12, bold: true, fill: ORANGE });
    return svg(Math.max(maxX - minX, ax + 70), maxY - minY + 10, b, "3D solid made of cubes");
  }

  /* A 2D view on squared paper: cells = [[col, row]] with row 0 at the bottom; w × hgt squares. */
  function squares(cells, w, hgt, o = {}) {
    const u = o.unit || 18, pad = 6, W = w * u + 2 * pad, H = hgt * u + 2 * pad;
    let b = "";
    for (let x = 0; x <= w; x++) b += `<line x1="${pad + x * u}" y1="${pad}" x2="${pad + x * u}" y2="${pad + hgt * u}" stroke="#e3e6ef"/>`;
    for (let y = 0; y <= hgt; y++) b += `<line x1="${pad}" y1="${pad + y * u}" x2="${pad + w * u}" y2="${pad + y * u}" stroke="#e3e6ef"/>`;
    for (const [x, y] of cells) b += `<rect x="${pad + x * u}" y="${pad + (hgt - 1 - y) * u}" width="${u}" height="${u}" fill="#cfe6f6" stroke="${INK}" stroke-width="1.5"/>`;
    return svg(W, H, b, "View on squared paper");
  }

  /* Graph of y = sin x, cos x or tan x for 0° ≤ x ≤ 360°. o: { line: k (draws y = k, dashed), mark: [{x, label}] } */
  function trig(fn, o = {}) {
    const W = 380, H = fn === "tan" ? 260 : 200, L = 40, R = 16, T = 16, B = 26, ymax = fn === "tan" ? 4 : 1.2;
    const X = (d) => L + (d / 360) * (W - L - R), Y = (y) => T + ((ymax - y) / (2 * ymax)) * (H - T - B);
    const f = { sin: (d) => Math.sin((d * Math.PI) / 180), cos: (d) => Math.cos((d * Math.PI) / 180), tan: (d) => Math.tan((d * Math.PI) / 180) }[fn];
    let b = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    const ys = fn === "tan" ? [-4, -3, -2, -1, 1, 2, 3, 4] : [-1, -0.5, 0.5, 1];
    for (const y of ys) b += `<line x1="${L}" y1="${f1(Y(y))}" x2="${W - R}" y2="${f1(Y(y))}" stroke="#e3e6ef"/>` + txt(L - 6, Y(y), String(y).replace("-", "−"), { size: 10, fill: MUTED, anchor: "end" });
    for (let d = 90; d <= 360; d += 90) b += `<line x1="${f1(X(d))}" y1="${T}" x2="${f1(X(d))}" y2="${H - B}" stroke="#e3e6ef"/>` + txt(X(d), Y(0) + 12, d + "°", { size: 10, fill: MUTED });
    b += `<line x1="${L}" y1="${f1(Y(0))}" x2="${W - R + 6}" y2="${f1(Y(0))}" stroke="${INK}" stroke-width="1.5"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="${INK}" stroke-width="1.5"/>` + txt(W - 6, Y(0) - 8, "x", { italic: true }) + txt(L, T - 6, "y", { italic: true });
    if (fn === "tan") for (const a of [90, 270]) b += `<line x1="${f1(X(a))}" y1="${T}" x2="${f1(X(a))}" y2="${H - B}" stroke="${MUTED}" stroke-dasharray="4 4"/>`;
    let d = "", pen = false;
    for (let x = 0; x <= 360.001; x += 1) { const y = f(x); if (Math.abs(y) <= ymax) { d += `${pen ? "L" : "M"}${f1(X(x))},${f1(Y(y))} `; pen = true; } else pen = false; }
    b += `<path d="${d}" fill="none" stroke="${ORANGE}" stroke-width="2.5"/>`;
    if (o.line != null) b += `<line x1="${L}" y1="${f1(Y(o.line))}" x2="${W - R}" y2="${f1(Y(o.line))}" stroke="${GREEN}" stroke-width="2" stroke-dasharray="6 4"/>` + txt(W - R - 2, Y(o.line) - 9, `y = ${String(o.line).replace("-", "−")}`, { size: 11, fill: GREEN, anchor: "end" });
    for (const m of o.mark || []) b += `<circle cx="${f1(X(m.x))}" cy="${f1(Y(f(m.x)))}" r="4" fill="${BLUE}"/>` + (m.label ? txt(X(m.x), Y(f(m.x)) - 12, m.label, { size: 11, bold: true, fill: BLUE }) : "");
    return svg(W, H, b, `Graph of y = ${fn} x`);
  }

  /* Double number line. o: { top: "label", bottom: "label", ticks: [{ p: 0..1, top: "…", bottom: "…", ask: "top"|"bottom" }] } */
  function doubleLine(o) {
    const W = 420, L = 90, R = 24, y1 = 40, y2 = 96, H = 128, X = (p) => L + p * (W - L - R);
    let b = txt(L - 10, y1, o.top, { size: 12, bold: true, anchor: "end" }) + txt(L - 10, y2, o.bottom, { size: 12, bold: true, anchor: "end" });
    b += `<line x1="${L}" y1="${y1}" x2="${W - R + 8}" y2="${y1}" stroke="${INK}" stroke-width="2"/><line x1="${L}" y1="${y2}" x2="${W - R + 8}" y2="${y2}" stroke="${INK}" stroke-width="2"/>`;
    for (const t of o.ticks) {
      const x = X(t.p);
      b += `<line x1="${f1(x)}" y1="${y1 - 7}" x2="${f1(x)}" y2="${y1 + 7}" stroke="${INK}" stroke-width="2"/><line x1="${f1(x)}" y1="${y2 - 7}" x2="${f1(x)}" y2="${y2 + 7}" stroke="${INK}" stroke-width="2"/>`;
      b += txt(x, y1 - 17, t.top, { size: 13, bold: t.top === "?", fill: t.top === "?" ? ORANGE : INK }) + txt(x, y2 + 19, t.bottom, { size: 13, bold: t.bottom === "?", fill: t.bottom === "?" ? ORANGE : INK });
    }
    return svg(W, H + 6, b, "Double number line");
  }

  /* Scaling diagram: two bars from 0, of lengths a and b, with an arrow from a to b labelled with the multiplier. o: { a, b, la, lb, mult } */
  function scaling(o) {
    const W = 420, L = 30, R = 30, top = 30, mx = Math.max(o.a, o.b), X = (v) => L + (v / mx) * (W - L - R), H = 150;
    let b = `<line x1="${L}" y1="${top - 10}" x2="${L}" y2="${H - 20}" stroke="${INK}" stroke-width="2"/>` + txt(L, H - 8, "0", { size: 12, fill: MUTED });
    b += `<rect x="${L}" y="${top}" width="${f1(X(o.a) - L)}" height="26" fill="#cfe6f6" stroke="${INK}" stroke-width="1.5"/>` + txt((L + X(o.a)) / 2, top + 13, o.la, { size: 13, bold: true });
    b += `<rect x="${L}" y="${top + 62}" width="${f1(X(o.b) - L)}" height="26" fill="#fde3cf" stroke="${INK}" stroke-width="1.5"/>` + txt((L + X(o.b)) / 2, top + 75, o.lb, { size: 13, bold: true });
    const xa = X(o.a), xb = X(o.b);
    b += `<path d="M${f1(xa)},${top + 30} C${f1(xa + 10)},${top + 46} ${f1(xb - 10)},${top + 44} ${f1(xb)},${top + 58}" fill="none" stroke="${ORANGE}" stroke-width="2.2"/><path d="M${f1(xb - 7)},${top + 52} L${f1(xb)},${top + 59} L${f1(xb + 2)},${top + 49}" fill="none" stroke="${ORANGE}" stroke-width="2.2"/>`;
    b += txt(Math.max(xa, xb) + 8, top + 44, o.mult, { size: 14, bold: true, fill: ORANGE, anchor: "start" });
    return svg(W, H, b, "Scaling diagram");
  }

  /* Ruler-and-compass constructions: kind = "perp" | "angle" | "point" | "triangle" | "locus". Construction arcs in orange; the result in blue. */
  function construction(kind, o = {}) {
    const W = 300, H = 240, arc = (cx, cy, r, a0, a1) => { const P = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)]; const [x0, y0] = P(a0), [x1, y1] = P(a1);
      return `<path d="M${f1(x0)},${f1(y0)} A${r},${r} 0 0,0 ${f1(x1)},${f1(y1)}" fill="none" stroke="${ORANGE}" stroke-width="1.8"/>`; };
    const ln = (x1, y1, x2, y2, c = INK, w = 2) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"/>`;
    const dot = (x, y, l, dx = 0, dy = 14) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.5" fill="${INK}"/>` + (l ? txt(x + dx, y + dy, l, { bold: true }) : "");
    let b = "";
    if (kind === "perp") {
      const ax = 70, bx = 230, y = 120, r = 105, h = Math.sqrt(r * r - 80 * 80);
      b += ln(ax, y, bx, y) + dot(ax, y, "A", -12, 0) + dot(bx, y, "B", 12, 0) + arc(ax, y, r, -55, 55) + arc(bx, y, r, 125, 235) + ln(150, y - h - 18, 150, y + h + 18, BLUE, 2.4);
    } else if (kind === "angle") {
      const ox = 50, oy = 180, a = 50, R = 220, P = (d, r) => [ox + r * Math.cos((d * Math.PI) / 180), oy - r * Math.sin((d * Math.PI) / 180)];
      const [p1x, p1y] = P(0, 90), [p2x, p2y] = P(a, 90), [ex, ey] = P(0, R), [fx, fy] = P(a, R), [bx, by] = P(a / 2, R);
      b += ln(ox, oy, ex, ey) + ln(ox, oy, fx, fy) + dot(ox, oy, "O", -12, 4) + arc(ox, oy, 90, -8, a + 8) + arc(p1x, p1y, 70, 60, 120) + arc(p2x, p2y, 70, -40, 20) + ln(ox, oy, bx, by, BLUE, 2.4);
    } else if (kind === "point") {
      const y = 140, px = 150, py = 40, r = 140, dx = Math.sqrt(r * r - (y - py) ** 2), m = Math.sqrt(130 * 130 - dx * dx), deg = (Math.atan2(m, dx) * 180) / Math.PI;
      b += ln(20, y, 280, y) + dot(px, py, "P", 0, -14) + arc(px, py, r, -140, -40) + dot(px - dx, y) + dot(px + dx, y) + arc(px - dx, y, 130, -deg - 14, -deg + 14) + arc(px + dx, y, 130, 180 + deg - 14, 180 + deg + 14) + ln(px, py, px, y + m + 16, BLUE, 2.4);
    } else if (kind === "triangle") {
      const ax = 50, ay = 200, bx = 250, c = 200, la = o.la || 150, lb = o.lb || 120, x = (la * la - lb * lb + c * c) / (2 * c), yy = Math.sqrt(Math.max(0, la * la - x * x));
      const cx = ax + x, cy = ay - yy, angA = (Math.atan2(yy, x) * 180) / Math.PI, angB = 180 - (Math.atan2(yy, c - x) * 180) / Math.PI;
      b += ln(ax, ay, bx, ay) + arc(ax, ay, la, angA - 12, angA + 12) + arc(bx, ay, lb, angB - 12, angB + 12) + ln(ax, ay, cx, cy, BLUE, 2.4) + ln(bx, ay, cx, cy, BLUE, 2.4) + dot(ax, ay, "A", -12, 4) + dot(bx, ay, "B", 12, 4) + dot(cx, cy, "C", 16, -6);
    } else if (kind === "locus") {
      b += `<circle cx="150" cy="110" r="80" fill="none" stroke="${BLUE}" stroke-width="2.4" stroke-dasharray="7 5"/>` + dot(150, 110, "A", 0, 16) + ln(150, 110, 206.6, 53.4, MUTED, 1.5) + txt(190, 92, o.r || "3 cm", { size: 12, fill: MUTED });
    }
    return svg(W, H, b, "Construction");
  }

  /* Unit circle with the point at angle t (degrees, 0–90), the right-angled triangle and its labels. */
  function unitCircle(t, o = {}) {
    const W = 300, H = 270, cx = 60, cy = 230, R = 200, rad = (t * Math.PI) / 180, px = cx + R * Math.cos(rad), py = cy - R * Math.sin(rad);
    let b = `<path d="M${cx + R},${cy} A${R},${R} 0 0,0 ${cx},${cy - R}" fill="none" stroke="${MUTED}" stroke-width="1.5"/>`;
    b += `<line x1="${cx}" y1="${cy}" x2="${cx + R + 16}" y2="${cy}" stroke="${INK}" stroke-width="1.5"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R - 16}" stroke="${INK}" stroke-width="1.5"/>`;
    b += txt(cx + R, cy + 14, "1", { size: 12, fill: MUTED }) + txt(cx - 10, cy - R, "1", { size: 12, fill: MUTED }) + txt(cx - 10, cy + 10, "O", { size: 12, bold: true });
    b += `<polygon points="${cx},${cy} ${f1(px)},${f1(py)} ${f1(px)},${cy}" fill="#cfe6f6" fill-opacity=".6" stroke="${BLUE}" stroke-width="2.2"/>`;
    b += `<path d="M${f1(px - 12)},${cy} L${f1(px - 12)},${cy - 12} L${f1(px)},${cy - 12}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    b += `<path d="M${cx + 36},${cy} A36,36 0 0,0 ${f1(cx + 36 * Math.cos(rad))},${f1(cy - 36 * Math.sin(rad))}" fill="none" stroke="${ORANGE}" stroke-width="2"/>` + txt(cx + 52 * Math.cos(rad / 2), cy - 52 * Math.sin(rad / 2), `${t}°`, { size: 12, bold: true, fill: ORANGE });
    b += `<circle cx="${f1(px)}" cy="${f1(py)}" r="4" fill="${INK}"/>` + txt(px + 8, py - 12, o.p || "P", { bold: true, anchor: "start" });
    b += txt((cx + px) / 2 - 10, (cy + py) / 2 - 10, o.hyp || "1", { size: 13, bold: true, fill: BLUE });
    b += txt(px + 8, (cy + py) / 2, o.opp || "sin " + t + "°", { size: 12, fill: BLUE, anchor: "start" }) + txt((cx + px) / 2, cy + 16, o.adj || "cos " + t + "°", { size: 12, fill: BLUE });
    return svg(W, H, b, "Unit circle");
  }

  window.Diagrams = { doubleLine, scaling, construction, unitCircle, trig, bearing, cubes, squares, grid, triangle, polygon, circle, parallel, bars, axes, pie, numberLine, svg, txt };
})();
