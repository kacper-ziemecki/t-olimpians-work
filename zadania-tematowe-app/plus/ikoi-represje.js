TolPlus.zadanie('ikoi-represje', {
    gen: {
        // kolory losowe z podanego zestawu, np. '1' albo '1112223'
        drzewo: function (r, n, typ, kolory) {
            return n + '\n' + r.slowo(n, kolory).split('').join(' ') + '\n' + TolPlus.drzewo(r, n, typ).map(function (k) { return k.join(' '); }).join('\n');
        }
    }
});
