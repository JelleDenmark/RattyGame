# RattyGame design (v0: the one-shot)

Decided with Jesper 2026-12-01. First goal: **one playable one-shot evening**. After that we improve
it from the group's feedback and extend it into longer campaigns.

## Jesper's answers (the experience)

| Question | Answer |
|---|---|
| How we play | Turn-based, any time. Each player acts from their own phone; the game master moves the story once everyone has acted (or the host says "move on"). Works live on a game night or spread out. |
| Party | 3-6 players. |
| Roles | Unique in the party. Each player is dealt two roles nobody else has and keeps one. |
| World | WRAD's sewer world: the Watch, the drains, MD Rattyfock. |
| Tone | Grimy comedy: funny and gross, real stakes. |
| Length | A one-shot evening first (2-3 h). Extend later from feedback. |
| Dice | Visible d20 + role bonus. At 0 health a rat is downed, never dead, and can be revived. |
| Language | English. |
| Extras | GM reads aloud (`tts`), speak your action (`dictation`), Discord turn pings (later, see below). |

## Roles (8, so draw-two works with 6 players)

Each role has a bonus on three kinds of action, one signature move (once per act), and a portrait.

| Role | Art | Good at | Signature (once per act, never rolls) |
|---|---|---|---|
| Dire-Rat (brawler) | dire-rat | smash, shove, take hits | Bulldoze: a brute-force action succeeds and flattens what's in front |
| Bone-Priest (healer) | bone-priest | heal, rites, spook | Raise: revive a downed rat at full health, or heal everyone fully |
| Rot-Chemist (alchemist) | rot-chemist | brew, bomb, identify | Green Burst: every foe on stage takes a heavy hit |
| Rat-Piper (bard) | rat-piper | charm, lie, inspire | Pup Swarm: every other rat gets +5 on its roll this turn |
| Gnawer (rogue) | gnawer | sneak, chew through, steal | Gnaw Through: past any door, lock, cage, net or wall |
| Ward-Weaver (warder) | ward-weaver | shield, sense, dispel | Ward: every failed roll in the party this turn becomes a narrow success |
| Plague-Bearer (pest) | plague-bearer | sicken, gross out, endure | Miasma: no rat takes damage this turn and the Alarm can't rise |
| Gutter-Runt (scout) | gutter-runt | squeeze, scout, dodge | Lucky Runt: every rat rolls two dice this turn and keeps the better |

Numbers (Claude's call; changed after playtest 1, see below): health 6, damage capped at 3 a turn,
a rat whose player didn't move loses at most 1, revive to 3 health. Check = d20 + 3 if the move fits
the role (judged generously) + 4 per helper (the helper doesn't roll), vs DC 5/10/15/18, +2 at Alarm
3+, -5 under Miasma; natural 20 always succeeds, natural 1 always fails. Signatures the page enforces:
auto-success, Pup Swarm +5, Ward, Lucky Runt's two dice, Miasma (DC -5, Alarm can't rise), Raise
(can't be spent while nobody is hurt), Green Burst (2 Golem cracks), Bulldoze (1 crack).

MD Rattyfock and Draughtsman Moe are named NPCs (quest-giver and fixer), not player roles.
Foes come only from the 13 slate-blue portraits. A foe without art cannot appear (CLAUDE.md rule).

## Player choices

- **Setup:** keep one of two dealt roles, name the rat, get **one bad habit** (the GM uses it to
  cause trouble) and **one secret goal** (Jesper, 2026-12-01).
- **Every turn:** free action (typed or spoken) or one of three suggestions; spend the signature
  move or save it; help a friend (+bonus, or revive) at the cost of your own action.
- **Each act:** several ways through, suited to different roles. A shared **Alarm meter** (0-5):
  loud choices are quick but make later acts harder.
- **Party calls:** forks the whole party decides together (see below). The ending is the last one.

## Party calls (group decisions)

The GM marks a turn as a party call when the choice changes the path for everyone. In the
one-shot: the way into the fort (drains, sluice gate, or the front door with forged papers),
rescue a netted rat now or push on, the captured Whelp (question, recruit, let go), rest or press
on (resting heals but raises Alarm), and the ending (return the cheese, eat it, sell it to the Watch).

How it works:
1. Everyone sees the question and 2-4 options from the GM, plus "Something else" (write your own;
   others can back it).
2. Each player votes and can add one line to argue their case; everyone sees votes and arguments
   live, and can change their vote until it resolves.
3. It resolves when all have voted or the host taps "Move on". Most votes wins. A tie is a d20
   roll-off between the tied sides (each side's best roll counts).
4. Outvoted rats can **go rogue** next turn: act against the decision, alone and at risk (+1 Alarm
   if it fails). The GM always gives the losing side a beat.

Secret goals make votes interesting: a goal like "make sure the Whelp joins" gives a player a
hidden reason to argue. Goals are revealed at the end; each one achieved scores Glory, and the
rat with the most Glory is named Rat of the Night.

Note: the GM must read every goal, so the page that resolves a turn has them all in memory. The UI
never shows another player's goal; that's enough for a group of friends.

## A turn, in two minutes

1. The scene shows: the GM's narration, the art of everyone present, each rat's health.
2. Every player writes (or says) what their rat does. They can see who has acted, not what.
3. When all have acted, or the host taps "Move on", one page resolves the turn:
   the GM (`sample`) reads the actions and calls a `roll` tool for each risky one. The **page**
   rolls the d20 (never the model) and shows it to everyone, then the GM narrates the result and
   returns the new state: health, foes present, act and scene.
4. Optional: the narration is read aloud.

## Why it works for five friends (lessons from WRAD)

- **Everyone matters every turn**: the GM must give each rat a beat in every narration, and puzzles
  are written so different roles solve different parts.
- **Nobody runs away with it, nobody drops out**: there's no XP race in a one-shot, and downed rats
  get revived and still get a line.
- **Slow players don't stall the table**: the host's "Move on" resolves without them, and the GM
  narrates their rat as hesitating.

## The one-shot: "The Rattyfock Job"

Three acts, about 10-12 turns. MD Rattyfock hires the party to steal back the Grand Cheese from
the Watch's drain fort. Act 1: get in through the drains (Gutter-Watch, Sewer-Hound). Act 2: the
fort (Drain-Warden, Rat-Catcher, a trap or puzzle). Act 3: the boss, the Grate-Golem guarding the
cheese, with the Watch-Sergeant calling whelps. The GM improvises inside this outline.

## How a turn is resolved (as built)

The last player to send their move resolves the turn on their own device (their click, so the
consent prompt and the Claude usage are theirs); the host can "Move on" early. A lease on the game
document stops two devices resolving at once. Two `sample` calls per action turn: a quick one that
decides which actions need a check (DC, fits role, who helps whom), then the page rolls and shows
the dice, then the narration call returns JSON that the page validates and clamps. Party calls
are tallied by the page (tie: d20 roll-off), then one narration call. The final call asks for
the epilogue plus a verdict on every secret goal; glory = 3 for the goal + 0-3 from the GM.

## Changes after playtest 1 (2026-12-01)

Four Sonnet agents played a full game against the page's real prompts (one ran the table and
answered every GM prompt cold; three reviewed look and feel, gameplay, and GM fidelity). Verdict:
no crashes, the numbers were applied correctly, but decisions changed flavour more than the path.
Changes:
- **Party calls have a price.** The outline gives each option a concrete, different consequence
  (Alarm, a skipped foe, a hazard, Pip's fate) that must show within two turns. No call on the turn
  right after a call; the final call only counts in act 3, and the page forces it if the GM never does.
- **The Alarm is the page's, and it bites.** The check call tags each move quiet/loud; loud moves and
  botched sneaking raise it, quiet successes lower it, failed rogue moves raise it. At 3+ every DC
  is +2; at 5 reinforcements appear. Evidence: in playtest 1 it hit 5 by turn 7 and never moved again.
- **Helping is +4** (was +2; it changed 0 of 4 outcomes). Failures must cost something concrete.
- **The Grate-Golem has 4 cracks**, removed by successful hits (2 on a natural 20 or Green Burst); it
  only falls at 0, and the page tells the GM who landed the final blow (was: one lucky roll).
- **Glory**: goal 2 (was 3) + GM 0-3 + 1 per act you played in, so a missed goal doesn't decide it.
- **Secrets**: the GM is told never to mention goals or secret loot (playtest 1 leaked one); the
  epilogue judges goals from a list of what each rat actually did.
- **Turn target 15** (party calls count as turns; playtest 1 ran 14 against a target of 12).
- Bugs fixed: a phone going to sleep mid-turn no longer freezes the table for 5 minutes (heartbeat,
  90 s takeover); a second phone can't resolve the same turn twice; a retry after a failed narration
  reuses the dice instead of rerolling; two players moving at once still auto-resolve; the
  natural-1-plus-Ward line; nested fields in saved updates can't leave old dice on screen.
- Look: the scene is now a picture (the sewer backdrop with whoever is on stage, Golem cracks shown),
  dice come before the story and are bigger (gold natural 20, red fail), rat names stand out in the
  story, the crew list is compact with coloured health, vote options are big cards with a clear
  "you voted" line, and the host's "Move on" sits quietly below the crew.

## Changes after playtest 2 (2026-12-01)

A second Sonnet agent replayed a full 4-player game on the new prompts (17 turns). Confirmed:
no secret leaked, party-call prices showed in the story, help decided 3 of 11 assisted rolls,
every failure cost something, no crashes. Still wrong, now fixed:
- **The boss could be skipped**: the pacing note forced the final call with the Golem at 1 crack.
  Now the final call is only accepted once the Golem has fallen, and the page forces it that turn.
  The Golem is on stage for all of act 3. When the evening runs long (act 3, turn 16+) hits on it
  count double; at turn 21 it buckles, so the game always ends.
- **The Alarm still pinned at 5 by turn 6.** Noise now raises it at most 1 a turn, quiet successes
  can lower it by up to 2, and it drops by 2 when a new act begins. The header shows the number.
- **Signatures did nothing to the boss**: signature moves are now judged for what they hit, so any
  signature aimed at the Golem cracks it, and a Ward-saved hit counts.

## Changes from Jesper's first look (2026-12-01)

- Voice input ("Speak") removed: confusing. Read-aloud stays.
- Sending a move: the box jumps and turns green ("Your move is in") and says what happens next.
- Five players means a lot of text: each turn now opens with a one-line headline from the GM, and
  the story is capped at 120-200 words (one or two sentences per rat).
- "What is the Alarm?" and "what do the rolls do?": tapping the Alarm explains it; the dice panel
  shows the sum (rolled 14 + 3 role + 4 help = 21, needed 15) and has a "How dice work" explainer.

- A campaign intro (Jesper): the lobby and start screen open with "Tonight's job" (MD Rattyfock's
  pitch, the three acts) and a fold-out "How it plays" in five lines.

- Read-aloud fell back to nothing on phones (claude.ai's voice is desktop-Chrome only, and not for
  viewers outside the organization). It now uses the device's own voice there, headline first.
- "+3 role" read as a typo of "roll": the dice now say "+3 Gnawer bonus" and "+4 from help".

- Player feedback from the first game: "we want to see each other's bad habits and signature
  moves". The crew list now shows every rat's habit and signature (Ready / Used this act); tap the
  signature to read what it does.

- A nudge button for everyone (Jesper): "Copy a nudge" copies a ready-made reminder naming who
  hasn't moved (or voted), with the game link, to paste in Discord. It sits in the "Your move is in"
  box, after voting, and under the crew. Automatic Discord pings remain a later option.

- "No dice roll for players joining late" (first real game, turns 7-8): the late joiner's moves
  (a blessing, a heal) were judged safe, so they didn't roll, and the dice panel only listed rolls,
  so he looked skipped. The dice panel now lists every rat each turn: rolled, "no roll needed"
  with the reason, helped, signature, or didn't move. The same game showed a real bug: his rat had
  been created twice (a "Deal me in" button flashed while the crew was still loading, and joining
  overwrote the rat). Joining now never overwrites, and waits until the crew has loaded.
- Observed in that game: the Alarm sat at 5 through act 2 with loud players (kicks, smashing),
  even with the new limits. Watch it over the rest of the game before tuning again.

## How the game master keeps state

`sample` is memoryless, so every call sends the rules, the role sheet, the outline, the party,
a running summary (the GM rewrites it each turn, kept short) and this turn's actions. The answer
is JSON the page checks before saving: unknown foes or out-of-range numbers are dropped.

Storage (`db`, shared, live via `onSnapshot`; no `room` needed): `meta/current` (which game),
`games/{id}` (phase, act, turn, Alarm, scene, party health, summary; written by the resolver and
host), `games/{id}/rats/{player}` (role, name, habit, goal, this turn's move; each player writes
only their own), `games/{id}/claims/{role}` (who holds a role), `games/{id}/log/t{turn}`.
Player id is `user.id()`, or a random id kept on the device when the platform gives none (it can
withhold ids from editors outside the organization).

## Not in v0

- **Discord turn pings.** An Artifact page can't post to Discord by itself. It needs a small
  Supabase function the page calls, or a Claude session that watches the game. For a live evening
  you're already on Discord voice, so this waits until we play spread out over days.
- Leveling, loot and carrying rats over between campaigns: after the first evening's feedback.
