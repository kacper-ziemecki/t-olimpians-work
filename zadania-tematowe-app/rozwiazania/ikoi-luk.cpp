// Liczbę ekip k szukamy binarnie. brak[v] = ile łuków poniżej v musi już stać, gdy król wjeżdża do v:
// w dniu pobytu w v powstaje k łuków, a rano następnego dnia każde dziecko musi mieć swój łuk i swoje brak[].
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
    vector<int> ojciec(n + 1, 0), kolejnosc = {1};  // kolejność BFS: dzieci zawsze po rodzicu
    for (int i = 0; i < (int)kolejnosc.size(); i++) {
        int v = kolejnosc[i];
        for (int u : g[v]) if (u != ojciec[v]) ojciec[u] = v, kolejnosc.push_back(u);
    }

    auto wystarczy = [&](int k) {
        vector<int> brak(n + 1, 0);
        for (int i = n - 1; i >= 0; i--) {
            int v = kolejnosc[i];
            brak[v] = max(0, brak[v] - k);
            brak[ojciec[v]] += brak[v] + 1;
        }
        return brak[1] == 0;
    };
    int lo = 0, hi = n;
    while (lo < hi) {
        int k = (lo + hi) / 2;
        if (wystarczy(k)) hi = k;
        else lo = k + 1;
    }
    cout << lo << "\n";
}
