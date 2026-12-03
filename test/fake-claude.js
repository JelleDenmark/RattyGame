/* A stand-in for the claude.ai runtime, for local tests only (never published).
   db: documents in localStorage, shared by every page of one browser context,
   live through BroadcastChannel. sample: a scripted game master that answers in
   the JSON shapes the page asks for. The viewer id comes from window.__ME. */
(() => {
  const KEY = "fake-db";
  const bc = new BroadcastChannel("fake-db");
  const load = () => JSON.parse(localStorage.getItem(KEY) || "{}");
  const save = all => { localStorage.setItem(KEY, JSON.stringify(all)); bc.postMessage(1); notify(); };
  const listeners = new Set();
  const notify = () => setTimeout(() => listeners.forEach(fn => fn()), 0);
  bc.onmessage = notify;
  const leases = () => JSON.parse(localStorage.getItem("fake-leases") || "{}");
  const snapDoc = (path, all) => { const d = all[path]; return { id: path.split("/").pop(), exists: !!d, data: () => d ? JSON.parse(JSON.stringify(d)) : undefined, metadata: { fromCache: false, hasPendingWrites: false } }; };
  const merge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v && typeof v === "object" && !Array.isArray(v) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k])) merge(a[k], v); else a[k] = v; } return a; };
  const delay = () => new Promise(r => setTimeout(r, 5));

  function doc(path) {
    return {
      id: path.split("/").pop(), path,
      async get() { await delay(); return snapDoc(path, load()); },
      async set(data) { await delay(); const all = load(); all[path] = JSON.parse(JSON.stringify(data)); save(all); },
      async update(data) { await delay(); const all = load(); if (!all[path]) throw { code: "invalid_argument", message: "missing " + path }; merge(all[path], JSON.parse(JSON.stringify(data))); save(all); },
      async delete() { const all = load(); delete all[path]; save(all); },
      async acquire({ holder, ttlMs }) {
        const L = leases(), now = Date.now(), cur = L[path];
        if (cur && cur.until > now && cur.holder !== holder) return { acquired: false, expiresAt: new Date(cur.until).toISOString() };
        L[path] = { holder, until: now + (ttlMs || 30000) }; localStorage.setItem("fake-leases", JSON.stringify(L));
        return { acquired: true, holder };
      },
      onSnapshot(next) { let last; const fn = () => { const s = JSON.stringify(load()[path] || null); if (s !== last) { last = s; next(snapDoc(path, load())); } }; listeners.add(fn); fn(); return () => listeners.delete(fn); },
      collection(sub) { return collection(path + "/" + sub); },
    };
  }
  function collection(path, q = {}) {
    const run = () => {
      const all = load(), depth = path.split("/").length + 1;
      let docs = Object.keys(all).filter(p => p.startsWith(path + "/") && p.split("/").length === depth).map(p => snapDoc(p, all));
      if (q.order) docs.sort((a, b) => { const x = a.data()[q.order[0]], y = b.data()[q.order[0]]; return (x > y ? 1 : x < y ? -1 : 0) * (q.order[1] === "desc" ? -1 : 1); });
      if (q.limit) docs = docs.slice(0, q.limit);
      return { docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } };
    };
    return {
      path,
      doc: id => doc(path + "/" + (id || Math.random().toString(36).slice(2))),
      orderBy: (f, d) => collection(path, Object.assign({}, q, { order: [f, d] })),
      limit: n => collection(path, Object.assign({}, q, { limit: n })),
      where: () => collection(path, q),
      async get() { return run(); },
      onSnapshot(next) { let last; const fn = () => { const r = run(); const s = JSON.stringify(r.docs.map(d => d.data())); if (s !== last) { last = s; next(r); } }; listeners.add(fn); fn(); return () => listeners.delete(fn); },
    };
  }
  const db = { doc, collection };

  const user = {
    id: async () => window.__ME, me: async () => ({ id: window.__ME, name: window.__ME }),
    profiles: async ids => Object.fromEntries(ids.map(id => [id, { id, name: id[0].toUpperCase() + id.slice(1) }])),
    isOwner: async () => window.__ME === "jesper", canEdit: async () => true, can: async () => true,
  };

  /* ---- scripted game master ---- */
  window.__prompts = [];
  const keysIn = p => [...new Set((p.split("PARTY\n")[1] || "").match(/^r\d+(?=:)/gm) || [])];
  const turnOf = p => Number((p.match(/Turn (\d+) of/) || [])[1] || 0);
  const sugg = keys => Object.fromEntries(keys.map(k => [k, ["Sniff the air", "Bite the nearest ankle", "Hide in the muck"]]));
  async function gm(prompt) {
    window.__prompts.push(prompt);
    await new Promise(r => setTimeout(r, 150));
    const keys = keysIn(prompt), t = turnOf(prompt);
    if (prompt.includes("Decide which of this turn")) {
      const judge = (prompt.match(/Judge only these rat keys: ([^.]+)\./) || [])[1].split(", ");
      const golem = /grate-golem "/.test(prompt);
      return { checks: judge.map((k, i) => ({ key: k, roll: !new RegExp("^" + k + " \\(.*hum a song", "m").test(prompt), dc: 10, fits: i % 2 === 0, assist: i === 2 ? judge[0] : null, noise: ["quiet", "loud", "none"][i % 3], hits: golem ? "grate-golem" : null, reason: "dodging a spear" })) };
    }
    if (prompt.includes("TASK: write the EPILOGUE")) {
      return { narration: "The cheese is eaten.\n\nEverybody burps.", title: "The Great Burp", goals: Object.fromEntries(keys.map((k, i) => [k, { achieved: i !== 1, why: "it happened" }])), glory: Object.fromEntries(keys.map((k, i) => [k, { points: i, for: "being brave" }])) };
    }
    const base = { headline: `Turn ${t}: the rats make a mess of things.`, narration: `Turn ${t}: ${keys.map(k => k + " does a thing.").join(" ")}\n\nThe drains gurgle.`, hp: {}, revived: [], alarm: 1, act: t >= 4 ? 3 : t >= 2 ? 2 : 1,
      present: [{ art: "gutter-watch", name: "Gristle", hp: "hurt" }, { art: "cat", name: "A cat", hp: "fresh" }, { art: "md-rattyfock", name: "MD Rattyfock", hp: "fresh" }],
      partyCall: null, suggestions: sugg(keys), summary: "Summary up to turn " + t };
    if (prompt.includes("TASK: write the OPENING")) return Object.assign(base, { narration: "Rattyfock's bathtub clinic smells of vinegar.\n\nThe job: get the Grand Cheese.", alarm: 0, act: 1, present: [{ art: "md-rattyfock", name: "MD Rattyfock", hp: "fresh" }, { art: "draughtsman-moe", name: "Moe", hp: "fresh" }] });
    if (prompt.includes("TASK: narrate the party committing")) return Object.assign(base, { narration: "The party commits. " + base.narration });
    if (t === 1) base.hp = { r1: -2, r2: -9 };
    if (t === 2) base.partyCall = { question: "How do you get into the fort?", options: ["Overflow Pipe", "Sluice Gate", "Front gate with passes"], final: false };
    if (t === 4) { base.partyCall = { question: "A call right after a call (must be ignored)", options: ["A", "B"], final: false }; base.present.push({ art: "grate-golem", name: "The Golem", hp: "fresh" }); }
    if (t >= 5) base.partyCall = { question: "What do you do with the Grand Cheese?", options: ["Give it to Rattyfock", "Eat it", "Sell it to the Watch"], final: true };
    if (t === 3) base.revived = ["r2"];
    return base;
  }
  const sample = Object.assign(async (p) => ({ text: JSON.stringify(await gm(p)), truncated: false }), { json: gm, limits: async () => ({ maxPromptBytes: 262144 }) });

  const caps = { db, user, sample, tts: null, dictation: null };
  window.claude = { use: async n => caps[n] || null };
})();
