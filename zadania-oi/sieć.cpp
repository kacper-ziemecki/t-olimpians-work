// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla serwera liczy sie tylko najwiekszy zasieg D[v] wirusa, ktory go zainfekowal (antywirus usuwa wszystkie).
// 2. Ukorzeniamy drzewo. best[v] = najwieksza wartosc D[a] - odl(a,v) po a z poddrzewa v = max(D[v], best[syn]-1).
// 3. Zmiana w a wplywa tylko na 500 przodkow; maksimum po synach trzymamy w drzewkach turniejowych,
//    a wspinaczke przerywamy, gdy wartosc sie nie zmienila.
// 4. Serwer v jest zaklocany, gdy M(v) >= 0, gdzie M(v) = max(best[v], M(ojciec)-1) uwzglednia wirusy z calego drzewa.
// 5. Zapytanie: dla lca liczymy M z 500 przodkow, a potem schodzimy w dol sciezkami do a i b - razem O(1000).
// 6. Zmienne sa static, by nie kolidowaly z programem oceniajacym. Numeracja w kolejnosci bfs: synowie maja kolejne numery (wspolna tablica na turnieje), a ojciec zawsze mniejszy numer od syna.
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

static int n;
static vector<int> ea,eb;                         // krawedzie
static vector<int> id,par,fc,dg;                    // numer bfs, ojciec, pierwszy syn, liczba synow
static vector<short> D,best,T;                      // T[2*fc[v]..] = turniej synow v
static bool ready=false;

void inicjuj(int _n){
    n=_n;
    ea.reserve(n);
    eb.reserve(n);
}

void polaczenie(int a,int b){
    ea.pb(a);
    eb.pb(b);
}

static void build(){
    ready=true;
    vector<int> st(n+2,0),to(2*n),q;
    for(size_t i=0;i<ea.size();i++) st[ea[i]+1]++, st[eb[i]+1]++;
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    vector<int> pos(st);
    for(size_t i=0;i<ea.size();i++) to[pos[ea[i]]++]=eb[i], to[pos[eb[i]]++]=ea[i];
    id.assign(n+1,-1);
    par.assign(n,-1);
    fc.assign(n,0);
    dg.assign(n,0);
    q.reserve(n);
    q.pb(1);
    id[1]=0;
    for(int i=0;i<(int)q.size();i++){
        fc[i]=q.size();
        for(int j=st[q[i]];j<st[q[i]+1];j++) if(id[to[j]]<0){
            id[to[j]]=q.size();
            par[q.size()]=i;
            q.pb(to[j]);
        }
        dg[i]=(int)q.size()-fc[i];
    }
    D.assign(n,-1);
    best.assign(n,-1);
    T.assign(2*n+2,-1);
}

// przelicza best w gore od v
static void fix(int v){
    while(true){
        short x=D[v];
        if(dg[v]) x=max(x,T[2*fc[v]+1]);
        if(x==best[v]) return;
        best[v]=x;
        if(!v) return;
        int p=par[v];
        short *t=&T[2*fc[p]];
        int i=dg[p]+v-fc[p];
        t[i]=max(x-1,-1);
        for(;i>1;i/=2){
            short y=max(t[i],t[i^1]);
            if(t[i/2]==y) return;
            t[i/2]=y;
        }
        v=p;
    }
}

void wirus(int a,int d){
    if(!ready) build();
    a=id[a];
    if(D[a]>=d) return;
    D[a]=d;
    fix(a);
}

void antywirus(int a){
    if(!ready) build();
    a=id[a];
    D[a]=-1;
    fix(a);
}

int ryzyko(int a,int b){
    if(!ready) build();
    a=id[a];
    b=id[b];
    static vector<int> pa,pb_;               // sciezki od a i b do lca (bez lca)
    pa.clear();
    pb_.clear();
    while(a!=b){
        if(a>b) pa.pb(a), a=par[a];
        else pb_.pb(b), b=par[b];
    }
    int m=-1;
    for(int i=0,v=a;i<=500 && v>=0;i++,v=par[v]) m=max(m,best[v]-i);
    int res=m>=0;
    for(auto *s:{&pa,&pb_}){
        int x=m;
        for(int i=(int)s->size()-1;i>=0;i--){
            x=max<int>(best[(*s)[i]],x-1);
            res+=x>=0;
        }
    }
    return res;
}
