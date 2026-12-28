// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po usunieciu krawedzi zostaja dwa drzewa o srednicach d1 i d2.
// 2. Najgorzej: laczymy konce srednic, wynik d1+d2+1. Najlepiej: laczymy srodki srednic, wynik
//    max(d1, d2, ceil(d1/2)+ceil(d2/2)+1).
// 3. Srednice obu czesci dla kazdej krawedzi liczymy w O(n): w poddrzewie zwyklym dp, a poza poddrzewem przechodzac
//    z ojca do syna (trzy najdluzsze ramiona i dwie najwieksze srednice wsrod dzieci).
// 4. Dla wybranych krawedzi srednice i jej srodek znajdujemy dwoma przeszukaniami BFS.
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
int n,st[N+1],par[N],ord[N],dist[N],from_[N],e[2*N],ea[N],eb[N];
int h[N],dia[N];    // wysokosc i srednica poddrzewa
int up[N],out_[N];  // najdluzsza droga od ojca v poza poddrzewem v i srednica tej reszty

// BFS od s z pominieciem wierzcholka ban, zwraca najdalszy wierzcholek
int bfs(int s,int ban){
    int m=0;
    ord[m++]=s, from_[s]=0, dist[s]=0;
    for(int i=0;i<m;i++){
        int v=ord[i];
        for(int j=st[v];j<st[v+1];j++) if(int x=e[j];x!=from_[v] && x!=ban) from_[x]=v, dist[x]=dist[v]+1, ord[m++]=x;
    }
    return ord[m-1];
}
// srodek (mid) albo koniec srednicy czesci z wierzcholkiem s po usunieciu krawedzi s-ban
int pick(int s,int ban,bool mid){
    int v=bfs(bfs(s,ban),ban);
    if(mid) for(int k=dist[v]/2;k--;) v=from_[v];
    return v;
}

void solve(){
    n=rd();
    for(int i=1;i<n;i++) ea[i]=rd(), eb[i]=rd(), st[ea[i]]++, st[eb[i]]++;
    for(int i=1;i<=n;i++) st[i]+=st[i-1];
    st[n+1]=st[n];
    for(int i=1;i<n;i++) e[--st[ea[i]]]=eb[i], e[--st[eb[i]]]=ea[i];
    bfs(1,0);
    copy(from_,from_+n+1,par);
    for(int i=n-1;i>=1;i--){
        int v=ord[i],p=par[v];
        dia[p]=max({dia[p],dia[v],h[p]+h[v]+1});
        h[p]=max(h[p],h[v]+1);
    }
    pii lo(INT_MAX,0),hi(-1,0);  // (wynik, dolny koniec usuwanej krawedzi)
    for(int i=0;i<n;i++){
        int v=ord[i];
        int a[3]={v>1 ? up[v]+1 : 0,0,0},b[2]={0,0};  // najdluzsze ramiona z v i srednice dzieci, malejaco
        for(int j=st[v];j<st[v+1];j++) if(int x=e[j];x!=par[v]){
            int y=h[x]+1,z=dia[x];
            for(int& t:a) if(y>t) swap(y,t);
            for(int& t:b) if(z>t) swap(z,t);
        }
        for(int j=st[v];j<st[v+1];j++) if(int x=e[j];x!=par[v]){
            // dwa najdluzsze ramiona z pominieciem x to a[p] i a[q]
            int y=h[x]+1,p=a[0]==y,q=a[0]==y || a[1]==y ? 2 : 1;
            up[x]=a[p];
            out_[x]=max({out_[v],b[b[0]==dia[x]],a[p]+a[q]});
            int d1=dia[x],d2=out_[x];
            lo=min(lo,pii(max({d1,d2,(d1+1)/2+(d2+1)/2+1}),x));
            hi=max(hi,pii(d1+d2+1,x));
        }
    }
    for(int t=0;t<2;t++){
        auto [k,x]=t ? hi : lo;
        int p=par[x],u=pick(x,p,!t),v=pick(p,x,!t);
        cout<<k<<' '<<x<<' '<<p<<' '<<u<<' '<<v<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
