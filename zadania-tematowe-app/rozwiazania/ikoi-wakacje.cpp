// W dni pisania Bajtazar stoi w pewnym „centrum” u i może zwiedzić wszystkich sąsiadów u. Do następnego centrum
// przechodzi przez wspólnego sąsiada (łącznik), więc centra leżą co drugi wierzchołek na jednej ścieżce.
// Wynik ścieżki = suma S(centrum) − suma w(łącznik), gdzie S(u) = suma wag sąsiadów u. Najlepszą ścieżkę
// znajdujemy jak średnicę drzewa, a potem odtwarzamy z niej kolejne dni.
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> w(n + 1);
    for (int i = 1; i <= n; i++) cin >> w[i];
    if (n == 1) {
        cout << w[1] << "\n1\n1\n";
        return 0;
    }

    // sąsiedzi v to sas[pocz[v]] .. sas[pocz[v + 1] − 1]
    vector<int> pocz(n + 2, 0), sas(2 * n - 2), ea(n - 1), eb(n - 1);
    for (int i = 0; i < n - 1; i++) {
        cin >> ea[i] >> eb[i];
        pocz[ea[i] + 1]++, pocz[eb[i] + 1]++;
    }
    for (int i = 1; i <= n + 1; i++) pocz[i] += pocz[i - 1];
    vector<int> wolne(pocz.begin(), pocz.end() - 1);
    for (int i = 0; i < n - 1; i++) sas[wolne[ea[i]]++] = eb[i], sas[wolne[eb[i]]++] = ea[i];

    vector<int> kolejnosc = {1}, ojciec(n + 1, 0);
    kolejnosc.reserve(n);
    for (int i = 0; i < (int)kolejnosc.size(); i++) {
        int v = kolejnosc[i];
        for (int j = pocz[v]; j < pocz[v + 1]; j++)
            if (sas[j] != ojciec[v]) ojciec[sas[j]] = v, kolejnosc.push_back(sas[j]);
    }

    // f[u]: najlepsza ścieżka w dół zaczynająca się w centrum u, dalej[u]: jej pierwszy łącznik (0 = koniec)
    // s1[v], s2[v]: dwaj synowie v o największym f
    vector<ll> f(n + 1), S(n + 1, 0);
    vector<int> dalej(n + 1, 0), s1(n + 1, 0), s2(n + 1, 0);
    ll wynik = -1;
    int szczyt = 0, lewe = 0, prawe = 0;            // najwyższy wierzchołek ścieżki i pierwsze wierzchołki ramion
    bool szczytCentrum = true;
    for (int i = n - 1; i >= 0; i--) {
        int u = kolejnosc[i], a = 0, b = 0;
        ll x1 = 0, x2 = 0;                          // dwa najlepsze ramiona centrum u
        for (int j = pocz[u]; j < pocz[u + 1]; j++) {
            int v = sas[j];
            S[u] += w[v];
            if (v == ojciec[u]) continue;
            if (s1[v]) {
                ll x = f[s1[v]] - w[v];
                if (x > x1) x2 = x1, b = a, x1 = x, a = v;
                else if (x > x2) x2 = x, b = v;
            }
            if (!s1[u] || f[v] > f[s1[u]]) s2[u] = s1[u], s1[u] = v;
            else if (!s2[u] || f[v] > f[s2[u]]) s2[u] = v;
        }
        f[u] = S[u] + x1;
        dalej[u] = a;
        if (S[u] + x1 + x2 > wynik) wynik = S[u] + x1 + x2, szczyt = u, lewe = a, prawe = b, szczytCentrum = true;
        if (s2[u] && f[s1[u]] + f[s2[u]] - w[u] > wynik)
            wynik = f[s1[u]] + f[s2[u]] - w[u], szczyt = u, lewe = s1[u], prawe = s2[u], szczytCentrum = false;
    }

    // ścieżka: centra na pozycjach parzystych, łączniki na nieparzystych
    auto wDol = [&](int u) {
        vector<int> r = {u};
        while (dalej[u]) r.push_back(dalej[u]), u = s1[dalej[u]], r.push_back(u);
        return r;
    };
    vector<int> sc;
    if (szczytCentrum) {
        if (lewe) sc = wDol(s1[lewe]), reverse(sc.begin(), sc.end()), sc.push_back(lewe);
        sc.push_back(szczyt);
        if (prawe) { sc.push_back(prawe); for (int x : wDol(s1[prawe])) sc.push_back(x); }
    } else {
        sc = wDol(lewe);
        reverse(sc.begin(), sc.end());
        sc.push_back(szczyt);
        for (int x : wDol(prawe)) sc.push_back(x);
    }

    vector<int> dni;
    for (size_t i = 0; i < sc.size(); i += 2) {
        int u = sc[i], poprz = i ? sc[i - 1] : 0, nast = i + 1 < sc.size() ? sc[i + 1] : 0;
        auto zwiedz = [&](int v) { if (!dni.empty()) dni.push_back(u); dni.push_back(v); };
        for (int j = pocz[u]; j < pocz[u + 1]; j++) if (sas[j] != poprz && sas[j] != nast) zwiedz(sas[j]);
        if (nast) zwiedz(nast);                     // łącznik na końcu, bo prowadzi do następnego centrum
    }
    cout << wynik << "\n" << (dni.size() + 1) / 2 << "\n";
    for (size_t i = 0; i < dni.size(); i++) cout << dni[i] << (i + 1 < dni.size() ? ' ' : '\n');
}
