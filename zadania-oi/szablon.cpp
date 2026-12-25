// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szablon musi byc prefiksem i sufiksem napisu, wiec dla kazdego prefiksu dlugosci i liczymy dp[i] - dlugosc najkrotszego szablonu.
// 2. dp[i] to albo i, albo dp[p[i]], gdzie p[i] to najdluzszy prefikso-sufiks (z KMP). Krotszy szablon prefiksu i musi byc tez szablonem prefiksu p[i].
// 3. Szablon dlugosci s = dp[p[i]] pasuje do prefiksu i, gdy pasuje do ktoregos prefiksu dlugosci co najmniej i - s (ostatnie przylozenie zakryje reszte).
// 4. Wystarczy pamietac ost[s] - najdluzszy dotad prefiks, do ktorego pasuje szablon s.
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

int p[500005], dp[500005], ost[500005];

void solve(){
    string s;
    cin >> s;
    int n = s.size();
    s = ' ' + s;
    for(int i = 1; i <= n; i++){
        if(i > 1){
            int k = p[i - 1];
            while(k && s[k + 1] != s[i]) k = p[k];
            p[i] = k + (s[k + 1] == s[i]);
        }
        int d = dp[p[i]];
        dp[i] = d && ost[d] >= i - d ? d : i;
        ost[dp[i]] = i;
    }
    cout << dp[n] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
