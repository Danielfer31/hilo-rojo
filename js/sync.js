/**
 * Sync adapters. Both implement:
 *   uid, ready: Promise, serverNow(), get(path), set(path, value),
 *   onValue(path, cb(value|null)) -> off, claim(path) -> Promise<boolean>
 * `claim` writes the caller's uid only if the path is empty (true if it ends up ours).
 */

const parts = (path) => path.split("/").filter(Boolean);

/** Shared in-memory database. Two adapters on one hub model two phones. */
export function createMemoryHub(storage = null) {
  let tree = {};
  try { if (storage) tree = JSON.parse(storage.getItem("hilo:mem") ?? "{}"); } catch { tree = {}; }
  const listeners = new Set();
  const read = (path) => parts(path).reduce((n, k) => (n == null ? n : n[k]), tree) ?? null;
  const clone = (v) => (v == null ? null : JSON.parse(JSON.stringify(v)));
  const hub = {
    read: (p) => clone(read(p)),
    write(path, value) {
      const ks = parts(path);
      let node = tree;
      ks.slice(0, -1).forEach((k) => { if (typeof node[k] !== "object" || node[k] === null) node[k] = {}; node = node[k]; });
      if (value == null) delete node[ks.at(-1)]; else node[ks.at(-1)] = clone(value);
      try { storage?.setItem("hilo:mem", JSON.stringify(tree)); } catch { /* quota: ignore in test mode */ }
      listeners.forEach((l) => l.check());
    },
    listen(path, cb) {
      const l = { last: undefined, check() { const v = JSON.stringify(read(path)) ?? "null"; if (v !== l.last) { l.last = v; cb(clone(read(path))); } } };
      listeners.add(l);
      queueMicrotask(() => listeners.has(l) && l.check());
      return () => listeners.delete(l);
    },
  };
  return hub;
}

export function createMemorySync({ hub, uid }) {
  return {
    uid,
    ready: Promise.resolve(),
    serverNow: () => Date.now(),
    get: async (path) => hub.read(path),
    set: async (path, value) => hub.write(path, value),
    onValue: (path, cb) => hub.listen(path, cb),
    async claim(path) {
      const cur = hub.read(path);
      if (cur == null) { hub.write(path, uid); return true; }
      return cur === uid;
    },
  };
}
