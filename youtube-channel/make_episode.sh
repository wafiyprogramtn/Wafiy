#!/usr/bin/env bash
# Build one episode end to end: narration -> cues -> sound mix -> video -> final mp4 + thumbnail
# usage: ./make_episode.sh episodes/ep01-costco
set -euo pipefail
EP=$(realpath "$1"); ROOT=$(dirname "$(realpath "$0")")
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
. "$ROOT/.venv/bin/activate"
python "$ROOT/pipeline/tts.py" "$EP"
cd "$ROOT/video"
node scripts_cues.mjs "$EP/build/timeline.json" "$EP/build/cues.json"
cp "$EP/build/timeline.json" src/data/timeline.json
[ -f "$EP/Thumbnail.jsx" ] && cp "$EP/Thumbnail.jsx" src/Thumbnail.jsx
python "$ROOT/pipeline/audio.py" "$EP"
npx remotion render src/index.jsx Main "$EP/build/video_silent.mp4" --browser-executable=$BX --concurrency=4 --codec=h264 --crf=18 --muted --log=error
npx remotion still src/index.jsx Thumb "$EP/build/thumbnail.png" --browser-executable=$BX --log=error
ffmpeg -y -loglevel error -i "$EP/build/video_silent.mp4" -i "$EP/build/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$EP/build/final.mp4"
echo "done: $EP/build/final.mp4"
