export function spotifySearchUrl(title, artist) {
  return `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`.trim())}`;
}

export function pickTrack(json) {
  const r = json?.results?.[0];
  if (!r) return null;
  return {
    previewUrl: r.previewUrl ?? null,
    trackViewUrl: r.trackViewUrl ?? null,
    artwork: r.artworkUrl100 ? r.artworkUrl100.replace("100x100", "300x300") : null,
  };
}

export function appleEmbedUrl(trackViewUrl) {
  return trackViewUrl.replace("//music.apple.com", "//embed.music.apple.com");
}

/** iTunes Search (no key). Any failure -> null so the UI falls back to a manual link. */
export async function searchSong(title, artist, fetchImpl = fetch) {
  try {
    const term = encodeURIComponent(`${title} ${artist}`.trim());
    const res = await fetchImpl(`https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=1`);
    if (!res.ok) return null;
    return pickTrack(await res.json());
  } catch {
    return null;
  }
}
