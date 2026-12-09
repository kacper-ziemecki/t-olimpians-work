// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Literki (literki) - VII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Pola mogą się powtarzać, ale kolejne litery muszą leżeć na polach sąsiadujących bokiem.
    2. DP po pozycjach słowa: moze[i][j] - czy prefiks słowa da się zakończyć na polu (i, j).
       Kolejna litera może stanąć na polu z tą literą, jeśli któryś sąsiad był osiągalny.
    3. Suma długości słów <= 1000, więc wystarczy O(N * M) na literę.
    Złożoność: O(N * M * suma długości).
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
    for(auto &s : g) cin >> s;
    int p;
    cin >> p;
    vector<vector<char>> cur(n, vector<char>(m)), nw(n, vector<char>(m));
    int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    while(p--){
        string w;
        cin >> w;
        bool ok = false;
        for(int i = 0; i < n; i++)
            for(int j = 0; j < m; j++){ cur[i][j] = (g[i][j] == w[0]); ok |= cur[i][j]; }
        for(size_t k = 1; k < w.size() && ok; k++){
            ok = false;
            for(int i = 0; i < n; i++)
                for(int j = 0; j < m; j++){
                    nw[i][j] = 0;
                    if(g[i][j] != w[k]) continue;
                    for(int d = 0; d < 4 && !nw[i][j]; d++){
                        int a = i + dx[d], b = j + dy[d];
                        if(a >= 0 && a < n && b >= 0 && b < m && cur[a][b]) nw[i][j] = 1;
                    }
                    ok |= nw[i][j];
                }
            swap(cur, nw);
        }
        cout << (ok ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
