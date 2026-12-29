// Drzewo przedziałowe po ciągu p: w węźle dwa najdalsze wierzchołki fragmentu. Po złączeniu fragmentów najdalsza para
// jest wśród ich czterech końców. Punkt spotkania to wierzchołek najbliżej środka tej ścieżki (skoki w górę).
#include <bits/stdc++.h>
using namespace std;

const int LOG = 17, N = 100001;
int gora[LOG][N], gl[N], wej[N], naj[LOG][N];
long long od[N];                              // odległość od korzenia
vector<pair<int, int>> g[N];

struct Para {
    int u = 0, v = 0;                         // u == 0 — pusty fragment
    long long d = 0;
};

// LCA w O(1): w kolejności wejścia szukamy najpłytszego wierzchołka, naj trzyma jego ojca
int plytszy(int a, int b) { return gl[a] < gl[b] ? a : b; }
int lca(int a, int b) {
    if (a == b) return a;
    int l = wej[a], r = wej[b];
    if (l > r) swap(l, r);
    l++;
    int j = __lg(r - l + 1);
    return plytszy(naj[j][l], naj[j][r - (1 << j) + 1]);
}
long long odl(int a, int b) { return od[a] + od[b] - 2 * od[lca(a, b)]; }

Para polacz(const Para& a, const Para& b) {
    if (!a.u) return b;
    if (!b.u) return a;
    Para w = a.d >= b.d ? a : b;
    for (int x : {a.u, a.v})
        for (int y : {b.u, b.v}) {
            long long d = odl(x, y);
            if (d > w.d) w = {x, y, d};
        }
    return w;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, q;
    cin >> n >> m >> q;
    for (int i = 1; i < n; i++) {
        int a, b, t;
        cin >> a >> b >> t;
        g[a].push_back({b, t});
        g[b].push_back({a, t});
    }

    gora[0][1] = 1;
    vector<int> stos = {1};
    int czas = 0;
    while (!stos.empty()) {
        int v = stos.back();
        stos.pop_back();
        wej[v] = czas;
        naj[0][czas++] = gora[0][v];
        for (auto [u, t] : g[v]) {
            if (u == gora[0][v]) continue;
            gora[0][u] = v;
            gl[u] = gl[v] + 1;
            od[u] = od[v] + t;
            stos.push_back(u);
        }
    }
    for (int j = 1; j < LOG; j++) {
        for (int v = 1; v <= n; v++) gora[j][v] = gora[j - 1][gora[j - 1][v]];
        for (int i = 0; i + (1 << j) <= n; i++) naj[j][i] = plytszy(naj[j - 1][i], naj[j - 1][i + (1 << (j - 1))]);
    }

    int R = 1;
    while (R < m) R *= 2;
    vector<Para> t(2 * R);
    for (int i = 0; i < m; i++) {
        int p;
        cin >> p;
        t[R + i] = {p, p, 0};
    }
    for (int v = R - 1; v >= 1; v--) t[v] = polacz(t[2 * v], t[2 * v + 1]);

    while (q--) {
        int l, r;
        cin >> l >> r;
        if (l > r) swap(l, r);
        Para w;
        for (int a = R + l - 1, b = R + r; a < b; a /= 2, b /= 2) {
            if (a & 1) w = polacz(w, t[a++]);
            if (b & 1) w = polacz(w, t[--b]);
        }
        // środek ścieżki leży po stronie końca bardziej oddalonego od korzenia
        int x = od[w.u] > od[w.v] ? w.u : w.v, y = x;
        for (int j = LOG - 1; j >= 0; j--)
            if (2 * (od[x] - od[gora[j][y]]) <= w.d) y = gora[j][y];
        // y — ostatni wierzchołek przed połową drogi, następny jest już za nią
        cout << (w.d ? min(w.d - (od[x] - od[y]), od[x] - od[gora[0][y]]) : 0) << "\n";
    }
    return 0;
}
