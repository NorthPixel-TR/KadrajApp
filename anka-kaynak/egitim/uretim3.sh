#!/bin/bash
# uretim3.sh <işçi no> <parça sayısı>: 2. nesil; beyinli Anka (b2), her parça 600 oyun, 3000 düğüm. uretim-b2/DUR varsa durur.
cd "$(dirname "$0")"
for ((i=0;i<$2;i++)); do s=$(($1*100000+i+9000000)); f=uretim-b2/r$s
 [ -e uretim-b2/DUR ] && exit; [ -e $f.txt ] && continue
 : > $f.yarim; ./datagen-v2 datagen $f.yarim 600 3000 $s beyin-b2.ankn 2> uretim-b2/isci$1.log && mv $f.yarim $f.txt
done
