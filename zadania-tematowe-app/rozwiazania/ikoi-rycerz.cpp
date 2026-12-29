// Grupa miast o największej średniej populacji powinna być podbita zaraz po swoim poprzedniku,
// więc sklejamy ją z grupą, w której jest poprzednik. Grupy trzymamy w kolejce priorytetowej i w DSU.
#include <bits/stdc++.h>
using namespace std;

struct Grupa {
    long long suma;
    int ile, v;
    bool operator<(const Grupa& g) const { return suma * g.ile < g.suma * ile; }    // porównanie średnich
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, d;
    cin >> n >> d;
    vector<long long> suma(n + 1);
    for (int i = 1; i <= n; i++) cin >> suma[i];
    vector<vector<int>> g(n + 1);
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }

    vector<int> ojciec(n + 1, 0), kolejka = {d};
    for (size_t i = 0; i < kolejka.size(); i++) {
        int v = kolejka[i];
        for (int u : g[v])
            if (u != ojciec[v]) ojciec[u] = v, kolejka.push_back(u);
    }

    vector<int> ile(n + 1, 1), rep(n + 1);
    iota(rep.begin(), rep.end(), 0);
    auto znajdz = [&](int x) {
        while (rep[x] != x) x = rep[x] = rep[rep[x]];
        return x;
    };
    suma[d] = 0;                          // stolicy nie trzeba podbijać
    ile[d] = 0;

    // koszt = suma p_i * i; zysk = C * (suma p_i) - koszt
    long long razem = 0, koszt = 0;
    priority_queue<Grupa> pq;
    for (int v = 1; v <= n; v++) {
        if (v == d) continue;
        razem += suma[v];
        koszt += suma[v];                 // na początku każde miasto jest pierwsze w swojej grupie
        pq.push({suma[v], 1, v});
    }
    while (!pq.empty()) {
        Grupa x = pq.top();
        pq.pop();
        int v = x.v;
        if (rep[v] != v || ile[v] != x.ile) continue;       // nieaktualny wpis
        int u = znajdz(ojciec[v]);
        koszt += suma[v] * ile[u];        // cała grupa przesuwa się o rozmiar grupy przed nią
        suma[u] += suma[v];
        ile[u] += ile[v];
        rep[v] = u;
        if (u != d) pq.push({suma[u], ile[u], u});
    }
    cout << (n - 1) * razem - koszt << "\n";
    return 0;
}
