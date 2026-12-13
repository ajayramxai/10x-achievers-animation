---
name: 10x-achievers-animation-style
description: "Use when scripting, designing, animating, voicing or packaging a cinematic 2D animated explainer (YouTube Short or long video) in the 10X Achievers animation style: lit flat-vector characters, constant camera motion, whip transitions, word-timed captions, one warm narrator."
---

# 10X Achievers: animated explainer style

The look comes from the firing-squad Short ("Why One Firing Squad Rifle Has a Fake Bullet"): cinematic 2D flat-vector
with painted light and realistic, expressive characters. The working Remotion code for that Short is in `remotion/`
of this repository; reuse and extend it instead of drawing from scratch.

Reference in this repo:
- `docs/previews/style-frames.jpg`: character sheet + three style frames (the visual target). Look at it first.
- `remotion/src/s04/`: `Cast.tsx` (characters), `Frames.tsx` (style frames, grain, vignette), `Short.tsx` (the full Short).

## 1. Never do
- The bright kids-cartoon look: thick ink outlines, big round heads, shiny toy eyes, rosy-cheek grins, bubbly fonts (Luckiest Guy), emoji icons, sticker labels, silly gags.
- Simple round-headed placeholder characters, or a new image only every ~30 s.
- Slow openings: no intro, no logo, no setup before the hook.
- Blood or gore (keep it ad-friendly; imply violence instead).
- Swapping the topic when asked to "recreate this video". Keep the SAME topic; only script, art and voice are ours.

## 2. Look
- **Medium:** 2D flat-vector SVG in Remotion, with painted light. No 3D, no stock footage, no AI images.
- **Light:** every character and key object gets a warm key light from screen-left (soft blurred skin-light ellipses), a cool shadow side (gradient to a blue-grey `#4c5a78` on the right), and a thin warm rim light `#ffc58a` along the lit edge.
- **Palette:** dusk/cinematic. Sky `#1f3448 -> #4c5f6e -> #c98b5c -> #e9b47a`, ground `#6b4d38`, night `#10141d` with moonlight `#8fb0e6`, warm interior `#ffcf8a`. One accent for text highlights: `#ffcf5a`. Secondary accent (ghost/blank/cold): `#7fd4ff`.
- **Depth:** background figures blurred (`blur(1.5-14px)`) and slightly darker; foreground sharp and big.
- **Post:** animated film grain (opacity ~0.07), radial vignette (0.5-0.7). No heavy colour filters.
- **Fonts:** captions and big numbers in Inter Display Black; place names and titles in Cormorant (serif). Fonts are in `remotion/public/fonts` (`theme.ts` `loadFonts()`), all under open licences.

## 3. Characters (`src/s04/Cast.tsx`)
- Realistic proportions (about 7 heads tall), adult faces, deadpan to subtly emotional, never cartoon-cute.
- `Head` (front 3/4, viewBox 300x380): almond eyes with iris gradient, pupil and catchlight; upper lid line, crease, lower lid; tapered brows; nose with a shadow side and nostrils; nasolabial lines; stubble dot pattern; age lines; ears; neck shadow; cap or real hair.
- `Bust` = head plus shoulders (uniform with lapels, or a ribbed sweater for home scenes). `Aimer` = full-body profile (rifleman) with flash, recoil and lowered-rifle options. Build new roles the same way: layered SVG paths with key light, shadow-side gradient and rim light.
- `Look` object per person: skin / skinShade / skinLight / hair / uniform / uniformShade, cap, mustache, stubble 0-1, age 0-1. Vary skin tones and features across a cast.
- Expressions: neutral, focus, doubt, guilt, relief, shock, stare (brows, lids, gaze and mouth per expression), plus automatic blinks. Change expression on the line that carries the emotion.
- Show the creator a character sheet plus 2-3 style frames (stills) for approval before animating a new character or setting.

## 4. Motion and editing
- A new picture every 1.5-2 s (Shorts) or 2-3 s (long videos). Picture changes on the noun being spoken: "bullet" shows a bullet, "Utah" shows a map pin.
- Constant camera motion: every shot gets a push-in, pull-out or drift (`Shot` wrapper in `Short.tsx` with cam start/end scale and offset).
- Transitions: whip pans with heavy horizontal motion blur (5 frames, alternate direction), with an occasional hard cut for a beat ("But there's a catch" = desaturated freeze plus a boom).
- Screen shake on gunshots/impacts; muzzle flash; slow-motion bullets; a visual effect for the reveal (the fake bullet turns ghost-blue and fades); a split screen for comparisons (LIVE vs BLANK); a map with a drawn outline and pin; a year stamp; a macro object shot.
- Labels: boxed uppercase Inter Display Black tags (e.g. BLANK, WAX, LIVE) with a 4 px border in the accent colour. 1-3 words.

## 5. Captions (Shorts)
- One centred line or two lines, Inter Display Black ~92 px, white with a dark drop shadow, top at y=1390 of 1920 (lower-middle, above the Shorts UI). 70 px side margins.
- Driven by word timings: chunks of up to 4 words, split at punctuation, never a 1-word orphan. Key words in `#ffcf5a`. Small scale-pop on each new chunk.
- Nothing may be cut off at the frame edges: check stills of every shot before the final render.

## 6. Script
- Hook in the first second with the visual already moving (S04 opened on the volley at frame 0). State the strange fact, hold back the why.
- Structure: fact/claim -> mechanism -> human reason -> **our own extra twist the reference doesn't have** (S04: blanks barely kick, so Utah used a wax bullet in 2010) -> quiet emotional payoff that loops back to the opening (no CTA, no end card).
- Short, punchy sentences, ~175-180 wpm, a curiosity loop every few seconds. Second person or one person's feelings.
- Fact-check every claim and list sources (in script.md and the description).
- Lengths: Shorts under 45-60 s (the 90 s max is absolute, about 100-110 words for ~35 s). Long videos 5-6 min, 7 max.

## 7. Voice and sound
- Narrator: ElevenLabs "K. V. Hagen - Deep Warm Natural Narrator", voice id `t1yzxMpe9zK42bXmI1T2`, model `eleven_v4`. ONE take; fix pacing in the edit instead of paying for re-generations.
- Tighten pauses after generation instead of re-generating: detect silences with ffmpeg `silencedetect`, cut each gap to ~0.16 s (keep ~0.35 s before a twist line), and remap word timings.
- Word timings: any word-level transcription (for example ElevenLabs Scribe or WhisperX), saved as JSON like `remotion/public/s04/words-tight.json`.
- Music: a licensed music bed at volume 0.05 (duck to ~0.012 under the twist beat), fade out at the end. SFX on every reveal: gunshots, whooshes on whips (0.14), stamp/pin, ping on reveals, boom on the twist, a low drone (0.08).
- Final loudness: `loudnorm=I=-14:TP=-1.5` (lands about -16 LUFS).

## 8. Workflow
1. Study the reference: frames at 1 fps, contact sheets, a short written analysis (hook, beats, shot rhythm).
2. Script plus a fact table with sources -> creator approves.
3. Character sheet and 2-3 style frames -> creator approves.
4. Record the voice-over once, tighten pauses, get word timings.
5. Build all shots, render stills plus a low-res preview, check timing and cropping, and get approval before the final render.
6. Deliver the MP4 plus packaging: 3 title options, a description with sources and a comment question, music credits, tags.

## 9. Render
- `npm run stills` renders the character sheet and style frames; `npm run render` renders the Short.
- Previews: `--scale=0.5 --crf=26`. Final: `--crf=18`, 1080x1920 at 30 fps for Shorts.
- Final loudness: `ffmpeg -af loudnorm=I=-14:TP=-1.5`.
