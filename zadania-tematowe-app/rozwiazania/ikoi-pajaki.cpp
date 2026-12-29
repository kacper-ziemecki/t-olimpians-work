// BFS po dwóch rodzajach wierzchołków: pająkach i liczbach pierwszych. Pająk sąsiaduje z dzielnikami pierwszymi
// swojej liczby nóg, więc krawędzi jest mało, a przyjaciele są w odległości 2.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int M = 300000;
    int n, s, t;
    cin >> n;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    cin >> s >> t;

    vector<int> dzielnik(M + 1, 0);        // najmniejszy dzielnik pierwszy
    for (int p = 2; p <= M; p++)
        if (!dzielnik[p])
            for (int j = p; j <= M; j += p) if (!dzielnik[j]) dzielnik[j] = p;

    // wierzchołki 1..n to pająki, n + p to liczba pierwsza p
    vector<vector<int>> g(n + M + 1);
    for (int i = 1; i <= n; i++)
        for (int x = a[i]; x > 1;) {
            int p = dzielnik[x];
            g[i].push_back(n + p);
            g[n + p].push_back(i);
            while (x % p == 0) x /= p;
        }

    vector<int> skad(n + M + 1, 0);
    vector<int> kolejka = {t};             // idziemy od adresata, więc trasa odtworzy się od razu we właściwą stronę
    skad[t] = -1;
    for (size_t i = 0; i < kolejka.size() && !skad[s]; i++)
        for (int u : g[kolejka[i]])
            if (!skad[u]) skad[u] = kolejka[i], kolejka.push_back(u);

    if (!skad[s]) {
        cout << -1 << "\n";
        return 0;
    }
    vector<int> trasa;
    for (int v = s; v != -1; v = skad[v]) if (v <= n) trasa.push_back(v);
    cout << trasa.size() << "\n";
    for (int v : trasa) cout << v << " ";
    cout << "\n";
    return 0;
}
