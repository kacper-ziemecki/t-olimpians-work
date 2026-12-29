// Najpierw szukamy binarnie pozycji pewnego nawiasu ')'. Potem jedno zapytanie odczytuje 13 znaków: znak x powtórzony
// jako x)x)...x) daje 0 albo m(m+1)/2, a liczby m są tak dobrane, że z sumy da się odczytać każdy znak.
#include <bits/stdc++.h>
#include "lanlib.h"
using namespace std;

int main() {
    int n = DajN();
    auto prefiks = [&](int k) {
        vector<int> q(k);
        iota(q.begin(), q.end(), 1);
        return Zapytaj(q);
    };

    // zero dla całego napisu oznacza )))...(((, więc wtedy pierwszy znak to ')'
    int zamkniety = 1;
    if (prefiks(n) > 0) {
        int lo = 2, hi = n;      // najkrótszy prefiks z poprawnym fragmentem kończy się nawiasem ')'
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (prefiks(mid) > 0) hi = mid;
            else lo = mid + 1;
        }
        zamkniety = lo;
    }

    // powtórzenia m: każda wartość m(m+1)/2 jest większa od sumy poprzednich
    vector<int> powt;
    int suma = 0, dlugosc = 0;
    for (int m = 1;; m++) {
        if (m * (m + 1) / 2 <= suma) continue;
        if (dlugosc + 2 * m + 1 > 1000) break;
        powt.push_back(m);
        suma += m * (m + 1) / 2;
        dlugosc += 2 * m + 1;
    }

    string s(n, ')');
    for (int i = 0; i < n; i += powt.size()) {
        int ile = min<int>(powt.size(), n - i);
        vector<int> q;
        for (int j = 0; j < ile; j++) {
            for (int r = 0; r < powt[j]; r++) q.push_back(i + j + 1), q.push_back(zamkniety);
            q.push_back(zamkniety);          // oddziela sąsiednie grupy
        }
        int f = Zapytaj(q);
        for (int j = ile - 1; j >= 0; j--) {
            int w = powt[j] * (powt[j] + 1) / 2;
            if (f >= w) f -= w, s[i + j] = '(';
        }
    }
    Odpowiedz(s);
    return 0;
}
