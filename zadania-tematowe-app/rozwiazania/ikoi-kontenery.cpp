// Duży odstęp d: operacja ma mało kontenerów, więc stawiamy je po kolei. Mały odstęp: operacje
// o tym samym d zliczamy razem tablicą różnic z krokiem d (jedna tablica używana wiele razy).
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int B = 300;
    int n, k;
    cin >> n >> k;
    vector<int> c(n + 1, 0);
    vector<vector<pair<int, int>>> male(B);
    while (k--) {
        int a, l, d;
        cin >> a >> l >> d;
        if (d < B) male[d].push_back({a, l});
        else for (int i = 0; i < l; i++) c[a + i * d]++;
    }

    vector<int> r(n + 1);
    for (int d = 1; d < B; d++) {
        if (male[d].empty()) continue;
        fill(r.begin(), r.end(), 0);
        for (auto [a, l] : male[d]) {
            r[a]++;
            if (a + l * d <= n) r[a + l * d]--;
        }
        for (int i = 1; i <= n; i++) {
            if (i > d) r[i] += r[i - d];
            c[i] += r[i];
        }
    }

    for (int i = 1; i <= n; i++) cout << c[i] << (i < n ? " " : "\n");
    return 0;
}
