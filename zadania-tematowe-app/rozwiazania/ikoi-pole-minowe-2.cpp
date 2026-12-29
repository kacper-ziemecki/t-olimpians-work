// Pasek szerokości 2: w bloku 2×2 pole lewe dolne ma L dróg, prawe górne G, a prawe dolne L + G.
// Przedłużenie paska w prawo daje (L + G, G), a w dół (L, L + G), czyli algorytm Euklidesa puszczony od tyłu.
// Szukamy więc podziału k = L + G (najlepiej w złotej proporcji), dla którego Euklides ma mało kroków.
#include <bits/stdc++.h>
using namespace std;

int main() {
    long long k;
    cin >> k;
    if (k == 0) { cout << "2\n.#\n#.\n"; return 0; }
    if (k == 1) { cout << "1\n.\n"; return 0; }

    string ruchy;                                   // od końca paska do początku
    // true, gdy L i G są względnie pierwsze, a pasek zmieści się na planszy
    auto sprawdz = [&](long long L, long long G) {
        ruchy.clear();
        long long wPrawo = 0, wDol = 0;
        while (L != G) {
            long long ile;
            char ruch;
            if (L > G) ile = (L - 1) / G, L -= ile * G, wPrawo += ile, ruch = 'P';
            else ile = (G - 1) / L, G -= ile * L, wDol += ile, ruch = 'D';
            if (max(wPrawo, wDol) > 98) return false;
            ruchy += string(ile, ruch);
        }
        return L == 1;
    };
    long long srodek = (long long)(k * 0.6180339887498948482L);
    for (long long d = 0;; d++) {
        long long a = srodek - d, b = srodek + d;
        if (a >= 1 && sprawdz(a, k - a)) break;
        if (b >= 1 && b < k && sprawdz(b, k - b)) break;
    }
    reverse(ruchy.begin(), ruchy.end());

    vector<string> plansza(100, string(100, '#'));
    int w = 0, c = 0;                               // lewy górny róg ostatniego bloku 2×2
    plansza[0][0] = plansza[0][1] = plansza[1][0] = plansza[1][1] = '.';
    for (char ruch : ruchy) {
        if (ruch == 'P') c++;
        else w++;
        plansza[w][c + 1] = plansza[w + 1][c] = plansza[w + 1][c + 1] = '.';
    }
    int n = max(w, c) + 2;
    for (int i = c + 1; i < n; i++) if (w + 1 == n - 1) plansza[w + 1][i] = '.';   // korytarz do rogu
    for (int i = w + 1; i < n; i++) if (c + 1 == n - 1) plansza[i][c + 1] = '.';

    cout << n << "\n";
    for (int i = 0; i < n; i++) cout << plansza[i].substr(0, n) << "\n";
}
