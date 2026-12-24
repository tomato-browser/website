#!/bin/sh
# Refreshes shared/ from the app and marketing repos. The originals live there, so edit them there.
set -eu
cd "$(dirname "$0")/.."
APP=${APP:-../app}
MARKETING=${MARKETING:-../marketing}
copy() {
  mkdir -p "shared/$(dirname "$2")"
  cp "$1/$2" "shared/$2"
}
copy "$APP" CHANGELOG.md
copy "$APP" Sources/App/Resources/Legal/faq.md
copy "$APP" Sources/App/Resources/Legal/privacy.md
copy "$APP" Sources/App/Resources/Legal/terms.md
copy "$APP" Sources/Mascot/Resources/animations/mood-asks.json
copy "$APP" design/mascot/tomato.svg
copy "$APP" docs/presentation/index.html
copy "$MARKETING" launch-video/public/lines.json
echo "shared/ refreshed; review with git diff, then commit"
