// Bloki po około pierwiastek z n. Każdy blok trzyma pary (kolor, pozycja) w kolejności rosnącej
// i jedną liczbę do dodania dla całego bloku; w pytaniu w każdym bloku szukamy koloru binarnie.
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
typedef pair<ll, int> para;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int B = 512;
    int n, q;
    cin >> n >> q;
    int ile = (n - 1) / B + 1;
    vector<vector<para>> blok(ile);
    vector<ll> dod(ile, 0);
    for (int i = 0; i < n; i++) {
        ll a;
        cin >> a;
        blok[i / B].push_back({a, i});
    }
    for (auto &b : blok) sort(b.begin(), b.end());

    // zmiana części bloku: zmienione i niezmienione pary są nadal posortowane, więc wystarczy je scalić
    vector<para> zm, nzm;
    auto czesc = [&](int b, int l, int r, ll v) {
        zm.clear();
        nzm.clear();
        for (auto [x, i] : blok[b]) {
            if (l <= i && i <= r) zm.push_back({x + v, i});
            else nzm.push_back({x, i});
        }
        merge(zm.begin(), zm.end(), nzm.begin(), nzm.end(), blok[b].begin());
    };

    while (q--) {
        int t;
        cin >> t;
        if (t == 0) {
            int a, b;
            ll v;
            cin >> a >> b >> v;
            a--, b--;
            int ba = a / B, bb = b / B;
            czesc(ba, a, b, v);
            if (ba != bb) czesc(bb, a, b, v);
            for (int i = ba + 1; i < bb; i++) dod[i] += v;
        } else {
            int a, k;
            ll v;
            cin >> a >> v >> k;
            a--;
            for (int b = a / B; b < ile; b++) {
                ll x = v - dod[b];
                auto od = lower_bound(blok[b].begin(), blok[b].end(), para(x, a));
                auto doo = lower_bound(od, blok[b].end(), para(x + 1, -1));
                if (doo - od >= k) {
                    cout << od[k - 1].second + 1 << "\n";
                    break;
                }
                k -= doo - od;
            }
        }
    }
    return 0;
}
