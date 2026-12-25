// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy wartosci wielomianu chromatycznego grafu w punkcie k; kazde podzadanie wymaga innej metody.
// 2. n <= 15: liczymy podzialy zbioru wierzcholkow na j zbiorow niezaleznych (dp po maskach, 3^n), wynik to suma a_j*k(k-1)...(k-j+1).
// 3. m <= 24: zasada wlaczen i wylaczen po krawedziach: suma (-1)^|S| * k^(liczba spojnych po dodaniu S).
// 4. Jesli krawedz laczy wierzcholki juz polaczone, to wybor z nia i bez niej sie znosi, wiec taka galaz ma wartosc 0 - mocne obciecie.
// 5. Kazdy ma stopien 2: graf to rozlaczne cykle, a cykl dlugosci L ma (k-1)^L + (-1)^L*(k-1) kolorowan; rozne dlugosci grupujemy (jest ich O(sqrt n)).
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

const ll MOD=1000000007;
int n,m,q;
vector<pii> e;
vector<int> p;        // find & union bez kompresji (z cofaniem)
ll cnt[30];           // cnt[s] = suma znakow wyborow s krawedzi bez cyklu

ll pw(ll a,ll b){
    ll r=1;
    for(a%=MOD;b;b>>=1,a=a*a%MOD) if(b&1) r=r*a%MOD;
    return r;
}

int fnd(int x){ while(p[x]>=0) x=p[x]; return x; }

// i = rozwazana krawedz, s = liczba wybranych
void go(int i,int s){
    if(i==m){ cnt[s]+=s%2 ? -1 : 1; return; }
    int a=fnd(e[i].first),b=fnd(e[i].second);
    if(a==b) return;                         // oba wybory sie znosza
    go(i+1,s);
    if(p[a]>p[b]) swap(a,b);
    int old=p[b];
    p[a]+=old;
    p[b]=a;
    go(i+1,s+1);
    p[b]=old;
    p[a]-=old;
}

void small_n(){
    vector<int> adj(n),ind(1<<n,0);
    for(auto [a,b]:e) adj[a]|=1<<b, adj[b]|=1<<a;
    ind[0]=1;
    for(int s=1;s<1<<n;s++){
        int v=__builtin_ctz(s);
        ind[s]=ind[s&(s-1)] && !(adj[v]&s);
    }
    // f[s][j] = liczba podzialow s na j zbiorow niezaleznych
    vector<array<ll,16>> f(1<<n);
    for(auto &x:f) x.fill(0);
    f[0][0]=1;
    for(int s=1;s<1<<n;s++){
        int low=s&-s,r=s^low;
        for(int t=r;;t=(t-1)&r){             // zbior zawierajacy najnizszy wierzcholek
            if(ind[t|low]) for(int j=1;j<=n;j++) f[s][j]+=f[r^t][j-1];
            if(!t) break;
        }
        for(int j=1;j<=n;j++) f[s][j]%=MOD;
    }
    while(q--){
        ll k,x=1,res=0;
        cin >> k;
        for(int j=1;j<=n && j<=k;j++){
            x=x*((k-j+1)%MOD)%MOD;
            res=(res+x*f[(1<<n)-1][j])%MOD;
        }
        cout << res << '\n';
    }
}

void small_m(){
    p.assign(n,-1);
    go(0,0);
    while(q--){
        ll k,res=0;
        cin >> k;
        int mx=min(m,n-1);
        ll x=pw(k,n-mx);
        for(int s=mx;s>=0;s--){
            res=(res+(cnt[s]%MOD+MOD)*x)%MOD;
            x=x*(k%MOD)%MOD;
        }
        cout << res << '\n';
    }
}

void cycles(){
    p.assign(n,-1);
    for(auto [a,b]:e){
        a=fnd(a), b=fnd(b);
        if(a==b) continue;
        if(p[a]>p[b]) swap(a,b);
        p[a]+=p[b];
        p[b]=a;
    }
    map<int,int> len;                        // dlugosc cyklu -> ile takich cykli
    for(int i=0;i<n;i++) if(p[i]<0) len[-p[i]]++;
    while(q--){
        ll k,res=1;
        cin >> k;
        for(auto [l,c]:len){
            ll x=pw(k-1,l)+(l%2 ? MOD-(k-1)%MOD : (k-1)%MOD);
            res=res*pw(x,c)%MOD;
        }
        cout << res << '\n';
    }
}

void solve(){
    cin >> n >> m >> q;
    e.resize(m);
    for(auto &[a,b]:e) cin >> a >> b, a--, b--;
    if(n<=15) small_n();
    else if(m<=24) small_m();
    else cycles();
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
