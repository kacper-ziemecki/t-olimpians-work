// Dla pomiaru dodajemy wierzchołek M: M >= pozostałe punkty odcinka (przedziały bierzemy z drzewa przedziałowego), a punkty x >= M + 1.
// W porządku topologicznym każdy punkt dostaje najmniejszą możliwą głębokość; cykl albo za duża wartość oznacza sprzeczność.
#include <bits/stdc++.h>
using namespace std;

const int N = 1 << 17, V = 2 * N + 200005;    // drzewo ma wierzchołki 1..2N-1, pomiar i to wierzchołek 2N+i
int glebokosc[V], studnia[N], wej[V], pocz[V];

// wierzchołki drzewa przedziałowego, które razem pokrywają [l, r)
template <class F> void pokryj(int l, int r, F f) {
    for (l += N, r += N; l < r; l /= 2, r /= 2) {
        if (l & 1) f(l++);
        if (r & 1) f(--r);
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, s, m;
    cin >> n >> s >> m;
    while (s--) {
        int p, d;
        cin >> p >> d;
        studnia[p - 1] = d;
    }

    struct Przedzial { int l, r, pomiar; };
    vector<Przedzial> pozostale;              // punkty odcinka, w których woda jest płycej
    vector<vector<int>> glebsze(m);           // punkty x z pomiaru
    for (int i = 0; i < m; i++) {
        int l, r, k;
        cin >> l >> r >> k;
        l--;
        while (k--) {
            int x;
            cin >> x;
            x--;
            if (l < x) pozostale.push_back({l, x, i});
            glebsze[i].push_back(x);
            wej[N + x]++;
            l = x + 1;
        }
        if (l < r) pozostale.push_back({l, r, i});
    }

    // krawędzie drzewo -> pomiar w jednej tablicy (najpierw liczymy, ile ich jest, potem wpisujemy)
    for (auto& p : pozostale) pokryj(p.l, p.r, [&](int v) { pocz[v + 1]++; });
    for (int v = 0; v < 2 * N; v++) pocz[v + 1] += pocz[v];
    vector<int> krawedz(pocz[2 * N]), poz(pocz, pocz + 2 * N);
    for (auto& p : pozostale) pokryj(p.l, p.r, [&](int v) {
        krawedz[poz[v]++] = p.pomiar;
        wej[2 * N + p.pomiar]++;
    });
    for (int v = 1; v < N; v++) wej[v] = 2;   // ojciec w drzewie jest nie płytszy niż obaj synowie

    int wszystkie = 2 * N + m;
    vector<int> kolejka;
    for (int v = 1; v < wszystkie; v++) {
        glebokosc[v] = 1;
        if (!wej[v]) kolejka.push_back(v);
    }
    auto idz = [&](int v, int d) {
        glebokosc[v] = max(glebokosc[v], d);
        if (--wej[v] == 0) kolejka.push_back(v);
    };
    bool dobrze = true;
    for (size_t i = 0; i < kolejka.size() && dobrze; i++) {
        int v = kolejka[i];
        if (v >= N && v < 2 * N && studnia[v - N]) {
            if (glebokosc[v] > studnia[v - N]) dobrze = false;
            glebokosc[v] = studnia[v - N];
        }
        if (glebokosc[v] > 1000000000) dobrze = false;
        if (v >= 2 * N) {
            for (int x : glebsze[v - 2 * N]) idz(N + x, glebokosc[v] + 1);
        } else {
            if (v > 1) idz(v / 2, glebokosc[v]);
            for (int j = pocz[v]; j < pocz[v + 1]; j++) idz(2 * N + krawedz[j], glebokosc[v]);
        }
    }

    if (!dobrze || (int)kolejka.size() < wszystkie - 1) {
        cout << "NIE\n";
        return 0;
    }
    cout << "TAK\n";
    for (int i = 0; i < n; i++) cout << glebokosc[N + i] << (i + 1 < n ? ' ' : '\n');
    return 0;
}
