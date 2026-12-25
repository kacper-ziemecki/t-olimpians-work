// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odleglosc to liczba krokow po sasiednich pikselach.
// 2. Puszczamy jeden BFS naraz ze wszystkich bialych pikseli.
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
    int n, m;
    cin >> n >> m;
    vector<string> s(n);
    vector<vector<int>> d(n, vector<int>(m, -1));
    queue<pair<int,int>> q;
    for(int i = 0; i < n; i++){
        cin >> s[i];
        for(int j = 0; j < m; j++) if(s[i][j] == '1'){
            d[i][j] = 0;
            q.push({i, j});
        }
    }
    const int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    while(!q.empty()){
        auto p = q.front();
        q.pop();
        for(int k = 0; k < 4; k++){
            int x = p.first + dx[k], y = p.second + dy[k];
            if(x < 0 || y < 0 || x >= n || y >= m || d[x][y] != -1) continue;
            d[x][y] = d[p.first][p.second] + 1;
            q.push({x, y});
        }
    }
    for(int i = 0; i < n; i++) for(int j = 0; j < m; j++) cout << d[i][j] << (j + 1 < m ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
