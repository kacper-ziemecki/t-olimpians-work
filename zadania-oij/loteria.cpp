// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Loteria (lot) - XI OIG, zawody indywidualne (próbne), etap III

    Obserwacje:
    1. cnt[v] - liczba podciągów (1, 2, ..., v) wśród przeczytanych już elementów.
    2. Element o wartości v przedłuża każdy podciąg (1, ..., v-1): cnt[v] += cnt[v-1],
       a jedynka zaczyna nowy podciąg: cnt[1] += 1. Wartości > k pomijamy.
    3. Wynik to cnt[k] modulo 10^9 + 9.
    Złożoność: O(n + k).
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
    const long long MOD = 1000000009LL;
    int n, k;
    cin >> n >> k;
    vector<long long> cnt(k + 1, 0);
    for(int i = 0; i < n; i++){
        int v;
        cin >> v;
        if(v > k) continue;
        if(v == 1) cnt[1] = (cnt[1] + 1) % MOD;
        else cnt[v] = (cnt[v] + cnt[v - 1]) % MOD;
    }
    cout << cnt[k] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
