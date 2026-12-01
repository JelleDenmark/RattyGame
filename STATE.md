# State (replaced each session)

Updated 2026-12-01. Nothing built yet.

**Idea (Jesper, still being honed):** a DnD-style game. Each of the five players in the group gets a
rat character with a role. An AI game master runs the story, supported by artwork.

**Decided:** build it as a claude.ai Artifact (game master via `sample`, shared state via `db`,
players via `user`, live play via `room`, narration via `tts`); keep the source and art here.
Reuse the 27 WRAD portraits in `art/wrad/`. See `docs/from-wrad.md`.

**Open questions for Jesper:**
1. How does the group play: live sessions (everyone at once, an evening) or asynchronous (each
   player acts once a day, the game master resolves the day)?
2. Setting: the same grimy sewer world as WRAD (the Watch, the drains), or something new?
3. The five roles: start from Dire-Rat, Bone-Priest, Draughtsman Moe / Rot-Chemist, Rat-Piper,
   Gnawer? Who plays which?

**Next:** with those answers, write `docs/design.md` (core loop, a session in two minutes, why
people come back, how the game master keeps state), then a first playable Artifact for one scene.
