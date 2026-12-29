// Skrzyżowanie jest dobre dokładnie wtedy, gdy (nie patrząc na kierunki) dochodzi do niego ulica, która nie jest mostem.
// Nowa ulica x–y zamyka cykl ze ścieżką x–y w drzewie DFS, więc dobre stają się wszystkie skrzyżowania tej ścieżki.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<int> a(m), b(m), od(n + 2, 0);
    for (int i = 0; i < m; i++) {
        cin >> a[i] >> b[i];
        od[a[i]]++;
        od[b[i]]++;
    }
    // sąsiedzi v (z numerami ulic) leżą w tablicach na pozycjach od[v] .. od[v+1]-1
    for (int v = 1; v <= n + 1; v++) od[v] += od[v - 1];
    vector<int> sasiad(2 * m), ulica(2 * m);
    for (int i = 0; i < m; i++) {
        int p = --od[a[i]];
        sasiad[p] = b[i], ulica[p] = i;
        p = --od[b[i]];
        sasiad[p] = a[i], ulica[p] = i;
    }

    // DFS bez rekurencji: low[v] < wej[v] oznacza, że ulica do ojca nie jest mostem
    vector<int> it(od), ojciec(n + 1, 0), doOjca(n + 1, -1), wej(n + 1, 0), low(n + 1, 0), gl(n + 1, 0), kolejnosc;
    vector<char> zly(n + 1, 1);
    zly[0] = 0;
    int v = 1;
    wej[1] = low[1] = 1;
    kolejnosc.push_back(1);
    while (v) {
        if (it[v] == od[v + 1]) {
            int p = ojciec[v];
            if (p) {
                low[p] = min(low[p], low[v]);
                if (low[v] < wej[v]) zly[v] = zly[p] = 0;
            }
            v = p;
            continue;
        }
        int u = sasiad[it[v]], e = ulica[it[v]];
        it[v]++;
        if (e == doOjca[v]) continue;
        if (!wej[u]) {
            ojciec[u] = v;
            doOjca[u] = e;
            gl[u] = gl[v] + 1;
            kolejnosc.push_back(u);
            wej[u] = low[u] = kolejnosc.size();
            v = u;
        } else {
            low[v] = min(low[v], wej[u]);
            zly[v] = zly[u] = 0;                 // ulica spoza drzewa DFS, także pętla
        }
    }

    // rozkład na ścieżki ciężkie do LCA; suma[v] — ile złych skrzyżowań na drodze od korzenia do v
    vector<int> roz(n + 1, 1), ciezkie(n + 1, 0), szczyt(n + 1), suma(n + 1, 0);
    for (int i = n - 1; i > 0; i--) {
        int x = kolejnosc[i], p = ojciec[x];
        roz[p] += roz[x];
        if (!ciezkie[p] || roz[x] > roz[ciezkie[p]]) ciezkie[p] = x;
    }
    int dobre = 0;
    for (int x : kolejnosc) {
        szczyt[x] = (x != 1 && ciezkie[ojciec[x]] == x) ? szczyt[ojciec[x]] : x;
        suma[x] = suma[ojciec[x]] + zly[x];
        dobre += !zly[x];
    }
    auto lca = [&](int x, int y) {
        while (szczyt[x] != szczyt[y]) {
            if (gl[szczyt[x]] < gl[szczyt[y]]) swap(x, y);
            x = ojciec[szczyt[x]];
        }
        return gl[x] < gl[y] ? x : y;
    };

    cout << dobre << "\n";
    int q;
    cin >> q;
    while (q--) {
        int x, y;
        cin >> x >> y;
        int l = lca(x, y);
        cout << dobre + suma[x] + suma[y] - 2 * suma[l] + zly[l] << "\n";
    }
    return 0;
}
