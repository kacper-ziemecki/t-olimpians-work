// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. To problem plecakowy z dwoma wymiarami: tlen i azot. Kazda butle bierzemy co najwyzej raz.
// 2. Nadmiar nie szkodzi, wiec ilosci obcinamy do potrzebnych: t <= 21, a <= 79.
// 3. dp[i][j] = najmniejsza waga butli dajacych co najmniej i tlenu oraz j azotu.
// 4. Stany przechodzimy malejaco, zeby nie wziac butli dwa razy.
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

int dp[25][85];

void solve(){
    int t, a, n;
    cin >> t >> a >> n;
    memset(dp, 0x3f, sizeof dp);
    dp[0][0] = 0;
    while(n--){
        int x, y, w;
        cin >> x >> y >> w;
        for(int i = t; i >= 0; i--) for(int j = a; j >= 0; j--)
            dp[i][j] = min(dp[i][j], dp[max(0, i - x)][max(0, j - y)] + w);
    }
    cout << dp[t][a] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
