// Strony odwiedzamy w kolejności DFS po trie. Przejście p -> t przez TAB oszczędza 2*lcp - |p| - 1 naciśnięć,
// a dla poddrzewa ważna jest tylko suma oszczędności i głębokość ostatniej strony, więc wystarcza DP po trie.
#include <bits/stdc++.h>
using namespace std;

const int MX = 1000005;
int dziecko[MX][26], glebokosc[MX], strona[MX];
int ostatniA[MX], ostatniB[MX];     // który blok (dziecko albo -1 = strona tego węzła) jest ostatni
long long A[MX];                    // największa oszczędność w poddrzewie
long long B[MX];                    // największa wartość: oszczędność minus głębokość ostatniej strony

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<string> s(n);
    fill(strona, strona + MX, -1);
    int ile = 1;
    for (int i = 0; i < n; i++) {
        cin >> s[i];
        int v = 0;
        for (char c : s[i]) {
            int &u = dziecko[v][c - 'a'];
            if (!u) {
                u = ile++;
                glebokosc[u] = glebokosc[v] + 1;
            }
            v = u;
        }
        strona[v] = i;
    }

    // dziecko ma większy numer niż rodzic, więc idziemy od końca
    for (int v = ile - 1; v >= 0; v--) {
        long long d = glebokosc[v], suma = 0, naj_a = LLONG_MIN, naj_b = LLONG_MIN;
        auto blok = [&](long long a, long long b, int id) {
            long long nieostatni = max(a, b + 2 * d - 1);     // po bloku idzie jeszcze coś z poddrzewa v
            suma += nieostatni;
            if (a - nieostatni > naj_a) naj_a = a - nieostatni, ostatniA[v] = id;
            if (b - nieostatni > naj_b) naj_b = b - nieostatni, ostatniB[v] = id;
        };
        for (int u : dziecko[v]) if (u) blok(A[u], B[u], u);
        if (strona[v] >= 0) blok(0, -d, -1);
        A[v] = suma + naj_a;
        B[v] = suma + naj_b;
    }

    // odtworzenie kolejności: na stosie (węzeł, tryb) jako 2*węzeł + tryb albo strona i jako -i-1
    vector<int> kolejnosc, stos = {0};
    while (!stos.empty()) {
        int x = stos.back();
        stos.pop_back();
        if (x < 0) {
            kolejnosc.push_back(-x - 1);
            continue;
        }
        int v = x / 2, tryb = x % 2, ost = tryb ? ostatniB[v] : ostatniA[v];
        long long d = glebokosc[v];
        stos.push_back(ost == -1 ? -strona[v] - 1 : ost * 2 + tryb);      // zdejmiemy go na końcu
        if (strona[v] >= 0 && ost != -1) stos.push_back(-strona[v] - 1);
        for (int u : dziecko[v])
            if (u && u != ost) stos.push_back(u * 2 + (B[u] + 2 * d - 1 > A[u]));
    }

    string wynik;
    for (int i = 0; i < n; i++) {
        const string &t = s[kolejnosc[i]];
        bool tab = false;
        if (i > 0) {
            const string &p = s[kolejnosc[i - 1]];
            size_t l = 0;
            while (l < p.size() && l < t.size() && p[l] == t[l]) l++;
            if (1 + p.size() - l + t.size() - l < t.size()) {
                tab = true;
                wynik += 'T';
                wynik.append(p.size() - l, 'B');
                wynik.append(t, l, string::npos);
            }
        }
        if (!tab) wynik += t;
        wynik += 'E';
    }
    cout << wynik.size() << "\n" << wynik << "\n";
    return 0;
}
