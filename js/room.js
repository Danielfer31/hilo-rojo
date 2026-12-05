const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const other = (s) => (s === "a" ? "b" : "a");
export const newCode = () => Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

/** Room logic on top of a sync adapter. Paths live under rooms/{code}. */
export function createRoomApi(sync, storage = null) {
  let code = null;
  let slot = null;
  const p = (rest = "") => `rooms/${code}${rest ? "/" + rest : ""}`;
  const remember = () => storage?.setItem("hilo:room", JSON.stringify({ code, slot }));
  const need = () => { if (!code) throw new Error("NO_ROOM"); };

  const api = {
    get code() { return code; },
    get slot() { return slot; },
    get partnerSlot() { return other(slot); },
    serverNow: () => sync.serverNow(),

    async create(name) {
      await sync.ready;
      for (let i = 0; i < 5; i++) {
        const c = newCode();
        if ((await sync.get(`rooms/${c}/slots/a`)) == null && (await sync.claim(`rooms/${c}/slots/a`))) {
          code = c; slot = "a";
          await sync.set(p("names/a"), name);
          remember();
          return { code, slot };
        }
      }
      throw new Error("CODE_FAILED");
    },

    async join(rawCode, name) {
      await sync.ready;
      const c = String(rawCode).trim().toUpperCase();
      const slots = (await sync.get(`rooms/${c}/slots`)) ?? {};
      if (!slots.a) throw new Error("ROOM_NOT_FOUND");
      let mine = null;
      if (slots.a === sync.uid) mine = "a";
      else if (slots.b === sync.uid) mine = "b";
      else if (!slots.b && (await sync.claim(`rooms/${c}/slots/b`))) mine = "b";
      if (!mine) throw new Error("ROOM_FULL");
      code = c; slot = mine;
      await sync.set(p(`names/${slot}`), name);
      remember();
      return { code, slot };
    },

    async resume() {
      await sync.ready;
      let saved = null;
      try { saved = JSON.parse(storage?.getItem("hilo:room") ?? "null"); } catch { saved = null; }
      if (!saved) return null;
      const owner = await sync.get(`rooms/${saved.code}/slots/${saved.slot}`).catch(() => null);
      if (owner !== sync.uid) { storage.removeItem("hilo:room"); return null; }
      code = saved.code; slot = saved.slot;
      return { code, slot };
    },

    leave() { storage?.removeItem("hilo:room"); code = null; slot = null; },

    onNames(cb) {
      need();
      return sync.onValue(p("names"), (n) => cb({ me: n?.[slot] ?? "", partner: n?.[other(slot)] ?? "" }));
    },

    async submit(key, value) {
      need();
      await sync.set(p(`answers/${key}/${slot}`), value);
      await sync.set(p(`done/${key}/${slot}`), true);
    },

    /** cb({mine, theirs, myDone, partnerDone, revealed}); the partner's answer is read only once both are done. */
    watchPrompt(key, cb) {
      need();
      const st = { mine: null, theirs: null, myDone: false, partnerDone: false, revealed: false };
      let offTheirs = null, both = false;
      const emit = () => cb({ ...st });
      const offMine = sync.onValue(p(`answers/${key}/${slot}`), (v) => { st.mine = v; emit(); });
      const offDone = sync.onValue(p(`done/${key}`), (d) => {
        st.myDone = Boolean(d?.[slot]);
        st.partnerDone = Boolean(d?.[other(slot)]);
        both = st.myDone && st.partnerDone;
        // Only "revealed" once the partner's answer has actually arrived, so the UI never renders a null.
        st.revealed = both && st.theirs != null;
        if (both && !offTheirs) {
          offTheirs = sync.onValue(p(`answers/${key}/${other(slot)}`), (v) => { st.theirs = v; st.revealed = both && v != null; emit(); });
        }
        emit();
      });
      return () => { offMine(); offDone(); offTheirs?.(); };
    },

    /** cb(Record<key,{a?,b?}>) */
    onDone(cb) { need(); return sync.onValue(p("done"), (d) => cb(d ?? {})); },
    async readAnswer(key, s) { need(); return sync.get(p(`answers/${key}/${s}`)); },

    setCursor: (n) => { need(); return sync.set(p("cursor"), n); },
    onCursor(cb) { need(); return sync.onValue(p("cursor"), (v) => cb(v ?? 0)); },

    setHold(down) { need(); return sync.set(p(`hold/${slot}`), { down, t: sync.serverNow() }); },
    onHold(cb) { need(); return sync.onValue(p("hold"), (h) => cb({ a: h?.a ?? null, b: h?.b ?? null })); },

    startCountdown(delayMs = 4000) { need(); return sync.set(p("countdown"), { startAt: sync.serverNow() + delayMs, by: slot }); },
    onCountdown(cb) { need(); return sync.onValue(p("countdown"), (v) => cb(v)); },
  };
  return api;
}
