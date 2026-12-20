#!/usr/bin/env sh
set -eu

INSTALL_DIR="${VRAMCHECK_HOME:-$HOME/.vramcheck}"
if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" pull --ff-only --quiet
else
  rm -rf "$INSTALL_DIR"
  git clone --depth 1 --quiet https://github.com/cltstl543/vramcheck.git "$INSTALL_DIR"
fi
node "$INSTALL_DIR/bin/vramcheck.js" "$@"
