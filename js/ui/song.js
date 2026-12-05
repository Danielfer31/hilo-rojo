import { h, cleanupOf } from "./dom.js";
import { searchSong, spotifySearchUrl, appleEmbedUrl } from "../logic/music.js";
import { countdownState } from "../logic/countdown.js";

async function songCard(owner, song) {
  const box = h("div", { class: "card" }, h("b", {}, `La de ${owner}`), h("p", {}, `🎵 ${song.title} · ${song.artist}`));
  const track = await searchSong(song.title, song.artist);
  if (track?.artwork) box.append(h("img", { class: "cover", src: track.artwork, alt: `Carátula de ${song.title}` }));
  if (track?.trackViewUrl) box.append(h("iframe", { class: "apple", src: appleEmbedUrl(track.trackViewUrl), allow: "autoplay *; encrypted-media *", title: song.title, loading: "lazy" }));
  else box.append(h("p", { class: "hint" }, song.url ? "No la encontré en Apple Music; usa el enlace." : "No la encontré en Apple Music."));
  if (song.url) box.append(h("a", { class: "btn btn-ghost btn-small", href: song.url, target: "_blank", rel: "noopener" }, "Abrir enlace"));
  box.append(h("a", { class: "btn btn-ghost btn-small", href: spotifySearchUrl(song.title, song.artist), target: "_blank", rel: "noopener" }, "Abrir en Spotify"));
  return box;
}

export function renderSong(ctx) {
  const room = ctx.room;
  const check = () => { send.disabled = !(title.value.trim() && artist.value.trim()); };
  const title = h("input", { type: "text", placeholder: "Título", maxlength: 80, oninput: check });
  const artist = h("input", { type: "text", placeholder: "Artista", maxlength: 80, oninput: check });
  const url = h("input", { type: "text", placeholder: "Enlace (opcional, por si no se encuentra)", maxlength: 300 });
  const send = h("button", { class: "btn", disabled: true, onclick: () => { send.disabled = true; room.submit("cancion", { title: title.value.trim(), artist: artist.value.trim(), url: url.value.trim() }); } }, "Listo");
  const edit = h("div", {}, h("label", {}, "Título"), title, h("label", {}, "Artista"), artist, h("label", {}, "Enlace"), url, send);
  const out = h("div", {});
  const playBox = h("div", {});

  const el = h("section", { class: "screen" }, h("h2", {}, "🎵 Una canción que me recuerda a ti"),
    h("p", {}, "Escribe el título y el artista. Aparece en Apple Music; también hay botón para Spotify."),
    h("div", { class: "card" }, edit), out, playBox);

  let cd = null, ticker = null, played = false, drawn = false;
  const off = room.watchPrompt("cancion", async (s) => {
    edit.hidden = s.myDone;
    if (!s.myDone) return out.replaceChildren();
    if (!s.revealed || !s.theirs) return out.replaceChildren(h("p", { class: "waiting" }, `Esperando la canción de ${ctx.names.partner} 💭`));
    out.replaceChildren(await songCard(ctx.names.me, s.mine), await songCard(ctx.names.partner, s.theirs));
    if (!drawn) { drawn = true; drawPlay(); }
  });

  // Dale play a la vez: whoever presses start picks; the OTHER person's song plays.
  function drawPlay() {
    const big = h("div", { class: "big", "aria-live": "assertive" });
    const note = h("p", {});
    const start = h("button", { class: "btn", onclick: () => { played = false; room.startCountdown(4000); } }, "▶ Dale play a la vez (3-2-1)");
    playBox.replaceChildren(h("div", { class: "card lav" }, h("h3", {}, "Dale play a la vez"),
      h("p", {}, "Quien pulsa elige: suena la canción del otro. Los dos dan play en el 3-2-1."), start, big, note));
    ticker = setInterval(() => {
      if (!cd) return;
      const { n, go } = countdownState(cd.startAt, room.serverNow());
      big.textContent = go ? "¡PLAY! ▶" : n ? String(n) : "";
      if (go && !played) {
        played = true;
        note.textContent = `Suena la canción de ${cd.by === room.slot ? ctx.names.partner : ctx.names.me}. ¡Toquen play ahora!`;
        room.submit("play", "ok");
      }
    }, 150);
  }
  const offCd = room.onCountdown((v) => { cd = v; });
  return cleanupOf(el, off, offCd, () => clearInterval(ticker));
}
