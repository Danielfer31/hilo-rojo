import { h } from "./dom.js";

const ERRORS = {
  ROOM_NOT_FOUND: "No encontré esa sala. Revisa el código.",
  ROOM_FULL: "Esa sala ya tiene a sus dos personas.",
};

/** Name + create/join. ctx.enter(created:boolean) is called once in a room. */
export function renderHome(ctx) {
  const saved = localStorage.getItem("hilo:name") ?? "";
  const fromLink = /sala=([A-Za-z0-9]+)/.exec(location.hash)?.[1] ?? "";
  const name = h("input", { type: "text", placeholder: "Tu nombre", value: saved, maxlength: 24, autocomplete: "given-name" });
  const code = h("input", { type: "text", placeholder: "Código de sala", value: fromLink.toUpperCase(), maxlength: 8, autocapitalize: "characters" });
  const err = h("p", { class: "err", role: "alert" });

  const go = async (fn, created) => {
    const n = name.value.trim();
    if (!n) { err.textContent = "Primero escribe tu nombre."; return; }
    localStorage.setItem("hilo:name", n);
    err.textContent = "";
    try { await fn(n); await ctx.enter(created); }
    catch (e) { err.textContent = ERRORS[e.message] ?? "No pude conectar. Revisa tu internet e inténtalo otra vez."; }
  };

  return h("section", { class: "screen" },
    h("h1", {}, "Hilo rojo 🧵"),
    h("p", {}, "Una cita a distancia para dos. Cada quien en su celular, cada respuesta se revela a la vez."),
    h("div", { class: "card" },
      h("label", {}, "¿Cómo te llamas?"), name,
      h("button", { class: "btn", onclick: () => go((n) => ctx.room.create(n), true) }, "Crear sala"),
      h("p", { class: "hint", style: "text-align:center" }, "o entra con el código que te pasó tu pareja"),
      code,
      h("button", { class: "btn btn-ghost", onclick: () => go((n) => ctx.room.join(code.value, n), false) }, "Entrar a la sala"),
      err),
    h("p", { style: "text-align:center" }, h("button", { class: "btn btn-ghost btn-small", onclick: () => ctx.nav("welcome") }, "¿Cómo funciona?")));
}

/** Waiting room for the person who created it. */
export function renderLobby(ctx) {
  const link = `${location.origin}${location.pathname}#sala=${ctx.room.code}`;
  const status = h("p", { class: "waiting" }, "Esperando a que entre tu pareja…");
  const start = h("button", { class: "btn", hidden: true, onclick: () => ctx.nav("intro") }, "Empezar la cita");
  const copy = h("button", { class: "btn btn-ghost btn-small", onclick: async () => {
    try { await navigator.clipboard.writeText(link); copy.textContent = "¡Copiado!"; } catch { copy.textContent = link; }
  } }, "Copiar enlace");
  const off = ctx.room.onNames(({ partner }) => {
    if (partner) { status.textContent = `${partner} ya está aquí 💞`; start.hidden = false; }
  });
  const el = h("section", { class: "screen" },
    h("h2", {}, "Sala lista"),
    h("div", { class: "card rose" }, h("p", { class: "hint", style: "text-align:center" }, "Código"), h("div", { class: "code" }, ctx.room.code), h("p", { style: "text-align:center" }, copy)),
    status, start);
  el._cleanup = off;
  return el;
}
