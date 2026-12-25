// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trzeba wybrac najmniejszy zbior wierzcholkow drzewa, ktory trafia w kazda sciezke c_i - d_i (koniec sciezki tez sie liczy).
// 2. Klasyczny zachlan: sciezki sortujemy malejaco po glebokosci LCA. Jesli sciezka nie jest jeszcze trafiona, bierzemy jej LCA. LCA lezy najwyzej z wierzcholkow sciezki, wiec trafia najwiecej pozostalych sciezek.
// 3. Sprawdzanie trafienia: oznaczenie v dodaje +1 na przedziale [tin v, tout v] (Fenwick). Punkt u zwraca liczbe oznaczonych przodkow u.
// 4. Wszystkie wybrane wierzcholki sa wyzej od LCA biezacej sciezki albo w innych poddrzewach. Sciezka jest trafiona, gdy cnt(u) + cnt(v) - 2*cnt(l) + [l oznaczone] > 0.
// 5. LCA liczymy przez HLD, wszystko iteracyjnie (n do 5e5).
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

typedef pair<int,int> pii;

int n, q;
vector<int> g[500005];
int par[500005], dep[500005], sz[500005], heavy[500005], head[500005], tin[500005], tout[500005];
bool marked[500005];
int fw[500005];
void add(int i, int v){ for(; i <= n; i += i & -i) fw[i] += v; }
int qry(int i){ int s = 0; for(; i > 0; i -= i & -i) s += fw[i]; return s; }

int lca(int a, int b){
    while(head[a] != head[b]){
        if(dep[head[a]] < dep[head[b]]) swap(a, b);
        a = par[head[a]];
    }
    return dep[a] < dep[b] ? a : b;
}

void solve(){
    cin >> n >> q;
    for(int i = 0; i < n - 1; i++){
        int a, b; cin >> a >> b;
        g[a].pb(b); g[b].pb(a);
    }
    // kolejnosc BFS -> rozmiary i ciezkie dzieci od konca
    vector<int> ord = {1};
    par[1] = 0;
    for(int i = 0; i < (int)ord.size(); i++){
        int v = ord[i];
        for(int u : g[v]) if(u != par[v]){ par[u] = v; dep[u] = dep[v] + 1; ord.pb(u); }
    }
    for(int i = n - 1; i >= 0; i--){
        int v = ord[i]; sz[v]++;
        if(par[v]){
            sz[par[v]] += sz[v];
            if(!heavy[par[v]] || sz[v] > sz[heavy[par[v]]]) heavy[par[v]] = v;
        }
    }
    // DFS iteracyjny: najpierw ciezkie dziecko -> tin/tout i glowy sciezek
    int timer = 0;
    vector<pii> st = {{1, 0}};
    head[1] = 1;
    while(!st.empty()){
        auto [v, phase] = st.back(); st.pop_back();
        if(phase == 1){ tout[v] = timer; continue; }
        tin[v] = ++timer;
        st.pb({v, 1});
        for(int u : g[v]) if(u != par[v] && u != heavy[v]){ head[u] = u; st.pb({u, 0}); }
        if(heavy[v]){ head[heavy[v]] = head[v]; st.pb({heavy[v], 0}); }
    }
    vector<array<int, 3>> pr(q); // {glebokosc lca, c, d}
    for(auto &p : pr){
        cin >> p[1] >> p[2];
        p[0] = dep[lca(p[1], p[2])];
    }
    sort(pr.begin(), pr.end(), greater<array<int, 3>>());
    vector<int> res;
    for(auto &p : pr){
        int a = p[1], b = p[2], l = lca(a, b);
        int hit = qry(tin[a]) + qry(tin[b]) - 2 * qry(tin[l]) + marked[l];
        if(hit == 0){
            marked[l] = true; res.pb(l);
            add(tin[l], 1); add(tout[l] + 1, -1);
        }
    }
    cout << res.size() << endl;
    for(int i = 0; i < (int)res.size(); i++) cout << res[i] << " \n"[i + 1 == (int)res.size()];
    if(res.empty()) cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
