const photosOf = (v) => (Array.isArray(v) ? v : []);

/**
 * Build the final slides from everything answered.
 * answers: Record<key,{a?,b?}>; content: PROMPTS-like [{key,kind,question,step}].
 */
export function buildDeck({ names, answers, content }) {
  const slides = [{ kind: "title", title: "Hilo rojo", names: [names.a, names.b] }];
  for (const p of content) {
    const v = answers[p.key];
    if (!v?.a || !v?.b) continue;
    if (p.kind === "date") {
      slides.push({ kind: "sky", title: "Constelación de ustedes", a: { name: names.a, date: v.a }, b: { name: names.b, date: v.b } });
    } else if (p.kind === "choice") {
      slides.push({ kind: "pair", title: p.question, about: false, a: { name: names.a, text: v.a }, b: { name: names.b, text: v.b } });
    } else if (p.kind === "know") {
      slides.push({ kind: "pair", title: p.question, about: false, a: { name: names.a, text: v.a.self }, b: { name: names.b, text: v.b.self } });
    } else if (p.kind === "draw") {
      slides.push({ kind: "draw", title: "Dibujo a dos manos", a: v.a, b: v.b });
    } else if (p.kind === "text") {
      slides.push({ kind: "pair", title: p.question, about: p.step === "ydt", a: { name: names.a, text: v.a }, b: { name: names.b, text: v.b } });
    } else if (p.kind === "photos") {
      const a = photosOf(v.a), b = photosOf(v.b);
      if (a.length || b.length) slides.push({ kind: "photos", title: p.question, a: { name: names.a, photos: a }, b: { name: names.b, photos: b } });
    } else if (p.kind === "poem") {
      slides.push({ kind: "poem", title: "Poema a cuatro manos", a: v.a, b: v.b });
    } else if (p.kind === "song") {
      slides.push({ kind: "songs", title: "Nuestra lista", songs: [{ name: names.a, ...v.a }, { name: names.b, ...v.b }] });
    }
  }
  slides.push({ kind: "close", title: "El hilo quedó tenso y atado", names: [names.a, names.b] });
  return slides;
}
