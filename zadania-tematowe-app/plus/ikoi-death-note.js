(function () {
    // pytania o te same miejsca obu napisów: długie zgodne początki, co trzecie z równymi końcami
    function pytania(r, a, b, q, okres) {
        var t = [a, b, q], n = Math.min(a.length, b.length);
        for (var i = 0; i < q; i++) {
            var x = r.int(1, Math.ceil(n / 3)), y = x + (okres ? okres * r.int(0, 3) : 0), d = r.int(n >> 1, n - Math.max(x, y));
            t.push([x, x + d, y, y + (i % 3 ? d : Math.max(0, d - r.int(0, 2)))].join(' '));
        }
        return t.join('\n');
    }
    TolPlus.zadanie('ikoi-death-note', {
        gen: {
            los: function (r, n, m, q, alf) {
                var t = [r.slowo(n, alf), r.slowo(m, alf), q];
                for (var i = 0; i < q; i++) { var a = r.int(1, n), b = r.int(1, m), d = r.int(0, r.z([3, 10, n])); t.push([a, Math.min(n, a + d), b, Math.min(m, b + d)].join(' ')); }
                return t.join('\n');
            },
            // napisy różnią się tylko w kilku miejscach
            podobne: function (r, n, q, zmian) {
                var a = r.slowo(n, 'abcdefghijklmnopqrstuvwxyz'), b = a.split('');
                for (var i = 0; i < zmian; i++) { var p = r.int(n >> 2, n - 1); b[p] = b[p] === 'x' ? 'y' : 'x'; }
                return pytania(r, a, b.join(''), q);
            },
            litera: function (r, n, q) { return pytania(r, 'a'.repeat(n), 'a'.repeat(n - 1) + 'b', q); },
            okres: function (r, n, q, d) { var s = r.slowo(d, 'ab').repeat(Math.ceil(n / d)).slice(0, n); return pytania(r, s, s, q, d); }
        }
    });
})();
