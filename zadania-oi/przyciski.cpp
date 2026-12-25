// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wiersze i kolumny to wierzcholki grafu dwudzielnego, a przyciski to krawedzie. Szukamy niepustego zbioru krawedzi, w ktorym stopnie wszystkich wierzcholkow maja te sama parzystosc.
// 2. Stopnie parzyste: niepusty zbior istnieje dokladnie wtedy, gdy graf ma cykl. Wypisujemy wtedy ten cykl.
// 3. Bez cyklu graf jest lasem i potrzebne sa stopnie nieparzyste. Krawedz do ojca bierzemy dokladnie wtedy, gdy poddrzewo ma nieparzysty rozmiar.
// 4. Jest to mozliwe tylko, gdy kazde drzewo ma parzysta liczbe wierzcholkow.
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N = 200005;
int n, m, f[N], par[N], pe[N], sz[N];
bool vis[N];
vector<pii> adj[N]; // sasiad, numer krawedzi

int find(int x){ return f[x] == x ? x : f[x] = find(f[x]); }

// przejscie wszerz od r, zwraca kolejnosc odwiedzania
vector<int> bfs(int r){
    vector<int> q = {r};
    vis[r] = true;
    for(int i = 0; i < (int)q.size(); i++){
        int v = q[i];
        for(pii e : adj[v]){
            if(vis[e.first]) continue;
            vis[e.first] = true;
            par[e.first] = v;
            pe[e.first] = e.second;
            q.pb(e.first);
        }
    }
    return q;
}

void print(vector<int>& res){
    cout << "TAK" << endl << res.size() << endl;
    for(int i = 0; i < (int)res.size(); i++) cout << (i ? " " : "") << res[i];
    cout << endl;
}

void solve(){
    n = rd(); m = rd();
    for(int i = 1; i <= 2 * n; i++) f[i] = i;
    vector<int> res;
    for(int i = 1; i <= m; i++){
        int u = rd(), v = n + rd();
        if(find(u) == find(v)){
            // krawedz zamyka cykl: wypisujemy ja i sciezke u-v
            bfs(u);
            res.pb(i);
            for(int x = v; x != u; x = par[x]) res.pb(pe[x]);
            print(res);
            return;
        }
        f[find(u)] = find(v);
        adj[u].pb({v, i});
        adj[v].pb({u, i});
    }
    for(int r = 1; r <= 2 * n; r++){
        if(vis[r]) continue;
        vector<int> q = bfs(r);
        if(q.size() % 2){
            cout << "NIE" << endl;
            return;
        }
        for(int i = (int)q.size() - 1; i > 0; i--){
            int v = q[i];
            sz[v]++;
            sz[par[v]] += sz[v];
            if(sz[v] % 2) res.pb(pe[v]);
        }
    }
    print(res);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
