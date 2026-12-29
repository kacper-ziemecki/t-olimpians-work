// Dodajemy drogi od najtańszej (Kruskal). Spójna pamięta bilans: ciężarówki minus wolne cele.
// Gdy droga łączy spójne o bilansach różnych znaków, parujemy min(|a|, |b|) ciężarówek za jej koszt.
#include <bits/stdc++.h>
using namespace std;

vector<int> rodzic, bilans;

int korzen(int x) {
    while (rodzic[x] != x) x = rodzic[x] = rodzic[rodzic[x]];
    return x;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, k;
    cin >> n >> m;
    vector<array<int, 3>> drogi(m);                    // {koszt, u, v}
    for (auto &[c, u, v] : drogi) cin >> u >> v >> c;
    sort(drogi.begin(), drogi.end());

    rodzic.resize(n + 1);
    iota(rodzic.begin(), rodzic.end(), 0);
    bilans.assign(n + 1, 0);
    cin >> k;
    for (int i = 0; i < 2 * k; i++) {
        int x;
        cin >> x;
        bilans[x] += (i < k ? 1 : -1);
    }

    long long wynik = 0;
    for (auto [c, u, v] : drogi) {
        u = korzen(u);
        v = korzen(v);
        if (u == v) continue;
        if ((bilans[u] > 0) != (bilans[v] > 0))
            wynik += (long long)min(abs(bilans[u]), abs(bilans[v])) * c;
        rodzic[u] = v;
        bilans[v] += bilans[u];
    }
    cout << wynik << "\n";
    return 0;
}
