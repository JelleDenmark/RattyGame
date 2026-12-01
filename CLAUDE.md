# RattyGame

A rat-themed, DnD-style game for Jesper's group of five: each player has a rat character with a
role, and an AI game master runs the story, with art from a fixed library.

Read first: `STATE.md` (where things stand), `docs/from-wrad.md` (everything inherited from We Ride
at Dawn: roles, art, platform, infrastructure, lessons).

Rules:
- Claude builds, runs and balances the game and makes those decisions; Jesper owns the idea, the
  gameplay loop and the rat theme. He is on a phone: give exact steps or SQL for anything he must do.
- Every character or monster that appears has art in `art/` (style: `art/README.md`).
- Platform: a claude.ai Artifact, source kept in this repo. Load the `artifact-capabilities`
  skill before writing the page.
- Keep `STATE.md` short and true; record decisions with their reason and evidence.
