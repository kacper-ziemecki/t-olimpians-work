// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przekupienie agenta pozwala aresztowac wszystkich osiagalnych z niego w grafie "kto kogo rozpracowal".
// 2. Jesli jakis agent nie jest osiagalny z zadnego przekupnego, odpowiedz to NIE i jego numer.
// 3. W silnie spojnej skladowej wystarczy jeden agent. Skladowa, do ktorej nic nie wchodzi, wymaga
//    przekupienia kogos z niej, a reszta jest osiagalna z takich skladowych.
// 4. Wynik to suma najtanszych agentow ze skladowych bez krawedzi wchodzacych (algorytm Kosaraju).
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

const int N = 3005, INF = 1e9;
vector<int> g[N], gr[N], kol;
int cena[N], skl[N], mn[N];
bool odw[N], wchodzi[N];

void dfs(int u){
    odw[u] = true;
    for(int v : g[u]) if(!odw[v]) dfs(v);
    kol.pb(u);
}

void dfs2(int u, int s){        // skladowa s w odwroconym grafie
    skl[u] = s;
    mn[s] = min(mn[s], cena[u]);
    for(int v : gr[u]) if(!skl[v]) dfs2(v, s);
}

void solve(){
    int n, p, r;
    cin >> n >> p;
    fill(cena, cena + N, INF);
    fill(mn, mn + N, INF);
    while(p--){
        int a, c;
        cin >> a >> c;
        cena[a] = c;
    }
    cin >> r;
    while(r--){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        gr[b].pb(a);
    }

    // kogo da sie aresztowac
    for(int i = 1; i <= n; i++) if(cena[i] < INF && !odw[i]) dfs(i);
    for(int i = 1; i <= n; i++)
        if(!odw[i]){
            cout << "NIE" << endl << i << endl;
            return;
        }

    // silnie spojne skladowe
    fill(odw, odw + N, false);
    kol.clear();
    for(int i = 1; i <= n; i++) if(!odw[i]) dfs(i);
    reverse(kol.begin(), kol.end());
    int s = 0;
    for(int u : kol) if(!skl[u]) dfs2(u, ++s);

    for(int u = 1; u <= n; u++)
        for(int v : g[u])
            if(skl[u] != skl[v]) wchodzi[skl[v]] = true;
    int wyn = 0;
    for(int i = 1; i <= s; i++) if(!wchodzi[i]) wyn += mn[i];
    cout << "TAK" << endl << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
