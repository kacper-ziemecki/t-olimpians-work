// Końcowe odczyty bierzemy od najmniejszego i każdemu dajemy najdroższy licznik, przy którym reszta nadal da się przypisać.
// Które liczniki wolno wziąć, wynika z cofania się po miesiącach: odczyt schodzi do największego wolnego odczytu, który nie jest od niego większy.
#include <bits/stdc++.h>
using namespace std;

int n, m;

// DSU: znajdz(x) = największy wolny numer <= x (0 = brak)
struct Wolne {
    vector<int> p;
    void start(int k) { p.resize(k + 1); iota(p.begin(), p.end(), 0); }
    int znajdz(int x) {
        while (p[x] != x) p[x] = p[p[x]], x = p[x];
        return x;
    }
    void zajmij(int x) { p[x] = x - 1; }
};

// luz[r] = ile jeszcze liczników o pozycji > r można dobrać; dodawanie na przedziale, pierwsze zero od pozycji e
struct Luz {
    int R = 1;
    vector<int> mn, d;
    void start(int k) { while (R < k + 1) R *= 2; mn.assign(2 * R, 0); d.assign(2 * R, 0); }
    void dodaj(int l, int r, int x, int w, int a, int b) {
        if (l > r || r < a || b < l) return;
        if (l <= a && b <= r) { mn[w] += x; d[w] += x; return; }
        int s = (a + b) / 2;
        dodaj(l, r, x, 2 * w, a, s);
        dodaj(l, r, x, 2 * w + 1, s + 1, b);
        mn[w] = min(mn[2 * w], mn[2 * w + 1]) + d[w];
    }
    // szuka pozycji >= e o wartości równej -dod (dod: suma dodań z góry)
    int zero(int e, int dod, int w, int a, int b) {
        if (b < e || mn[w] + dod > 0) return -1;
        if (a == b) return a;
        int s = (a + b) / 2;
        int x = zero(e, dod + d[w], 2 * w, a, s);
        return x != -1 ? x : zero(e, dod + d[w], 2 * w + 1, s + 1, b);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> m;
    vector<pair<long long, long long>> licz(n);          // (stan początkowy, cena)
    for (auto& x : licz) cin >> x.second;
    for (auto& x : licz) cin >> x.first;
    sort(licz.begin(), licz.end());

    vector<vector<int>> a(m + 1, vector<int>(n + 1, -1));
    for (int i = 1; i <= n; i++) a[0][i] = (int)licz[i - 1].first;
    for (int t = 1; t <= m; t++) {
        for (int i = 1; i <= n; i++) cin >> a[t][i];
        sort(a[t].begin() + 1, a[t].end());
        for (int i = 1; i <= n; i++)
            if (a[t][i] < a[t - 1][i]) {
                cout << "NIE\n";
                return 0;
            }
    }

    // poz[t][i] = ile odczytów z miesiąca t-1 nie przekracza a[t][i]
    vector<vector<int>> poz(m + 1, vector<int>(n + 1, 0));
    vector<Wolne> wolne(m + 1);
    for (int t = 1; t <= m; t++) {
        wolne[t - 1].start(n);
        for (int i = 1, j = 0; i <= n; i++) {
            while (j < n && a[t - 1][j + 1] <= a[t][i]) j++;
            poz[t][i] = j;
        }
    }

    // najdroższy nieużyty licznik na pozycjach 1..r
    int R = 1;
    while (R < n + 1) R *= 2;
    vector<pair<long long, int>> naj(2 * R, {-1, 0});
    for (int i = 1; i <= n; i++) naj[R + i] = {licz[i - 1].second, i};
    for (int w = R - 1; w >= 1; w--) naj[w] = max(naj[2 * w], naj[2 * w + 1]);
    auto najdrozszy = [&](int r) {
        pair<long long, int> w = {-1, 0};
        for (int l = R + 1, p = R + r + 1; l < p; l /= 2, p /= 2) {
            if (l & 1) w = max(w, naj[l++]);
            if (p & 1) w = max(w, naj[--p]);
        }
        return w.second;
    };

    Luz luz;
    luz.start(n);
    long long wynik = 0;
    for (int j = 1; j <= n; j++) {
        int x = j;
        for (int t = m; t >= 1; t--) {
            x = wolne[t - 1].znajdz(poz[t][x]);
            wolne[t - 1].zajmij(x);
        }
        int r = luz.zero(x, 0, 1, 0, luz.R - 1);
        int i = najdrozszy(min(r, n));
        luz.dodaj(0, x - 1, 1, 1, 0, luz.R - 1);
        luz.dodaj(0, i - 1, -1, 1, 0, luz.R - 1);
        wynik += licz[i - 1].second * (a[m][j] - licz[i - 1].first);
        naj[R + i] = {-1, 0};
        for (int w = (R + i) / 2; w >= 1; w /= 2) naj[w] = max(naj[2 * w], naj[2 * w + 1]);
    }
    cout << wynik << "\n";
    return 0;
}
