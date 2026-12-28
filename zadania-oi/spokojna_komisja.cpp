// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. To 2-SAT: z kazdej partii wybieramy dokladnie jednego z dwoch poslow.
// 2. Jesli a i b sie nie lubia, to wybor a wymusza partnera b, a wybor b wymusza partnera a. Partner posla v (od 0) to v ^ 1.
// 3. Jesli posel i jego partner sa w jednej silnie spojnej skladowej, odpowiedz to NIE.
// 4. Inaczej wybieramy tego, ktorego skladowa jest pozniej w porzadku topologicznym. W algorytmie Tarjana ma ona mniejszy numer.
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

const int N = 16005;
vector<int> g[N];
int wej[N], low[N], skl[N], czas, ile;
vector<int> stos;

void dfs(int v){
    wej[v] = low[v] = ++czas;
    stos.pb(v);
    for(int u : g[v]){
        if(!wej[u]) dfs(u);
        if(!skl[u]) low[v] = min(low[v], low[u]);
    }
    if(low[v] == wej[v]){ // v jest korzeniem skladowej
        ile++;
        int u;
        do {
            u = stos.back();
            stos.pop_back();
            skl[u] = ile;
        } while(u != v);
    }
}

void solve(){
    int n, m;
    cin >> n >> m;
    while(m--){
        int a, b;
        cin >> a >> b;
        a--, b--;
        g[a].pb(b ^ 1);
        g[b].pb(a ^ 1);
    }
    for(int i = 0; i < 2 * n; i++) if(!wej[i]) dfs(i);
    for(int i = 0; i < 2 * n; i += 2) if(skl[i] == skl[i + 1]){
        cout << "NIE" << endl;
        return;
    }
    for(int i = 0; i < 2 * n; i += 2) cout << (skl[i] < skl[i + 1] ? i : i + 1) + 1 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
