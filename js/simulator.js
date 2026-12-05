import { createRoomApi } from "./room.js";
import { createMemorySync } from "./sync.js";
import { PROMPTS, SIM } from "./content.js";

const PIXEL = (hue) => "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="hsl(${hue},70%,86%)"/><text x="100" y="115" font-size="60" text-anchor="middle">🌸</text></svg>`);

/** Test mode: a scripted partner (slot b) that answers after a short delay. */
export async function attachSimulatedPartner(hub, code, { delay = 2500 } = {}) {
  const sync = createMemorySync({ hub, uid: "simulated-partner" });
  const room = createRoomApi(sync, null);
  await room.join(code, "Loraine (prueba)");
  const answered = new Set();
  let beat = null;

  const reply = async (key, kind) => {
    if (kind === "photos") return [PIXEL(330), PIXEL(270)];
    if (kind === "poem") return SIM.poem;
    if (kind === "song") return { ...SIM.song };
    if (kind === "date") return "1996-02-05";
    if (kind === "draw") return PIXEL(40);
    if (kind === "know") { const a = await room.readAnswer(key, "a"); return { self: a?.guess ?? SIM.text, guess: a?.self ?? SIM.text }; }
    if (kind === "choice") return (await room.readAnswer(key, "a")) ?? "Playa";
    if (kind === "hold" || kind === "play") return "ok";
    const prompt = PROMPTS.find((x) => x.key === key);
    // For matching prompts, echo the user's answer so a knot gets tied.
    if (prompt?.match) return (await room.readAnswer(key, "a")) ?? SIM.text;
    return SIM.text;
  };

  room.onDone((done) => {
    for (const [key, d] of Object.entries(done)) {
      if (d.a && !d.b && !answered.has(key)) {
        answered.add(key);
        const kind = PROMPTS.find((x) => x.key === key)?.kind ?? "text";
        setTimeout(async () => room.submit(key, await reply(key, kind)), delay);
      }
    }
  });

  room.onHold(({ a }) => {
    if (a?.down && !beat) {
      room.setHold(true);
      beat = setInterval(() => room.setHold(true), 1000);
    } else if (!a?.down && beat) {
      clearInterval(beat); beat = null;
      room.setHold(false);
    }
  });
  return room;
}
