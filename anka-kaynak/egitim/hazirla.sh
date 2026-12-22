#!/bin/bash
# hazirla.sh <ad>: üretilen parçalar → data/<ad>.bin + data/<ad>.hce (elle yazılmış değerlendirme, sıradaki taraf)
cd "$(dirname "$0")"; ls ../nn/uretim/[pq]*.txt > data/$1.liste
awk -F'|' '($2+0)<=10000 && ($2+0)>=-10000' $(cat data/$1.liste) > data/$1.txt
veri/target/release/cevir data/$1.bin 10000 data/$1.txt
cut -d'|' -f1 data/$1.txt | motor/dist/anka eval | python3 -c "
import sys,numpy as np
np.array(sys.stdin.read().split(),dtype=np.int32).clip(-32000,32000).astype('<i2').tofile('data/$1.hce')"
ls -l data/$1.*
