// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zając (zaj) - IV OIG, etap II

    Obserwacje:
    1. Skoki o długości sqrt(5) to ruchy skoczka szachowego (+-1, +-2) i (+-2, +-1).
    2. Najmniejsza liczba skoków to odległość w grafie pól bez kopców - BFS od pola zająca.
    Złożoność: O(n * m).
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
    int n, m;
    cin >> n >> m;
    vector<string> g(n);
    int start = 0, nora = 0;
    for(int i = 0; i < n; i++){
        cin >> g[i];
        for(int j = 0; j < m; j++){
            if(g[i][j] == 'z') start = i * m + j;
            if(g[i][j] == 'n') nora = i * m + j;
        }
    }
    const int di[8] = {1, 1, -1, -1, 2, 2, -2, -2}, dj[8] = {2, -2, 2, -2, 1, -1, 1, -1};
    vector<int> dist(n * m, -1), q;
    q.reserve(n * m);
    dist[start] = 0; q.pb(start);
    for(size_t h = 0; h < q.size(); h++){
        int v = q[h], i = v / m, j = v % m;
        for(int d = 0; d < 8; d++){
            int a = i + di[d], b = j + dj[d];
            if(a < 0 || a >= n || b < 0 || b >= m || g[a][b] == 'x' || dist[a * m + b] != -1) continue;
            dist[a * m + b] = dist[v] + 1;
            q.pb(a * m + b);
        }
    }
    if(dist[nora] == -1) cout << "NIE" << endl;
    else cout << dist[nora] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
