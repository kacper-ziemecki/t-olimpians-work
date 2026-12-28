// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy cykl lezy w jednej dwuspojnej skladowej (wierzcholkowo), wiec skladowe badamy osobno.
// 2. Wszystkie cykle skladowej maja rowna dlugosc tylko wtedy, gdy jest ona cyklem albo sklada sie z k>=3 rozlacznych
//    sciezek tej samej dlugosci p miedzy dwoma wierzcholkami (wtedy ma k(k-1)/2 cykli dlugosci 2p).
// 3. W drugim przypadku dokladnie dwa wierzcholki maja stopien >2. Sprawdzamy to, idac sciezkami od jednego z nich;
//    nastepny wierzcholek to xor sasiadow bez poprzedniego.
// 4. Cykl dlugosci L daje 2L podrozy (poczatek i kierunek).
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

const int N=500005;
int n,m,st[N],it[N],num[N],low[N],par_[N],deg[N],x_[N];
ll L,cnt;  // wspolna dlugosc i liczba cykli

// sprawdza dwuspojna skladowa o podanych krawedziach (false - sa cykle roznych dlugosci)
bool check(const vector<pii>& e){
    if(e.size()==1) return true;  // most
    vector<int> vs,big;
    for(auto& [a,b]:e) for(auto [v,u]:{pii(a,b),pii(b,a)}){
        if(!deg[v]++) vs.pb(v);
        x_[v]^=u;
    }
    for(int v:vs) if(deg[v]>2) big.pb(v);
    ll len=e.size(),k=1;
    bool ok=true;
    if(!big.empty()){
        ok=big.size()==2 && deg[big[0]]==deg[big[1]];
        ll p=0;
        if(ok) for(auto& [a,b]:e) if(a==big[0] || b==big[0]){
            int prev=big[0],cur=a^b^prev,l=1;
            while(deg[cur]==2) prev=exchange(cur,x_[cur]^prev), l++;
            if(p && l!=p) ok=false;
            p=l;
        }
        k=deg[big[0]];
        k=k*(k-1)/2;
        len=2*p;
    }
    for(int v:vs) deg[v]=x_[v]=0;
    if(L && len!=L) ok=false;
    L=len;
    cnt+=k;
    return ok;
}
void solve(){
    n=rd(),m=rd();
    vector<pii> e(m),s;
    vector<int> adj(2*m);
    for(auto& [a,b]:e) a=rd()-1, b=rd()-1, st[a]++, st[b]++;
    for(int i=0;i<n;i++) st[i+1]+=st[i];
    for(auto& [a,b]:e) adj[--st[a]]=b, adj[--st[b]]=a;
    for(int i=0;i<n;i++) it[i]=st[i];
    // dwuspojne skladowe (DFS bez rekurencji), s - stos krawedzi
    int t=1;
    num[0]=low[0]=1;
    par_[0]=-1;
    for(int v=0;v!=-1;){
        if(it[v]<st[v+1]){
            int u=adj[it[v]++];
            if(!num[u]) s.pb({v,u}), num[u]=low[u]=++t, par_[u]=v, v=u;
            else if(u!=par_[v] && num[u]<num[v]) s.pb({v,u}), low[v]=min(low[v],num[u]);
            continue;
        }
        int p=par_[v];
        if(p!=-1){
            low[p]=min(low[p],low[v]);
            if(low[v]>=num[p]){
                vector<pii> c;
                do c.pb(s.back()), s.pop_back(); while(c.back()!=pii(p,v));
                if(!check(c)){
                    cout<<"NIE\n";
                    return;
                }
            }
        }
        v=p;
    }
    if(!L) cout<<"BRAK\n";
    else cout<<"TAK\n"<<L<<' '<<cnt%1000000007*2*L%1000000007<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
