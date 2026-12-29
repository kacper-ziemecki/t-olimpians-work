// Dla zbioru wierzchołków wystarczy pamiętać dwa najdalsze (u, v): z każdego miejsca najdalej jest do jednego z nich.
// Najlepszy punkt spotkania leży na ścieżce u–v tuż przed albo tuż za jej środkiem; znajdujemy go skokami w górę.
#include <bits/stdc++.h>
using namespace std;

const int LOG = 18, N = 200001;
int gora[LOG][N], gl[N];
long long od[N];                       // odległość od wierzchołka 1
vector<pair<int, int>> g[N];

int lca(int a, int b) {
    if (gl[a] < gl[b]) swap(a, b);
    for (int j = LOG - 1; j >= 0; j--)
        if (gl[a] - (1 << j) >= gl[b]) a = gora[j][a];
    if (a == b) return a;
    for (int j = LOG - 1; j >= 0; j--)
        if (gora[j][a] != gora[j][b]) a = gora[j][a], b = gora[j][b];
    return gora[0][a];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    for (int i = 1; i < n; i++) {
        int a, b, t;
        cin >> a >> b >> t;
        g[a].push_back({b, t});
        g[b].push_back({a, t});
    }

    gora[0][1] = 1;
    vector<int> kolejka = {1};
    for (size_t i = 0; i < kolejka.size(); i++) {
        int v = kolejka[i];
        for (auto [u, t] : g[v]) {
            if (u == gora[0][v]) continue;
            gora[0][u] = v;
            gl[u] = gl[v] + 1;
            od[u] = od[v] + t;
            kolejka.push_back(u);
        }
    }
    for (int j = 1; j < LOG; j++)
        for (int v = 1; v <= n; v++) gora[j][v] = gora[j - 1][gora[j - 1][v]];

    auto odl = [&](int a, int b) { return od[a] + od[b] - 2 * od[lca(a, b)]; };

    int u = 1, v = 1;
    long long D = 0, wynik = 0;        // D = odległość u–v
    while (q--) {
        int p;
        cin >> p;
        long long a = odl(p, u), b = odl(p, v);
        if (max(a, b) > D) {
            if (a > b) v = p, D = a;
            else u = p, D = b;
            // środek ścieżki leży po stronie wierzchołka bardziej oddalonego od korzenia
            int x = od[u] > od[v] ? u : v, y = x;
            for (int j = LOG - 1; j >= 0; j--)
                if (2 * (od[x] - od[gora[j][y]]) <= D) y = gora[j][y];
            // y — ostatni wierzchołek przed połową drogi, następny jest już za nią
            wynik = min(D - (od[x] - od[y]), od[x] - od[gora[0][y]]);
        }
        cout << wynik << "\n";
    }
    return 0;
}
