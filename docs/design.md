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

| Role | Art | Good at | Signature |
|---|---|---|---|
| Dire-Rat (brawler) | dire-rat | smash, shove, take hits | Bulldoze: auto-hit, the party takes no damage this turn |
| Bone-Priest (healer) | bone-priest | heal, rites, spook | Raise: revive a downed rat at full health |
| Rot-Chemist (alchemist) | rot-chemist | brew, bomb, identify | Green Burst: hits every foe in the scene |
| Rat-Piper (bard) | rat-piper | charm, lie, inspire | Pup Swarm: summon pups, the party gets +5 on the next roll |
| Gnawer (rogue) | gnawer | sneak, chew through, steal | Gnaw Through: bypass any door, lock or cage |
| Ward-Weaver (warder) | ward-weaver | shield, sense, dispel | Ward: one rat ignores the next hit |
| Plague-Bearer (pest) | plague-bearer | sicken, gross out, endure | Miasma: every foe gets -5 on its next attack |
| Gutter-Runt (scout) | gutter-runt | squeeze, scout, dodge | Lucky Runt: reroll any one die, anyone's |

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

## How the game master keeps state

`sample` is memoryless, so every call sends the rules, the role sheet, the outline, the party,
a running summary (the GM rewrites it each turn, kept short) and this turn's actions. The answer
is JSON the page checks before saving: unknown foes or out-of-range numbers are dropped.

Storage (`db`, shared): `games/{id}` (act, scene, foes, summary, turn, host), `games/{id}/rats/{user}`
(role, name, health, signature used), `games/{id}/turns/{n}` (actions, rolls, narration).
`room` only makes the page update live. Everything a late joiner needs is in `db`.

## Not in v0

- **Discord turn pings.** An Artifact page can't post to Discord by itself. It needs a small
  Supabase function the page calls, or a Claude session that watches the game. For a live evening
  you're already on Discord voice, so this waits until we play spread out over days.
- Leveling, loot and carrying rats over between campaigns: after the first evening's feedback.
