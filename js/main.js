import config from "../firebase-config.js";
import { createMemoryHub, createMemorySync } from "./sync.js";
import { createRoomApi } from "./room.js";
import { attachSimulatedPartner } from "./simulator.js";
import { STEPS } from "./content.js";
import { renderHome, renderLobby } from "./ui/home.js";
import { renderIntro } from "./ui/intro.js";
import { renderGuide } from "./ui/guide.js";
import { renderPrompts } from "./ui/prompts.js";
import { renderHold } from "./ui/hold.js";
import { renderPoem } from "./ui/poem.js";
import { renderSong } from "./ui/song.js";
import { renderFinal } from "./ui/final.js";
import { renderGame } from "./ui/game.js";
import { mountThread } from "./ui/thread-view.js";
import { h } from "./ui/dom.js";

const app = document.getElementById("app");
const testMode = !config;
let sync, hub;
if (config) {
  const { createFirebaseSync } = await import("./sync-firebase.js");
  sync = await createFirebaseSync(config);
} else {
  hub = createMemoryHub(localStorage);
  let uid = localStorage.getItem("hilo:uid");
  if (!uid) localStorage.setItem("hilo:uid", (uid = "u" + Math.random().toString(36).slice(2, 10)));
  sync = createMemorySync({ hub, uid });
  document.getElementById("ribbon").hidden = false;
}
const room = createRoomApi(sync, localStorage);
const ctx = { room, names: { me: "", partner: "" }, testMode, nav: null, enter: null };
let current = null;
let stopThread = null;

const SCREENS = { guide: renderGuide, prompts: renderPrompts, hold: renderHold, poem: renderPoem, song: renderSong, game: renderGame, final: renderFinal };

function show(el) {
  current?._cleanup?.();
  current = el;
  app.replaceChildren(el);
  window.scrollTo(0, 0);
}

ctx.nav = (id) => {
  if (id === "welcome") return show(renderIntro(ctx));
  if (id === "home") return show(renderHome(ctx));
  if (id === "lobby") return show(renderLobby(ctx));
  const i = STEPS.findIndex((s) => s.id === id);
  const step = STEPS[i];
  const el = SCREENS[step.screen](ctx, step);
  if (step.screen !== "guide") {
    const next = STEPS[i + 1];
    el.append(h("div", { class: "nav2" },
      h("button", { class: "btn btn-ghost", onclick: () => ctx.nav("intro") }, "← Guía"),
      next ? h("button", { class: "btn", onclick: async () => { await room.setCursor(i + 1); ctx.nav(next.id); } }, "Seguir →") : null));
  }
  show(el);
};

ctx.enter = async (created) => {
  if (testMode) await attachSimulatedPartner(hub, room.code);
  stopThread?.();
  stopThread = mountThread(document.getElementById("thread-bar"), room);
  await new Promise((resolve) => room.onNames((n) => { Object.assign(ctx.names, n); resolve(); }));
  history.replaceState(null, "", location.pathname);
  ctx.nav(created ? "lobby" : "intro");
};

if (await room.resume()) await ctx.enter(false);
else ctx.nav(localStorage.getItem("hilo:intro") ? "home" : "welcome");
