// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy czworki z dokladnie jedna brakujaca para: krawedz uv oraz dwoch wspolnych sasiadow u i v, ktorzy sie nie znaja.
// 2. Takiej czworki nie ma wtedy i tylko wtedy, gdy wspolni sasiedzi kazdej krawedzi tworza klike, czyli krawedzie dziela sie na kliki K, a kazda krawedz kliki K ma dokladnie |K|-2 wspolnych sasiadow.
// 3. Liczbe wspolnych sasiadow kazdej krawedzi liczymy wypisujac trojkaty w O(m sqrt m) (krawedzie skierowane od mniejszego stopnia).
// 4. Dla nieobsluzonej krawedzi z trojkatem budujemy K = {u, v} + wspolni sasiedzi i sprawdzamy wszystkie pary. Brak krawedzi albo za duzy licznik od razu wskazuje szukana czworke. Kazda krawedz sprawdzamy raz, wiec lacznie O(m log m).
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

void solve(){
    int t = rd();
    while(t--){
        int n = rd(), m = rd();
        vector<int> eu(m), ev(m);
        vector<vector<pii>> adj(n + 1); // (sasiad, numer krawedzi), posortowane
        for(int e = 0; e < m; e++){
            eu[e] = rd(); ev[e] = rd();
            adj[eu[e]].pb({ev[e], e});
            adj[ev[e]].pb({eu[e], e});
        }
        for(int v = 1; v <= n; v++) sort(adj[v].begin(),adj[v].end());
        auto eid = [&](int x, int y){
            auto it = lower_bound(adj[x].begin(),adj[x].end(), pii(y, -1));
            return (it != adj[x].end() && it->first == y) ? it->second : -1;
        };
        // trojkaty: krawedzie skierowane do wierzcholka o wiekszym (stopien, numer)
        auto before = [&](int x, int y){
            return adj[x].size() != adj[y].size() ? adj[x].size() < adj[y].size() : x < y;
        };
        vector<vector<pii>> out(n + 1);
        for(int e = 0; e < m; e++){
            if(before(eu[e], ev[e])) out[eu[e]].pb({ev[e], e});
            else out[ev[e]].pb({eu[e], e});
        }
        vector<int> cnt(m, 0), mark(n + 1, 0);
        for(int u = 1; u <= n; u++){
            for(pii x : out[u]) mark[x.first] = x.second + 1;
            for(pii x : out[u])
                for(pii y : out[x.first])
                    if(mark[y.first]){ cnt[x.second]++; cnt[y.second]++; cnt[mark[y.first] - 1]++; }
            for(pii x : out[u]) mark[x.first] = 0;
        }
        // wspolni sasiedzi x i y
        auto common = [&](int x, int y){
            vector<int> C;
            if(adj[x].size() > adj[y].size()) swap(x, y);
            for(pii z : adj[x]) if(z.first != y && eid(y, z.first) >= 0) C.pb(z.first);
            return C;
        };
        vector<char> done(m, 0);
        vector<int> stamp(n + 1, 0);
        int T = 0;
        vector<int> res;
        for(int e = 0; e < m && res.empty(); e++){
            if(done[e] || cnt[e] == 0) continue;
            int u = eu[e], v = ev[e];
            vector<int> K = common(u, v);
            K.pb(u); K.pb(v);
            int s = K.size();
            // 1) czy K jest klika
            vector<int> ids;
            for(int i = 0; i < s && res.empty(); i++)
                for(int j = i + 1; j < s; j++){
                    int f = eid(K[i], K[j]);
                    if(f < 0){ res = {u, v, K[i], K[j]}; break; }
                    ids.pb(f);
                }
            if(!res.empty()) break;
            // 2) czy kazda krawedz K ma dokladnie s-2 wspolnych sasiadow
            for(int f : ids){
                if(cnt[f] != s - 2){
                    int x = eu[f], y = ev[f];
                    T++;
                    for(int z : K) stamp[z] = T;
                    int z = -1;
                    for(int c : common(x, y)) if(stamp[c] != T){ z = c; break; }
                    if(z >= 0) for(int q : K) if(q != x && q != y && eid(z, q) < 0){ res = {x, y, z, q}; break; }
                    break;
                }
                done[f] = 1;
            }
        }
        if(res.empty()) cout << "NIE" << endl;
        else cout << "TAK" << endl << res[0] << ' ' << res[1] << ' ' << res[2] << ' ' << res[3] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
