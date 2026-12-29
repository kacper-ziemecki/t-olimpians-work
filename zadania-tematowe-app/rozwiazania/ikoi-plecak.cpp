// f[k] = najmniejszy udźwig dający co najmniej k przedmiotów. Przedmioty dokładamy od końca: nowy przedmiot w
// wstawia się w ciąg różnic f[k] - f[k-1] zaraz za najdłuższym początkiem o sumie mniejszej niż w. Ciąg trzymamy w drzewcu.
#include <bits/stdc++.h>
using namespace std;

const int N = 500005;
int lewy[N], prawy[N];
unsigned prio[N];
long long war[N], suma[N];

void popraw(int t) { suma[t] = suma[lewy[t]] + war[t] + suma[prawy[t]]; }

// a = najdłuższy początek o sumie < w, b = reszta
void podziel(int t, long long w, int& a, int& b) {
    if (!t) {
        a = b = 0;
        return;
    }
    if (suma[lewy[t]] + war[t] < w) {
        podziel(prawy[t], w - suma[lewy[t]] - war[t], prawy[t], b);
        a = t;
    } else {
        podziel(lewy[t], w, a, lewy[t]);
        b = t;
    }
    popraw(t);
}

void wstaw(int& t, int x, long long w) {
    if (!t || prio[x] > prio[t]) {
        podziel(t, w, lewy[x], prawy[x]);
        t = x;
    } else if (suma[lewy[t]] + war[t] < w) {
        wstaw(prawy[t], x, w - suma[lewy[t]] - war[t]);
    } else {
        wstaw(lewy[t], x, w);
    }
    popraw(t);
}

string wy;
void wypisz(int t, long long& s) {
    if (!t) return;
    wypisz(lewy[t], s);
    s += war[t];
    wy += to_string(s) + ' ';
    wypisz(prawy[t], s);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, korzen = 0;
    cin >> n;
    for (int i = 1; i <= n; i++) cin >> war[i];
    mt19937 los(712);
    for (int i = n; i >= 1; i--) {
        prio[i] = los();
        suma[i] = war[i];
        wstaw(korzen, i, war[i]);
    }
    long long s = 0;
    wypisz(korzen, s);
    wy.back() = '\n';
    cout << wy;
    return 0;
}
