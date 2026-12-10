#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
python export_ufo.py
python build.py
mkdir -p ../fonts/variable ../fonts/webfonts
cp BubblgumSans-Variable.ttf ../fonts/variable/
python -m fontTools.ttLib.woff2 compress BubblgumSans-Variable.ttf -o ../fonts/webfonts/BubblgumSans-Variable.woff2
rm BubblgumSans-Variable.ttf
