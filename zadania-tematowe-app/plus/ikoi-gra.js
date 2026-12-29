TolPlus.zadanie('ikoi-gra', {
    gen: {
        // grupy sąsiednich pionków (po 1..maxGrupa) z przerwami 1..maxPrzerwa; za ostatnim pionkiem jest jeszcze `ogon` pustych pól przed polem m
        grupy: function (r, ile, maxGrupa, maxPrzerwa, ogon) {
            var t = [], x = r.int(0, maxPrzerwa);
            for (var g = 0; g < ile; g++) {
                for (var k = r.int(1, maxGrupa); k > 0; k--) t.push(++x);
                if (g + 1 < ile) x += r.int(1, maxPrzerwa);
            }
            return (x + ogon + 1) + ' ' + t.length + '\n' + t.join(' ');
        }
    }
});
