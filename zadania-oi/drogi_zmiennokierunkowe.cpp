// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Skrzyzowanie v jest dobre, gdy z kazdym innym jest porownywalne: v dochodzi do niego albo ono dochodzi do v.
// 2. Sciskamy silnie spojne skladowe - zostaje graf acykliczny.
// 3. Usuwamy po kolei zrodla (sortowanie topologiczne z kolejka). Jesli przy usuwaniu v kolejka jest poza tym pusta,
//    to v jest jedynym zrodlem i dochodzi do wszystkich jeszcze nieusunietych. Jesli kolejka nie jest pusta,
//    to v jest nieporownywalne z innym zrodlem, wiec jest zle.
// 4. To samo robimy na grafie odwroconym. v jest dobre, gdy liczba osiagalnych z v i dochodzacych do v daje wszystkie inne.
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

const int N=500005;
int n,m,st[N],low[N],num[N],it[N],par_[N],comp[N],w[N],res[N],c;
vector<int> adj;

// listy sasiedztwa w jednej tablicy
void build(int k,const vector<pii>& e){
    fill(st,st+k+1,0);
    adj.assign(e.size(),0);
    for(auto& [a,b]:e) st[a]++;
    for(int i=0;i<k;i++) st[i+1]+=st[i];
    for(auto& [a,b]:e) adj[--st[a]]=b;
}
void scc(){  // algorytm Tarjana bez rekurencji
    vector<int> s;
    int t=0;
    for(int i=0;i<n;i++) it[i]=st[i], comp[i]=-1;
    for(int r=0;r<n;r++) if(!num[r]){
        par_[r]=-1;
        num[r]=low[r]=++t;
        s.pb(r);
        for(int v=r;v!=-1;){
            if(it[v]<st[v+1]){
                int u=adj[it[v]++];
                if(!num[u]) num[u]=low[u]=++t, par_[u]=v, s.pb(u), v=u;
                else if(comp[u]<0) low[v]=min(low[v],num[u]);
                continue;
            }
            if(low[v]==num[v]){
                while(comp[v]<0) comp[s.back()]=c, w[c]++, s.pop_back();
                c++;
            }
            int p=par_[v];
            if(p!=-1) low[p]=min(low[p],low[v]);
            v=p;
        }
    }
}
// do res[v] dodaje liczbe skrzyzowan osiagalnych z v
void count_(const vector<pii>& e){
    build(c,e);
    vector<int> deg(c),q;
    for(auto& [a,b]:e) deg[b]++;
    for(int i=0;i<c;i++) if(!deg[i]) q.pb(i);
    int left=n;
    for(size_t i=0;i<q.size();i++){
        int v=q[i];
        left-=w[v];
        res[v]+=i+1==q.size() ? left : -2*n;
        for(int k=st[v];k<st[v+1];k++) if(--deg[adj[k]]==0) q.pb(adj[k]);
    }
}
void solve(){
    n=rd(),m=rd();
    vector<pii> e(m),f;
    for(auto& [a,b]:e) a=rd()-1, b=rd()-1;
    build(n,e);
    scc();
    for(auto& [a,b]:e) if(comp[a]!=comp[b]) f.pb({comp[a],comp[b]});
    count_(f);
    for(auto& [a,b]:f) swap(a,b);
    count_(f);
    vector<int> r;
    for(int i=0;i<n;i++) if(res[comp[i]]+w[comp[i]]==n) r.pb(i+1);
    cout<<r.size()<<'\n';
    for(size_t i=0;i<r.size();i++) cout<<(i ? " " : "")<<r[i];
    cout<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
