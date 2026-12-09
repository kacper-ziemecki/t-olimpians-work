// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pieczątki (pie) - VI OIG, etap III

    Obserwacje:
    1. Przyłożenie pieczątki jest dozwolone, gdy każde jej pole '#' trafia w pole '#' obrazka
       (pola '.' pieczątki mogą wystawać poza obrazek).
    2. Pieczątek można używać wielokrotnie, a nakładanie nie szkodzi, więc wystarczy wykonać
       wszystkie dozwolone przyłożenia i sprawdzić, czy pokryły każde '#'.
    3. Rozmiary są małe (100 x 100, pieczątki 10 x 10, P <= 20) - sprawdzamy wszystkie przesunięcia.
    Złożoność: O(P * (W + R)(S + C) * R * C).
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
    int W, S;
    cin >> W >> S;
    vector<string> g(W);
    for(auto &r : g) cin >> r;
    vector<vector<char>> pokryte(W, vector<char>(S, 0));
    int P;
    cin >> P;
    while(P--){
        int R, C;
        cin >> R >> C;
        vector<string> st(R);
        for(auto &r : st) cin >> r;
        vector<pair<int,int>> h; // pola '#' pieczątki
        for(int r = 0; r < R; r++)
            for(int c = 0; c < C; c++)
                if(st[r][c] == '#') h.pb({r, c});
        if(h.empty()) continue;
        for(int dr = -R; dr <= W; dr++)
            for(int dc = -C; dc <= S; dc++){
                bool ok = true;
                for(auto [r, c] : h){
                    int x = r + dr, y = c + dc;
                    if(x < 0 || x >= W || y < 0 || y >= S || g[x][y] != '#'){ ok = false; break; }
                }
                if(ok) for(auto [r, c] : h) pokryte[r + dr][c + dc] = 1;
            }
    }
    bool ok = true;
    for(int i = 0; i < W; i++)
        for(int j = 0; j < S; j++)
            if(g[i][j] == '#' && !pokryte[i][j]) ok = false;
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
