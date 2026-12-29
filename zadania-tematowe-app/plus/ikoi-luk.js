TolPlus.zadanie('ikoi-luk', {
    gen: {
        drzewo: function (r, n, typ) { return n + '\n' + TolPlus.drzewo(r, n, typ).map(function (k) { return k.join(' '); }).join('\n'); },
        // stolica w korzeniu, łańcuch długości dl, a na jego końcu pęk; w pęku co któreś miasto ma jeszcze dzieci
        pek: function (r, n, dl) {
            var num = [1].concat(r.perm(n - 1).map(function (x) { return x + 1; })), t = [], pol = dl + Math.floor((n - dl) / 2);
            for (var i = 1; i < n; i++) t.push(num[i] + ' ' + num[i <= dl ? i - 1 : i < pol ? dl : r.int(dl, Math.min(i - 1, dl + 50))]);
            return n + '\n' + r.tasuj(t).join('\n');
        }
    }
});
