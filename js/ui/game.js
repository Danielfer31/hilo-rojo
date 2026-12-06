import { h } from "./dom.js";
import { LEVELS, DARES, PENANCES } from "../content.js";
import { createDealer } from "../logic/dealer.js";

/** "Obedece o penitencia": local-only helper. The asking happens out loud in the video call. */
export function renderGame(ctx) {
  const dealers = Object.fromEntries(LEVELS.map((l) => [l.id, createDealer(DARES[l.id])]));
  const penances = createDealer(PENANCES);
  let role = "manda", level = LEVELS[0].id, obeyed = 0, penalties = 0;

  const body = h("div", {});
  const draw = () => {
    const partner = ctx.names.partner || "tu pareja";
    const score = h("p", { class: "hint game-score" }, `Cumplidos: ${obeyed} · Penitencias: ${penalties}`);
    const roleBar = h("div", { class: "game-tabs" },
      h("button", { class: `chip${role === "manda" ? " on" : ""}`, onclick: () => { role = "manda"; draw(); } }, "Yo mando 😈"),
      h("button", { class: `chip${role === "obedece" ? " on" : ""}`, onclick: () => { role = "obedece"; draw(); } }, "Me toca obedecer 🙈"));
    const card = h("div", { class: "card rose game-card", "aria-live": "polite" }, h("p", { class: "game-text" }, "Toca el botón."));
    const show = (t) => card.replaceChildren(h("p", { class: "game-text" }, t));
    let panel;
    if (role === "manda") {
      const chips = h("div", { class: "game-tabs" }, LEVELS.map((l) =>
        h("button", { class: `chip${level === l.id ? " on" : ""}`, onclick: () => { level = l.id; draw(); } }, l.label)));
      show(`Pídele a ${partner} lo que quieras, por la videollamada. Si no sabes qué, toca para una idea.`);
      panel = h("div", {}, h("p", { class: "hint" }, "Nivel de la idea"), chips, card,
        h("button", { class: "btn", onclick: () => show(dealers[level].next()) }, "Dame una idea 🔥"),
        h("button", { class: "btn btn-ghost", onclick: () => { obeyed++; score.textContent = `Cumplidos: ${obeyed} · Penitencias: ${penalties}`; } }, "Lo cumplió ✓"),
        h("button", { class: "btn btn-ghost", onclick: () => { show(`${partner} dijo penitencia. Su castigo:\n` + penances.next()); penalties++; score.textContent = `Cumplidos: ${obeyed} · Penitencias: ${penalties}`; } }, "Dijo «penitencia» 😈"));
    } else {
      show(`${ctx.names.partner || "Tu pareja"} te va a pedir algo por la videollamada. Hazlo… o di «penitencia».`);
      panel = h("div", {}, card,
        h("button", { class: "btn", onclick: () => { obeyed++; score.textContent = `Cumplidos: ${obeyed} · Penitencias: ${penalties}`; show("¡Cumplido! 🔥 Buen trabajo."); } }, "Lo cumplí ✓"),
        h("button", { class: "btn btn-ghost", onclick: () => { penalties++; score.textContent = `Cumplidos: ${obeyed} · Penitencias: ${penalties}`; show("Penitencia 😈\n" + penances.next()); } }, "Penitencia 😈"));
    }
    body.replaceChildren(roleBar, panel, score);
  };
  draw();

  return h("section", { class: "screen" },
    h("h2", {}, "🔥 Obedece o penitencia"),
    h("p", {}, "Uno pide lo que quiera por la videollamada. El otro lo hace, o dice «penitencia» y cumple un castigo coqueto."),
    h("div", { class: "card lav" }, h("b", {}, "Reglas de los dos"),
      h("ul", {}, h("li", {}, "Solo si los dos quieren jugar. Quien diga «pausa» detiene todo, sin explicar."),
        h("li", {}, "Pueden cambiar de rol cuando quieran."),
        h("li", {}, "Esto solo vive en tu pantalla; no se guarda ni se muestra en la presentación final."))),
    body);
}
