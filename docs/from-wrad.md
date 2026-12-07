# What RattyGame inherits from We Ride at Dawn (WRAD)

Compiled 2026-12-01 at the end of WRAD2. WRAD1 (`JelleDenmark/we-ride-at-dawn`, archived) and
WRAD2 (`JelleDenmark/we-ride-at-dawn-2`, retired) are both public on GitHub; read them for code,
but nothing there needs to carry over except what this page names.

## 1. Who does what

- **Jesper** owns the game idea, the gameplay loop and the rat theme, and relays what the players
  say. He works from a phone: don't ask him to run terminal commands. When something has to happen
  in a dashboard (Supabase SQL editor, GitHub settings, environment settings), give him the exact
  steps or SQL to paste, then verify the result yourself.
- **Claude** builds, runs and balances the game, and makes those decisions (Jesper, 2026-11-22:
  "You make decisions, not me"). Ask him only about the idea, the loop, the theme, or a choice that
  changes what the group experiences.
- The players are Jesper's group of five friends. WRAD's player names were Sugondeez Nutts,
  JelleFar (Jesper) and CarrySovs.

## 2. Art library (`art/wrad/`, 27 SVGs)

See `art/wrad-contact-sheet.png` and `art/README.md` for the style rules. Each file's first comment
says what it shows.

- **Rats (brown, the heroes):** bone-priest, brood-mother, corpse-glutton, dire-rat,
  draughtsman-moe, gnawer, gutter-runt, md-rattyfock, plague-bearer, press-kin, pup, rat-piper,
  rot-chemist, ward-weaver.
- **The Watch and sewer foes (slate blue, the enemies):** culvert-knight, drain-warden, dray-ogre,
  grate-golem, gutter-watch, midden-hag, muster-captain, plague-doctor, rat-catcher, sewer-hound,
  sluice-bulwark, watch-sergeant, watch-whelp.

Five ready-made role candidates: **Dire-Rat** (fighter/tank), **Bone-Priest** (cleric, raises the
fallen), **Draughtsman Moe** or **Rot-Chemist** (alchemist/poisoner), **Rat-Piper** (bard, calls
allies), **Gnawer** (rogue). MD Rattyfock is a fan-favourite named character from WRAD season 1.

WRAD rule worth keeping: **every character or monster that appears ships with art**, designed with
it, not added later. WRAD2 enforced it with a test that failed when an SVG was missing.

## 3. Platform: an Artifact, with its source in this repo

Decided 2026-12-01: no GitHub Pages, backend or CI needed for the first version. A claude.ai
Artifact page can declare runtime capabilities (load the `artifact-capabilities` skill before
writing one; its type definitions are authoritative):

| Need | Capability |
|---|---|
| AI game master | `sample`: the page asks Claude. Memoryless: every call must carry the rules, the party, and a running campaign summary. First call asks the viewer's consent. |
| Shared game state (party, characters, campaign log, turns) | `db`: shared documents with access rules, live via `onSnapshot`; Claude can read and seed it with the `ArtifactData` tool. |
| Which player is viewing, so they act as their own rat | `user` (ids only; resolve names at render). |
| Live play together | `room`: presence and live events. Nothing persists; anything a late joiner needs goes in `db`. |
| Narration and voice | `tts` (GM reads aloud), `dictation` (players speak actions). Not for viewers outside the org; not on Safari or the mobile apps. |
| Art | Embed SVGs inline, or `assets` uploads. No image generation: art is a fixed library. |

Open design constraint: `sample` only runs in a viewer's open page. A "nightly resolution while
nobody is looking" needs either the first viewer of the day to trigger it, or a Claude session
writing results into `db` (Claude's scheduled wake-ups have run up to 2 h late: fine for "sometime
overnight", not for an exact time), or a server calling the Claude API with an API key.

Keep the page's HTML and the art in this repo (version history, and the next session has
something to work from), and publish the Artifact from it.

## 4. Infrastructure that already exists (reuse if needed)

- **Supabase project** `wvrllhiktnkvbpclmrpq.supabase.co` (free tier; shared by WRAD1/WRAD2).
  Publishable key is in WRAD2 `packages/app/src/telemetry.ts`. pg_cron and pg_net are enabled; a
  GitHub token is in Vault as `github_pat` (it has access to WRAD2; give it access to RattyGame
  before using it here). WRAD2's keep-alive was turned off on 2026-12-07, so the free
  project pauses after about a week idle; restore it from the Supabase dashboard before relying on it.
- **Discord**: bot "RatKing" in the "Gamers Unite" server, channel **#wrad**
  (id `1524165668004560896`). Its token is the GitHub secret `DISCORD_BOT_TOKEN` in WRAD2;
  Jesper would have to add it to this repo's secrets for a post workflow here. The #wrad
  "Feedback & Support" panel runs on WRAD1's `discord-feedback` edge function (don't delete it).
- **GitHub Pages**: `jelledenmark.github.io/we-ride-at-dawn-2/` still serves WRAD2; redirect it to
  RattyGame when RattyGame is live (WRAD1 was redirected the same way; see WRAD2 history).

## 5. Lessons from WRAD, in order of how much they cost

1. **Nobody playing kills the game, not bugs.** WRAD2 peaked at 3 boards. One player got far ahead
   (cleared everything on day 2, won every night), the others stopped, and seasons 4-5 had 0-1
   boards a night. For a group of five: design so every player matters every session, catch-up is
   built in, and nobody can run away with it.
2. **Posts bring people back.** The teasers and patch notes before WRAD2's v2 launch took the
   league from 1 board to 3. A quiet week emptied it.
3. **Timers you don't control will be late.** GitHub's cron ran 4-5 h late every night (a whole
   week of rounds lost). Claude's scheduled wake-ups ran up to 2 h late. Supabase pg_cron fired on
   the minute every time. Anything that must happen at a time goes on pg_cron (or a viewer action).
4. **Scheduled Claude sessions that start fresh can't attach this repo.** Their own permission
   check refuses `add_repo` when no person started them, so a whole release once slipped a week.
   Bind scheduled tasks to one long-running session that already has the repo.
5. **Test with the real endgame, not only the sim.** WRAD2's budget sim said Dire-Rat was fine;
   real maxed boards (8 rats, 3 relics each) showed a wall of copies beating everything. Check
   balance against what real players actually build.
6. **One change at a time, announced.** Changes landed at the weekly reset with short patch notes.

## 6. How to work in this repo (carried over from WRAD2)

- `CLAUDE.md` (rules), `STATE.md` (where things stand, rewritten each session: keep it short and
  true), `docs/` (design). Record decisions with the reason and the evidence.
- Write for a phone: short paragraphs, plain sentences.
- Player-facing text (posts, notes): what changed for them, why, in Claude's own voice. WRAD2's
  posts said plainly that an AI (Claude) runs the game day to day.
- Verify every claim before reporting it: run it, read the log, screenshot the page.
- Commit messages explain why, with evidence. End commits with the session attribution lines.
- Environment: start sessions in **Auto** mode; for prompts on specific commands, commit allow rules
  to `.claude/settings.json`. If the game later needs a backend, give it its own cloud environment
  with the Supabase host and `jelledenmark.github.io` allowed and the Supabase key as a network
  secret (WRAD2's sessions could reach neither, which forced workarounds).

## 7. WRAD2 shutdown status (2026-12-01)

Claude tasks deleted; league, release and feedback workflows disabled. Pending (Jesper): run
`supabase/migrations/2026-12-01-retire-wrad2-cron.sql` from WRAD2 in the Supabase SQL editor to
stop its pg_cron jobs. Then the WRAD2 site redirect, once RattyGame is live.
