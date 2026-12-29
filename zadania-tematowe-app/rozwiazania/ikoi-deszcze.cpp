// Idziemy od ostatniego dnia i dla każdej pory pamiętamy, ile kolejnych dni od dzisiaj można ją obserwować:
// w przedziałach dnia dodajemy 1, a przerwy między nimi zerujemy. Odpowiedź dla dnia to maksimum w drzewie przedziałowym.
#include <bits/stdc++.h>
using namespace std;

vector<int> najw, dod;
vector<char> zer;              // odłożone operacje: najpierw wyzeruj (jeśli zer), potem dodaj dod

void wyzerujWezel(int v) { najw[v] = 0; dod[v] = 0; zer[v] = 1; }
void dodajWezel(int v, int x) { najw[v] += x; dod[v] += x; }

void zmien(int a, int b, bool zeruj, int v, int l, int r) {
    if (b < l || r < a) return;
    if (a <= l && r <= b) {
        if (zeruj) wyzerujWezel(v);
        else dodajWezel(v, 1);
        return;
    }
    for (int c : {2 * v, 2 * v + 1}) {
        if (zer[v]) wyzerujWezel(c);
        if (dod[v]) dodajWezel(c, dod[v]);
    }
    zer[v] = 0;
    dod[v] = 0;
    int s = (l + r) / 2;
    zmien(a, b, zeruj, 2 * v, l, s);
    zmien(a, b, zeruj, 2 * v + 1, s + 1, r);
    najw[v] = max(najw[2 * v], najw[2 * v + 1]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> p(m);
    vector<int> c;                              // końce przedziałów dzielą dobę na odcinki, w których nic się nie zmienia
    for (auto& [d, x, y] : p) {
        cin >> d >> x >> y;
        c.push_back(x);
        c.push_back(y);
    }
    sort(c.begin(), c.end());
    c.erase(unique(c.begin(), c.end()), c.end());
    sort(p.begin(), p.end());

    int K = (int)c.size() - 1;                  // odcinki 0..K-1
    najw.assign(4 * K, 0);
    dod.assign(4 * K, 0);
    zer.assign(4 * K, 0);
    auto nr = [&](int x) { return int(lower_bound(c.begin(), c.end(), x) - c.begin()); };

    vector<int> wynik(n + 1);
    int koniec = m;                             // przedziały późniejszych dni zaczynają się od indeksu koniec
    for (int d = n; d >= 1; d--) {
        int pocz = koniec;
        while (pocz > 0 && p[pocz - 1][0] == d) pocz--;
        int wolne = 0;                          // pierwszy odcinek jeszcze nieobsłużony tego dnia
        for (int i = pocz; i < koniec; i++) {
            int l = nr(p[i][1]), r = nr(p[i][2]) - 1;
            if (wolne < l) zmien(wolne, l - 1, true, 1, 0, K - 1);
            zmien(l, r, false, 1, 0, K - 1);
            wolne = r + 1;
        }
        if (wolne < K) zmien(wolne, K - 1, true, 1, 0, K - 1);
        wynik[d] = najw[1];
        koniec = pocz;
    }
    for (int d = 1; d <= n; d++) cout << wynik[d] << "\n";
    return 0;
}
