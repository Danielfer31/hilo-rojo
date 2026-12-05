const FIREBASE = "https://www.gstatic.com/firebasejs/10.12.2";

/** Firebase Realtime Database adapter with anonymous auth. Same interface as the memory adapter (see sync.js). */
export async function createFirebaseSync(config) {
  const [{ initializeApp }, db, authLib] = await Promise.all([
    import(`${FIREBASE}/firebase-app.js`),
    import(`${FIREBASE}/firebase-database.js`),
    import(`${FIREBASE}/firebase-auth.js`),
  ]);
  const app = initializeApp(config);
  const database = db.getDatabase(app);
  const auth = authLib.getAuth(app);
  let offset = 0;

  // Restores the same anonymous user on reload (so the room slot survives a refresh).
  const cred = await authLib.signInAnonymously(auth);
  const uid = cred.user.uid;
  db.onValue(db.ref(database, ".info/serverTimeOffset"), (s) => { offset = s.val() ?? 0; });
  const ref = (path) => db.ref(database, path);

  return {
    uid,
    ready: Promise.resolve(),
    serverNow: () => Date.now() + offset,
    get: async (path) => (await db.get(ref(path))).val(),
    set: (path, value) => db.set(ref(path), value),
    onValue: (path, cb) => db.onValue(ref(path), (s) => cb(s.val()), (err) => console.warn("firebase read:", path, err.code)),
    async claim(path) {
      const res = await db.runTransaction(ref(path), (cur) => (cur == null ? uid : undefined)).catch(() => null);
      return Boolean(res) && res.snapshot.val() === uid;
    },
  };
}
