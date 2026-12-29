// dp[i] = najdłuższy stabilny podciąg kończący się na i. Dla każdej liczby pierwszej p pamiętamy najlepszy
// dotychczasowy element podzielny przez p; liczby rozkładamy, dzieląc przez liczby pierwsze do 10^4.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int LIM = 10000;
    vector<int> pierwsze;
    vector<bool> zlozona(LIM + 1, false);
    for (int i = 2; i <= LIM; i++) {
        if (zlozona[i]) continue;
        pierwsze.push_back(i);
        for (int j = i * i; j <= LIM; j += i) zlozona[j] = true;
    }

    int n;
    cin >> n;
    vector<int> dp(n), poprzedni(n, -1);
    unordered_map<int, int> najlepszy;     // liczba pierwsza -> indeks elementu z największym dp
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        vector<int> dzielniki;
        for (int p : pierwsze) {
            if (p * p > x) break;
            if (x % p) continue;
            dzielniki.push_back(p);
            while (x % p == 0) x /= p;
        }
        if (x > 1) dzielniki.push_back(x);

        dp[i] = 1;
        for (int p : dzielniki) {
            auto it = najlepszy.find(p);
            if (it != najlepszy.end() && dp[it->second] + 1 > dp[i]) {
                dp[i] = dp[it->second] + 1;
                poprzedni[i] = it->second;
            }
        }
        for (int p : dzielniki) {
            auto it = najlepszy.find(p);
            if (it == najlepszy.end() || dp[it->second] < dp[i]) najlepszy[p] = i;
        }
    }

    vector<int> wynik;
    for (int v = max_element(dp.begin(), dp.end()) - dp.begin(); v != -1; v = poprzedni[v]) wynik.push_back(v + 1);
    reverse(wynik.begin(), wynik.end());
    cout << wynik.size() << "\n";
    for (int v : wynik) cout << v << " ";
    cout << "\n";
    return 0;
}
