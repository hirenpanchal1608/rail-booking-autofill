#!/bin/sh
set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$ROOT/manifest.json")"
OUTPUT="$ROOT/dist/rail-booking-autofill-$VERSION.zip"
mkdir -p "$ROOT/dist"
rm -f "$OUTPUT"
cd "$ROOT"
zip -r -X "$OUTPUT" manifest.json src assets -x '*.DS_Store'
echo "Created $OUTPUT"
