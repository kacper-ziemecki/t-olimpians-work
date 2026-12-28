// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bezpieczenstwo zalezy tylko od trzech kolejnych misiow, wiec wystarczy pamietac liczby uzytych misiow kazdego modelu i dwa ostatnie modele.
// 2. dp[a][b][c][d][x][y] - liczba ustawien, w ktorych przedostatni mis to x, a ostatni y. Zdejmujac ostatniego misia sumujemy po modelu z stojacym przed x.
// 3. Model to liczba 0..3: starszy bit to litera, mlodszy to cyfra. Trojka jest zla, gdy zgadza sie starszy bit wszystkich albo mlodszy bit wszystkich.
// 4. Pierwszy wymiar trzymamy modulo 2, zeby zmiescic sie w pamieci.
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

int dp[2][39][39][39][4][4];

bool zle(int x, int y, int z){
    return ((x ^ y) < 2 && (y ^ z) < 2) || (x % 2 == y % 2 && y % 2 == z % 2);
}

void solve(){
    int n[4], i[4];
    for(int &x : n) cin >> x;
    vector<int> dobre[4][4]; // co moze stac przed para (x, y)
    for(int x = 0; x < 4; x++) for(int y = 0; y < 4; y++)
        for(int z = 0; z < 4; z++) if(!zle(z, x, y)) dobre[x][y].pb(z);
    if(n[0] + n[1] + n[2] + n[3] == 1){
        cout << 1 << endl;
        return;
    }
    for(i[0] = 0; i[0] <= n[0]; i[0]++)
    for(i[1] = 0; i[1] <= n[1]; i[1]++)
    for(i[2] = 0; i[2] <= n[2]; i[2]++)
    for(i[3] = 0; i[3] <= n[3]; i[3]++){
        auto &t = dp[i[0] % 2][i[1]][i[2]][i[3]];
        memset(t, 0, sizeof t);
        int ile = i[0] + i[1] + i[2] + i[3];
        for(int y = 0; y < 4; y++) if(i[y]){
            i[y]--; // zdejmujemy ostatniego misia
            auto &s = dp[i[0] % 2][i[1]][i[2]][i[3]];
            for(int x = 0; x < 4; x++){
                if(ile == 2) t[x][y] = i[x] == 1;
                else{
                    for(int z : dobre[x][y]) t[x][y] += s[z][x];
                    t[x][y] %= 1000000;
                }
            }
            i[y]++;
        }
    }
    int wyn = 0;
    for(auto &w : dp[n[0] % 2][n[1]][n[2]][n[3]]) for(int x : w) wyn += x;
    cout << wyn % 1000000 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
