#!/usr/bin/env bash
# Relais vers `graphify hook-guard` pour les hooks Claude Code.
# Si Graphify n'est pas installé, ne fait rien (le hook ne gêne jamais).
export PATH="$HOME/.local/bin:$PATH"
command -v graphify >/dev/null 2>&1 || exit 0
exec graphify hook-guard "$@"
