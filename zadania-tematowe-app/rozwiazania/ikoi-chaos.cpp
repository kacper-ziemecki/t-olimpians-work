// Algorytm Mo: pytania sortujemy po bloku lewego końca i przesuwamy końce przedziału po jednym.
// Zmiana liczby wystąpień z z na z' zmienia wynik o z xor z'.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<int> a(n + 1), ile(n + 1, 0), wynik(q);
    for (int i = 1; i <= n; i++) cin >> a[i];

    const int B = max(1, int(n / sqrt(q)));
    struct Pytanie { int l, r, nr; };
    vector<Pytanie> p(q);
    for (int i = 0; i < q; i++) {
        cin >> p[i].l >> p[i].r;
        p[i].nr = i;
    }
    sort(p.begin(), p.end(), [&](const Pytanie &x, const Pytanie &y) {
        int bx = x.l / B, by = y.l / B;
        if (bx != by) return bx < by;
        return bx % 2 ? x.r > y.r : x.r < y.r;         // co drugi blok w drugą stronę: mniej ruchów
    });

    int l = 1, r = 0, chaos = 0;
    auto zmien = [&](int x, int o) {
        chaos ^= ile[x];
        ile[x] += o;
        chaos ^= ile[x];
    };
    for (auto &z : p) {
        while (l > z.l) zmien(a[--l], 1);
        while (r < z.r) zmien(a[++r], 1);
        while (l < z.l) zmien(a[l++], -1);
        while (r > z.r) zmien(a[r--], -1);
        wynik[z.nr] = chaos;
    }
    for (int x : wynik) cout << x << "\n";
    return 0;
}
