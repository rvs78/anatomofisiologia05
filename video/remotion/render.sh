#!/bin/sh
# Renderitza les càpsules RA1–RA3 en català i en castellà (MP4 + WebM + pòster) i genera els subtítols. Cal Chrome: BROWSER=/ruta/a/chrome
set -e
cd "$(dirname "$0")"
node prep.mjs
OUT=../../assets/video
for ID in ${IDS:-capsula-ra1 capsula-ra2 capsula-ra3 capsula-ra1-es capsula-ra2-es capsula-ra3-es}; do
  npx remotion render src/index.ts "$ID" "$OUT/$ID.mp4" --codec h264 --crf 24 --x264-preset veryfast ${BROWSER:+--browser-executable "$BROWSER"}
  ffmpeg -nostdin -y -loglevel error -i "$OUT/$ID.mp4" -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -cpu-used 5 -c:a libopus -b:a 48k "$OUT/$ID.webm"
  ffmpeg -nostdin -y -loglevel error -ss 1.0 -i "$OUT/$ID.mp4" -frames:v 1 -q:v 70 "$OUT/$ID.webp"
done
node vtt.mjs
