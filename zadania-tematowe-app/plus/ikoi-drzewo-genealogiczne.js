(function () {
    // miejsce[i] = pozycja w nazwisku litery przodka i, gdy każda para losuje kolejność
    function miejsca(r, n) {
        var N = 1 << n, m = new Int32Array(N), d, i, j;
        for (i = 0; i < N; i++) m[i] = i;
        for (d = N; d > 1; d >>= 1) for (i = 0; i < N; i += d) if (r.int(0, 1)) for (j = i; j < i + d; j++) m[j] ^= d >> 1;
        return m;
    }
    TolPlus.zadanie('ikoi-drzewo-genealogiczne', {
        gen: {
            // poprawka jednego zapisu i pasująca poprawka drugiego; co trzecia najpierw trafia w złe miejsce o tej samej literze
            zmiany: function (r, n, q, alf) {
                var N = 1 << n, m = miejsca(r, n), a = r.slowo(N, alf).split(''), s = new Array(N), w = [], i, k, b, z, stara, pocz;
                for (i = 0; i < N; i++) s[m[i]] = a[i];
                pocz = n + ' ' + q + '\n' + s.join('') + '\n' + a.join('');
                function przodek(i, b) { a[i] = b; w.push('2 ' + (i + 1) + ' ' + b); }
                function nazwisko(i, b) { s[i] = b; w.push('1 ' + (i + 1) + ' ' + b); }
                while (w.length < q) {
                    k = r.int(0, N - 1); b = r.slowo(1, alf); stara = a[k];
                    if (r.int(0, 2)) {
                        if (r.int(0, 1)) { przodek(k, b); nazwisko(m[k], b); } else { nazwisko(m[k], b); przodek(k, b); }
                        continue;
                    }
                    przodek(k, b);
                    for (i = 0; i < 50; i++) { z = r.int(0, N - 1); if (z !== m[k] && s[z] === stara) break; }
                    if (i < 50) { nazwisko(z, b); nazwisko(z, stara); }
                    nazwisko(m[k], b);
                }
                return pocz + '\n' + w.slice(0, q).join('\n');
            },
            // same litery a, a potem po jednej literze b w obu zapisach
            litera: function (r, n, q) {
                var N = 1 << n, w = [];
                for (var i = 0; i < q; i++) w.push((i % 2 ? '2 ' : '1 ') + ((i >> 1) + 1) + ' b');
                return n + ' ' + q + '\n' + 'a'.repeat(N) + '\n' + 'a'.repeat(N) + '\n' + w.join('\n');
            },
            // przodkowie to nazwisko odczytane wspak; każda poprawka psuje albo naprawia lustrzane miejsce
            przesuniete: function (r, n, q) {
                var N = 1 << n, s = r.slowo(N, 'xyz'), w = [];
                for (var i = 0; i < q; i += 2) { var k = r.int(1, N), b = r.slowo(1, 'xyzw'); w.push('1 ' + k + ' ' + b); w.push('2 ' + (N + 1 - k) + ' ' + b); }
                return n + ' ' + q + '\n' + s + '\n' + s.split('').reverse().join('') + '\n' + w.slice(0, q).join('\n');
            }
        }
    });
})();
