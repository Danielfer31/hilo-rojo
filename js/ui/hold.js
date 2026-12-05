import { h, cleanupOf } from "./dom.js";
import { lit, isHolding } from "../logic/hold.js";

const GOAL_MS = 10000;

export function renderHold(ctx) {
  const room = ctx.room;
  let down = false, toggle = false, hb = null, together = 0, holds = { a: null, b: null }, done = false, last = Date.now();
  const status = h("p", { class: "waiting", "aria-live": "polite" }, "Pon el dedo en el botón. Cuando los dos lo mantengan, el hilo se enciende.");
  const meter = h("div", { class: "big" }, "0 / 10 s");
  const pad = h("button", { class: "hold-pad", "aria-pressed": "false" }, "Mantén aquí 🤝");
  const mode = h("input", { type: "checkbox", id: "tog", onchange: () => { toggle = mode.checked; if (down) setDown(false); } });

  function setDown(v) {
    if (down === v) return;
    down = v;
    pad.classList.toggle("down", v);
    pad.setAttribute("aria-pressed", String(v));
    room.setHold(v);
    clearInterval(hb);
    if (v) hb = setInterval(() => room.setHold(true), 1000);
  }
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); if (toggle) setDown(!down); else setDown(true); });
  const release = () => { if (!toggle) setDown(false); };
  pad.addEventListener("pointerup", release);
  pad.addEventListener("pointercancel", release);
  pad.addEventListener("pointerleave", release);
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
  pad.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setDown(!down); } });

  const offHold = room.onHold((v) => { holds = v; });
  const loop = setInterval(() => {
    const now = room.serverNow(), dt = Date.now() - last; last = Date.now();
    const both = lit(holds.a, holds.b, now);
    pad.classList.toggle("lit", both);
    window.dispatchEvent(new CustomEvent("hilo-lit", { detail: both }));
    const partnerHolding = isHolding(holds[room.partnerSlot], now);
    if (both && !done) together += dt;
    meter.textContent = `${Math.min(10, Math.floor(together / 1000))} / 10 s`;
    status.textContent = done ? "¡Lo lograron! El hilo quedó más corto 🧵" : both ? "¡Los dos! No lo sueltes…" : partnerHolding ? `${ctx.names.partner} ya está ahí. ¡Ahora tú!` : "Esperando que los dos mantengan el dedo.";
    if (together >= GOAL_MS && !done) { done = true; room.submit("toca", "ok"); }
  }, 200);

  const el = h("section", { class: "screen" }, h("h2", {}, "🤝 Toca a la vez"),
    h("p", {}, "Cada quien mantiene el dedo en su extremo del hilo. Cuando coinciden, el hilo se enciende. Aguanten 10 segundos juntos."),
    pad, meter, status,
    h("label", {}, mode, " Prefiero tocar para activar y tocar otra vez para soltar"));
  return cleanupOf(el, offHold, () => { clearInterval(loop); clearInterval(hb); if (down) room.setHold(false); window.dispatchEvent(new CustomEvent("hilo-lit", { detail: false })); });
}
