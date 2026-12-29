TolPlus.zadanie('ikoi-choinka', {
    biblioteka: 'trelib.h',
    gen: {
        // typ: sciezka | binarne | los | glebokie | gasienica | miotla; prezent: numer albo 0 = losowy
        choinka: function (r, n, typ, prezent) {
            var p = [], ile = new Uint8Array(n + 1), wolne = [1], i, x;
            for (i = 2; i <= n; i++) {
                if (typ === 'sciezka') x = i - 1;
                else if (typ === 'binarne') x = i >> 1;
                else if (typ === 'gasienica') x = i % 2 ? Math.max(1, i - 2) : i - 1;
                else if (typ === 'miotla') x = i <= n / 2 ? i - 1 : (i - (n >> 1) + 1 >> 1) + (n >> 1) - 1;
                else {
                    // rodzic spośród wierzchołków, które mają mniej niż dwoje dzieci
                    var k = typ === 'glebokie' ? Math.max(0, wolne.length - r.int(1, 4)) : r.int(0, wolne.length - 1);
                    x = wolne[k];
                    if (++ile[x] === 2) { wolne[k] = wolne[wolne.length - 1]; wolne.pop(); }
                    wolne.push(i);
                }
                p.push(x);
            }
            return n + '\n' + p.join(' ') + '\n' + (prezent || r.int(1, n));
        }
    }
});
