// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gotówka (gotowka) - IX OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Wiktoria zaczyna z 0 zł, a stan konta po każdej transakcji musi być nieujemny.
    2. Stan zależy tylko od zbioru wykonanych już transakcji, więc liczymy dp[maska] - liczbę dobrych
       kolejności transakcji z maski. Dokładamy transakcję i, jeśli suma(maska) + w_i >= 0.
    3. n <= 20, więc 2^20 * 20 operacji wystarcza.
    Złożoność: O(2^n * n).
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

const int MOD = 1e9 + 7;

void solve(){
    int n;
    cin >> n;
    vector<long long> w(n);
    for(auto &x : w) cin >> x;
    int pelna = (1 << n) - 1;
    vector<long long> suma(1 << n, 0);
    vector<int> dp(1 << n, 0);
    for(int m = 1; m <= pelna; m++){
        int b = __builtin_ctz(m);
        suma[m] = suma[m ^ (1 << b)] + w[b]; // stan konta po transakcjach z maski
    }
    dp[0] = 1;
    for(int m = 0; m < pelna; m++){
        if(!dp[m]) continue;
        for(int i = 0; i < n; i++)
            if(!(m >> i & 1) && suma[m] + w[i] >= 0) // stać ją na transakcję i
                dp[m | 1 << i] = (dp[m | 1 << i] + dp[m]) % MOD;
    }
    cout << dp[pelna] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
