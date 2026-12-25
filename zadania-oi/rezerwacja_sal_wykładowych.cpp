// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Czas jest maly (do 30 000), wiec dp[t] = najdluzszy czas wykorzystania sali do chwili t.
// 2. Albo w chwili t nic sie nie konczy i dp[t] = dp[t - 1], albo konczy sie wyklad (p, t)
//    i dp[t] = dp[p] + t - p.
// 3. Wyklady grupujemy wedlug konca: O(n + T).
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
    const int T = 30000;
    int n;
    cin >> n;
    vector<vector<int>> kon(T + 1);     // poczatki wykladow konczacych sie w chwili t
    while(n--){
        int p, k;
        cin >> p >> k;
        kon[k].pb(p);
    }
    vector<int> dp(T + 1);
    for(int t = 1; t <= T; t++){
        dp[t] = dp[t - 1];
        for(int p : kon[t]) dp[t] = max(dp[t], dp[p] + t - p);
    }
    cout << dp[T] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
