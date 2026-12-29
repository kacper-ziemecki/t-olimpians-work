// d[l] = najlepsza przewaga gracza na ruchu na stosach l..r. Bierze lewy albo prawy stos,
// a przewaga przeciwnika na reszcie rzędu przechodzi do wyniku z minusem. Czas O(n^2), pamięć O(n).
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<long long> a(n), d(n, 0);
    for (auto &x : a) cin >> x;

    for (int r = 0; r < n; r++) {
        d[r] = a[r];
        // d[l] trzyma jeszcze wynik dla l..r-1, a d[l+1] już dla l+1..r
        for (int l = r - 1; l >= 0; l--) d[l] = max(a[l] - d[l + 1], a[r] - d[l]);
    }
    cout << d[0] << "\n";
    return 0;
}
