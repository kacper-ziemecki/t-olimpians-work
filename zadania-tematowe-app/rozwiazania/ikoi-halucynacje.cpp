// Tablica różnic: dodanie na przedziale zmienia tylko dwa jej miejsca, więc trwa O(1). Dla bloków
// trzymamy sumę różnic D[i] i sumę i * D[i], dzięki czemu sumę prefiksu liczymy w O(pierwiastek z n).
#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long ull;                        // liczby ujemne wychodzą poprawnie modulo 2^64

int wczytaj() {
    static char buf[1 << 16];
    static size_t p = 0, k = 0;
    auto znak = [&]() -> int {
        if (p == k) {
            k = fread(buf, 1, sizeof buf, stdin);
            p = 0;
            if (k == 0) return -1;
        }
        return buf[p++];
    };
    int c = znak(), x = 0;
    while (c != '-' && (c < '0' || c > '9')) c = znak();
    bool minus = (c == '-');
    if (minus) c = znak();
    while (c >= '0' && c <= '9') x = x * 10 + c - '0', c = znak();
    return minus ? -x : x;
}

const int B = 512, N = 200002;
ull D[N], blokD[N / B + 1], blokID[N / B + 1];

void zmien(int i, ull x) {
    D[i] += x;
    blokD[i / B] += x;
    blokID[i / B] += x * i;
}

// a[1] + ... + a[x] = suma D[i] * (x + 1 - i) po i <= x
ull prefiks(int x) {
    ull s = 0, si = 0;
    int b = (x + 1) / B;                               // pełne bloki 0..b-1
    for (int j = 0; j < b; j++) s += blokD[j], si += blokID[j];
    for (int i = b * B; i <= x; i++) s += D[i], si += D[i] * i;
    return s * (x + 1) - si;
}

int main() {
    int n = wczytaj(), q = wczytaj();
    int poprzedni = 0;
    for (int i = 1; i <= n; i++) {
        int a = wczytaj();
        zmien(i, (ull)a - poprzedni);
        poprzedni = a;
    }
    string wynik;
    while (q--) {
        int v = wczytaj(), a = wczytaj(), b = wczytaj();
        if (v == -1) {
            wynik += to_string(prefiks(b) - prefiks(a - 1)) + "\n";
        } else {
            zmien(a, v);
            zmien(b + 1, -(ull)v);
        }
    }
    cout << wynik;
    return 0;
}
