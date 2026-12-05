import { h } from "./dom.js";
import { computeSky, constellation, SIGN_GLYPHS } from "../logic/sky.js";

const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text) e.textContent = text; return e; };
const C = 120;
// Aries at the left, counter-clockwise, like a classic chart.
const pt = (lon, r) => { const t = ((180 + lon) * Math.PI) / 180; return [C + r * Math.cos(t), C - r * Math.sin(t)]; };

/** Wheel with both people's bodies; a red thread joins the same body of each person. */
export function wheel(skyA, skyB) {
  const svg = el("svg", { viewBox: "0 0 240 240", role: "img", "aria-label": "Constelación de ustedes dos", class: "wheel" });
  svg.append(el("circle", { cx: C, cy: C, r: 112, fill: "none", stroke: "#b9a4e6", "stroke-width": 1.5 }), el("circle", { cx: C, cy: C, r: 86, fill: "none", stroke: "#e4d9f7", "stroke-width": 1 }));
  SIGN_GLYPHS.forEach((g, i) => {
    const [x1, y1] = pt(i * 30, 86), [x2, y2] = pt(i * 30, 112);
    svg.append(el("line", { x1, y1, x2, y2, stroke: "#e4d9f7" }));
    const [x, y] = pt(i * 30 + 15, 99);
    svg.append(el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 12, fill: "#7d6a8a" }, g + "︎"));
  });
  for (let i = 0; i < skyA.length; i++) {
    const [ax, ay] = pt(skyA[i].longitude, 70), [bx, by] = pt(skyB[i].longitude, 48);
    svg.append(el("line", { x1: ax, y1: ay, x2: bx, y2: by, stroke: "#e0334c", "stroke-width": 1, "stroke-dasharray": "2 3", opacity: 0.6 }));
  }
  const dot = (p, r, color) => {
    const [x, y] = pt(p.longitude, r);
    svg.append(el("circle", { cx: x, cy: y, r: 10, fill: "#fff", stroke: color, "stroke-width": 1.5 }),
      el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 12, fill: color }, p.glyph + "︎"));
  };
  skyA.forEach((p) => dot(p, 70, "#e0334c"));
  skyB.forEach((p) => dot(p, 48, "#7d5fd1"));
  return svg;
}

/** Full block: wheel, each person's signs, and what they share. Null if either date is invalid. */
export function constellationView(nameA, dateA, nameB, dateB) {
  const a = computeSky(dateA), b = computeSky(dateB);
  if (!a || !b) return h("p", { class: "waiting" }, "No pude leer una de las fechas.");
  const { shared, line } = constellation(a, b, nameA, nameB);
  const row = (name, sky, color) => h("p", { style: `color:${color}` }, h("b", {}, name + ": "), sky.slice(0, 3).map((p) => `${p.glyph} ${p.sign}`).join(" · "));
  return h("div", { class: "constellation" }, wheel(a, b), row(nameA, a, "#e0334c"), row(nameB, b, "#7d5fd1"),
    h("p", {}, h("b", {}, line)), shared.length ? h("ul", {}, shared.map((s) => h("li", {}, s))) : null);
}
