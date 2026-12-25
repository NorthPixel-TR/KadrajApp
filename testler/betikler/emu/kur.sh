#!/bin/bash
# Firebase taklit sunucusu: gerçek Firestore kuralları (rulesText) ve gerçek sorgularla, internete çıkmadan deneme. kur.sh <çalışma klasörü>
# Klasörde npm/ (npm i firebase-tools) ve sdk/ (gstatic'ten firebase-{app,auth,firestore}.js 10.12.2) hazır olmalı; java 21 ister.
set -e; K="$1"; B="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$K/p"; cd "$K/p"
node "$B/kural.js" > firestore.rules
echo '{"firestore":{"rules":"firestore.rules"},"emulators":{"auth":{"port":9099,"host":"127.0.0.1"},"firestore":{"port":8088,"host":"127.0.0.1"},"ui":{"enabled":false},"hub":{"port":4499},"logging":{"port":4599},"singleProjectMode":false}}' > firebase.json
exec ../npm/node_modules/.bin/firebase emulators:start --project demo-kadraj --only auth,firestore
