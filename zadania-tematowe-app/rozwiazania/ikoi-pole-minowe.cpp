// drogi[i] = liczba dróg do miny i omijających wszystkie wcześniejsze miny: od wszystkich dróg odejmujemy te,
// które najpierw wchodzą na minę j (drogi[j] razy dowolne dojście z j do i). Pole końcowe to ostatnia „mina”.
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;
vector<int> sil, odw;

long long potega(long long a, long long b) {
    long long r = 1;
    for (; b; b >>= 1, a = a * a % MOD) if (b & 1) r = r * a % MOD;
    return r;
}

// liczba dróg, gdy trzeba zrobić dx kroków w prawo i dy w dół
long long wszystkie(int dx, int dy) {
    return (long long)sil[dx + dy] * odw[dx] % MOD * odw[dy] % MOD;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<pair<int, int>> p(m);
    for (auto &[x, y] : p) cin >> x >> y;
    sort(p.begin(), p.end());
    p.push_back({n, n});

    int N = 2 * n;
    sil.assign(N + 1, 1), odw.assign(N + 1, 1);
    for (int i = 1; i <= N; i++) sil[i] = (long long)sil[i - 1] * i % MOD;
    odw[N] = potega(sil[N], MOD - 2);
    for (int i = N; i > 0; i--) odw[i - 1] = (long long)odw[i] * i % MOD;

    vector<long long> drogi(m + 1);
    for (int i = 0; i <= m; i++) {
        auto [x, y] = p[i];
        long long d = wszystkie(x - 1, y - 1);
        for (int j = 0; j < i; j++)
            if (p[j].second <= y) d += MOD - drogi[j] * wszystkie(x - p[j].first, y - p[j].second) % MOD;
        drogi[i] = d % MOD;
    }
    cout << drogi[m] << "\n";
}
