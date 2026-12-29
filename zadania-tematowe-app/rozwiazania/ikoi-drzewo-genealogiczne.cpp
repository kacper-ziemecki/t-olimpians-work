// Nazwisko i zapisy przodków to dwa pełne drzewa binarne; szukamy, czy są takie same z dokładnością do zamiany dzieci.
// Hasz węzła zależy od haszy dzieci, ale nie od ich kolejności, a zmiana litery poprawia tylko n węzłów na drodze do korzenia.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;

ull mieszaj(ull x) {
    x += 0x9E3779B97F4A7C15ULL;
    x = (x ^ (x >> 30)) * 0xBF58476D1CE4E5B9ULL;
    x = (x ^ (x >> 27)) * 0x94D049BB133111EBULL;
    return x ^ (x >> 31);
}
ull para(ull a, ull b) {
    if (a > b) swap(a, b);
    return mieszaj(a ^ mieszaj(b + 12345));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    int N = 1 << n;
    vector<ull> h[2];                      // 0: nazwisko, 1: przodkowie
    for (auto& t : h) {
        string s;
        cin >> s;
        t.resize(2 * N);
        for (int i = 0; i < N; i++) t[N + i] = mieszaj(s[i]);
        for (int i = N - 1; i >= 1; i--) t[i] = para(t[2 * i], t[2 * i + 1]);
    }

    string wy;
    auto odpowiedz = [&]() { wy += h[0][1] == h[1][1] ? "TAK\n" : "NIE\n"; };
    odpowiedz();
    while (q--) {
        int t, k;
        char b;
        cin >> t >> k >> b;
        vector<ull>& d = h[t - 1];
        int i = N + k - 1;
        d[i] = mieszaj(b);
        for (i /= 2; i >= 1; i /= 2) d[i] = para(d[2 * i], d[2 * i + 1]);
        odpowiedz();
    }
    cout << wy;
    return 0;
}
