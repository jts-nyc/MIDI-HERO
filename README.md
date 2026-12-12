# MIDI Hero

A Guitar Hero–style rhythm game for MIDI keyboards, in the browser. Notes fall down a
piano-roll highway toward an on-screen keyboard; you play them on a real MIDI keyboard
and are scored on timing. Built for classroom use with small keyboards
(the M-Audio Oxygen 25) as well as full-size instruments.

- Import any Standard MIDI File, pick the part you want to play; the rest becomes the backing band.
- You hear your accuracy: a hit sounds the song's own note, a wrong key clunks, a miss is silent.
- Four difficulty levels that remove notes instead of loosening timing (Easy: one note a beat).
- A one-minute **tutorial** on first open (and under **How to play**): press keys and watch them light up on
  the screen's keyboard, play four slow notes that wait for you, then straight into Twinkle Twinkle.
- New songs open in **learn mode**: the song waits at each note until it is played, once through. After
  that (or a scored play of two stars or more) the song opens for a score; the other mode is one tap away.
- Streak, multiplier, star power (sustain pedal or Space), a performance meter, scored holds.
- 25/49-key mode folds out-of-range notes into a two-octave window and lines up with your
  keyboard's octave buttons ("press your lowest C").
- Timing presets (Strict / Normal / Relaxed), an easy octave-agnostic mode, playback slowdown.
- Song packs: a teacher exports one `.midihero.json` with the songs, chosen parts and class
  settings; students import it in one step.
- Works without a MIDI keyboard too: the computer keyboard plays notes (`Z`–`M`, `Q`–`U`).

## Requirements

- **Browser:** Chrome, Edge or Firefox on a Chromebook, Mac or Windows PC. Web MIDI is not
  available in Safari or on iPad.
- **HTTPS** (or `localhost`) — Web MIDI needs a secure context.
- A USB MIDI keyboard. Firefox denies MIDI access if no device is connected when the page loads,
  so plug in first.
- The keyboard is picked automatically: software ports ("Midi Through", IAC, loopMIDI) are skipped,
  and the first port you play a note on is used and remembered. Settings → MIDI keyboard overrides it.
- In the full game, **I don't have a keyboard yet** skips the check. You can start on computer keys
  and play a note on a MIDI keyboard later, even mid-song. If the browser misses the connection,
  check the cable and refresh. **Use computer keys only** in Settings keeps MIDI off until you
  choose a port or reload the page.

## Development

```bash
npm install
npm run gen-songs   # regenerate the bundled demo songs and the packs
npm run dev         # http://localhost:5173
npm test
npm run build
```

Node 22.12 or newer. Vite 8, Vitest 4, TypeScript, `midi-file`; no other runtime dependencies.

### Songs from outside the app

Drop a `.mid` file anywhere on the song list, or paste a link to one into **Paste a link**. A link
only works when its host lets other sites fetch the file (GitHub does); otherwise the app says to
download the file and drop it in. Imported songs stay in that browser and are never uploaded.
They open in practice with **Wait for me** on.

### Your own songs (local only)

Drop `.mid` files into `local-songs/` and they appear in the song list under `npm run dev`.
The folder is gitignored and never built or deployed, so it is the place for songs you
don't have the rights to share. See [local-songs/README.md](local-songs/README.md).

### First Lights student trial

Choose **First Lights — Anchors** in the song list, or open `?song=first-lights` on your running
build. This separate four-bar trial uses eight authored C4/E4/G4 melody notes, actual played
pitches, steady accompaniment and the same phrase ending after mistakes. Choose computer sound
or the keyboard's own sound, check the received pitches, then start with a count-in. Results
offer a same-settings retry or a tempo/sound change. Ordinary song preferences remain separate.

The trial uses absolute pitches: adjust the keyboard's octave controls until C4, E4 and G4
appear in the setup check. Computer keys Q/E/T play those notes. It does not write best scores.
See the [implementation review and preflight checklist](docs/STUDENT-TRIAL-READINESS.md).
Real-device listening and student validation remain outstanding.

### Simple mode for student testing

`/simple/` is a stripped-down page on the same engine: six song cards, an automatic keyboard
check, a count-in, results and four one-tap feedback questions stored only in the browser
(`/simple/?teacher=1` counts and exports them). Teacher defaults are fixed; the only choice is
Easy or Normal. See [the 10-minute test protocol](docs/SIMPLE-TEST.md).

Useful URL parameters (session only, they do not change saved settings):
`?kb=25&timing=relaxed&names=1&synth=1` set class defaults for a bookmark;
`?pack=packs/beginner.midihero.json` loads a pack from this site;
`?song=ode-to-joy&autoplay=1&jitter=60` plays a bundled song automatically (for testing; a jitter
above 150 ms produces misses and wrong notes);
`?file=fixtures/some.mid` loads a MIDI file served from `public/fixtures/` (local only, gitignored);
`?mode=learn|score` (autoplay checks open in score unless `mode=learn`), `?difficulty=medium`, `?part=5:4` (track:channel), `?feedback=chart|press|off`, `?arcade=1`,
`?effects=1` (also overrides the system's reduced-motion preference), `?uiSounds=0`, `?lowfx=1`
(start at the lowest effects level), `?governor=0` (no automatic effects fallback) choose what to check;
`?feedbackByLevel=0` gives every level the full arcade feedback.

`PORT=5180 npm run dev` runs a second dev server next to one that already has 5173. In dev
builds `window.midihero.bench(seconds)` in the console reports the work per frame.

### Test fixtures

`test/golden.test.ts` runs extra checks when it finds `.mid` files in `./fixtures` or in
`MIDI_FIXTURES_DIR`. Those files are commercial arrangements and are **never committed**;
the tests only assert derived values (track counts, default part, timing).

## Deploying for a class (GitHub Pages)

The app is a static site. `npm run build` produces `dist/` with `base` set to `/MIDI-HERO/`
for a project page at `https://<user>.github.io/MIDI-HERO/`. The included workflow in
`.github/workflows/pages.yml` builds and deploys on every push to `main` once Pages is set to
"GitHub Actions" in the repository settings.

**Share the link, don't embed it.** MIDI does not work inside an iframe (Google Sites, Classroom
embeds); the app shows an "Open in new tab" button when embedded.

### IT checklist for managed Chromebooks

1. Allow the site to use MIDI: Chrome policy `MidiAllowedForUrls` = `https://<user>.github.io`
   (or leave the default and let students click "Allow" on the permission prompt).
2. Allow USB MIDI devices (no special driver is needed for class-compliant keyboards).
3. Wired headphones or speakers keep audio latency low; Bluetooth audio adds 100 ms or more.

### Songs and copyright

The repository bundles only public-domain demo songs and the owner's own exercises. Arrangements
of commercial songs stay on the teacher's machine and travel to students inside a song pack
shared through Google Classroom or Drive, never through this repository.

## Rhythm Basics pack

Five twelve-bar drills, one rhythm each, taken from the five rounds of the owner's "Pocket Change"
jazz-drummer game. Every drill uses two keys, C4 (the low drum) and G4 (the high drum), over a
click and a bass that plays every beat, so the rhythm is the only new thing. Teach them in order:

| # | Song | Rhythm | Tempo | Opens at |
|---|---|---|---|---|
| 1 | The Pocket | straight quarter notes, C and G trade the beat | 84 | Easy |
| 2 | The Side-Eye | syncopation: attacks halfway between the beats | 80 | Medium |
| 3 | The Shuffle | swing over a 12-bar blues: the offbeat two-thirds through each beat | 88 | Medium |
| 4 | The Missing Stair | 7/8 grouped 2 + 2 + 3 (eighths at 144) | 72 | Easy |
| 5 | The Double-Cross | three against two: C on the beats, G in triplets, both hands | 66 | Medium |

Easy keeps one note a beat, on the beat, so it removes every off-beat note: on songs 2, 3 and 5
it would leave only the pulse. The pack (`?pack=packs/rhythm-basics.midihero.json`) opens those
three at Medium, and their song-select tags say "Medium and up". The plain song list does too:
`manifest.json` carries the same `difficulty`, which a song opens at until the player picks a
level of their own. On song 4, Easy keeps the start of
each group (eighths 1, 3 and 5), which still teaches the 2 + 2 + 3. Song 5 also has Hard: Medium
drops the C under the shared attacks, Hard is the full two-hand part. Swing is written into the
note times (MIDI has no swing flag); at 88 bpm straight eighths land 114 ms early, so on Normal
timing they score Good rather than Perfect or Great. `npm run gen-songs` writes the songs and
the pack.

## Rhythm Bosses pack

One boss per Rhythm Basics round, on the same two keys, click and bass, a little faster than its
drill. Each is sixteen bars in four phrases of four: the round's own rhythm, two twists on it, then
a boss phrase that switches between two bars every bar. Play them after the drill of the same number.

| # | Boss | Twists | Tempo | Opens at |
|---|---|---|---|---|
| 1 | The Pocket Boss | a rest on beat 4; eighth-note pairs; eighths starting on the "and" | 92 | Medium |
| 2 | The Side-Eye Boss | the 3 + 3 + 2 tresillo; pushes on the "and" of 3 and 4; a bar with nothing on the beat | 88 | Medium |
| 3 | The Shuffle Boss | swing with the downbeat skipped; a triplet on beat 3; swung pushes | 96 | Hard |
| 4 | The Missing Stair Boss | 7/8 regrouped 3 + 2 + 2 and 2 + 3 + 2; the bass marks each group | 76 | Medium |
| 5 | The Double-Cross Boss | the hands swap (G on the beats, C in triplets); quarter-note triplets | 72 | Hard |

What the levels do to them: Easy keeps only on-beat notes. On Boss 1 that leaves the rests but
removes every eighth. On Boss 2 it leaves only the pulse, and its bar of off-beats is empty. On
Boss 4, Easy keeps the wrong notes of the 3 + 2 + 2 and 2 + 3 + 2 bars, so they come out as
other groupings. Medium is the full part on bosses 1, 2 and 4. On Boss 3, Medium keeps the swing
but drops one note of each triplet fill (five notes in all); on Boss 5, it drops the C under the
shared attacks, as in drill 5. Hard is the full part on both. The pack
(`?pack=packs/rhythm-bosses.midihero.json`) and the song list open each boss at that level.

## How the game works

**Sound.** With the default setting a hit sounds the note as the file has it (pitch, velocity,
instrument) for its written length; notes that the difficulty level removed ride along and sound
when the note before them is hit. A wrong key gives an unpitched clunk and takes the rest of the
phrase out of the mix; a miss is silent. Settings → "Sound of my notes" also offers free play
(every key sounds) and none (the keyboard has its own speakers).

**Difficulty.** Easy keeps at most one note per beat, on the beat, the top note of a chord, and
never asks for more than two notes a second; Medium works on half-beats; Hard is the full part
with chords cut to three notes; Expert is the full part. Levels are relative to the song: Easy
is always its lowest rung, and a level above is offered only if it asks for more than the one
below. A five-finger exercise or a simple melody stops at Medium (the same or a few more notes,
and the keys have to be let go in time); sixteenths add Hard; chords of more than three notes,
as in a two-handed piano part, add Expert. The choice is stored per song, travels in song packs,
and has its own best score.

**Highway.** The perspective highway is a road: a note keeps one speed along it, so on screen it
crawls at the horizon and reaches the Speed setting at the keys, shrinking by the same amount the
lanes do. Beat and bar lines ride the same road, so the next bar line tells when the notes above
it land. The flat highway scrolls at the Speed setting everywhere.

**Feedback by level.** Easy shows the notes and the keys and little else: no words over hits or
misses, no streak counter behind the notes, no call-outs or edge flashes, half the particles. A
missed note still falls through grey and its key still flashes red. Medium adds Perfect and Miss
words and the streak milestones; Hard and Expert get everything. Settings → "Calmer highway on
Easy and Medium" turns this off, and "Timing words over hits" never shows more than the level allows.

**Streak and multiplier.** The multiplier rises at streaks of 10, 30 and 50 (2×, 3×, 4×). The
performance meter at the right gains with hits and drains with misses and wrong notes; below 30%
the highway dims and the band loses its drums and pads. Only in arcade mode (Settings) does an
empty meter end the song.

**Star power.** Every few phrases is a star phrase, drawn gold. Played clean it fills a quarter
of the star gauge; from half full, the sustain pedal or Space doubles the multiplier until the
gauge runs out (16 beats for half a gauge). Esc pauses.

**Holds.** Notes of a beat or more pay a point per 1/16 beat while the key (or the pedal) holds
them. From Medium up, a key that stays down after its note is over gets a sour bonk and a red
key, and it costs: 10 points and a little of the meter on Medium, 25 points on Hard, and on
Expert 50 points and the streak. Overlapping the next note by up to 150 ms (or a quarter beat)
is legato and costs nothing. Easy never minds.

**Calibration.** Settings → "calibrate timing" measures the input offset (tap along to 8 clicks)
and the visual offset (tap when a marker lands).

**Feel.** Every hit lights its lane and flashes its key; the hit line swells on the beat; star
power has its own look and sound; menus and the results screen have a little celebration, with
short quiet cues that Settings can turn off. "Hit effects and motion" off (or the system's
reduced-motion setting) keeps the highway still, and a slow computer turns effects down by
itself. Constants and measurements: [docs/FEEL.md](docs/FEEL.md).

## How scoring works

Only note onsets are judged. Windows are ±35 ms (Perfect), ±70 ms (Great), ±120 ms (Good);
a hit up to 150 ms off counts as an early/late miss. Each window is clamped to half the gap to
the nearest same-pitch note. Windows are measured in real time, so slowing the song down does not
make timing looser; the Relaxed preset does (1.5×). A wrong note resets the combo but costs no
points by default.
