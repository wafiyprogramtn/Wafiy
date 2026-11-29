# Hidden Profit — faceless YouTube channel pipeline

Explainer videos (English, US/UK audience) on how famous companies really make money.
Everything is generated from one `script.json` per episode:

1. `pipeline/tts.py` – narration with the open-source Kokoro voice (Apache-2.0, commercial use OK), one clip per sentence, builds `timeline.json`.
2. `video/scripts_cues.mjs` – exports the sound-effect cues from the same timing plan the animations use (`video/src/timing.mjs`), so picture and sound stay locked.
3. `pipeline/audio.py` – original sound effects + original background music (all synthesized, no copyright claims), ducking under the voice, mastered to -14 LUFS / -1 dBTP (YouTube standard).
4. `video/` – Remotion (React) motion graphics, 1920x1080 30 fps, plus a 1280x720 thumbnail.

```
./setup.sh                          # once
./make_episode.sh episodes/ep01-costco
```

Output: `episodes/<ep>/build/final.mp4`, `thumbnail.png`; upload text in `episodes/<ep>/UPLOAD.md`.

Scene types available in `script.json`: pricetag, kinetic, bignum, chapter, donut, dots, receipt, grid, list, bars, timeline, years, quote, flywheel, outro, endscreen.
Voices: female `af_heart`, `af_bella`; male `am_michael`, `am_fenrir`, `bm_george` (set `"voice"` and `"lang"`).
