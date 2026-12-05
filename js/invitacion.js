import { resolveOpenAt, msLeft, countdownText } from "./logic/invite.js";

const $ = (id) => document.getElementById(id);
const stage = $("stage"), envelope = $("envelope"), seal = $("seal"), count = $("count"), hint = $("hint");
const kicker = $("kicker"), go = $("go"), sky = $("sky"), fx = $("fx"), threadPath = $("thread-path"), threadSvg = $("thread");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const openAt = resolveOpenAt(location.search);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
let state = "locked";

/* ---------- starry sky ---------- */
for (let i = 0; i < 80; i++) {
  const s = document.createElement("i");
  s.className = "star";
  const size = rand(1.2, 3);
  s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 100)}%;width:${size}px;height:${size}px;--d:${rand(2, 5).toFixed(1)}s;--delay:-${rand(0, 5).toFixed(1)}s`;
  sky.appendChild(s);
}

/* ---------- helpers ---------- */
function sealCenter() {
  const r = seal.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function setThread() {
  const W = innerWidth, { x, y } = sealCenter();
  threadSvg.setAttribute("viewBox", `0 0 ${W} ${innerHeight}`);
  threadPath.setAttribute("d", `M -20 ${y - 230} C ${W * 0.25} ${y - 330}, ${W * 0.1} ${y + 120}, ${x} ${y} S ${W * 0.95} ${y - 260}, ${W + 20} ${y - 140}`);
  threadPath.style.setProperty("--len", Math.ceil(threadPath.getTotalLength()) + 40);
}

function butterfly(color) {
  const el = document.createElement("div");
  el.className = "bfly";
  el.innerHTML = `<svg viewBox="0 0 40 30"><g class="wing l"><path d="M20 15 C 12 0, 0 2, 2 12 C 3 20, 12 20, 20 15Z" fill="${color}"/><path d="M20 15 C 10 20, 4 30, 12 29 C 18 28, 20 21, 20 15Z" fill="${color}" opacity=".8"/></g><g class="wing r"><path d="M20 15 C 28 0, 40 2, 38 12 C 37 20, 28 20, 20 15Z" fill="${color}"/><path d="M20 15 C 30 20, 36 30, 28 29 C 22 28, 20 21, 20 15Z" fill="${color}" opacity=".8"/></g><rect x="19.2" y="9" width="1.6" height="14" rx=".8" fill="#4a3556"/></svg>`;
  fx.appendChild(el);
  return el;
}

function launchButterflies(from) {
  const colors = ["#f4a6c0", "#b9a4e6", "#ffcfa0", "#bfe3ff", "#ffb3c7", "#d9c6ff"];
  const n = innerWidth < 500 ? 9 : 14;
  for (let i = 0; i < n; i++) {
    const el = butterfly(pick(colors));
    const tx = rand(30, innerWidth - 60), ty = rand(40, innerHeight - 120);
    const rot = () => `rotate(${rand(-25, 25)}deg)`;
    const start = `translate(${from.x - 19}px,${from.y - 15}px) scale(.2)`;
    const end = `translate(${tx}px,${ty}px) scale(${rand(0.7, 1.25).toFixed(2)}) ${rot()}`;
    el.animate([{ transform: start, opacity: 0 }, { transform: end, opacity: 1 }], {
      duration: rand(2400, 4200), delay: rand(1500, 2800), easing: "cubic-bezier(.3,.1,.2,1)", fill: "both",
    }).finished.then(() => {
      const wander = () => `translate(${tx + rand(-70, 70)}px,${ty + rand(-60, 60)}px) scale(${rand(0.7, 1.2).toFixed(2)}) ${rot()}`;
      el.animate([{ transform: end }, { transform: wander() }, { transform: end }], {
        duration: rand(5000, 9000), iterations: Infinity, easing: "ease-in-out",
      });
    }).catch(() => {});
  }
}

function starBurst(from) {
  const glyphs = ["✦", "✧", "★", "✶"];
  for (let i = 0; i < 26; i++) {
    const g = document.createElement("span");
    g.className = "glyph";
    g.textContent = pick(glyphs);
    g.style.fontSize = `${rand(10, 24)}px`;
    fx.appendChild(g);
    const a = rand(0, Math.PI * 2), d = rand(90, 340);
    const x = from.x + Math.cos(a) * d, y = from.y + Math.sin(a) * d - rand(0, 80);
    g.animate([
      { transform: `translate(${from.x}px,${from.y}px) scale(.2) rotate(0)`, opacity: 0 },
      { transform: `translate(${x}px,${y}px) scale(1) rotate(${rand(-120, 120)}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${x + rand(-30, 30)}px,${y + rand(20, 120)}px) scale(.6) rotate(${rand(-200, 200)}deg)`, opacity: 0 },
    ], { duration: rand(2000, 3800), delay: 1100 + rand(0, 700), easing: "ease-out", fill: "both" }).finished.then(() => g.remove()).catch(() => {});
  }
}

function fireflies() {
  for (let i = 0; i < 12; i++) {
    const f = document.createElement("span");
    f.className = "firefly";
    fx.appendChild(f);
    const p = () => `translate(${rand(10, innerWidth - 10)}px,${rand(60, innerHeight - 60)}px)`;
    f.animate([{ transform: p(), opacity: 0 }, { transform: p(), opacity: 1 }, { transform: p(), opacity: 0.2 }, { transform: p(), opacity: 1 }, { transform: p(), opacity: 0 }],
      { duration: rand(14000, 22000), delay: rand(2500, 6000), iterations: Infinity, easing: "ease-in-out" });
  }
}

function petals() {
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    fx.appendChild(p);
    const x = rand(0, innerWidth), sway = rand(-60, 60);
    p.animate([
      { transform: `translate(${x}px,-30px) rotate(0)`, opacity: 0 },
      { transform: `translate(${x + sway}px,${innerHeight * 0.4}px) rotate(160deg)`, opacity: 0.85, offset: 0.2 },
      { transform: `translate(${x - sway}px,${innerHeight + 30}px) rotate(420deg)`, opacity: 0.7 },
    ], { duration: rand(9000, 16000), delay: rand(3000, 12000), iterations: Infinity });
  }
}

/* ---------- lock / unlock ---------- */
function setState(s) {
  state = s;
  stage.dataset.state = s;
  envelope.setAttribute("aria-disabled", String(s === "locked"));
}

// The letter opens any time; only the way into the date is locked until openAt.
let entered = false;
function tick() {
  const left = msLeft(openAt);
  if (left <= 0) {
    count.textContent = "";
    if (!entered) {
      entered = true;
      go.classList.remove("wait");
      go.removeAttribute("aria-disabled");
      if (!go.hidden) go.classList.add("live"); // letter already open: stay visible, just start glowing
      go.textContent = "Entrar a la cita";
      if (state === "ready") kicker.textContent = "Ya es la hora";
    }
    return;
  }
  const t = countdownText(left);
  count.textContent = `La cita empieza en ${t}`;
  go.textContent = `Se abre en ${t}`;
  setTimeout(tick, 1000 - (Date.now() % 1000));
}

go.addEventListener("click", (e) => {
  if (go.classList.contains("wait")) {
    e.preventDefault();
    go.classList.remove("shake");
    void go.offsetWidth;
    go.classList.add("shake");
  }
});

function openLetter() {
  if (state !== "ready") return;
  const from = sealCenter();
  setThread();
  setState("open");
  go.hidden = false;
  if (!reduced) {
    starBurst(from);
    launchButterflies(from);
    fireflies();
    petals();
  }
}

envelope.addEventListener("click", openLetter);
addEventListener("resize", () => { if (state === "open") setThread(); });

setState("ready");
if (msLeft(openAt) > 0) {
  go.classList.add("wait");
  go.setAttribute("aria-disabled", "true");
}
kicker.textContent = msLeft(openAt) > 0 ? "Tienes una carta" : "Ya es la hora";
hint.textContent = "Toca el sello para abrirla";
tick();
