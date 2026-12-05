import { h } from "./dom.js";
import { PROMPTS } from "../content.js";
import { buildDeck } from "../logic/deck.js";
import { composePoem } from "../logic/poem.js";
import { spotifySearchUrl } from "../logic/music.js";
import { constellationView } from "./constellation.js";

const NS = "http://www.w3.org/2000/svg";
const svgAttrs = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

function closingThread() {
  const svg = svgAttrs("svg", { viewBox: "0 0 300 20", "aria-hidden": "true", style: "width:100%" });
  svg.append(
    svgAttrs("path", { d: "M 8 10 L 292 10", stroke: "#e0334c", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }),
    svgAttrs("circle", { cx: 150, cy: 10, r: 6, fill: "#fff", stroke: "#e0334c", "stroke-width": 2 }));
  return svg;
}

function slideBody(s) {
  switch (s.kind) {
    case "title": return [h("h1", {}, "Hilo rojo 🧵"), h("p", {}, `${s.names[0]} y ${s.names[1]}`), h("p", { class: "hint" }, "Lo que construimos juntos, a distancia.")];
    case "pair": return [h("h2", {}, s.title), h("div", { class: "pair" },
      h("div", { class: "side" }, h("b", {}, s.about ? `Lo que ${s.a.name} ve de ${s.b.name}` : s.a.name), h("p", {}, s.a.text)),
      h("div", { class: "side" }, h("b", {}, s.about ? `Lo que ${s.b.name} ve de ${s.a.name}` : s.b.name), h("p", {}, s.b.text)))];
    case "photos": return [h("h2", {}, s.title), [s.a, s.b].map((x) => x.photos.length
      ? [h("b", {}, x.name), h("div", { class: "photos" }, x.photos.map((src) => h("img", { src, alt: "Foto" })))] : null)];
    case "sky": return [h("h2", {}, s.title), constellationView(s.a.name, s.a.date, s.b.name, s.b.date)];
    case "draw": return [h("h2", {}, s.title), h("div", { class: "overlay" }, h("img", { src: s.a, alt: "Dibujo" }), h("img", { src: s.b, alt: "Dibujo" }))];
    case "poem": return [h("h2", {}, s.title), composePoem(s.a, s.b).map((l, i) => h("div", { class: `poem-line ${i % 2 ? "b" : "a"}` }, l))];
    case "songs": return [h("h2", {}, s.title), s.songs.map((x) => h("p", {}, `🎵 ${x.title} · ${x.artist} `, h("small", {}, `(de ${x.name}) `),
      h("a", { href: spotifySearchUrl(x.title, x.artist), target: "_blank", rel: "noopener" }, "Spotify")))];
    default: return [closingThread(), h("h2", {}, s.title), h("p", {}, `${s.names[0]} 🧵 ${s.names[1]}`)];
  }
}

export function renderFinal(ctx) {
  const room = ctx.room;
  const holder = h("div", { class: "deck" }, h("p", { class: "waiting" }, "Armando su presentación…"));
  const el = h("section", { class: "screen" }, h("h2", {}, "💌 Nuestra presentación"), holder);

  (async () => {
    const answers = {};
    for (const p of PROMPTS) {
      const [a, b] = await Promise.all([room.readAnswer(p.key, "a"), room.readAnswer(p.key, "b")]).catch(() => [null, null]);
      if (a != null && b != null) answers[p.key] = { a, b };
    }
    const names = room.slot === "a" ? { a: ctx.names.me, b: ctx.names.partner } : { a: ctx.names.partner, b: ctx.names.me };
    const deck = buildDeck({ names, answers, content: PROMPTS });
    let i = 0;
    const dots = h("div", { class: "dots" });
    const stage = h("div", {});
    const draw = () => {
      stage.replaceChildren(h("div", { class: "card slide" }, slideBody(deck[i])));
      dots.replaceChildren(...deck.map((_, k) => h("i", { class: k === i ? "on" : "" })));
    };
    holder.replaceChildren(stage, dots,
      h("div", { class: "nav2" },
        h("button", { class: "btn btn-ghost", "aria-label": "Anterior", onclick: () => { i = Math.max(0, i - 1); draw(); } }, "‹"),
        h("button", { class: "btn btn-ghost", "aria-label": "Siguiente", onclick: () => { i = Math.min(deck.length - 1, i + 1); draw(); } }, "›")),
      h("button", { class: "btn btn-ghost", onclick: () => window.print() }, "Guardar / imprimir"));
    draw();
  })();
  return el;
}
