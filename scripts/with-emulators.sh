#!/bin/sh
# Runs a command with the Firebase emulators up and filled with sample data. Needs Java.
# Usage: scripts/with-emulators.sh "yarn next dev"
set -e
export NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true
export NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-steelpoll
export NEXT_PUBLIC_FIREBASE_API_KEY=demo
export NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=127.0.0.1
exec npx --yes firebase-tools@13 emulators:exec --only auth,firestore --project demo-steelpoll "node scripts/seed.mts && $*"
