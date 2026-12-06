// All Spanish copy for the date lives here.

export const STEPS = [
  { id: "intro", title: "Antes de empezar", emoji: "🍽️", minutes: 5, screen: "guide" },
  { id: "ydt", title: "Yo de ti, tú de mí", emoji: "🪞", minutes: 20, screen: "prompts" },
  { id: "suenos", title: "Sueños juntos", emoji: "🏡", minutes: 25, screen: "prompts" },
  { id: "esto", title: "Esto o aquello", emoji: "⚖️", minutes: 5, screen: "prompts" },
  { id: "conoces", title: "¿Cuánto me conoces?", emoji: "🔍", minutes: 10, screen: "prompts" },
  { id: "tararea", title: "Tararea y adivina", emoji: "🎤", minutes: 5, screen: "prompts" },
  { id: "casa", title: "La casa soñada", emoji: "🏠", minutes: 10, screen: "prompts" },
  { id: "dibujo", title: "Dibujo a dos manos", emoji: "🎨", minutes: 5, screen: "prompts" },
  { id: "constelacion", title: "Constelación de ustedes", emoji: "🌌", minutes: 5, screen: "prompts" },
  { id: "toca", title: "Toca a la vez", emoji: "🤝", minutes: 5, screen: "hold" },
  { id: "poema", title: "Poema a cuatro manos", emoji: "✍️", minutes: 10, screen: "poem" },
  { id: "cancion", title: "Una canción que me recuerda a ti", emoji: "🎵", minutes: 10, screen: "song" },
  { id: "penitencia", title: "Obedece o penitencia", emoji: "🔥", minutes: 15, screen: "game" },
  { id: "final", title: "Nuestra presentación", emoji: "💌", minutes: 10, screen: "final" },
];

// "Obedece o penitencia": one asks anything by video call; the other does it or says "penitencia".
export const LEVELS = [
  { id: "suave", label: "Coqueto 😉" },
  { id: "picante", label: "Picante 🌶️" },
  { id: "fuego", label: "Fuego 🔥" },
];
export const DARES = {
  suave: [
    "Mírame a los ojos 15 segundos sin reírte.",
    "Manda un beso lento a la cámara.",
    "Dime qué fue lo primero que te gustó de mí.",
    "Susúrrame mi nombre como si me extrañaras muchísimo.",
    "Dime qué es lo primero que me harías al verme en persona.",
    "Muéstrame tu sonrisa más traviesa.",
    "Acércate a la cámara y dime «te quiero cerca».",
    "Dime tres cosas de mí que te tienen pensando en mí.",
  ],
  picante: [
    "Baila para mí 20 segundos, bien despacio.",
    "Muerde tu labio mirando a la cámara.",
    "Pásate la mano por el cuello despacio, sin dejar de mirarme.",
    "Cuéntame cómo sería nuestro beso al reencontrarnos.",
    "Dime en qué parte te encanta que te besen.",
    "Quítate algo pequeño: un accesorio, una media, lo que quieras.",
    "Dime qué te pondrías para que yo no pueda concentrarme.",
    "Dime tres cosas que te encanta que te haga.",
  ],
  fuego: [
    "Susúrrame lo que quieres que te haga cuando nos veamos.",
    "Cuéntame una fantasía que nunca me has dicho.",
    "Descríbeme cómo me vas a recibir cuando nos veamos.",
    "Dime qué extrañas más de mi piel, con todo detalle.",
    "Hazme esa mirada que me deja sin aire y sostenla 10 segundos.",
    "Dime con voz bajita qué harías si yo estuviera ahí ahora mismo.",
    "Cuéntame qué es lo más atrevido que has pensado conmigo.",
    "Dime cómo te gusta que te toquen cuando estás tranquila.",
  ],
};
export const PENANCES = [
  "Cántame un pedazo de una canción romántica.",
  "Dime 5 cosas que te encantan de mí, sin parar.",
  "Pon voz de telenovela y dime cuánto me extrañas.",
  "Baila ridículo 15 segundos.",
  "Haz tu mejor cara de enamorada sin reírte durante 10 segundos.",
  "Cuéntame un secreto que nunca me hayas dicho.",
  "Por la próxima ronda, llámame «mi amor» en cada frase.",
  "Haz 10 sentadillas mirándome a los ojos.",
  "Me debes un beso largo en persona. Dime cuándo lo cobro.",
  "Déjame ponerte un apodo nuevo para el resto de la noche.",
  "Imita cómo me ves cuando me río.",
  "Dime dónde quieres que te bese primero cuando nos veamos.",
];

export const BEFORE = [
  "Cenen o tomen algo a la vez, cada quien en su casa.",
  "Pongan la videollamada en otro dispositivo o en otra app, y dejen esta página abierta.",
  "Una música suave de fondo, si quieren.",
];
export const AFTER = [
  "Quédense un rato en silencio mirándose: también cuenta.",
  "Cada uno escoge una cosa de hoy que quiere cumplir primero.",
];

// weight: how much the prompt tightens the red thread. match: equal answers tie a knot.
export const PROMPTS = [
  { key: "ydt-ver", step: "ydt", kind: "text", weight: 1,
    question: "Cuando pienso en ti, lo primero que veo es…", hint: "Escribe lo que ves de la otra persona." },
  { key: "ydt-gusta", step: "ydt", kind: "text", weight: 1,
    question: "Lo que más me gusta de ti es…", hint: "Sin pena." },
  { key: "ydt-risa", step: "ydt", kind: "text", weight: 1,
    question: "Algo tuyo que me hace reír es…", hint: "Una manía, una frase, un gesto." },
  { key: "ydt-fotos", step: "ydt", kind: "photos", weight: 1,
    question: "Hasta 4 fotos que te describen", hint: "Fotos que más te gustan de ti o de ustedes. Se achican solas." },
  { key: "sue-plan", step: "suenos", kind: "text", weight: 1,
    question: "Un plan a futuro que quiero contigo", hint: "Pequeño o enorme." },
  { key: "sue-pais", step: "suenos", kind: "text", weight: 1, match: true,
    question: "El país que quiero conocer contigo", hint: "Si coinciden, se hace un nudo." },
  { key: "sue-comida", step: "suenos", kind: "text", weight: 1, match: true,
    question: "La comida que quiero que probemos juntos", hint: "Un plato, una calle, una abuela." },
  { key: "sue-hijos", step: "suenos", kind: "text", weight: 1,
    question: "Nombres que me gustan para unos hijos", hint: "En serio, sin chiste." },
  { key: "sue-animal", step: "suenos", kind: "text", weight: 1, match: true,
    question: "El animalito que tendríamos en casa", hint: "" },
  { key: "sue-hogar", step: "suenos", kind: "text", weight: 1,
    question: "¿Qué es para ti un hogar?", hint: "Pregunta de filósofa." },
  { key: "sue-raices", step: "suenos", kind: "text", weight: 1,
    question: "¿Qué sonaba en tu casa de niño o niña, y te lleva de vuelta a tu tierra?", hint: "Cartagena, la costa, tus raíces." },
  { key: "esto-1", step: "esto", kind: "choice", weight: 1, match: true, question: "Playa o montaña", options: ["Playa", "Montaña"], hint: "" },
  { key: "esto-2", step: "esto", kind: "choice", weight: 1, match: true, question: "Café o té", options: ["Café", "Té"], hint: "" },
  { key: "esto-3", step: "esto", kind: "choice", weight: 1, match: true, question: "Amanecer o atardecer", options: ["Amanecer", "Atardecer"], hint: "" },
  { key: "esto-4", step: "esto", kind: "choice", weight: 1, match: true, question: "Cantar o bailar", options: ["Cantar", "Bailar"], hint: "" },
  { key: "esto-5", step: "esto", kind: "choice", weight: 1, match: true, question: "Cine en casa o salir a pasear", options: ["Cine en casa", "Salir"], hint: "" },
  { key: "esto-6", step: "esto", kind: "choice", weight: 1, match: true, question: "Dulce o salado", options: ["Dulce", "Salado"], hint: "" },
  { key: "esto-7", step: "esto", kind: "choice", weight: 1, match: true, question: "Poema o canción", options: ["Poema", "Canción"], hint: "" },
  { key: "esto-8", step: "esto", kind: "choice", weight: 1, match: true, question: "Viajar lejos o quedarnos en casa", options: ["Viajar", "En casa"], hint: "" },
  { key: "con-1", step: "conoces", kind: "know", weight: 1, match: true, question: "Mi comida favorita es…", hint: "Responde por ti y adivina lo que dirá la otra persona.", selfLabel: "Mi respuesta", guessLabel: "Lo que creo que dirá {p}" },
  { key: "con-2", step: "conoces", kind: "know", weight: 1, match: true, question: "El lugar donde me siento en casa es…", hint: "Responde por ti y adivina lo que dirá la otra persona.", selfLabel: "Mi respuesta", guessLabel: "Lo que creo que dirá {p}" },
  { key: "con-3", step: "conoces", kind: "know", weight: 1, match: true, question: "La palabra que más digo es…", hint: "Responde por ti y adivina lo que dirá la otra persona.", selfLabel: "Mi respuesta", guessLabel: "Lo que creo que dirá {p}" },
  { key: "con-4", step: "conoces", kind: "know", weight: 1, match: true, question: "Cuando no puedo dormir, yo…", hint: "Responde por ti y adivina lo que dirá la otra persona.", selfLabel: "Mi respuesta", guessLabel: "Lo que creo que dirá {p}" },
  { key: "con-5", step: "conoces", kind: "know", weight: 1, match: true, question: "Mi sueño más grande, sin pensar en plata, es…", hint: "Responde por ti y adivina lo que dirá la otra persona.", selfLabel: "Mi respuesta", guessLabel: "Lo que creo que dirá {p}" },
  { key: "tar-1", step: "tararea", kind: "know", weight: 2, match: true, question: "Tararea una canción en la llamada", hint: "Primero tararéenla (o canten un verso) en la videollamada; luego escriban aquí.", selfLabel: "La que tarareé", guessLabel: "La que creo que tarareó {p}" },
  { key: "casa-fotos", step: "casa", kind: "photos", weight: 1, question: "Mood board de la casa soñada", hint: "Hasta 4 imágenes: fachada, cocina, jardín, un rincón." },
  { key: "casa-rincon", step: "casa", kind: "text", weight: 1, question: "El rincón de la casa donde me gustaría encontrarte", hint: "" },
  { key: "dibujo", step: "dibujo", kind: "draw", weight: 2, question: "Dibuja tu parte de la casita", hint: "Cada quien dibuja su parte; al revelarse se superponen en un solo dibujo." },
  { key: "const", step: "constelacion", kind: "date", weight: 2, question: "Tu fecha de nacimiento", hint: "Se dibuja el cielo de ese día; al revelarse, la constelación de ustedes dos." },
  { key: "toca", step: "toca", kind: "hold", weight: 2, question: "Toca a la vez", hint: "" },
  { key: "poema", step: "poema", kind: "poem", weight: 2, question: "Poema a cuatro manos", hint: "" },
  { key: "cancion", step: "cancion", kind: "song", weight: 2, question: "Una canción que me recuerda a ti", hint: "" },
  { key: "play", step: "cancion", kind: "play", weight: 1, question: "Dale play a la vez", hint: "" },
];

export const WEIGHTS = Object.fromEntries(PROMPTS.map((p) => [p.key, p.weight]));
export const MATCH_KEYS = PROMPTS.filter((p) => p.match).map((p) => p.key);

// Canned replies for the simulated partner (test mode only).
export const SIM = {
  text: "Respuesta de prueba de la compañera simulada ✨",
  poem: "La distancia es un hilo largo\nque se acorta con cada palabra\nvoy a ir despacio a tu lado\ny la noche se queda cerca",
  song: { title: "Cartagena", artist: "Fonseca" },
};
