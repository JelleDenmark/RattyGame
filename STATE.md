# State (replaced each session)

Updated 2026-12-01. **v0 built and tested with fake players; published, not yet played.**

**Live:** https://claude.ai/artifact/NxoFsLGhedTG7dymfDVNqX (publish from `rattygame.html` with the 27 `art/wrad/*.svg` as files).

**What exists:** `rattygame.html` (the whole game, one page) plays "The Rattyfock Job": lobby,
draw-two-keep-one roles, habits, secret goals, turns with visible d20s, party calls with
roll-offs and going rogue, an epilogue that reveals goals and names a Rat of the Night. The lobby
is a crew-assembly scene (Jesper, 2026-12-01, after Diablo II's hero select): rats stand in a
half-circle around a glowing manhole with their names overhead. `node test/crew-scene.js` shoots it.
Design and numbers: `docs/design.md`. Art: `art/wrad/` (published alongside the page).

**Playtested by agents (2026-12-01):** two full 4-player games driven through the real page by
Sonnet agents (`test/playtest.js`), one answering every game-master prompt cold, plus three
reviewers. Findings and the fixes: `docs/design.md` ("Changes after playtest 1/2").

**Tested:** `node test/play.js` plays a full game with 3 fake players and a scripted game master
(`test/fake-claude.js`): unique roles, art-less creatures dropped, damage cap, helpers, signatures,
tie roll-off, go-rogue, Golem cracks and the final call only after it falls, ending. All pass. **Not tested:** the prompts on the real in-game Claude (the agents answered them
as it would, but only claude.ai runs them) and real sharing permissions. The first real evening is the test.

**Decided (Jesper, 2026-12-01):** turn-based from each phone, 3-6 players, unique roles (draw two,
keep one), WRAD's world, grimy comedy, visible d20, downed never dead, English, a one-shot first,
bad habits, secret goals, party calls. Real play will be spread over days; tested as a live evening.

**Known limits:** friends outside Jesper's claude.ai organization must be invited by email as
**Editor** to save moves; read-aloud and voice input only work for people inside the organization,
in desktop Chrome. Discord turn pings wait (an Artifact can't post to Discord itself).

**Next:** Jesper plays a first evening and relays feedback. Then: turn deadline and Discord pings
for spread-out play, balance from real play, a second adventure.
