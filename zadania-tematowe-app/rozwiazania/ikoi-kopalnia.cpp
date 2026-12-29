// Przesuwamy pas o szerokości s po osi x. Samorodek z pasa na wysokości y liczy się dla działek,
// których dolny bok leży w [y - w, y]: drzewo przedziałowe dodaje tam 1 i pamięta maksimum.
#include <bits/stdc++.h>
using namespace std;

const int R = 1 << 17, PRZES = 40000;                  // przesunięcie, żeby y - w było nieujemne
int mx[2 * R], dod[2 * R];

void dodaj(int v, int l, int r, int a, int b, int x) {
    if (b < l || r < a) return;
    if (a <= l && r <= b) {
        mx[v] += x;
        dod[v] += x;
        return;
    }
    int m = (l + r) / 2;
    dodaj(2 * v, l, m, a, b, x);
    dodaj(2 * v + 1, m + 1, r, a, b, x);
    mx[v] = max(mx[2 * v], mx[2 * v + 1]) + dod[v];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int s, w, n;
    cin >> s >> w >> n;
    vector<pair<int, int>> p(n);
    for (auto &[x, y] : p) cin >> x >> y;
    sort(p.begin(), p.end());

    int wynik = 0, lewy = 0;                           // lewy: pierwszy samorodek w pasie
    for (auto [x, y] : p) {
        y += PRZES;
        dodaj(1, 0, R - 1, y - w, y, 1);
        while (p[lewy].first < x - s) {
            int z = p[lewy++].second + PRZES;
            dodaj(1, 0, R - 1, z - w, z, -1);
        }
        wynik = max(wynik, mx[1]);
    }
    cout << wynik << "\n";
    return 0;
}
