import { h, cleanupOf } from "./dom.js";
import { STEPS, BEFORE } from "../content.js";
import { threadPath } from "../logic/thread.js";

const NS = "http://www.w3.org/2000/svg";

/** Hero: two ends joined by a red thread that goes from slack to taut (static if reduced motion). */
function hero() {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 300 70");
  svg.setAttribute("class", "intro-thread");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(NS, "path");
  const end = (cx) => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", cx); c.setAttribute("cy", 35); c.setAttribute("r", 7); c.setAttribute("fill", "#e0334c"); return c; };
  svg.append(path, end(8), end(292));
  const draw = (t) => path.setAttribute("d", threadPath(t, 300, 70));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0;
  if (reduced) draw(0.85);
  else {
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / 3200);
      draw(1 - Math.pow(1 - k, 3) * 1); // ease-out toward taut
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    draw(0);
    raf = requestAnimationFrame(tick);
  }
  return { svg, stop: () => cancelAnimationFrame(raf) };
}

export function renderIntro(ctx) {
  const { svg, stop } = hero();
  const total = STEPS.reduce((s, x) => s + x.minutes, 0);
  const el = h("section", { class: "screen intro" },
    svg,
    h("h1", {}, "Hilo rojo 🧵"),
    h("p", { class: "lead" }, "Una cita a distancia para dos, tomada en serio."),
    h("p", {}, "Dicen que un hilo rojo une a quienes están destinados a encontrarse. La distancia lo vuelve largo y flojo. Esta noche, cada cosa que hagan juntos lo acorta."),
    h("div", { class: "card rose" }, h("h2", {}, "Cómo funciona"),
      h("ol", {},
        h("li", {}, "Cada quien en su celular. La videollamada va aparte: esta página es el lugar de la cita."),
        h("li", {}, "Escriben en secreto. Lo que respondes no se ve hasta que los dos terminan, y entonces se revela a la vez."),
        h("li", {}, "Cada respuesta y cada juego acortan el hilo. Cuando coinciden, hace un nudo."),
        h("li", {}, "Al final se arma una presentación con todo lo que construyeron."))),
    h("div", { class: "card" }, h("h2", {}, `Lo que van a hacer (~${total} min)`),
      STEPS.filter((s) => s.id !== "intro" && s.id !== "final").map((s) => h("p", { class: "intro-step" }, `${s.emoji} ${s.title}`)),
      h("p", { class: "intro-step" }, "💌 Nuestra presentación")),
    h("div", { class: "card lav" }, h("h2", {}, "Antes de empezar"), h("ul", {}, BEFORE.map((t) => h("li", {}, t)))),
    h("p", { class: "hint" }, ctx.testMode
      ? "Estás en modo de prueba: lo que escribas se guarda solo en este navegador y la otra persona es simulada."
      : "Lo que escriben se guarda en una sala privada que solo pueden ver ustedes dos."),
    h("button", { class: "btn", onclick: () => { localStorage.setItem("hilo:intro", "1"); ctx.nav("home"); } }, "Comenzar"));
  return cleanupOf(el, stop);
}
