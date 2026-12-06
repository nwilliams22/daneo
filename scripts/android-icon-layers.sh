#!/usr/bin/env bash
# Build the Android adaptive-icon layers from the desktop icon (src-tauri/icons/icon.png).
#
# The desktop icon is a full cream tile. Used as an adaptive foreground it fills
# the whole 108-unit layer, so the launcher mask crops 단 and its underline.
# This script lifts the ink (단 dark, underline teal) off the cream, redraws the
# guide lines, and scales the mark so its farthest corner sits 28 units from the
# centre: inside the 33-unit safe-zone circle with margin, for every mask shape.
#
# Outputs (src-tauri/icons/source/), consumed by `tauri icon` via icon-manifest.json:
#   android-fg.png          transparent foreground: guide lines + 단 + underline
#   android-bg.png          solid cream background
#   android-monochrome.png  white 단 + underline on transparent (Android 13 themed icon)
#
# With --install it then runs `tauri icon` on icon-manifest.json and copies the
# Android resources into src-tauri/gen/android. tauri derives the pre-Android-8
# ic_launcher/ic_launcher_round from the full desktop tile, and the round one
# clips the underline, so those two are rebuilt here from the same layers.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=src-tauri/icons/icon.png
OUT=src-tauri/icons/source
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

CREAM='#E7E4DA'          # tile colour, srgb(231,228,218)
DARK='#23262C'           # 단, srgb(35,38,44)
TEAL='#2C6E63'           # underline, srgb(44,110,99)
GUIDE='#D6D4CB'          # guide lines, srgb(214,212,203)
# Mark bbox in icon.png is x 141-371, y 137-423: centre (256,280); its farthest
# point (a top corner of ㄷ) is 183.5 px from that centre. 28 of 108 units on a
# 512 canvas is 132.7 px, so scale = 132.7 / 183.5.
SCALE=0.723
MARK_CX=256; MARK_CY=280

# Ink coverage: un-blend each pixel against the cream (red channel has the most
# contrast). Rows above 395 are 단 (dark), below are the underline (teal).
# Coverage under 0.1 is the guide lines and is dropped; they are redrawn below.
magick "$SRC" -fx 'cv = (231/255 - r) / (j<395 ? 196/255 : 187/255);
  cv = cv<0.1 ? 0 : (cv>1 ? 1 : cv); a<0.99 ? 0 : cv' -alpha off -colorspace gray "$TMP/cov.png"
magick -size 512x512 "xc:$DARK" -fill "$TEAL" -draw 'rectangle 0,395 511,511' "$TMP/ink-rgb.png"
magick "$TMP/ink-rgb.png" "$TMP/cov.png" -alpha off -compose CopyOpacity -composite "$TMP/ink.png"

# Guide lines as in icon.png: 3 px wide, crossing at (256,256), spanning 60-450 / 60-452.
magick -size 512x512 xc:none -stroke "$GUIDE" -strokewidth 3 \
  -draw 'line 256,60 256,450' -draw 'line 60,256 452,256' "$TMP/guides.png"

place() { magick "$1" -background none -virtual-pixel transparent \
  -distort SRT "$MARK_CX,$MARK_CY $SCALE 0 256,256" "$2"; }

magick "$TMP/guides.png" "$TMP/ink.png" -compose Over -composite "$TMP/fg-src.png"
place "$TMP/fg-src.png" "$OUT/android-fg.png"
magick -size 512x512 "xc:$CREAM" "$OUT/android-bg.png"
magick "$TMP/ink.png" -fill white -colorize 100 "$TMP/mono-src.png"
place "$TMP/mono-src.png" "$OUT/android-monochrome.png"
echo "wrote $OUT/android-{fg,bg,monochrome}.png"

[ "${1:-}" = "--install" ] || exit 0
RES=src-tauri/gen/android/app/src/main/res
npm run --silent tauri -- icon "$OUT/icon-manifest.json" --output "$TMP/tauri" >"$TMP/tauri.log" 2>&1 || { cat "$TMP/tauri.log"; exit 1; }
for d in "$TMP"/tauri/android/mipmap-*; do
  mkdir -p "$RES/$(basename "$d")"
  cp "$d"/* "$RES/$(basename "$d")/"
done
cp "$RES/mipmap-anydpi-v26/ic_launcher.xml" "$RES/mipmap-anydpi-v26/ic_launcher_round.xml"

# Legacy icons: the visible 72/108 of the layered icon, with a 1/24 transparent margin.
magick "$OUT/android-bg.png" "$OUT/android-fg.png" -compose Over -composite \
  -gravity center -crop 341x341+0+0 +repage "$TMP/visible.png"
for pair in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  dens=${pair%%:*}; n=${pair##*:}; m=$(( n / 24 )); k=$(( n - 2 * m ))
  magick "$TMP/visible.png" -resize "${k}x${k}" "$TMP/v.png"
  magick -size "${k}x${k}" xc:none -fill white \
    -draw "roundrectangle 0,0 $((k-1)),$((k-1)) $((k/6)),$((k/6))" "$TMP/sq.png"
  magick -size "${k}x${k}" xc:none -fill white \
    -draw "circle $((k/2)),$((k/2)) $((k/2)),0" "$TMP/ci.png"
  for shape in sq:ic_launcher ci:ic_launcher_round; do
    magick "$TMP/v.png" "$TMP/${shape%%:*}.png" -compose DstIn -composite -compose Over \
      -background none -gravity center -extent "${n}x${n}" "$RES/mipmap-$dens/${shape##*:}.png"
  done
done
echo "installed into $RES"
