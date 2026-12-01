#!/usr/bin/env bash
# Screen recording (webm) -> palette GIF. Usage: gif.sh <in.webm> <out.gif> [speed=1.5] [fps=12] [width=640]
set -euo pipefail
in=${1:?in.webm}; out=${2:?out.gif}; speed=${3:-1.5}; fps=${4:-12}; width=${5:-640}
command -v ffmpeg >/dev/null || { echo "need ffmpeg"; exit 2; }
ffmpeg -v error -y -i "$in" \
  -vf "setpts=PTS/$speed,fps=$fps,scale=$width:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 "$out"
du -h "$out" # keep it under ~10 MB
