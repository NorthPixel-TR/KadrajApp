#!/bin/bash
# uretim2.sh <işçi no> <parça sayısı> : her parça 1500 oyun, 1500 düğüm; biten parça atlanır (yarıda kesilen baştan yapılır). DUR dosyası varsa durur.
cd "$(dirname "$0")"
for ((i=0;i<$2;i++)); do s=$(($1*100000+i+5000000)); f=uretim/q$s
 [ -e uretim/DUR ] && exit; [ -e $f.txt ] && continue
 : > $f.yarim; ./datagen-v1 datagen $f.yarim 1500 1500 $s 2> uretim/hizli$1.log && mv $f.yarim $f.txt
done
