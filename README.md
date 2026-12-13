# 10X Achievers animation: cinematic 2D Shorts with Claude Code

A **Claude Code skill** plus the **Remotion code** behind it that turns a script into a cinematic 2D animated Short:
lit flat-vector characters with real expressions, constant camera moves, whip-pan transitions, word-timed captions
and one warm narrator. Everything is drawn in code (SVG in React), with no stock footage and no AI images.

This is the animation style of **10X Achievers**, my own brand and 80K-follower theme page
([Instagram @10xachievers](https://www.instagram.com/10xachievers/) · [YouTube @10xachievers](https://www.youtube.com/@10xachievers)).
The repo has the style skill and the full source of one finished Short, "Why one firing squad rifle has a fake bullet".

![Character sheet and style frames](docs/previews/style-frames.jpg)

<p align="center"><img src="docs/previews/s04-opening.gif" width="300" alt="Opening of the Short"></p>

Silent preview of the whole Short: [`docs/previews/s04-silent-preview.mp4`](docs/previews/s04-silent-preview.mp4)

## What's inside

| Path | What it is |
|---|---|
| `skill/10x-achievers-animation-style/SKILL.md` | The Claude Code skill: look, lighting, palette, characters, motion, captions, script structure, voice and workflow rules |
| `remotion/src/s04/Cast.tsx` | The character system: `Head`, `Bust` and `Aimer` built from layered SVG with key light, shadow side and rim light, 7 expressions and automatic blinks |
| `remotion/src/s04/Frames.tsx` | Character sheet, three style frames, film grain, vignette, caption block |
| `remotion/src/s04/Short.tsx` | The full 34-second Short: 19 shots, camera moves, whip pans, screen shake, captions driven by word timings |
| `remotion/src/theme.ts` | Palette, fonts and helpers |
| `remotion/public/s04/words-tight.json` | Word-level timings that drive the captions |

## How it works

1. **Script** with a hook in the first second, a mechanism, a human reason, an extra twist and a quiet payoff.
2. **Style frames first.** A character sheet and 2-3 stills get approved before anything moves.
3. **Voice-over** recorded once (ElevenLabs), pauses tightened with ffmpeg, then transcribed to word timings.
4. **Shots** are React components in a list (`SHOTS`), each with its own camera start/end, whip in/out and shake.
   A new picture every 1.5-2 seconds, changing on the noun being spoken.
5. **Captions** are built from the word timings: chunks of up to 4 words, no one-word orphans, key words in gold.
6. **Render** stills, a low-res preview, then the final 1080x1920 MP4.

Claude Code does the scripting, fact-checking, character and shot code and the render loop, following the skill.

## Run it

```bash
git clone https://github.com/ajayramxai/10x-achievers-animation.git
cd 10x-achievers-animation/remotion
npm install
npm run studio     # open Remotion Studio and scrub through the Short
npm run stills     # render the character sheet and style frames to out/
npm run render     # render the Short to out/S04.mp4
```

Audio (voice-over, music, sound effects) is not included. Put your own files in `remotion/public/s04/`
and set `AUDIO.on` to `true` in `Short.tsx`.

## Use the skill

Copy `skill/10x-achievers-animation-style` into `~/.claude/skills/` and ask Claude Code for "a 10X Achievers style Short about …".

## Licence

Code: MIT. Fonts: their own open licences (see `remotion/public/fonts/FONTS.md`).
