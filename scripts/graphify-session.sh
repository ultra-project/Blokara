#!/usr/bin/env bash
# Démarrage d'une session Claude Code : installe Graphify s'il manque,
# puis (re)construit le graphe du code pour que Claude s'en serve.
# Ne bloque jamais la session : toute erreur est ignorée.
cd "$(dirname "$0")/.." || exit 0
if ! command -v graphify >/dev/null 2>&1; then
  export PATH="$HOME/.local/bin:$PATH"
  if ! command -v graphify >/dev/null 2>&1 && command -v uv >/dev/null 2>&1; then
    uv tool install -q graphifyy >/dev/null 2>&1 || true
  fi
fi
command -v graphify >/dev/null 2>&1 || exit 0
graphify update . >/dev/null 2>&1 || true
exit 0
