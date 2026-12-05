import { h, cleanupOf } from "./dom.js";
import { composePoem } from "../logic/poem.js";

export function renderPoem(ctx) {
  const room = ctx.room;
  const send = h("button", { class: "btn", disabled: true, onclick: () => { send.disabled = true; room.submit("poema", inputs.map((i) => i.value.trim()).filter(Boolean).join("\n")); } }, "Listo");
  const inputs = [1, 2, 3, 4].map((i) => h("input", { type: "text", placeholder: `Verso ${i}`, maxlength: 90, "aria-label": `Verso ${i}`, oninput: () => { send.disabled = !inputs.some((x) => x.value.trim()); } }));
  const edit = h("div", {}, inputs, send);
  const out = h("div", {});
  const el = h("section", { class: "screen" }, h("h2", {}, "✍️ Poema a cuatro manos"),
    h("p", {}, "Escribe tus versos sin ver los del otro. Cuando los dos terminen, se entrelazan en un solo poema."),
    h("div", { class: "card" }, edit, out));

  const off = room.watchPrompt("poema", (s) => {
    edit.hidden = s.myDone;
    if (!s.myDone) return out.replaceChildren();
    if (!s.revealed) return out.replaceChildren(h("p", { class: "waiting" }, `Esperando los versos de ${ctx.names.partner} 💭`));
    const mineIsA = room.slot === "a";
    const vA = mineIsA ? s.mine : s.theirs, vB = mineIsA ? s.theirs : s.mine;
    const lines = composePoem(vA, vB);
    const aLines = new Set(String(vA).split("\n").map((l) => l.trim()));
    out.replaceChildren(
      h("div", { class: "card rose" }, lines.map((l) => h("div", { class: `poem-line ${aLines.has(l) ? "a" : "b"}` }, l))),
      "speechSynthesis" in window ? h("button", { class: "btn btn-ghost", onclick: () => {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(lines.join(". ")); u.lang = "es-CO"; u.rate = .85; speechSynthesis.speak(u);
      } }, "🔊 Leer en voz alta") : null);
  });
  return cleanupOf(el, off, () => window.speechSynthesis?.cancel());
}
