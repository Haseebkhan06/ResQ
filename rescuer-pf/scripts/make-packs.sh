#!/usr/bin/env bash
# Cuts one .pmtiles file per region out of a Protomaps world build.
#
# Needs the go-pmtiles CLI: https://github.com/protomaps/go-pmtiles/releases
# Usage:  ./scripts/make-packs.sh https://build.protomaps.com/<DATE>.pmtiles
#         (pick a recent daily build from Protomaps' builds page)
#
# Rules:
#   - the file name must equal the pack `id` in src/lib/offline/catalog.ts
#   - MAXZ must equal MAX_ZOOM in catalog.ts
#   - bbox is west,south,east,north
# Upload everything in ./out to the host used as BASE_URL in catalog.ts, then
# note each file size (ls -lh) in `sizeMB` and bump `version` in the catalog.
set -euo pipefail

SRC="${1:?usage: make-packs.sh https://build.protomaps.com/<DATE>.pmtiles}"
MAXZ=14
OUT=out
mkdir -p "$OUT"

extract() {
  local id="$1" bbox="$2"
  echo ">> $id"
  pmtiles extract "$SRC" "$OUT/$id.pmtiles" --bbox="$bbox" --maxzoom="$MAXZ"
}

# India
extract in-telangana 77.2,15.8,81.8,19.95
extract in-gujarat   68.1,20.1,74.5,24.7
extract in-all       68.0,6.7,97.5,37.1

# Add more regions or countries here, e.g.
# extract np-all 80.0,26.3,88.2,30.5

ls -lh "$OUT"