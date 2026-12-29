// W lesie liczba spójnych części = liczba wierzchołków - liczba krawędzi. Ukorzeniamy drzewo i dla każdego miasta
// pamiętamy, ile jego dzieci nie strajkuje, więc każda zmiana kosztuje O(1).
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<vector<int>> g(n + 1);
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }

    vector<int> ojciec(n + 1, 0), dzieci(n + 1, 0);   // dzieci[v] — ile dzieci v nie strajkuje
    vector<int> kolejka = {1};
    for (size_t i = 0; i < kolejka.size(); i++) {
        int v = kolejka[i];
        for (int u : g[v]) {
            if (u == ojciec[v]) continue;
            ojciec[u] = v;
            dzieci[v]++;
            kolejka.push_back(u);
        }
    }

    vector<char> wolne(n + 1, 1);
    wolne[0] = 0;                                     // sztuczny ojciec korzenia
    int czesci = 1, m;
    cin >> m;
    while (m--) {
        int z;
        cin >> z;
        int v = abs(z), zmiana = z > 0 ? -1 : 1;
        // znika (albo wraca) miasto v razem z drogami do niestrajkujących sąsiadów
        czesci += zmiana * (1 - dzieci[v] - wolne[ojciec[v]]);
        dzieci[ojciec[v]] += zmiana;
        wolne[v] = z < 0;
        cout << czesci << "\n";
    }
    return 0;
}
