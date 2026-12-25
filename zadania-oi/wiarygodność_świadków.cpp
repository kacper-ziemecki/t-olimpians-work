// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Swiadek i zgadza sie ze wszystkimi osiagalnymi z niego w grafie zeznan "zgadza sie" (takze ze soba).
// 2. Nie zgadza sie z tymi, z ktorymi nie zgadza sie ktorykolwiek z osiagalnych.
// 3. Swiadek jest niewiarygodny, gdy wsrod osiagalnych sa u, v takie, ze u nie zgadza sie z v.
// 4. Dla kazdego swiadka robimy BFS: razem O(n(n + m)), czyli okolo 33 mln krokow.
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
    vector<vector<int>> tak(n + 1), nie(n + 1);
    while(m--){
        int i, j;
        cin >> i >> j;
        if(j > 0) tak[i].pb(j);
        else nie[i].pb(-j);
    }

    vector<int> odw(n + 1);             // odw[v] = i, gdy v jest osiagalny z i
    bool nikt = true;
    for(int i = 1; i <= n; i++){
        vector<int> q = {i};
        odw[i] = i;
        for(size_t k = 0; k < q.size(); k++)
            for(int v : tak[q[k]])
                if(odw[v] != i){
                    odw[v] = i;
                    q.pb(v);
                }
        bool zly = false;
        for(int u : q) for(int v : nie[u]) zly |= odw[v] == i;
        if(zly){
            cout << i << endl;
            nikt = false;
        }
    }
    if(nikt) cout << "NIKT" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
