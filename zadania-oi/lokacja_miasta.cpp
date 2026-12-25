// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wymagania tworza graf dwudzielny (aleje - ulice). W spojnej skladowej wszystko jest wyznaczone przez szerokosc t jednej alei: w_a = t * r_a, h_b = s_b / t (r_a, s_b wymierne z BFS). Zgodnosc cykli sprawdzamy rownoscia r_a * s_b = p.
// 2. Calkowitosc: t jest wielokrotnoscia mianownikow r_a i dzielnikiem wszystkich s_b. Do tego t dzieli p dowolnego wymagania alei startowej, wiec kandydaci to dzielniki tego p (najwyzej 240).
// 3. Kazda skladowa ma wiec skonczenie wiele opcji (W_c, H_c). Minimalizujemy (suma W)(suma H). Iloczyn jest quasi-wklesly, wiec minimum lezy w wierzcholku dolno-lewej otoczki sumy Minkowskiego.
// 4. Bierzemy dolne otoczki opcji kazdej skladowej, sortujemy wszystkie krawedzie po nachyleniu i sprawdzamy kolejne wierzcholki sumy. Wolne aleje i ulice maja szerokosc 1.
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

typedef long long ll;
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

ll gcdl(ll a, ll b){ while(b){ a %= b; swap(a, b); } return a; }

void solve(){
    int n = rd(), m = rd(), l = rd();
    rd(); // r
    vector<vector<pii>> adj(n + m); // (sasiad, p)
    for(int i = 0; i < l; i++){
        int a = rd() - 1, b = rd() - 1, p = rd();
        adj[a].pb({n + b, p});
        adj[n + b].pb({a, p});
    }
    vector<ll> num(n + m), den(n + m);
    vector<char> vis(n + m, 0);
    ll W0 = 0, H0 = 0;
    vector<pair<ll,ll>> edges; // krawedzie otoczek (dW, dH)
    auto fail = [&](){ cout << "NIE" << endl; };
    for(int st = 0; st < n + m; st++){
        if(adj[st].empty()){ (st < n ? W0 : H0) += 1; continue; }
        if(vis[st] || st >= n) continue;
        // BFS: aleja a ma w = t*num/den, ulica b ma h = num/t (den = 1)
        vector<int> q = {st};
        vis[st] = 1; num[st] = 1; den[st] = 1;
        for(int i = 0; i < (int)q.size(); i++){
            int u = q[i];
            for(pii e : adj[u]){
                int v = e.first;
                ll p = e.second;
                if(vis[v]) continue;
                if(u < n){
                    if(p * den[u] % num[u]){ fail(); return; }
                    num[v] = p * den[u] / num[u]; den[v] = 1;
                }else{
                    // w_v = p / h_u = t * p / s_u
                    ll g = gcdl(num[u], p);
                    num[v] = p / g; den[v] = num[u] / g;
                    if(den[v] > 1000000){ fail(); return; }
                }
                vis[v] = 1;
                q.pb(v);
            }
        }
        // zgodnosc wszystkich wymagan i warunki na t
        ll L = 1, G = 0;
        for(int u : q){
            if(u < n){
                for(pii e : adj[u]) if(num[u] * num[e.first] != (ll)e.second * den[u]){ fail(); return; }
                L = L / gcdl(L, den[u]) * den[u];
                if(L > 1000000){ fail(); return; }
            }else G = gcdl(G, num[u]);
        }
        // t = szerokosc alei st dzieli p jej pierwszego wymagania
        ll p0 = adj[st][0].second;
        vector<ll> ts;
        for(ll d = 1; d * d <= p0; d++)
            if(p0 % d == 0){
                auto ok = [&](ll x){ return x % L == 0 && G % x == 0; };
                if(ok(d)) ts.pb(d);
                if(d * d != p0 && ok(p0 / d)) ts.pb(p0 / d); // bez duplikatu sqrt(p0)
            }
        if(ts.empty()){ fail(); return; }
        sort(ts.begin(),ts.end());
        // opcje skladowej i ich dolna otoczka
        vector<pair<ll,ll>> h;
        for(ll t : ts){
            ll W = 0, H = 0;
            for(int u : q){
                if(u < n) W += t / den[u] * num[u];
                else H += num[u] / t;
            }
            while(h.size() >= 2){
                auto& o = h[h.size() - 2];
                auto& a = h.back();
                if((a.first - o.first) * (H - o.second) - (a.second - o.second) * (W - o.first) <= 0) h.pop_back();
                else break;
            }
            h.pb({W, H});
        }
        W0 += h[0].first; H0 += h[0].second;
        for(int i = 1; i < (int)h.size(); i++) edges.pb({h[i].first - h[i - 1].first, h[i].second - h[i - 1].second});
    }
    // suma Minkowskiego: krawedzie wedlug rosnacego nachylenia dH/dW
    sort(edges.begin(),edges.end(), [](const pair<ll,ll>& a, const pair<ll,ll>& b){
        return a.second * b.first < b.second * a.first;
    });
    ll best = W0 * H0;
    for(auto& e : edges){
        W0 += e.first; H0 += e.second;
        best = min(best, W0 * H0);
    }
    cout << "TAK" << endl << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
