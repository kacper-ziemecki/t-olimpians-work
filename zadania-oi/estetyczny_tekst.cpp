// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. dp[j][i] - najmniejszy wspolczynnik dla slow 1..i, gdy ostatni wiersz to slowa j+1..i.
// 2. dp[j][i] = min po k z dp[k][j] + |dl(k+1..j) - dl(j+1..i)|.
// 3. Dla ustalonego j dlugosc dl(k+1..j) maleje z k, wiec wartosc bezwzgledna rozpada sie na dwa przypadki: poczatkowe k (wiersz dluzszy) i koncowe k (wiersz krotszy).
// 4. Trzymamy minimum prefiksowe dp + dl i minimum sufiksowe dp - dl. Gdy i rosnie, granica miedzy przypadkami przesuwa sie w jedna strone, wiec calosc to O(n^2).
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

typedef long long ll;
const ll INF = 1e18;
ll dp[2001][2001], pre[2002], suf[2002];
int s[2001];

void solve(){
    int m, n;
    cin >> m >> n;
    for(int i = 1; i <= n; i++) cin >> s[i], s[i] += s[i - 1];
    auto dl = [&](int j, int i){ return (ll)s[i] - s[j] + i - j - 1; }; // dlugosc wiersza ze slow j+1..i
    for(int i = 1; i <= n; i++) dp[0][i] = dl(0, i) <= m ? 0 : INF;
    for(int j = 1; j < n; j++){
        // pre[k] - min po indeksach < k, suf[k] - min po indeksach >= k
        pre[0] = suf[j] = INF;
        for(int k = 0; k < j; k++) pre[k + 1] = min(pre[k], dp[k][j] + dl(k, j));
        for(int k = j - 1; k >= 0; k--) suf[k] = min(suf[k + 1], dp[k][j] - dl(k, j));
        int k = j; // pierwszy poczatek, dla ktorego poprzedni wiersz jest nie dluzszy
        for(int i = j + 1; i <= n; i++){
            ll L = dl(j, i);
            if(L > m){
                dp[j][i] = INF;
                continue;
            }
            while(k && dl(k - 1, j) <= L) k--;
            dp[j][i] = min(INF, min(suf[k] + L, pre[k] - L));
        }
    }
    ll wyn = INF;
    for(int j = 0; j < n; j++) wyn = min(wyn, dp[j][n]);
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
