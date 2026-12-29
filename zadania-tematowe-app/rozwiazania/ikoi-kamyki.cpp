// Patrzymy na różnice sąsiednich kupek: zabranie x kamieni przesuwa x z różnicy d_i do d_(i+1).
// To Nim na schodach, więc liczy się tylko xor różnic d_n, d_(n-2), d_(n-4), ...
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int u;
    cin >> u;
    while (u--) {
        int n;
        cin >> n;
        vector<int> a(n + 1, 0);
        for (int i = 1; i <= n; i++) cin >> a[i];
        int x = 0;
        for (int i = n; i >= 1; i -= 2) x ^= a[i] - a[i - 1];
        cout << (x ? "TAK" : "NIE") << "\n";
    }
    return 0;
}
