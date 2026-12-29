// Każdą drogą jedziemy dwa razy, więc poddrzewa odwiedzamy w całości, jedno po drugim.
// czas[v] = od wjazdu do v do końca instalacji w całym poddrzewie; dzieci bierzemy malejąco po czas[u] − 2·rozmiar[u].
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> c(n + 1), ojciec(n + 1, 0), rozmiar(n + 1, 1), czas(n + 1, 0), kolejnosc = {1};
    for (int i = 1; i <= n; i++) cin >> c[i];
    vector<vector<int>> g(n + 1);
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    for (int i = 0; i < (int)kolejnosc.size(); i++) {
        int v = kolejnosc[i];
        for (int u : g[v]) if (u != ojciec[v]) ojciec[u] = v, kolejnosc.push_back(u);
    }

    vector<pair<int, int>> dzieci;
    for (int i = n - 1; i >= 0; i--) {
        int v = kolejnosc[i];
        dzieci.clear();
        for (int u : g[v]) if (u != ojciec[v]) {
            dzieci.push_back({czas[u] - 2 * rozmiar[u], u});
            rozmiar[v] += rozmiar[u];
        }
        sort(dzieci.rbegin(), dzieci.rend());
        if (v != 1) czas[v] = c[v];                 // dom 1 instaluje grę dopiero po powrocie
        int t = 1;                                  // chwila wjazdu do kolejnego dziecka
        for (auto [x, u] : dzieci) {
            czas[v] = max(czas[v], t + czas[u]);
            t += 2 * rozmiar[u];
        }
    }
    cout << max(czas[1], 2 * (n - 1) + c[1]) << "\n";
}
