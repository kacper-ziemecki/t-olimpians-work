// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Znane pensje tworza gore drzewa, wiec nieznane to rozlaczne poddrzewa pod znanymi wierzcholkami.
// 2. Przegladamy kwoty od n w dol. Znana kwota "odblokowuje" poddrzewa nieznanych dzieci swojego pracownika.
// 3. Wolna kwota nalezy do korzenia ktoregos odblokowanego poddrzewa. Jesli jest tylko jedno, to jest pewna:
//    przypisujemy ja i odblokowujemy dzieci tego pracownika.
// 4. Jesli korzeni jest wiecej, nic nie wiadomo, dopoki wszystkie odblokowane poddrzewa nie zostana w calosci
//    wypelnione, czyli dopoki liczba wolnych kwot nie zrowna sie z liczba ich wierzcholkow.
// 5. Wystarcza wiec lista korzeni i licznik nieobsadzonych wierzcholkow, razem O(n).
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

const int N=1000005;
int par[N],z[N],at[N],head_[N],nxt_[N],deg[N],sz[N];
vector<int> roots;  // korzenie odblokowanych poddrzew
int cnt;            // ile odblokowanych wierzcholkow czeka na kwote

void unlock(int v){
    for(int u=head_[v];u;u=nxt_[u]) if(!z[u]) roots.pb(u), cnt+=sz[u];
}

void solve(){
    int n=rd(),boss=0;
    for(int i=1;i<=n;i++){
        par[i]=rd(), z[i]=rd(), sz[i]=1;
        if(z[i]) at[z[i]]=i;
        if(par[i]==i) boss=i;
        else nxt_[i]=head_[par[i]], head_[par[i]]=i, deg[par[i]]++;
    }
    // rozmiary poddrzew: zdejmujemy kolejne liscie
    vector<int> q;
    for(int i=1;i<=n;i++) if(!deg[i]) q.pb(i);
    for(int i=0;i<(int)q.size();i++){
        int v=q[i],p=par[v];
        if(v==boss) continue;
        sz[p]+=sz[v];
        if(!--deg[p]) q.pb(p);
    }
    if(!z[boss]) roots={boss}, cnt=n;
    bool unsure=false;
    for(int v=n;v;v--){
        if(at[v]){ unlock(at[v]); continue; }
        if(!unsure && roots.size()==1){
            int x=roots.back();
            roots.pop_back();
            cnt-=sz[x];
            z[x]=v;
            unlock(x);
        }
        else unsure=true, cnt--;
        if(!cnt) unsure=false, roots.clear();
    }
    for(int i=1;i<=n;i++) cout<<z[i]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
