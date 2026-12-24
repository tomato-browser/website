#!/bin/sh
# Refreshes the files copied from the app repo. The originals live there, so edit them there.
set -eu
cd "$(dirname "$0")/.."
APP=${APP:-../app}
mkdir -p content/legal content/mascot
for name in faq privacy terms; do
  cp "$APP/Sources/App/Resources/Legal/$name.md" content/legal/
done
cp "$APP/design/mascot/tomato.svg" content/mascot/
cp "$APP/Sources/Mascot/Resources/animations/mood-asks.json" content/mascot/
echo "content/ refreshed; review with git diff, then commit"
