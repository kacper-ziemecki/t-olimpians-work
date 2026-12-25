// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda krawedz lezy na dokladnie jednym cyklu, wiec gra konczy sie w wierzcholku, w ktorym sie zaczela.
// 2. W(v) = czy zaczynajacy wygrywa z v. Gracz wybiera cykl. Idac po cyklu, kto stanie w wierzcholku u z W(u)=1
//    (liczonym bez tego cyklu), ten wygrywa: gra tam i zmusza rywala do wyjscia albo wychodzi sam.
// 3. Cykl widziany z v: jest dobry, gdy w ktoras strone pierwszy taki u jest w parzystej odleglosci. Jesli takich u nie ma,
//    to cykl nieparzysty zmienia gracza, a parzysty nic nie zmienia. Pozostale cykle sa zle (nikt w nie nie wchodzi).
// 4. W(v)=1, gdy jest dobry cykl albo liczba pustych cykli nieparzystych jest nieparzysta.
// 5. Dwa przejscia po drzewie cykli (od dolu, a potem od gory) licza to dla wszystkich v w O(n+m).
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
int n,m,st[N],adj[2*N],dep[N],par_[N],it[N];
int good[N],odd[N];       // liczba dobrych i pustych nieparzystych cykli widzianych z wierzcholka
vector<vector<int>> cyc;  // cykle, na koncu najplytszy wierzcholek

bool win(int v){
    return good[v] || odd[v]&1;
}
// typ cyklu widzianego z pozycji i: 0 - zly lub obojetny, 1 - dobry, 2 - pusty nieparzysty; f, b - odleglosci do wygranych
int type(int L,int f,int b){
    if(f>=L) return L%2 ? 2 : 0;
    return f%2==0 || b%2==0;
}
void add(int v,int t,int x){
    if(t==1) good[v]+=x;
    if(t==2) odd[v]+=x;
}
void solve(){
    n=rd(),m=rd();
    vector<pii> e(m);
    for(auto& [a,b]:e) a=rd()-1, b=rd()-1, st[a+1]++, st[b+1]++;
    for(int i=0;i<n;i++) st[i+1]+=st[i], it[i]=st[i];
    for(auto& [a,b]:e) adj[it[a]++]=b, adj[it[b]++]=a;
    for(int i=0;i<n;i++) it[i]=st[i];
    // DFS bez rekurencji, krawedz w gore do przodka zamyka cykl
    par_[0]=-1;
    dep[0]=1;
    for(int v=0;v!=-1;){
        if(it[v]==st[v+1]){
            v=par_[v];
            continue;
        }
        int u=adj[it[v]++];
        if(!dep[u]) dep[u]=dep[v]+1, par_[u]=v, v=u;
        else if(u!=par_[v] && dep[u]<dep[v]){
            vector<int> c;
            for(int x=v;x!=u;x=par_[x]) c.pb(x);
            c.pb(u);
            cyc.pb(c);
        }
    }
    sort(cyc.begin(),cyc.end(),[](const vector<int>& a,const vector<int>& b){ return dep[a.back()]>dep[b.back()]; });
    vector<int> ty(cyc.size());
    // od dolu: typ cyklu widzianego z najplytszego wierzcholka
    for(size_t i=0;i<cyc.size();i++){
        auto& c=cyc[i];
        int L=c.size(),f=L,b=L;
        for(int k=L-2;k>=0;k--) if(win(c[k])) f=k+1;
        for(int k=0;k<L-1;k++) if(win(c[k])) b=L-1-k;
        ty[i]=type(L,f,b);
        add(c.back(),ty[i],1);
    }
    // od gory: typ cyklu widzianego z pozostalych wierzcholkow
    for(int i=(int)cyc.size()-1;i>=0;i--){
        auto& c=cyc[i];
        int L=c.size();
        vector<int> w(L),f(L),b(L);
        add(c.back(),ty[i],-1);
        for(int k=0;k<L;k++) w[k]=win(c[k]);
        add(c.back(),ty[i],1);
        for(int k=2*L-1,last=4*L;k>=0;k--){
            if(k<L) f[k]=last-k;
            if(w[k%L]) last=k;
        }
        for(int k=0,last=-4*L;k<2*L;k++){
            if(k>=L) b[k-L]=k-last;
            if(w[k%L]) last=k;
        }
        for(int k=0;k<L-1;k++) add(c[k],type(L,f[k],b[k]),1);
    }
    string out;
    for(int i=0;i<n;i++) out+=win(i) ? "1\n" : "2\n";
    cout<<out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
