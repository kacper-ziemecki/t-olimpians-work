// Zdejmujemy z drzewa liście warstwami. l tras ma 2l końców, a z każdej warstwy da się objąć
// najwyżej min(2l, jej wielkość) stacji i ta granica jest osiągalna.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, l;
    cin >> n >> l;
    // zamiast list sąsiadów: stopień i xor numerów sąsiadów (dla liścia to jego jedyny sąsiad)
    vector<int> stopien(n + 1, 0), sasiad(n + 1, 0), warstwa(n + 1, 0), ile(n + 1, 0);
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        stopien[a]++;
        stopien[b]++;
        sasiad[a] ^= b;
        sasiad[b] ^= a;
    }

    vector<int> kolejka;
    kolejka.reserve(n);
    for (int v = 1; v <= n; v++)
        if (stopien[v] == 1) kolejka.push_back(v);
    for (size_t i = 0; i < kolejka.size(); i++) {
        int v = kolejka[i];
        ile[warstwa[v]]++;
        if (stopien[v] == 0) continue;               // ostatnia stacja
        int u = sasiad[v];
        sasiad[u] ^= v;
        if (--stopien[u] == 1) {
            warstwa[u] = warstwa[v] + 1;
            kolejka.push_back(u);
        }
    }

    long long wynik = 0;
    for (int w = 0; w < n; w++) wynik += min(2LL * l, (long long)ile[w]);
    cout << wynik << "\n";
    return 0;
}
