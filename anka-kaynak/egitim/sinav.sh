#!/bin/bash
# sinav.sh <A> <B> <etiket> <ms>: 120 oyun (2 süreç × 60, renk değişimli)
cd "$(dirname "$0")"; for k in 0 1; do node mac.js "$1" "$2" 60 $4 $((k*60)) > net/$3-$k.mac 2>&1 & done; wait
tail -qn1 net/$3-?.mac
