import { h, cleanupOf } from "./dom.js";
import { PROMPTS } from "../content.js";
import { MAX_PHOTOS, resizeImage } from "../logic/photo.js";
import { sameAnswer } from "../logic/thread.js";
import { computeSky } from "../logic/sky.js";
import { constellationView } from "./constellation.js";

const fill = (t, partner) => (t ?? "").replace("{p}", partner);

function drawEditor(onChange) {
  const W = 240;
  const canvas = h("canvas", { width: W, height: W, class: "draw-pad", "aria-label": "Lienzo para dibujar" });
  const ctx2 = canvas.getContext("2d");
  const clear = () => { ctx2.fillStyle = "#fff"; ctx2.fillRect(0, 0, W, W); };
  clear();
  ctx2.lineWidth = 4; ctx2.lineCap = "round"; ctx2.lineJoin = "round";
  let color = "#e0334c", drawing = false, touched = false;
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
  canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); drawing = true; ctx2.strokeStyle = color; ctx2.beginPath(); const [x, y] = pos(e); ctx2.moveTo(x, y); ctx2.lineTo(x + .1, y + .1); ctx2.stroke(); touched = true; onChange(); });
  canvas.addEventListener("pointermove", (e) => { if (!drawing) return; const [x, y] = pos(e); ctx2.lineTo(x, y); ctx2.stroke(); });
  const stop = () => { drawing = false; };
  canvas.addEventListener("pointerup", stop); canvas.addEventListener("pointercancel", stop);
  const colors = ["#e0334c", "#7d5fd1", "#2f9e77", "#4a3556"].map((c) => h("button", { class: "swatch", style: "background:" + c, "aria-label": "Color " + c, onclick: () => { color = c; } }));
  const erase = h("button", { class: "btn btn-ghost btn-small", onclick: () => { clear(); touched = false; onChange(); } }, "Borrar");
  return { el: h("div", {}, canvas, h("div", {}, colors, erase)), value: () => canvas.toDataURL("image/jpeg", 0.5), empty: () => !touched };
}

function valueView(kind, v) {
  if (kind === "date") return h("p", {}, v ?? "…");
  if (kind === "draw") return h("img", { class: "draw-img", src: v, alt: "Dibujo" });
  if (kind === "know") return h("p", {}, v?.self ?? "…");
  if (kind === "choice") return h("p", {}, h("b", {}, v ?? "…"));
  if (kind === "photos") return h("div", { class: "photos" }, (v ?? []).map((src) => h("img", { src, alt: "Foto" })));
  return h("p", {}, v ?? "…");
}

function photoEditor(onChange) {
  const photos = [];
  const err = h("p", { class: "err", role: "alert" });
  const grid = h("div", { class: "photos" });
  const draw = () => {
    grid.replaceChildren(...photos.map((src, i) => h("div", {}, h("img", { src, alt: `Foto ${i + 1}` }),
      h("button", { class: "btn btn-ghost btn-small", onclick: () => { photos.splice(i, 1); draw(); } }, "Quitar"))));
    onChange();
  };
  const file = h("input", { type: "file", accept: "image/*", multiple: true, "aria-label": "Elegir fotos", onchange: async () => {
    err.textContent = "";
    const chosen = [...file.files];
    if (chosen.length > MAX_PHOTOS - photos.length) err.textContent = `Máximo ${MAX_PHOTOS} fotos.`;
    for (const f of chosen.slice(0, MAX_PHOTOS - photos.length)) {
      try { photos.push(await resizeImage(f)); } catch { err.textContent = "Solo imágenes, por favor."; }
    }
    file.value = "";
    draw();
  } });
  return { el: h("div", {}, file, grid, err), value: () => photos.slice(), empty: () => photos.length === 0 };
}

function card(ctx, p, offs) {
  const { me, partner } = ctx.names;
  const about = p.step === "ydt" && p.kind === "text";
  const mineLabel = about ? `Lo que tú ves de ${partner}` : me;
  const theirLabel = about ? `Lo que ${partner} ve de ti` : partner;

  let editor, getValue;
  const send = h("button", { class: "btn", disabled: true, onclick: async () => { send.disabled = true; await ctx.room.submit(p.key, getValue()); } }, "Listo");
  if (p.kind === "photos") {
    const pe = photoEditor(() => { send.disabled = pe.empty(); });
    editor = pe.el; getValue = pe.value;
  } else if (p.kind === "date") {
    const d = h("input", { type: "date", min: "1900-01-01", max: new Date().toISOString().slice(0, 10), "aria-label": p.question, oninput: () => { send.disabled = !computeSky(d.value); } });
    editor = d; getValue = () => d.value;
  } else if (p.kind === "draw") {
    const de = drawEditor(() => { send.disabled = de.empty(); });
    editor = de.el; getValue = de.value;
  } else if (p.kind === "choice") {
    let chosen = null;
    const btns = p.options.map((o) => h("button", { class: "btn btn-ghost choice", onclick: () => { chosen = o; btns.forEach((b) => b.classList.toggle("on", b === btn(o))); send.disabled = false; } }, o));
    const btn = (o) => btns[p.options.indexOf(o)];
    editor = h("div", { class: "choices" }, btns); getValue = () => chosen;
  } else if (p.kind === "know") {
    const s = h("textarea", { "aria-label": p.selfLabel, oninput: () => chk() });
    const g = h("textarea", { "aria-label": fill(p.guessLabel, partner), oninput: () => chk() });
    const chk = () => { send.disabled = !(s.value.trim() && g.value.trim()); };
    editor = h("div", {}, h("label", {}, p.selfLabel), s, h("label", {}, fill(p.guessLabel, partner)), g);
    getValue = () => ({ self: s.value.trim(), guess: g.value.trim() });
  } else {
    const ta = h("textarea", { "aria-label": p.question, oninput: () => { send.disabled = !ta.value.trim(); } });
    editor = ta; getValue = () => ta.value.trim();
  }
  const edit = h("div", {}, editor, send);
  const out = h("div", {});
  const el = h("div", { class: "card" }, h("h3", {}, p.question), p.hint ? h("p", { class: "hint" }, p.hint) : null, edit, out);

  offs.push(ctx.room.watchPrompt(p.key, (s) => {
    edit.hidden = s.myDone;
    if (!s.myDone) { out.replaceChildren(); return; }
    if (!s.revealed) {
      out.replaceChildren(h("div", { class: "side" }, h("b", {}, mineLabel), valueView(p.kind, s.mine)),
        h("p", { class: "waiting" }, `Esperando a ${partner} 💭`));
      return;
    }
    if (p.kind === "know") {
      const ok = sameAnswer;
      out.replaceChildren(h("div", { class: "pair" },
        h("div", { class: "side" }, h("b", {}, `Tú: ${s.mine.self}`), h("p", {}, `${partner} creyó: ${s.theirs.guess}`, ok(s.theirs.guess, s.mine.self) ? " ✅" : "")),
        h("div", { class: "side" }, h("b", {}, `${partner}: ${s.theirs.self}`), h("p", {}, `Tú creíste: ${s.mine.guess}`, ok(s.mine.guess, s.theirs.self) ? " ✅" : ""))));
      return;
    }
    if (p.kind === "date") { out.replaceChildren(constellationView(me, s.mine, partner, s.theirs)); return; }
    if (p.kind === "draw") {
      out.replaceChildren(h("div", { class: "overlay" }, h("img", { src: s.mine, alt: "Tu dibujo" }), h("img", { src: s.theirs, alt: "Dibujo de " + partner })));
      return;
    }
    out.replaceChildren(h("div", { class: "pair" },
      h("div", { class: "side" }, h("b", {}, mineLabel), valueView(p.kind, s.mine)),
      h("div", { class: "side" }, h("b", {}, theirLabel), valueView(p.kind, s.theirs))));
  }));
  return el;
}

export function renderPrompts(ctx, step) {
  const offs = [];
  const el = h("section", { class: "screen" }, h("h2", {}, `${step.emoji} ${step.title}`),
    PROMPTS.filter((p) => p.step === step.id).map((p) => card(ctx, p, offs)));
  return cleanupOf(el, ...offs);
}
