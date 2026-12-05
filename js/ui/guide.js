import { h } from "./dom.js";
import { STEPS, BEFORE, AFTER, PROMPTS } from "../content.js";

export function renderGuide(ctx) {
  const list = h("div", {});
  let cursor = 0;
  let finished = new Set();
  const draw = () => {
    list.replaceChildren(...STEPS.map((s, i) => h("button", { class: `step${i === cursor ? " now" : ""}${finished.has(s.id) ? " done" : ""}`, onclick: async () => { await ctx.room.setCursor(i); ctx.nav(s.id); } },
      h("span", { class: "emoji" }, s.emoji),
      h("span", {}, i === cursor ? h("span", { class: "now-tag" }, "TOCA AHORA", h("br")) : null, s.title),
      h("span", { class: "min" }, finished.has(s.id) ? "✓ listo" : `~${s.minutes} min`))));
  };
  const off = ctx.room.onCursor((c) => { cursor = c; draw(); });
  const offDone = ctx.room.onDone((done) => {
    finished = new Set(STEPS.filter((s) => {
      const keys = PROMPTS.filter((p) => p.step === s.id).map((p) => p.key);
      return keys.length > 0 && keys.every((k) => done[k]?.a && done[k]?.b);
    }).map((s) => s.id));
    draw();
  });
  draw();
  const el = h("section", { class: "screen" },
    h("h2", {}, `Guía de hoy`),
    h("p", { class: "hint" }, `${ctx.names.me} y ${ctx.names.partner}. Toquen el paso que toca; el otro celular lo ve marcado.`),
    list,
    h("div", { class: "card lav" }, h("b", {}, "Antes"), h("ul", {}, BEFORE.map((t) => h("li", {}, t))), h("b", {}, "Después"), h("ul", {}, AFTER.map((t) => h("li", {}, t)))));
  el._cleanup = () => { off(); offDone(); };
  return el;
}
