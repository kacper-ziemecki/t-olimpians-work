// Krasnal 1 dostaje najniższą czapkę, a 2 najwyższą. Gdy połowa przyjaciół krasnala ma już czapki,
// on musi dostać swoją przed pozostałymi, więc wybór jest wymuszony (kolejka jak w BFS). Na końcu sprawdzamy wynik.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }

    vector<int> kolejka = {1}, gotowi(n + 1, 0), czapka(n + 1, 0);
    for (int v = 3; v <= n; v++) if (g[v].empty()) kolejka.push_back(v);
    for (size_t i = 0; i < kolejka.size(); i++) {
        int v = kolejka[i];
        czapka[v] = i + 1;
        for (int u : g[v]) {
            gotowi[u]++;
            if (u > 2 && 2 * gotowi[u] == (int)g[u].size()) kolejka.push_back(u);
        }
    }
    czapka[2] = n;

    bool dobrze = (int)kolejka.size() == n - 1;
    for (int v = 3; v <= n && dobrze; v++) {
        int nizsi = 0;
        for (int u : g[v]) nizsi += czapka[u] < czapka[v];
        dobrze = 2 * nizsi == (int)g[v].size();
    }

    if (!dobrze) {
        cout << "NIE\n";
        return 0;
    }
    cout << "TAK\n";
    for (int v = 1; v <= n; v++) cout << czapka[v] << (v < n ? ' ' : '\n');
    return 0;
}
