// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Waga (wag) - IV OIG, etap III

    Obserwacje:
    1. Z każdej wieży zostaje dolny fragment o wysokości h (0..n); wnosi on sumę prefiksową
       P_h ze znakiem + (lewa szalka) lub - (prawa). Minimalizujemy liczbę zdjętych cegiełek,
       czyli maksymalizujemy liczbę pozostawionych.
    2. Plecak po wieżach: dp[b] = największa liczba pozostawionych cegiełek przy różnicy
       obciążeń szalek b. Różnica mieści się w [-125000, 125000], a zakres stanów rośnie
       z każdą wieżą tylko o zakres jej sum prefiksowych.
    3. Wynik: (l + p) * n - dp[0] (zdjęcie wszystkiego zawsze daje równowagę).
    Złożoność: O((l + p) * n * zakres) - ok. 3 * 10^8 prostych operacji.
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    int n, l, p;
    cin >> n >> l >> p;
    const int OFF = 125000, M = 2 * OFF + 1;
    vector<int> dp(M, -1), nd(M, -1);
    dp[OFF] = 0;
    int lo = OFF, hi = OFF; // zakres osiągalnych różnic
    for(int t = 0; t < l + p; t++){
        int znak = (t < l ? 1 : -1);
        vector<int> P(n + 1, 0);
        for(int h = 1; h <= n; h++){ int x; cin >> x; P[h] = P[h - 1] + znak * x; }
        int mn = *min_element(P.begin(), P.end()), mx = *max_element(P.begin(), P.end());
        int nlo = lo + mn, nhi = hi + mx;
        fill(nd.begin() + nlo, nd.begin() + nhi + 1, -1);
        for(int b = lo; b <= hi; b++){
            if(dp[b] < 0) continue;
            for(int h = 0; h <= n; h++){
                int &x = nd[b + P[h]];
                x = max(x, dp[b] + h);
            }
        }
        swap(dp, nd);
        lo = nlo; hi = nhi;
    }
    cout << (l + p) * n - dp[OFF] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
