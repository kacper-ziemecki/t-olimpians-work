// Stawka to zawsze 2^a * 3^b, więc stanów (stos, a, b) jest mało. Od największego stosu liczymy,
// w których stanach gracz na ruchu wygrywa, a potem zawsze wchodzimy w stan przegrany dla przeciwnika.
#include <bits/stdc++.h>
#include "cliclib.h"
using namespace std;

const int MAXN = 30000, A = 17, B = 12;
int n, stawka[A][B];
bool wyg[MAXN + 1][A][B];     // czy gracz na ruchu wygrywa

// ruch wygrywający (1 pas, 2 podwojenie, 3 potrojenie) albo 0, gdy takiego nie ma
int najlepszy(int stos, int a, int b) {
    int s = stawka[a][b];
    if (stos + s >= n) return 0;                 // trzeba spasować i przegrać
    if (!wyg[stos + s][0][0]) return 1;
    if (!wyg[stos][a + 1][b]) return 2;
    if (!wyg[stos][a][b + 1]) return 3;
    return 0;
}

int main() {
    n = inicjuj();
    for (int a = 0; a < A; a++)
        for (int b = 0; b < B; b++) stawka[a][b] = b ? min(stawka[a][b - 1] * 3, 1000000) : 1 << a;
    for (int stos = n - 1; stos >= 0; stos--)
        for (int a = A - 2; a >= 0; a--)
            for (int b = B - 2; b >= 0; b--) wyg[stos][a][b] = najlepszy(stos, a, b) != 0;

    int stos = 0, a = 0, b = 0;
    auto ruch = [&](int x) {
        if (x == 1) stos += stawka[a][b], a = b = 0;
        else if (x == 2) a++;
        else b++;
    };
    while (stos < n) {                           // koniec gry i tak kończy program w bibliotece
        int x = max(1, najlepszy(stos, a, b));
        alojzy(x);
        ruch(x);
        ruch(bajtazar());
    }
    return 0;
}
