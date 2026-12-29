TolPlus.zadanie('ikoi-paski', {
    gen: {
        plansze: function (r, c, z, n) { return c + ' ' + z + ' ' + n + '\n1000\n' + r.perm(1000).join('\n'); }
    }
});
