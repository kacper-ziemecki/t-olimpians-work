// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pomiar to warunki: kazdy punkt x jest glebszy od kazdego pozostalego punktu odcinka. Pozostale punkty tworza
//    najwyzej k+1 przedzialow.
// 2. Dodajemy wierzcholek M dla pomiaru: M >= wszystkich pozostalych, x >= M+1. Przedzialy zastepujemy wierzcholkami
//    drzewa przedzialowego (ojciec >= synow), wiec krawedzi jest O((m + suma k) log n).
// 3. W porzadku topologicznym przypisujemy kazdemu wierzcholkowi najmniejsza mozliwa wartosc. Sprzecznosc jest, gdy
//    powstaje cykl, studnia musialaby byc glebsza niz podano albo wartosc przekracza 10^9.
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

const int N=1<<17,V=2*N+200005;
int val[V],fix_[N],deg_[V],st[V+1],q[V];
vector<int> e;           // krawedzie drzewo -> M
vector<vector<int>> up;  // up[M] - punkty glebsze od M
vector<pii> seg;         // przedzialy [l,r) pozostalych punktow
vector<int> who;         // pomiary, do ktorych naleza przedzialy

template<class F> void cover(int l,int r,F f){  // wierzcholki drzewa pokrywajace [l,r)
    for(l+=N,r+=N;l<r;l/=2,r/=2){
        if(l&1) f(l++);
        if(r&1) f(--r);
    }
}

void solve(){
    int n=rd(),s=rd(),m=rd();
    while(s--){
        int p=rd();
        fix_[p-1]=rd();
    }
    up.resize(m);
    auto range=[&](int l,int r,int i){ if(l<r) seg.pb({l,r}), who.pb(i); };
    for(int i=0;i<m;i++){
        int l=rd()-1,r=rd(),k=rd();
        while(k--){
            int x=rd()-1;
            range(l,x,i);
            up[i].pb(x);
            l=x+1;
        }
        range(l,r,i);
    }
    // lista krawedzi w jednej tablicy: najpierw liczymy, potem wpisujemy
    for(auto& [l,r]:seg) cover(l,r,[&](int v){ st[v+1]++; });
    for(int i=0;i<2*N;i++) st[i+1]+=st[i];
    e.resize(st[2*N]);
    vector<int> pos(st,st+2*N);
    for(int i=0;i<(int)who.size();i++) cover(seg[i].first,seg[i].second,[&](int v){
        e[pos[v]++]=who[i];
        deg_[2*N+who[i]]++;
    });
    for(auto& u:up) for(int x:u) deg_[N+x]++;
    for(int i=1;i<N;i++) deg_[i]=2;
    int b=0,t=0,total=2*N+m;
    bool good=true;
    for(int i=1;i<total;i++){
        val[i]=1;
        if(!deg_[i]) q[t++]=i;
    }
    auto go=[&](int v,int x){
        val[v]=max(val[v],x);
        if(!--deg_[v]) q[t++]=v;
    };
    while(b<t && good){
        int v=q[b++];
        if(v>=N && v<2*N && fix_[v-N]){
            good=val[v]<=fix_[v-N];
            val[v]=fix_[v-N];
        }
        // wierzcholek M moze miec 10^9, ale wtedy punkty nad nim juz nie
        if(val[v]>1000000000) good=false;
        if(v>=2*N) for(int x:up[v-2*N]) go(N+x,val[v]+1);
        else{
            if(v>1) go(v/2,val[v]);
            for(int i=st[v];i<st[v+1];i++) go(2*N+e[i],val[v]);
        }
    }
    if(!good || b<total-1){
        cout<<"NIE\n";
        return;
    }
    cout<<"TAK\n";
    for(int i=0;i<n;i++) cout<<val[N+i]<<(i+1<n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
