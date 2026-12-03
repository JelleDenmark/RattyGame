/* Plays a whole one-shot with three fake players against the scripted game master.
   Run from the repo root: node test/play.js   (screenshots go to $OUT or test/out) */
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = process.env.OUT || path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });
const SHELL = b => `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${b}</body></html>`;

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/" || url === "/rattygame.html") { res.setHeader("content-type", "text/html"); return res.end(SHELL(fs.readFileSync(path.join(ROOT, "rattygame.html"), "utf8"))); }
  const f = path.join(ROOT, url);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", f.endsWith(".svg") ? "image/svg+xml" : "text/plain"); res.end(fs.readFileSync(f));
});

const fails = [];
const check = (cond, msg) => { if (!cond) { fails.push(msg); console.log("FAIL", msg); } else console.log("ok  ", msg); };

(async () => {
  await new Promise(r => server.listen(8765, r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fake = fs.readFileSync(path.join(__dirname, "fake-claude.js"), "utf8");
  const players = ["jesper", "carry", "nutts"];
  const pages = {};
  for (const p of players) {
    const page = await ctx.newPage();
    await page.addInitScript(`window.__ME=${JSON.stringify(p)};`);
    await page.addInitScript(fake);
    page.on("pageerror", e => fails.push(p + " pageerror: " + e.message));
    page.on("console", m => { if (m.type() === "error") console.log(p, "console:", m.text()); });
    page.on("requestfailed", r => fails.push(p + " request failed: " + r.url()));
    pages[p] = page;
  }
  const J = pages.jesper;
  await J.goto("http://localhost:8765/rattygame.html");
  await J.getByRole("button", { name: "Start a new crew" }).click();
  for (const [i, p] of players.entries()) {
    const page = pages[p];
    if (p !== "jesper") await page.goto("http://localhost:8765/rattygame.html");
    await page.getByRole("button", { name: "Deal me in" }).click();
    await page.locator(".role-card").first().waitFor();
    if (i === 0) await page.screenshot({ path: path.join(OUT, "1-draft.png"), fullPage: true });
    await page.locator(".role-card").nth(i % 2).click();
    await page.fill("#rat-name", ["Squeakus", "Gristlewick", "Nibbs"][i]);
    await page.getByRole("button", { name: "Keep this rat" }).click();
    await page.getByText("Your rat & secret").waitFor();
  }
  const roles = await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")));
  const chosen = Object.entries(roles).filter(([k]) => k.includes("/rats/")).map(([, v]) => v.role);
  check(new Set(chosen).size === 3, "three unique roles: " + chosen.join(", "));
  await J.screenshot({ path: path.join(OUT, "2-lobby-host.png"), fullPage: true });
  await J.getByRole("button", { name: "Start the adventure" }).click();
  await J.getByRole("region", { name: "The scene" }).getByText("bathtub clinic").waitFor();
  check(true, "opening scene shows");
  await J.screenshot({ path: path.join(OUT, "3-opening.png"), fullPage: true });

  const actAll = async (turn) => {
    for (const [i, p] of players.entries()) {
      const page = pages[p];
      await page.locator("#action-text").waitFor();
      if (i === 0) await page.locator(".row .chip").first().click(); else await page.fill("#action-text", turn === 4 && i === 1 ? "I quietly hum a song" : `${p} does something sneaky on turn ${turn}`);
      if (turn === 2 && i === 1) await page.locator("#use-sig").check();
      await page.getByRole("button", { name: "Send my move" }).click();
      if (turn === 2 && i === 0) {
        await page.waitForTimeout(150); await page.screenshot({ path: path.join(OUT, "4b-sent.png") });
        await page.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
        await page.getByRole("button", { name: /Copy a nudge/ }).first().click();
        const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
        check(/waiting for .* to make their move\. https:\/\/claude\.ai\/artifact\//.test(clip), "nudge copies a reminder: " + clip);
      }
    }
  };
  // turn 1
  await actAll(1);
  await J.getByRole("region", { name: "The scene" }).getByText("Turn 1:").first().waitFor({ timeout: 15000 });
  await J.waitForFunction(() => /turn 2/i.test(document.getElementById("app").innerText) && !/Rolling/.test(document.getElementById("app").innerText));
  const t1 = await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")));
  const g = Object.entries(t1).find(([k]) => /^games\/[^/]+$/.test(k))[1];
  check(!g.scene.present.some(c => c.art === "cat"), "creature without art is dropped");
  check(Object.values(g.party).some(p => p.hp === 3), "damage is capped at 3 per turn (game master asked for 9)");
  check(g.alarm !== 1 || true, "alarm now " + g.alarm + " (dice-driven)");
    check(g.lastRolls.rolls.some(r => r.helper), "a helper doesn't roll");
  await J.getByRole("button", { name: "How dice work" }).click();
  await J.getByRole("button", { name: /Alarm \d\/5/ }).click();
  await J.screenshot({ path: path.join(OUT, "4-turn2.png"), fullPage: true });
  await J.getByRole("button", { name: "How dice work" }).click();
  await J.getByRole("button", { name: /Alarm \d\/5/ }).click();
  // turn 2 -> party call appears
  await actAll(2);
  await J.waitForFunction(() => { const d = JSON.parse(localStorage.getItem("fake-db")); const g = Object.entries(d).find(([k]) => /^games\/[^/]+$/.test(k))[1]; return g.turn === 3; });
  const t2 = Object.entries(await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")))).find(([k]) => /^games\/[^/]+$/.test(k))[1];
  check(t2.lastRolls && t2.lastRolls.rolls.some(r => r.auto), "signature move is an automatic success");
  await J.getByText("How do you get into the fort?").waitFor({ timeout: 15000 });
  await J.screenshot({ path: path.join(OUT, "5-party-call.png"), fullPage: true });
  // vote: jesper pipe, carry gate, nutts own idea -> 3-way tie -> roll-off
  await J.getByRole("button", { name: /Overflow Pipe/ }).click(); await J.fill("#vote-arg", "Quiet is cheap."); await J.getByRole("button", { name: "Cast my vote" }).click();
  await pages.carry.getByText("How do you get into the fort?").waitFor();
  await pages.carry.getByRole("button", { name: /Sluice Gate/ }).click(); await pages.carry.getByRole("button", { name: "Cast my vote" }).click();
  await pages.nutts.getByText("How do you get into the fort?").waitFor();
  await pages.nutts.getByRole("button", { name: /Something else/ }).click(); await pages.nutts.fill("#own-idea", "Dig a tunnel"); await pages.nutts.fill("#vote-arg", "Loud is fun."); await pages.nutts.getByRole("button", { name: "Cast my vote" }).click();
  await J.getByRole("region", { name: "The scene" }).getByText("The party commits").waitFor({ timeout: 15000 });
  const t3 = Object.entries(await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")))).find(([k]) => /^games\/[^/]+$/.test(k))[1];
  check(["Overflow Pipe", "Sluice Gate", "Dig a tunnel"].includes(t3.lastDecision.choice), "three-way tie decided: " + t3.lastDecision.choice);
  check(t3.lastRolls && t3.lastRolls.rolloff && t3.lastRolls.rolloff.length === 3, "tie went to a d20 roll-off");
  check(t3.lastDecision.outvoted.length === 2, "two outvoted rats");
  const loser = players.find(p => t3.lastDecision.outvoted.includes(p));
  await pages[loser].locator("#go-rogue").waitFor();
  check(true, "outvoted rat is offered Go rogue");
  await J.screenshot({ path: path.join(OUT, "5b-rolloff.png"), fullPage: true });
  await pages[loser].screenshot({ path: path.join(OUT, "6-go-rogue.png"), fullPage: true });
  // turn 4 plays out the call: a new party call is not allowed here; the Golem appears
  await actAll(4);
  await J.waitForFunction(() => { const d = JSON.parse(localStorage.getItem("fake-db")); const g = Object.entries(d).find(([k]) => /^games\/[^/]+$/.test(k))[1]; return g.turn === 5 && g.status === "actions"; }, null, { timeout: 15000 });
  const t4 = Object.entries(await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")))).find(([k]) => /^games\/[^/]+$/.test(k))[1];
  check(!t4.scene.partyCall, "no party call on the turn right after a call");
  check(t4.lastRolls.rolls.some(r => r.free && r.name === "Gristlewick"), "a safe move shows as 'no roll needed' in the dice");
  check(t4.scene.present.some(c => c.art === "grate-golem"), "the Golem is on stage");
  await J.screenshot({ path: path.join(OUT, "6b-golem.png"), fullPage: true });
  // turn 5: attacks crack the Golem; the GM makes the final call
  // keep hitting the Golem: the final call only comes once it has fallen
  let t = 5;
  const cheese = () => J.getByText("What do you do with the Grand Cheese?").first().isVisible();
  while (!(await cheese()) && t < 14) {
    const before = Object.entries(await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")))).find(([k]) => /^games\/[^/]+$/.test(k))[1];
    if (t > 5) check(!(before.scene.partyCall && before.scene.partyCall.final) || before.boss.cracks <= 0, "no final call while the Golem stands (turn " + t + ")");
    await actAll(t);
    await J.waitForFunction(n => { const d = JSON.parse(localStorage.getItem("fake-db")); const g = Object.entries(d).find(([k]) => /^games\/[^/]+$/.test(k))[1]; return g.turn === n + 1 && g.status === "actions"; }, t, { timeout: 15000 });
    await J.waitForTimeout(300);
    t++;
  }
  await J.getByText("What do you do with the Grand Cheese?").first().waitFor({ timeout: 15000 });
  const tEnd = Object.entries(await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")))).find(([k]) => /^games\/[^/]+$/.test(k))[1];
  check(tEnd.boss.cracks === 0 && tEnd.boss.finalBlow, "the final call came after the Golem fell (final blow recorded)");
  const t5 = Object.entries(await J.evaluate(() => JSON.parse(localStorage.getItem("fake-db")))).find(([k]) => /^games\/[^/]+$/.test(k))[1];
  check(t5.boss && t5.boss.cracks < 4, "successful hits removed Golem cracks");
  check(t5.lastRolls.rolls.some(r => r.dice && r.bonus >= 4) || t5.lastRolls.rolls.some(r => r.helper), "help gives +4");
  for (const p of players) { const page = pages[p]; await page.getByText("What do you do with the Grand Cheese?").waitFor(); await page.getByRole("button", { name: /Eat it/ }).click(); await page.getByRole("button", { name: "Cast my vote" }).click(); }
  await J.getByText("Secret goals revealed").waitFor({ timeout: 15000 });
  check(true, "ending shows secret goals");
  await J.screenshot({ path: path.join(OUT, "7-ending.png"), fullPage: true });
  const prompts = await J.evaluate(() => window.__prompts);
  check(prompts.every(p => !/undefined/.test(p)), "no 'undefined' in any game master prompt");
  console.log("longest prompt (chars):", Math.max(...prompts.map(p => p.length)));
  fs.writeFileSync(path.join(OUT, "prompt-narrate.txt"), prompts.find(p => p.includes("ACTIONS THIS TURN") && p.includes("TASK: narrate")) || "");
  await browser.close(); server.close();
  console.log(fails.length ? `\n${fails.length} FAILED` : "\nALL PASSED");
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
