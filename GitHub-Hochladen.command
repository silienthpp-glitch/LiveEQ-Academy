#!/bin/bash
# LiveEQ Academy 0.4.0 – GitHub-Upload mit kompletter Historie.
# Fuehre diese Datei ausschliesslich aus dem entpackten Git-Ready-Projekt aus.
set -euo pipefail
cd "$(dirname "$0")"
REPO='https://github.com/silienthpp-glitch/LiveEQ-Academy.git'

printf '\n=== LiveEQ Academy 0.4.0 nach GitHub hochladen ===\n'
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo 'FEHLER: Hier ist kein .git-Verzeichnis vorhanden.'
  echo 'Bitte nutze das Git-Ready-ZIP, nicht das Source-ZIP.'
  exit 1
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo 'FEHLER: Ungespeicherte oder uncommittete Dateien entdeckt.'
  echo 'Zur Sicherheit wird nichts hochgeladen. Pruefe: git status'
  exit 1
fi
if ! git show-ref --verify --quiet refs/heads/feat/visual-live-mixer; then
  echo 'FEHLER: Der Live-Mixer-Branch fehlt im Projektarchiv.'
  exit 1
fi
if git remote get-url origin >/dev/null 2>&1; then
  CURRENT="$(git remote get-url origin)"
  case "$CURRENT" in
    "$REPO"|git@github.com:silienthpp-glitch/LiveEQ-Academy.git) ;;
    *) echo "FEHLER: Unbekanntes GitHub-Ziel: $CURRENT"; echo 'Keine Aenderung vorgenommen.'; exit 1;;
  esac
else
  git remote add origin "$REPO"
fi

printf '\nZiel-Repository: %s\n' "$REPO"
printf 'Aktueller Branch: %s\n' "$(git branch --show-current)"
# Existierende Daten im Remote duerfen niemals mit einem Force-Push ueberschrieben werden.
if git ls-remote --exit-code --heads origin main >/dev/null 2>&1; then
  echo 'Das GitHub-Repository enthaelt bereits einen Main-Branch.'
  echo 'Pushe nur, wenn der lokale Branch in dessen Historie liegt.'
  git fetch origin main
  if ! git merge-base --is-ancestor origin/main feat/visual-live-mixer; then
    echo 'ABBRUCH: Die GitHub-Historie ist nicht Teil dieses lokalen Projekts.'
    echo 'Keine Branches wurden ueberschrieben. Hole Hilfe, statt force push zu nutzen.'
    exit 1
  fi
fi

# Main wird mit Fast-Forward auf den Stand 0.4.0 gebracht – keine Historie geloescht.
git switch main
git merge --ff-only feat/visual-live-mixer
printf '\nSende Version 0.4.0 nach GitHub ...\n'
git push -u origin main
# Feature-Branch optional zur Nachvollziehbarkeit, ebenfalls ohne Force.
git push -u origin feat/visual-live-mixer
printf '\nERFOLG: LiveEQ Academy wurde hochgeladen.\n'
printf 'https://github.com/silienthpp-glitch/LiveEQ-Academy\n'
