/* Screenshots of the crew-assembly scene with 1, 3 and 6 rats, at phone and desktop width.
   Run from the repo root: OUT=dir node test/crew-scene.js */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), OUT = process.env.OUT || path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") { res.setHeader("content-type", "text/html"); return res.end(`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"></head><body>${fs.readFileSync(path.join(ROOT, "rattygame.html"), "utf8")}</body></html>`); }
  const f = path.join(ROOT, url); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", "image/svg+xml"); res.end(fs.readFileSync(f));
});
const LONG = process.env.LONG;
const names = LONG ? [["jesper", "Bartholomew Squeak", "gnawer"], ["carry", "Gristlewickfromthe", "dire-rat"], ["nutts", "Lady Nibbs Bilgera", "rot-chemist"], ["mo", "Sir Reginald Scurr", "rat-piper"], ["ole", "Tobias the Unwashe", "bone-priest"], ["kim", "Wolfgangmozartthem", "plague-bearer"]] : [["jesper", "Squeakus the Unwashed", "gnawer"], ["carry", "Gristlewick", "dire-rat"], ["nutts", "Nibbs", "rot-chemist"], ["mo", "Lady Bilgewater", "rat-piper"], ["ole", "Tobias", "bone-priest"], ["kim", "", null]];
(async () => {
  await new Promise(r => server.listen(8766, r));
  const browser = await chromium.launch();
  const fake = fs.readFileSync(path.join(__dirname, "fake-claude.js"), "utf8");
  for (const n of [1, 3, 6]) for (const [w, hgt] of [[390, 844], [900, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: hgt } });
    const page = await ctx.newPage();
    const db = { "meta/current": { gameId: "g1" }, "games/g1": { id: "g1", host: "jesper", phase: "lobby", status: "actions", act: 1, turn: 0, alarm: 0, party: {} } };
    names.slice(0, n).forEach(([uid, name, role], i) => { db["games/g1/rats/" + uid] = { uid, joinedAt: i, name, role, offer: ["gnawer", "pup"], habit: "Sneezes in the dark", goal: "x" }; });
    await page.addInitScript(`window.__ME="jesper"; localStorage.setItem("fake-db", ${JSON.stringify(JSON.stringify(db))});`);
    await page.addInitScript(fake);
    page.on("pageerror", e => console.log("pageerror", e.message));
    await page.goto("http://localhost:8766/");
    await page.locator(".camp").waitFor(); await page.waitForTimeout(1500);
    await page.locator("section[aria-label='The crew']").screenshot({ path: path.join(OUT, `crew-${LONG ? "long-" : ""}${n}-${w}.png`) });
    await ctx.close();
  }
  await browser.close(); server.close(); console.log("done");
})();
