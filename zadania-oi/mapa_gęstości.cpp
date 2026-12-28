// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pola w odleglosci co najwyzej r tworza kwadrat o boku 2r + 1, przyciety do tabeli.
// 2. Sume w prostokacie daja w O(1) dwuwymiarowe sumy prefiksowe.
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

int s[255][255];

void solve(){
    int n, r;
    cin >> n >> r;
    for(int i = 1; i <= n; i++)
        for(int j = 1; j <= n; j++){
            int x;
            cin >> x;
            s[i][j] = x + s[i - 1][j] + s[i][j - 1] - s[i - 1][j - 1];
        }
    for(int i = 1; i <= n; i++)
        for(int j = 1; j <= n; j++){
            int a = max(0, i - r - 1), b = max(0, j - r - 1), c = min(n, i + r), d = min(n, j + r);
            cout << s[c][d] - s[a][d] - s[c][b] + s[a][b] << (j == n ? '\n' : ' ');
        }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
