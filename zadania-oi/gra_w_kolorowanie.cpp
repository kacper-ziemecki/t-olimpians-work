// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Gracze najpierw ida do siebie po sciezce (a, b), bo to odcina przeciwnika. Potem kazdy spokojnie koloruje swoja czesc.
//    Gracz 1 dostaje srodkowe pole, gdy odleglosc jest parzysta, i wygrywa, gdy jego czesc jest scisle wieksza.
// 2. Ukorzenmy drzewo w centroidzie c; da, db - glebokosci. Jesli da<=db, to srodek sciezki lezy po stronie b
//    (albo w LCA) i czesc z centroidem dostaje gracz 1 - ma co najmniej polowe pol. Gdy da>db, dostaje ja gracz 2.
//    Wiec gracz 1 wygrywa dla da<=db, o ile nie ma remisu wielkosci.
// 3. Remis jest tylko wtedy, gdy krawedz c-c2 dzieli drzewo na polowy (dwa centroidy) i to na niej konczy sie podzial:
//    a po stronie c, b w poddrzewie c2 oraz db=da lub db=da+1. Takie pary odejmujemy.
// 4. Przy zmianie zbioru zmieniamy wynik o liczbe par ze zmienianym polem: drzewa Fenwicka po glebokosciach
//    i zwykle liczniki dla remisow. Pary a=b tez odejmujemy.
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

const int N=5e5+5;
vector<int>g[N];
int n,dep[N],par[N],sz[N];
bool sec[N],inS[2][N]; // sec - czy w poddrzewie drugiego centroidu; inS[0] - zbior A, inS[1] - zbior B
int f[2][N],rem[2][N]; // rem[0][d] - pola A poza sec, rem[1][d] - pola B w sec, o glebokosci d

int cnt(int z,int d){ // ile elementow zbioru z ma glebokosc <= d
    int s=0;
    for(d++;d>0;d-=d&-d) s+=f[z][d];
    return s;
}

vector<int> bfs(int s){
    vector<int>q={s};
    par[s]=0; dep[s]=0;
    for(int i=0;i<(int)q.size();i++)
        for(int u:g[q[i]]) if(u!=par[q[i]]){
            par[u]=q[i];
            dep[u]=dep[q[i]]+1;
            q.pb(u);
        }
    return q;
}

void solve(){
    cin>>n;
    for(int i=1;i<n;i++){
        int a,b;
        cin>>a>>b;
        g[a].pb(b);
        g[b].pb(a);
    }
    auto q=bfs(1);
    int c=1;
    for(int i=n-1;i>=0;i--){
        int v=q[i];
        sz[v]++;
        sz[par[v]]+=sz[v];
    }
    for(int v:q) if(2*sz[v]>=n) c=v; // centroid
    // gdy sz[c]=n/2, drugim centroidem jest dawny ojciec c
    int c2=2*sz[c]==n?par[c]:0;
    for(int v:bfs(c)) sec[v]=(c2 && (v==c2 || sec[par[v]]));
    int size[2]={0,0};
    ll ans=0;
    auto change=[&](int z,int v,int s){ // s=1 dodaje v do zbioru z, s=-1 usuwa
        if(s<0) inS[z][v]=0;
        int d=dep[v];
        bool t=(z==1)==sec[v]; // czy v moze byc w parze remisowej
        auto upd=[&](){
            for(int i=d+1;i<=n;i+=i&-i) f[z][i]+=s;
            size[z]+=s;
            if(t) rem[z][d]+=s;
        };
        ll k=z==0?size[1]-cnt(1,d-1):cnt(0,d);
        k-=inS[!z][v]; // para a=b
        if(t && z==0) k-=rem[1][d]+rem[1][d+1];
        if(t && z==1) k-=rem[0][d]+(d?rem[0][d-1]:0);
        ans+=s*k;
        upd();
        if(s>0) inS[z][v]=1;
    };
    int sa,sb,qq;
    cin>>sa>>sb>>qq;
    for(int i=0;i<sa+sb;i++){
        int v;
        cin>>v;
        change(i>=sa,v,1);
    }
    cout<<ans<<endl;
    while(qq--){
        char z,t;
        int v;
        cin>>z>>t>>v;
        change(z=='B',v,t=='+'?1:-1);
        cout<<ans<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
