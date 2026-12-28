// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trzy wierzcholki drzewa maja wspolny srodek s; odleglosci do niego to x=(d12+d31-d23)/2 itd. - musza byc calkowite i nieujemne.
// 2. Dla x >= y >= z szukamy wierzcholka s, ktory w trzech roznych kierunkach ma galezie glebokosci co najmniej x, y, z.
// 3. Dla kazdego wierzcholka liczymy trzy najglebsze galezie a >= b >= c (przekorzenianie) wraz z ich koncami.
// 4. Offline: zapytania malejaco po x, dokladamy wierzcholki z a >= x; drzewo Fenwicka po b trzyma najwieksze c, pytamy o b >= y.
// 5. Punkt w odleglosci x od s na drodze do konca galezi e znajdujemy skokami po przodkach (w gore od s albo od e).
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

struct br{ int len,end,dir; };               // glebokosc galezi, jej koniec, sasiad w jej kierunku
int up[19][300005],dep[300005];

int anc(int v,int k){
    for(int j=0;k;j++,k/=2) if(k&1) v=up[j][v];
    return v;
}

void solve(){
    int n=rd(),q=rd();
    vector<vector<int>> g(n+1);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b);
        g[b].pb(a);
    }
    vector<int> o={1};
    up[0][1]=1;
    for(int i=0;i<(int)o.size();i++){
        int v=o[i];
        for(int u:g[v]) if(u!=up[0][v]) up[0][u]=v, dep[u]=dep[v]+1, o.pb(u);
    }
    for(int j=1;j<19;j++) for(int i=1;i<=n;i++) up[j][i]=up[j-1][up[j-1][i]];
    // trzy najglebsze galezie
    vector<array<br,3>> t(n+1);
    for(int i=1;i<=n;i++) t[i].fill({0,i,0});
    auto ins=[&](int v,br x){
        for(br &y:t[v]) if(x.len>y.len) swap(x,y);
    };
    for(int i=n-1;i;i--){
        int v=o[i];
        ins(up[0][v],{t[v][0].len+1,t[v][0].end,v});
    }
    for(int i=1;i<n;i++){
        int v=o[i],p=up[0][v];
        br x=t[p][0].dir==v ? t[p][1] : t[p][0];
        ins(v,{x.len+1,x.end,p});
    }
    // zapytania: (odleglosc od srodka, ktory wierzcholek) malejaco
    vector<array<pii,3>> w(q);
    vector<int> qs,ans(q,0);
    for(int i=0;i<q;i++){
        int a=rd(),b=rd(),c=rd();
        if((a+b+c)%2) continue;
        int x=(a+c-b)/2,y=(a+b-c)/2,z=(b+c-a)/2;
        if(min({a+c-b,a+b-c,b+c-a})<0) continue;
        w[i]={pii{x,0},pii{y,1},pii{z,2}};
        sort(w[i].rbegin(),w[i].rend());
        qs.pb(i);
    }
    sort(qs.begin(),qs.end(),[&](int a,int b){ return w[a][0].first>w[b][0].first; });
    sort(o.begin(),o.end(),[&](int a,int b){ return t[a][0].len>t[b][0].len; });
    vector<int> f(n+2,0);                    // Fenwick na sufiksie b: wierzcholek o najwiekszym c
    t[0].fill({-1,0,0});
    size_t j=0;
    for(int i:qs){
        for(;j<o.size() && t[o[j]][0].len>=w[i][0].first;j++){
            int v=o[j];
            for(int k=t[v][1].len+1;k;k-=k&-k) if(t[f[k]][2].len<t[v][2].len) f[k]=v;
        }
        int b=0;
        for(int k=w[i][1].first+1;k<=n;k+=k&-k) if(t[f[k]][2].len>t[b][2].len) b=f[k];
        if(t[b][2].len>=w[i][2].first) ans[i]=b;
    }
    for(int i=0;i<q;i++){
        int s=ans[i],r[3]={0,0,0};
        if(!s){ cout << "NIE\n"; continue; }
        for(int k=0;k<3;k++){
            auto [x,who]=w[i][k];
            br e=t[s][k];
            int h=dep[s]-(dep[s]+dep[e.end]-e.len)/2;     // kroki w gore do lca
            r[who]=x<=h ? anc(s,x) : anc(e.end,e.len-x);
        }
        cout << "TAK " << r[0] << ' ' << r[1] << ' ' << r[2] << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
