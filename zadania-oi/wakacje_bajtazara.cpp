// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W dni pisania Bajtazar stoi w pewnym "centrum" u, a zwiedza sasiadow u; z jednego centrum mozna zwiedzic wszystkich sasiadow.
// 2. Do kolejnego centrum przechodzi sie przez wspolnego sasiada v, ktory moze byc zwiedzony tylko raz, wiec centra ukladaja sie w sciezke co drugi wierzcholek.
// 3. Wynik sciezki u1,v1,u2,v2,...: suma S(u_i) minus suma w(v_i), gdzie S(u) = suma wag sasiadow u.
// 4. Dp na drzewie jak dla srednicy: f[u] = S(u) + max(0, max po synach v z (g[v]-w(v))), g[v] = max f po synach v.
// 5. Sciezka moze miec najwyzszy punkt w centrum (dwa najlepsze ramiona) albo w laczniku v (dwa najlepsze f synow).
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
    int n=rd();
    vector<int> w(n+1);
    for(int i=1;i<=n;i++) w[i]=rd();
    if(n==1){ cout << w[1] << "\n1\n1\n"; return; }
    // listy sasiedztwa w jednej tablicy
    vector<int> st(n+2,0),to(2*n-2),ea(n-1),eb(n-1);
    for(int i=0;i<n-1;i++) ea[i]=rd(), eb[i]=rd(), st[ea[i]+1]++, st[eb[i]+1]++;
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    vector<int> pos(st.begin(),st.end()-1);
    for(int i=0;i<n-1;i++) to[pos[ea[i]]++]=eb[i], to[pos[eb[i]]++]=ea[i];
    // kolejnosc bfs
    vector<int> q={1},par(n+1,0);
    q.reserve(n);
    for(int i=0;i<(int)q.size();i++){
        int v=q[i];
        for(int j=st[v];j<st[v+1];j++) if(to[j]!=par[v]) par[to[j]]=v, q.pb(to[j]);
    }
    // f[u] = najlepszy lancuch w dol z centrum u; nx[u] = syn-lacznik (0 = brak)
    // g1,g2[v] = dwaj synowie v o najlepszym f
    vector<ll> f(n+1),S(n+1,0);
    vector<int> nx(n+1,0),g1(n+1,0),g2(n+1,0);
    ll best=-1;
    int bu=0,ba=0,bb=0;                      // szczyt i dwa ramiona
    bool isc=true;                           // czy szczyt jest centrum
    for(int i=n-1;i>=0;i--){
        int u=q[i];
        ll x1=0,x2=0;
        int a=0,b=0;
        for(int j=st[u];j<st[u+1];j++){
            int v=to[j];
            S[u]+=w[v];
            if(v==par[u]) continue;
            // ramie centrum u przez lacznik v
            if(g1[v]){
                ll x=f[g1[v]]-w[v];
                if(x>x1) x2=x1, b=a, x1=x, a=v;
                else if(x>x2) x2=x, b=v;
            }
            // najlepsi synowie (u jako lacznik)
            if(!g1[u] || f[v]>f[g1[u]]) g2[u]=g1[u], g1[u]=v;
            else if(!g2[u] || f[v]>f[g2[u]]) g2[u]=v;
        }
        f[u]=S[u]+x1;
        nx[u]=a;
        if(S[u]+x1+x2>best) best=S[u]+x1+x2, bu=u, ba=a, bb=b, isc=true;
        if(g2[u] && f[g1[u]]+f[g2[u]]-w[u]>best) best=f[g1[u]]+f[g2[u]]-w[u], bu=u, ba=g1[u], bb=g2[u], isc=false;
    }
    // odtworzenie sciezki: centra i laczniki na zmiane
    auto down=[&](int u){                    // od centrum u w dol
        vector<int> r={u};
        while(nx[u]) r.pb(nx[u]), u=g1[nx[u]], r.pb(u);
        return r;
    };
    vector<int> p;
    if(isc){
        if(ba) p=down(g1[ba]), reverse(p.begin(),p.end()), p.pb(ba);
        p.pb(bu);
        if(bb){ p.pb(bb); for(int x:down(g1[bb])) p.pb(x); }
    }else{
        p=down(ba);
        reverse(p.begin(),p.end());
        p.pb(bu);
        for(int x:down(bb)) p.pb(x);
    }
    // zwiedzamy: zwykli sasiedzi centrum, potem lacznik do nastepnego
    vector<int> res;
    for(size_t i=0;i<p.size();i+=2){
        int u=p[i],l=i ? p[i-1] : 0,r=i+1<p.size() ? p[i+1] : 0;
        auto visit=[&](int v){ if(!res.empty()) res.pb(u); res.pb(v); };
        for(int j=st[u];j<st[u+1];j++) if(to[j]!=l && to[j]!=r) visit(to[j]);
        if(r) visit(r);
    }
    cout << best << '\n' << (res.size()+1)/2 << '\n';
    for(size_t i=0;i<res.size();i++) cout << res[i] << (i+1<res.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
