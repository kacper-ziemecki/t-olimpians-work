// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sklejanie ciągu (skl) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Element powstały ze sklejenia fragmentu a[i..j] zawsze ma wartość
       suma(a[i..j]) + (j - i) - niezależnie od kolejności sklejeń.
    2. Ostatnie sklejenie fragmentu [i, j] łączy jakieś [i, k] i [k + 1, j], więc
       dp[i][j] = min po k (dp[i][k] + dp[k + 1][j] + wart(i, k) * wart(k + 1, j)).
    3. Wyniki rzędu 10^13 - long long.
    Złożoność: O(N^3).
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
    int n;
    cin >> n;
    vector<long long> p(n + 1, 0);
    for(int i = 1; i <= n; i++){
        long long x;
        cin >> x;
        p[i] = p[i - 1] + x;
    }
    auto wart = [&](int i, int j){ return p[j + 1] - p[i] + (j - i); }; // wartość sklejonego a[i..j]
    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    for(int len = 2; len <= n; len++)
        for(int i = 0; i + len - 1 < n; i++){
            int j = i + len - 1;
            long long best = LLONG_MAX;
            for(int k = i; k < j; k++) best = min(best, dp[i][k] + dp[k + 1][j] + wart(i, k) * wart(k + 1, j));
            dp[i][j] = best;
        }
    cout << dp[0][n - 1] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
