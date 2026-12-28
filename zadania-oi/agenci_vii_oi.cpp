// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stan to para miast (a, b). Szukamy najkrotszej drogi do stanu z a = b.
// 2. Ruch obu agentow naraz dzielimy na dwa polkroki: najpierw idzie pierwszy, potem drugi. Wtedy stan ma tylko n przejsc zamiast n^2.
// 3. BFS po 2 * n^2 stanach. Bitset nieodwiedzonych stanow pozwala od razu znajdowac tylko nowe stany.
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

const int N = 251;
bitset<N> g[N];
bitset<N> wolne[2][N]; // wolne[0][a][b] - stan po pelnym dniu, wolne[1][b][a] - po ruchu pierwszego

void solve(){
    int n, m, s, t;
    cin >> n >> m >> s >> t;
    while(m--){
        int a, b;
        cin >> a >> b;
        g[a][b] = 1;
    }
    for(auto &f : wolne) for(auto &w : f) w.set();
    queue<array<int, 4>> q; // a, b, polkrok, liczba dni
    wolne[0][s][t] = 0;
    q.push({s, t, 0, 0});
    while(!q.empty()){
        auto [a, b, f, d] = q.front();
        q.pop();
        if(f == 0){
            if(a == b){
                cout << d << endl;
                return;
            }
            auto nowe = g[a] & wolne[1][b];
            wolne[1][b] &= ~nowe;
            for(int u = nowe._Find_first(); u < N; u = nowe._Find_next(u)) q.push({u, b, 1, d});
        } else {
            auto nowe = g[b] & wolne[0][a];
            wolne[0][a] &= ~nowe;
            for(int u = nowe._Find_first(); u < N; u = nowe._Find_next(u)) q.push({a, u, 0, d + 1});
        }
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
