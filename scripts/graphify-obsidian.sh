#!/usr/bin/env bash
# Construit le graphe de connaissances du code (Graphify) puis l'exporte
# en coffre Obsidian : une note par fonction, classe ou constante, reliées
# par des [[liens]], colorées par grand ensemble du code.
#
#   npm run obsidian                 -> coffre dans ./obsidian-vault
#   npm run obsidian -- ~/Coffres/Blokara   -> coffre ailleurs (ex. coffre existant)
#
# Il faut la commande `graphify` : uv tool install graphifyy (ou pipx install graphifyy).
set -euo pipefail

cd "$(dirname "$0")/.."
VAULT="${1:-obsidian-vault}"

if ! command -v graphify >/dev/null 2>&1; then
  echo "graphify introuvable. Installe-le avec : uv tool install graphifyy  (ou pipx install graphifyy)" >&2
  exit 1
fi

# 1. Graphe du code, analyse locale (tree-sitter), sans IA ni clé d'API.
graphify update . --force

# 2. Noms des groupes : ceux validés s'il y en a, sinon ceux proposés par Graphify.
LABELS=graphify-out/.graphify_labels.json
if [ ! -s "$LABELS" ] || [ "$(tr -d '[:space:]' < "$LABELS")" = "{}" ]; then
  LABELS=graphify-out/.graphify_labels.pending.json
fi
LABEL_ARGS=()
[ -s "$LABELS" ] && LABEL_ARGS=(--labels "$LABELS")

# 3. Coffre Obsidian (les réglages Obsidian déjà présents dans le coffre sont gardés).
mkdir -p "$VAULT"
graphify export obsidian --dir "$VAULT" "${LABEL_ARGS[@]}"

# 4. Note d'accueil : le rapport de Graphify (concepts clés, liens surprenants).
{
  echo "# Blokara : carte du code"
  echo
  echo "Coffre généré par \`npm run obsidian\` à partir du graphe Graphify."
  echo "Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code."
  echo "Les notes \`_COMMUNITY_…\` listent les membres de chaque ensemble ; \`graph.canvas\` en donne une vue d'ensemble."
  echo
  cat graphify-out/GRAPH_REPORT.md
} > "$VAULT/_ACCUEIL.md"

echo "Coffre Obsidian prêt : $VAULT (ouvre ce dossier comme coffre dans Obsidian)."
