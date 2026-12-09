// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nierówności (nierownosci) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Nierówności to krawędzie grafu "większy niż" na 8 wierzchołkach; domykamy je
       przechodnio (Floyd-Warshall).
    2. Największa jest zmienna większa od wszystkich 7 pozostałych (jednoznaczność gwarantowana).
       Awaryjnie bierzemy zmienną, która nigdy nie jest mniejsza.
    Złożoność: O(M + 8^3).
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
    int m;
    cin >> m;
    bool g[8][8] = {}; // g[a][b] - a > b
    for(int i = 0; i < m; i++){
        char a, op, b;
        cin >> a >> op >> b;
        if(op == '>') g[a - 'A'][b - 'A'] = true;
        else g[b - 'A'][a - 'A'] = true;
    }
    for(int k = 0; k < 8; k++)
        for(int i = 0; i < 8; i++)
            for(int j = 0; j < 8; j++)
                if(g[i][k] && g[k][j]) g[i][j] = true;
    for(int i = 0; i < 8; i++){
        int ile = 0;
        for(int j = 0; j < 8; j++) ile += g[i][j];
        if(ile == 7){ cout << char('A' + i) << endl; return; }
    }
    for(int i = 0; i < 8; i++){
        bool mniejsza = false;
        for(int j = 0; j < 8; j++) mniejsza |= g[j][i];
        if(!mniejsza){ cout << char('A' + i) << endl; return; }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
