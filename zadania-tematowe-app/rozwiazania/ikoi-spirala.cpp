// Dopóki spirala się rozwija, nowe odcinki są na zewnątrz. Gdy zacznie się zwijać, odcinek i
// może trafić tylko w odcinek i-3, i-4 albo i-5, więc wystarczy sprawdzić trzy warunki.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    cin >> q;
    while (q--) {
        int n;
        cin >> n;
        vector<long long> x(n);
        for (auto &d : x) cin >> d;

        bool zla = false;
        for (int i = 3; i < n; i++) {
            // odcinek i-3: poprzedni skręt był nie dalej niż on, a ten odcinek do niego sięga
            if (x[i - 1] <= x[i - 3] && x[i] >= x[i - 2]) zla = true;
            // odcinek i-4 leży na tej samej prostej
            if (i >= 4 && x[i - 1] == x[i - 3] && x[i] + x[i - 4] >= x[i - 2]) zla = true;
            // odcinek i-5: początek zwijania po dłuższym rozwijaniu
            if (i >= 5 && x[i - 2] >= x[i - 4] && x[i] + x[i - 4] >= x[i - 2]
                       && x[i - 1] <= x[i - 3] && x[i - 1] + x[i - 5] >= x[i - 3]) zla = true;
        }
        cout << (zla ? "TAK\n" : "NIE\n");
    }
    return 0;
}
