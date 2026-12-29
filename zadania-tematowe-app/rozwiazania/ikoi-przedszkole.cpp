// Każdy z trzech rodzajów danych liczymy inaczej:
//  n ≤ 15 — ile jest podziałów dzieci na j grup bez zaprzyjaźnionych par (dp po maskach), potem j grup dostaje różne wzory;
//  m ≤ 24 — włączenia i wyłączenia po przyjaźniach „złamanych” (oba dzieci mają ten sam wzór);
//  same cykle — cykl długości L ma (k−1)^L + (−1)^L · (k−1) dobrych rozdań, a różnych długości jest mało.
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;
int n, m, z;
vector<pair<int, int>> e;

long long potega(long long a, long long b) {
    long long r = 1;
    for (a %= MOD; b; b >>= 1, a = a * a % MOD) if (b & 1) r = r * a % MOD;
    return r;
}

// ---- n ≤ 15
void maloDzieci() {
    vector<int> sasiad(n, 0);
    for (auto [a, b] : e) sasiad[a] |= 1 << b, sasiad[b] |= 1 << a;
    vector<char> dobra(1 << n, 0);                  // czy w grupie nikt się nie przyjaźni
    dobra[0] = 1;
    for (int s = 1; s < 1 << n; s++) dobra[s] = dobra[s & (s - 1)] && !(sasiad[__builtin_ctz(s)] & s);

    vector<array<long long, 16>> f(1 << n);         // f[s][j] = podziały zbioru s na j dobrych grup
    for (auto &x : f) x.fill(0);
    f[0][0] = 1;
    for (int s = 1; s < 1 << n; s++) {
        int najn = s & -s, reszta = s ^ najn;
        for (int t = reszta;; t = (t - 1) & reszta) {   // grupa najmniejszego dziecka to t | najn
            if (dobra[t | najn]) for (int j = 1; j <= n; j++) f[s][j] += f[reszta ^ t][j - 1];
            if (!t) break;
        }
        for (int j = 1; j <= n; j++) f[s][j] %= MOD;
    }
    while (z--) {
        long long k, x = 1, wynik = 0;
        cin >> k;
        for (int j = 1; j <= n && j <= k; j++) {
            x = x * ((k - j + 1) % MOD) % MOD;
            wynik = (wynik + x * f[(1 << n) - 1][j]) % MOD;
        }
        cout << wynik << "\n";
    }
}

// ---- find-union bez kompresji ścieżek, żeby dało się cofać
vector<int> p;
int znajdz(int x) { while (p[x] >= 0) x = p[x]; return x; }

// ---- m ≤ 24
long long ile[30];                                  // ile[s] = suma znaków wyborów s krawędzi bez cyklu
void wybieraj(int i, int s) {
    if (i == m) { ile[s] += s % 2 ? -1 : 1; return; }
    int a = znajdz(e[i].first), b = znajdz(e[i].second);
    if (a == b) return;                             // wybory z tą krawędzią i bez niej się znoszą
    wybieraj(i + 1, s);
    if (p[a] > p[b]) swap(a, b);
    int stare = p[b];
    p[a] += stare, p[b] = a;
    wybieraj(i + 1, s + 1);
    p[b] = stare, p[a] -= stare;
}
void maloPrzyjazni() {
    p.assign(n, -1);
    wybieraj(0, 0);
    while (z--) {
        long long k, wynik = 0;
        cin >> k;
        int maks = min(m, n - 1);
        long long x = potega(k, n - maks);
        for (int s = maks; s >= 0; s--) {
            wynik = (wynik + (ile[s] % MOD + MOD) % MOD * x) % MOD;
            x = x * (k % MOD) % MOD;
        }
        cout << wynik << "\n";
    }
}

// ---- każde dziecko ma dokładnie dwoje przyjaciół
void cykle() {
    p.assign(n, -1);
    for (auto [a, b] : e) {
        a = znajdz(a), b = znajdz(b);
        if (a == b) continue;
        if (p[a] > p[b]) swap(a, b);
        p[a] += p[b], p[b] = a;
    }
    map<int, int> dlugosci;                         // długość cyklu → ile jest takich cykli
    for (int i = 0; i < n; i++) if (p[i] < 0) dlugosci[-p[i]]++;
    while (z--) {
        long long k, wynik = 1;
        cin >> k;
        for (auto [dl, c] : dlugosci) {
            long long x = potega(k - 1, dl) + (dl % 2 ? MOD - (k - 1) : k - 1);
            wynik = wynik * potega(x, c) % MOD;
        }
        cout << wynik << "\n";
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> m >> z;
    e.resize(m);
    for (auto &[a, b] : e) cin >> a >> b, a--, b--;
    if (n <= 15) maloDzieci();
    else if (m <= 24) maloPrzyjazni();
    else cykle();
}
