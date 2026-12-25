// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Poziom wody na polu to najmniejsza mozliwa najwyzsza przeszkoda na drodze do brzegu.
// 2. Liczymy to jak w algorytmie Dijkstry: zaczynamy od pol brzegowych i zawsze bierzemy pole o najnizszym poziomie.
// 3. Sasiad dostaje poziom max(poziom pola, wlasna wysokosc), a roznica to woda, ktora na nim zostaje.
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
    vector<vector<int>> h(n, vector<int>(m));
    vector<vector<bool>> odw(n, vector<bool>(m));
    priority_queue<array<int,3>, vector<array<int,3>>, greater<array<int,3>>> q; // poziom, pole
    for(int i = 0; i < n; i++) for(int j = 0; j < m; j++){
        cin >> h[i][j];
        if(i == 0 || j == 0 || i == n - 1 || j == m - 1){
            odw[i][j] = 1;
            q.push({h[i][j], i, j});
        }
    }
    const int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    long long wyn = 0;
    while(!q.empty()){
        auto e = q.top();
        q.pop();
        for(int k = 0; k < 4; k++){
            int x = e[1] + dx[k], y = e[2] + dy[k];
            if(x < 0 || y < 0 || x >= n || y >= m || odw[x][y]) continue;
            odw[x][y] = 1;
            int poziom = max(e[0], h[x][y]);
            wyn += poziom - h[x][y];
            q.push({poziom, x, y});
        }
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
