// Pracownik x jest zadowolony, gdy jego zespół [s, e] spełnia P < s <= L oraz R <= e < Q (najdalsi
// przyjaciele i najbliżsi wrogowie). f[e] = max po s z f[s-1] + efektywność zadowolonych w [s, e];
// idziemy po e, a drzewo przedziałowe nad s ma dodawanie na przedziale i maksimum całości.
#include <bits/stdc++.h>
using namespace std;

int wczytaj() {
    int c = getchar_unlocked(), x = 0;
    while (c < '0') c = getchar_unlocked();
    while (c >= '0') x = x * 10 + c - '0', c = getchar_unlocked();
    return x;
}

vector<long long> mx, dod;

void dodaj(int v, int l, int r, int a, int b, long long x) {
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
    int n = wczytaj(), m = wczytaj();
    vector<int> a(n + 1), L(n + 1), R(n + 1), P(n + 1, 0), Q(n + 1, n + 1);
    for (int i = 1; i <= n; i++) a[i] = wczytaj(), L[i] = R[i] = i;
    while (m--) {
        int t = wczytaj(), x = wczytaj(), y = wczytaj();
        if (t == 1) L[x] = min(L[x], y), R[x] = max(R[x], y);
        else if (y < x) P[x] = max(P[x], y);
        else Q[x] = min(Q[x], y);
    }

    // efektywność x liczy się dla e z [R, Q-1] i s z [P+1, L]
    vector<vector<int>> wlacz(n + 2), wylacz(n + 2);
    for (int x = 1; x <= n; x++) {
        if (P[x] >= L[x] || R[x] >= Q[x]) continue;
        wlacz[R[x]].push_back(x);
        wylacz[Q[x]].push_back(x);
    }

    mx.assign(4 * n, 0);
    dod.assign(4 * n, 0);
    long long f = 0;
    for (int e = 1; e <= n; e++) {
        dodaj(1, 1, n, e, e, f);                       // nowy możliwy początek zespołu: f[e-1]
        for (int x : wylacz[e]) dodaj(1, 1, n, P[x] + 1, L[x], -a[x]);
        for (int x : wlacz[e]) dodaj(1, 1, n, P[x] + 1, L[x], a[x]);
        f = mx[1];                                     // początki s > e mają na razie 0, więc nie psują maksimum
    }
    cout << f << "\n";
    return 0;
}
