#!/bin/sh
# Builds desktop/out/MoneySim.exe, a Windows test build of Money Sim. Run from anywhere: sh desktop/build.sh
# Needs internet the first time, to fetch the official Windows Node.js that the .exe is built on.
set -e
cd "$(dirname "$0")"
VER=$(node -v)
mkdir -p out cache
(cd .. && npm run build:single)
NODE_EXE="cache/node-$VER-win-x64.exe"
if [ ! -f "$NODE_EXE" ]; then
  curl -fL "https://nodejs.org/dist/$VER/win-x64/node.exe" -o "$NODE_EXE.part"
  curl -fsL "https://nodejs.org/dist/$VER/SHASUMS256.txt" | grep " win-x64/node.exe$" | awk '{print $1"  '"$NODE_EXE.part"'"}' | shasum -a 256 -c -
  mv "$NODE_EXE.part" "$NODE_EXE"
fi
# Homebrew's Node is built without executable support, so the blob is made with the official Node for this Mac.
ARCH=$(uname -m | sed 's/x86_64/x64/')
MAC_NODE="cache/node-$VER-darwin-$ARCH/bin/node"
if [ ! -x "$MAC_NODE" ]; then
  curl -fL "https://nodejs.org/dist/$VER/node-$VER-darwin-$ARCH.tar.gz" -o cache/mac.tgz
  curl -fsL "https://nodejs.org/dist/$VER/SHASUMS256.txt" | grep " node-$VER-darwin-$ARCH.tar.gz$" | awk '{print $1"  cache/mac.tgz"}' | shasum -a 256 -c -
  tar -xzf cache/mac.tgz -C cache && rm cache/mac.tgz
fi
"$MAC_NODE" --experimental-sea-config sea-config.json
cp "$NODE_EXE" out/MoneySim.exe
npx --yes postject@1.0.0-alpha.6 out/MoneySim.exe NODE_SEA_BLOB out/sea-prep.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2
rm out/sea-prep.blob
echo "Built desktop/out/MoneySim.exe"
