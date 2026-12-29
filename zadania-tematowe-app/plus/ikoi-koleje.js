TolPlus.zadanie('ikoi-koleje', {
    gen: {
        // z zgłoszeń po 1..osoby miejsc, trasy długości co najmniej dl odcinków
        los: function (r, n, m, z, osoby, dl) {
            var t = [n + ' ' + m + ' ' + z];
            for (var i = 0; i < z; i++) { var p = r.int(1, n - dl), k = r.int(p + dl, n); t.push(p + ' ' + k + ' ' + r.int(1, osoby)); }
            return t.join('\n');
        }
    }
});
