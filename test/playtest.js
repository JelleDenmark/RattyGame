/* Step-by-step playtest of the real page, for agents (or people) acting as players and as the
   game master. Every command is one player's action in the real page (Playwright, phone size).
   State is kept in $PT_DIR (default test/out/playtest) between commands.

   When the page asks the game master (`sample`), the command is rolled back, the exact prompt is
   written to $PT_DIR/pending-prompt.txt, and the command prints GM_NEEDED. Answer with
     node test/playtest.js answer <file-with-the-raw-answer>
   then run `node test/playtest.js retry` to replay the same command, which now gets that answer.
   (Rolled back means: the db and the dice are restored, so the replay asks the same question.)

   Commands:
     new <player>                         start a new crew (host)
     join <player> <0|1> "<rat name>"     deal in, keep role 0 or 1 of the two dealt, name the rat
     start <player>                       host: start the adventure (asks the GM)
     view <player>                        print what that player sees (and screenshot it)
     move <player> "<text>" [--sig] [--rogue]   send a move (may resolve the turn and ask the GM)
     vote <player> <optionNumber|"own idea"> ["argument"]   cast a party-call vote (options from 1)
     resolve <player>                     tap "Resolve the turn" / "Move on"
     answer <file>                        give the game master's raw reply to the pending prompt
     retry                                replay the last rolled-back command
*/
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const DIR = process.env.PT_DIR || path.join(__dirname, "out", "playtest");
fs.mkdirSync(path.join(DIR, "screens"), { recursive: true });
fs.mkdirSync(path.join(DIR, "gm"), { recursive: true });
const STATE = path.join(DIR, "state.json");
const load = () => fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : { db: "{}", leases: "{}", answers: {}, rng: 12345, seq: 0, gmSeq: 0, last: null };
const save = st => fs.writeFileSync(STATE, JSON.stringify(st, null, 1));
const log = s => fs.appendFileSync(path.join(DIR, "transcript.md"), s + "\n");

/* the same tolerant reading sample.json does */
function parseReply(text) {
  try { return JSON.parse(text); } catch {}
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/); if (fence) { try { return JSON.parse(fence[1]); } catch {} }
  const a = Math.min(...["{", "["].map(c => text.indexOf(c)).filter(i => i >= 0)), b = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
  if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch {} }
  return undefined;
}

async function run(cmd, args) {
  const st = load();
  if (cmd === "answer") {
    const pending = path.join(DIR, "pending-prompt.txt");
    if (!fs.existsSync(pending)) { console.log("No prompt is waiting for an answer."); return; }
    const prompt = fs.readFileSync(pending, "utf8"), text = fs.readFileSync(args[0], "utf8");
    const parsed = parseReply(text);
    const n = ++st.gmSeq;
    fs.writeFileSync(path.join(DIR, "gm", `${String(n).padStart(3, "0")}-prompt.txt`), prompt);
    fs.writeFileSync(path.join(DIR, "gm", `${String(n).padStart(3, "0")}-answer.txt`), text);
    st.answers[crypto.createHash("sha1").update(prompt).digest("hex")] = text;
    fs.unlinkSync(pending); save(st);
    log(`\n> GM answer #${n} stored${parsed === undefined ? " (WARNING: no JSON could be read from it; the page will treat it as garbled)" : ""}`);
    console.log(`Answer #${n} stored${parsed === undefined ? " — WARNING: it does not parse as JSON, the page will reject it as garbled." : "."} Now run: node test/playtest.js retry`);
    return;
  }
  if (cmd === "retry") { if (!st.last) { console.log("Nothing to retry."); return; } [cmd, ...args] = st.last; }

  const player = args[0];
  if (!player) throw new Error("Which player?");
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url === "/") { res.setHeader("content-type", "text/html"); return res.end(`<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${fs.readFileSync(path.join(ROOT, "rattygame.html"), "utf8")}</body></html>`); }
    const f = path.join(ROOT, url); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
    res.setHeader("content-type", "image/svg+xml"); res.end(fs.readFileSync(f));
  });
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(({ me, db, leases, answers, rng }) => {
    window.__ME = me;
    localStorage.setItem("fake-db", db); localStorage.setItem("fake-leases", leases);
    window.__answers = answers;
    // seeded dice, so a replayed command rolls the same numbers
    let x = rng >>> 0 || 1;
    window.__rng = () => x;
    crypto.getRandomValues = arr => { for (let i = 0; i < arr.length; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; arr[i] = arr instanceof Uint8Array ? x & 255 : x; } return arr; };
  }, { me: player, db: st.db, leases: st.leases, answers: st.answers, rng: st.rng });
  await page.addInitScript(fs.readFileSync(path.join(__dirname, "fake-claude.js"), "utf8"));
  await page.addInitScript(() => {
    const parse = text => { try { return JSON.parse(text); } catch {} const f = text.match(/```(?:json)?\s*([\s\S]*?)```/); if (f) { try { return JSON.parse(f[1]); } catch {} } const a = text.search(/[{[]/), b = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]")); if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch {} } return undefined; };
    const sha1 = async s => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(s))), b => b.toString(16).padStart(2, "0")).join("");
    const json = async prompt => {
      const h = await sha1(prompt), text = window.__answers[h];
      if (text == null) { window.__gmPending = prompt; throw { code: "upstream_error", message: "playtest: game master answer needed" }; }
      const v = parse(text);
      if (v === undefined) throw { code: "invalid_json", message: "unparseable", text };
      return v;
    };
    const sample = Object.assign(async p => ({ text: JSON.stringify(await json(p)), truncated: false }), { json, limits: async () => ({ maxPromptBytes: 262144 }) });
    const orig = window.claude.use;
    window.claude = { use: n => n === "sample" ? Promise.resolve(sample) : orig(n) };
  });
  await page.goto(`http://localhost:${port}/`);
  await page.waitForFunction(() => typeof S !== "undefined" && S.loaded);
  await page.waitForTimeout(300);

  // settled = a GM answer is needed, or the page has been idle for 1.2 s in a row
  const settle = async () => {
    let quiet = 0;
    for (let i = 0; i < 300 && quiet < 6; i++) {
      await page.waitForTimeout(200);
      const idle = await page.evaluate(() => !!window.__gmPending || (!S.busy && (!S.game || !["resolving", "rolling"].includes(S.game.status))));
      quiet = idle ? quiet + 1 : 0;
      if (await page.evaluate(() => !!window.__gmPending)) break;
    }
  };
  const click = async name => { await page.getByRole("button", { name }).first().click(); await settle(); };
  const toast = async () => { const t = page.locator("#toast"); return (await t.count()) && await t.isVisible() ? await t.textContent() : ""; };

  if (cmd === "new") await click("Start a new crew");
  else if (cmd === "join") {
    await click("Deal me in");
    await page.locator(".role-card").nth(Number(args[1]) || 0).click();
    await page.fill("#rat-name", args[2] || player);
    await click("Keep this rat");
  }
  else if (cmd === "start") await click("Start the adventure");
  else if (cmd === "move") {
    if (args.includes("--sig")) await page.locator("#use-sig").check();
    if (args.includes("--rogue")) await page.locator("#go-rogue").check();
    await page.fill("#action-text", args[1]);
    await click("Send my move");
  }
  else if (cmd === "vote") {
    const v = args[1];
    if (/^\d+$/.test(v)) await page.locator(".vote-opt").nth(Number(v) - 1).click();
    else { await page.getByRole("button", { name: /Something else/ }).click(); await page.fill("#own-idea", v); }
    if (args[2]) await page.fill("#vote-arg", args[2]);
    await click(/Cast my vote|Change my vote/);
  }
  else if (cmd === "resolve") await click(/Resolve the turn|Move on/);
  else if (cmd !== "view") throw new Error("Unknown command " + cmd);

  const pending = await page.evaluate(() => window.__gmPending || null);
  const shot = path.join(DIR, "screens", `${String(++st.seq).padStart(3, "0")}-${player}-${cmd}.png`);
  if (pending) {
    // roll back: keep the old db and dice, remember the command, hand the prompt to the GM
    fs.writeFileSync(path.join(DIR, "pending-prompt.txt"), pending);
    st.last = [cmd, ...args]; save(st);
    log(`\n> ${[cmd, ...args].join(" ")}  → GM_NEEDED (prompt in pending-prompt.txt)`);
    console.log("GM_NEEDED: the game master must answer the prompt in " + path.join(DIR, "pending-prompt.txt"));
    console.log("Write the raw answer to a file, run `node test/playtest.js answer <file>`, then `node test/playtest.js retry`.");
  } else {
    await page.screenshot({ path: shot, fullPage: true });
    st.db = await page.evaluate(() => localStorage.getItem("fake-db"));
    st.leases = await page.evaluate(() => localStorage.getItem("fake-leases"));
    st.rng = await page.evaluate(() => window.__rng());
    st.last = null; save(st);
    const text = await page.evaluate(() => document.getElementById("app").innerText);
    const t = await toast();
    const out = `--- ${player} sees (${path.relative(ROOT, shot)}) ---\n${text}${t ? "\n[message on screen] " + t : ""}${errors.length ? "\n[PAGE ERRORS] " + errors.join(" | ") : ""}`;
    log(`\n> ${[cmd, ...args].join(" ")}\n${out}`);
    console.log(out);
  }
  await browser.close(); server.close();
}

const [cmd, ...args] = process.argv.slice(2);
run(cmd, args).catch(e => { console.error("ERROR:", e.message); process.exit(1); });
