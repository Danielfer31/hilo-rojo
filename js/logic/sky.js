import * as Astronomy from "../../vendor/astronomy.js";

export const SIGNS = ["Aries", "Tauro", "Géminis", "Cáncer", "Leo", "Virgo", "Libra", "Escorpio", "Sagitario", "Capricornio", "Acuario", "Piscis"];
export const SIGN_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const ELEMENTS = ["fuego", "tierra", "aire", "agua"]; // sign i has element i % 4

const BODIES = [
  { name: "Sol", glyph: "☉" },
  { name: "Luna", glyph: "☽" },
  { name: "Venus", glyph: "♀", astro: "Venus" },
  { name: "Marte", glyph: "♂", astro: "Mars" },
];

const norm = (deg) => ((deg % 360) + 360) % 360;

function parseNoonUTC(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr ?? "");
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 1900 || y > 2100) return null;
  const date = new Date(Date.UTC(y, mo - 1, d, 12, 0, 0));
  return date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? date : null;
}

function eclipticLongitude(body, date) {
  if (body.name === "Sol") return Astronomy.SunPosition(date).elon;
  if (body.name === "Luna") return Astronomy.EclipticGeoMoon(date).lon;
  return Astronomy.Ecliptic(Astronomy.GeoVector(body.astro, date, true)).elon;
}

/** Sun, Moon, Venus and Mars at 12:00 UTC of `dateStr` (YYYY-MM-DD, 1900–2100), or null if invalid. */
export function computeSky(dateStr) {
  const date = parseNoonUTC(dateStr);
  if (!date) return null;
  return BODIES.map((body) => {
    const longitude = norm(eclipticLongitude(body, date));
    const i = Math.floor(longitude / 30);
    return { body: body.name, glyph: body.glyph, sign: SIGNS[i], signIndex: i, element: ELEMENTS[i % 4], longitude };
  });
}

/**
 * What two skies share. For Sol, Luna and Venus: same sign beats same element.
 * Returns {shared: string[], line: string}; never empty text.
 */
export function constellation(skyA, skyB, nameA = "Tú", nameB = "la otra persona") {
  const shared = [];
  for (const body of ["Sol", "Luna", "Venus"]) {
    const a = skyA?.find((p) => p.body === body), b = skyB?.find((p) => p.body === body);
    if (!a || !b) continue;
    if (a.sign === b.sign) shared.push(`${body}: los dos en ${a.sign}`);
    else if (a.element === b.element) shared.push(`${body}: los dos de ${a.element} (${a.sign} y ${b.sign})`);
  }
  const line = shared.length
    ? `Comparten ${shared.length === 1 ? "algo" : "varias cosas"} en el cielo.`
    : `${nameA} y ${nameB} tienen cielos distintos: se complementan.`;
  return { shared, line };
}
