import { threadModel, threadPath, answersMatch } from "../logic/thread.js";
import { WEIGHTS, MATCH_KEYS, PROMPTS } from "../content.js";

const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

/** Draws the red thread in the top bar; it tightens as prompts complete and ties knots on matches. */
export function mountThread(svg, room) {
  svg.hidden = false;
  const W = 300, H = 40;
  const path = svgEl("path", { d: threadPath(0, W, H) });
  const a = svgEl("circle", { class: "end", cx: 8, cy: 20, r: 5 });
  const b = svgEl("circle", { class: "end", cx: 292, cy: 20, r: 5 });
  const knotsG = svgEl("g", {});
  svg.replaceChildren(path, a, b, knotsG);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const draw = ({ tension, knots }) => {
    path.setAttribute("d", threadPath(tension, W, H));
    const sag = (1 - tension) * 0.4 * H;
    const shown = Math.min(knots, 8); // keep the bar readable
    knotsG.replaceChildren(...Array.from({ length: shown }, (_, i) => {
      const t = (i + 1) / (shown + 1), u = 1 - t;
      return svgEl("circle", { class: "knot", cx: u * u * 8 + 2 * u * t * 150 + t * t * 292, cy: u * u * 20 + 2 * u * t * (20 + sag) + t * t * 20, r: 4 });
    }));
  };
  draw({ tension: 0, knots: 0 });

  const onLit = (e) => svg.classList.toggle("lit", e.detail);
  window.addEventListener("hilo-lit", onLit);
  const off = room.onDone(async (done) => {
    const completed = Object.keys(done).filter((k) => done[k].a && done[k].b);
    const matches = [];
    for (const k of MATCH_KEYS.filter((k) => completed.includes(k))) {
      const [x, y] = await Promise.all([room.readAnswer(k, "a"), room.readAnswer(k, "b")]).catch(() => [null, null]);
      if (answersMatch(PROMPTS.find((p) => p.key === k).kind, x, y)) matches.push(k);
    }
    draw(threadModel({ completed, matches, weights: WEIGHTS }));
  });
  return () => { off(); window.removeEventListener("hilo-lit", onLit); };
}
