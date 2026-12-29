// Algorytm Mo z licznikami: ile[c] = liczba gangów mających dokładnie c osób na przedziale.
// Zmiana trwa O(1), a sumę ile[1..k] zbieramy z bloków w O(pierwiastek z n).
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    struct Pytanie { int l, r, k, nr; };
    vector<Pytanie> p(q);
    for (int i = 0; i < q; i++) {
        cin >> p[i].l >> p[i].r >> p[i].k;
        p[i].nr = i;
    }
    const int M = max(1, int(n / sqrt(q)));
    sort(p.begin(), p.end(), [&](const Pytanie &x, const Pytanie &y) {
        int bx = x.l / M, by = y.l / M;
        if (bx != by) return bx < by;
        return bx % 2 ? x.r > y.r : x.r < y.r;
    });

    const int B = 512;
    vector<int> osoby(n + 1, 0), ile(n + 2, 0), blok(n / B + 2, 0), wynik(q);
    auto zmien = [&](int g, int o) {
        int c = osoby[g];
        ile[c]--, blok[c / B]--;
        c = osoby[g] = c + o;
        ile[c]++, blok[c / B]++;
    };
    // gangi z zerem osób też siedzą w ile[0] i blok[0], więc na końcu je odejmujemy
    ile[0] = blok[0] = n;

    int l = 1, r = 0;
    for (auto &z : p) {
        while (l > z.l) zmien(a[--l], 1);
        while (r < z.r) zmien(a[++r], 1);
        while (l < z.l) zmien(a[l++], -1);
        while (r > z.r) zmien(a[r--], -1);
        int s = -ile[0], b = (z.k + 1) / B;
        for (int j = 0; j < b; j++) s += blok[j];
        for (int c = b * B; c <= z.k; c++) s += ile[c];
        wynik[z.nr] = s;
    }
    for (int x : wynik) cout << x << "\n";
    return 0;
}
