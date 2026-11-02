# GGRap · project handoff

Read this first when continuing GGRap in a new Claude session.
Branch: `claude/charming-goodall-v0n7yy` in `ggemax55/Social`. The rest of this repo (app.py, investapp/) is a separate investment tracker; ignore it.

## What GGRap is

A rap practice app made with the user (Armenian and English speaker, PC with Chrome and Ableton, also a MacBook).
Main deliverable: **`ggrap/app/dist/GGRap.html`**, one file that opens in Chrome (right-click → Open with → Chrome) so the microphone works.

Tabs: **Start · Daily plan · Sessions · DAW**
- **Start:** pick Freestyle or Write, then a vibe (styles, emotions, type-beat artists, mix weights 1–10, sample amount). Create session.
- **Session:** beat player (Play, BPM, Volume), mixer pads A–D (Tap to queue / Random with a 2-beat warning / Chain), beat source switch (Made for you · Boom Bap set · Trap set), New beat button, Record panel (Beat / Vocal / both; Record arms first and starts with the round, the beat, or bar 1 of the next loop), Takes list.
  - Freestyle: drops words / pictures / 1 word + 5 rhymes / 5 × 5 rhymes every 2–16 bars, English / Armenian / mixed. Can run on the user's own beat (silent clock, BPM, Tap, Sync to 1, optional click).
  - Writing: pad with syllable counter and rhyme-scheme tags, plus Inspiration panel.
- **Daily plan:** 3 objectives per day from sessions sent to Daily, favourites and history.
- **DAW:** opens takes from sessions (no beat making here), record vocal over the beat, per-track volume, pan, mute, EQ / compressor / delay / reverb, sync slider, master with limiter, export WAV / MP3, Save to history, History list. Vocals are centred automatically (the user's mic records left-only).
- Takes and history are stored in Chrome on that computer (IndexedDB).

## Code map

| Path | What |
|---|---|
| `ggrap/app_base.html` | Original GGRap 2.0 page (training tools, vibe builder, sessions). Source for the app |
| `ggrap/app/patch_app.py` | Turns app_base.html into `app/app.html` (deck, session mixer, record panel, DAW, own-beat mode) |
| `ggrap/app/studio.js` | Loop player (LE), mixer, recording, takes, DAW, export, own-beat clock |
| `ggrap/app/beatmaker.js` | In-browser beat maker: 4 versions per session from style / key / emotion / tempo |
| `ggrap/app/build_samples.py` | Packs CC0 instrument samples into JSON (Opus) |
| `ggrap/app/build.py` | Builds `GGRap.html` (app + samples + ready-made sets) |
| `ggrap/beats/fetch_samples.py` | Downloads the CC0 samples (Drumatic kits, VS Chamber Orchestra CE) into `ggrap/beats/samples/` (not in git) |
| `ggrap/beats/generate.py` | Python beat generator for the ready-made Boom Bap / Trap sets at 5 tempos |
| `ggrap/analyzer/` | Song analyzer (tempo, key, chord loops, hats, bass) + categorizer + AcousticBrainz lookup (149 of 180 reference songs) |
| `ggrap/beats/SUNO_PROMPTS.md` | 30 Suno prompts (10 beats, 10 vocal songs, 10 soul / vocal) |
| `ggrap/beats/ableton/` | MIDI files + steps for exporting Ableton instruments as multisamples |
| `ggrap/IDEAS.md` | Backlog: AI coach, Daily Word Challenge, Cypher Chain, Beat Switch, Language Switch, battle format |

## Rebuild

```bash
pip install librosa soundfile numpy pedalboard mido
python ggrap/beats/fetch_samples.py
python ggrap/app/build_samples.py samples.json
python ggrap/beats/generate.py boombap beats 80 85 90 95 100
python ggrap/beats/generate.py trap beats 130 135 140 145 150
python ggrap/app/patch_app.py
python ggrap/app/build.py samples.json beats dist
```
Needs ffmpeg with libopus. After editing `patch_app.py`, rerun it before `build.py`.

## Waiting on the user

- **Suno:** S01, S02, S03, S04, S10 from SUNO_PROMPTS.md (being made with Claude in Chrome), then WAV + stems → vocal chops, chorus samples, loops.
- **Ableton instruments** exported with the MIDI kit, and samples from `D:\SAMPLES` (zip and send).
- Rights: Suno only on a paid plan; Ableton / pack sounds only for personal testing unless the license allows app use. Keep track of where each sound came from.

## Ideas discussed, not built yet

Live battle room (2 MCs, crowd voting), Era tags (80s / 90s / 2000s...), level and goal after style, connecting analyzer profiles to Type beat, Reggaeton / Latin trap style in the beat maker, a real app (website + App Store via Capacitor, server-side beat generation).

## Working style the user likes

Short plain answers, test before shipping, say honestly what could not be tested (no real mic or ears here), commit and push every change, send the rebuilt GGRap.html after each change.
