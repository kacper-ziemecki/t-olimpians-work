// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Samochody (sam) - Letni obóz treningowy OIJ 2020, dzień 3

    Obserwacje:
    1. Wyposażenie samochodu i wymagania klienta to maski K <= 20 bitów. Samochód pasuje <=> jego
       maska jest nadzbiorem maski zapytania.
    2. best[mask] = najlepszy samochód (najniższa cena, potem najmniejszy numer) o masce będącej
       nadzbiorem mask. Najpierw wpisujemy samochody pod ich dokładne maski, potem DP po nadzbiorach
       (SOS): dla każdego bitu best[mask] = min(best[mask], best[mask | bit]).
    3. Parę (cena, numer) kodujemy jedną liczbą cena * 2^18 + numer - zwykłe min daje właściwy remis.
    Złożoność: O(2^K * K + N * K + Q * K).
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
    int n, k, q;
    cin >> n >> k >> q;
    const long long INF = LLONG_MAX;
    vector<long long> best(1 << k, INF);
    for(int i = 1; i <= n; i++){
        long long c;
        int p, mask = 0;
        cin >> c >> p;
        for(int j = 0; j < p; j++){ int e; cin >> e; mask |= 1 << (e - 1); }
        best[mask] = min(best[mask], (c << 18) | i); // (cena, numer) w jednej liczbie
    }
    for(int b = 0; b < k; b++)
        for(int mask = 0; mask < (1 << k); mask++)
            if(!(mask >> b & 1)) best[mask] = min(best[mask], best[mask | (1 << b)]);
    while(q--){
        int r, mask = 0;
        cin >> r;
        for(int j = 0; j < r; j++){ int w; cin >> w; mask |= 1 << (w - 1); }
        if(best[mask] == INF) cout << "NIE" << endl;
        else cout << (best[mask] & ((1 << 18) - 1)) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
