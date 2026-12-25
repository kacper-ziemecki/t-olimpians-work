// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przegladamy tamy od najnizszych (jak w algorytmie Kruskala). Pola polaczone tamami
//    o wysokosci < x maja przy poziomie >= x wspolny poziom wody.
// 2. Niech f(S,x) to liczba scenariuszy na spojnym kawalku S, w ktorych poziomy nie
//    przekraczaja x. Dla jednego pola f(S,0)=1.
// 3. Podniesienie ograniczenia z x do y (bez laczenia kawalkow) dodaje y-x scenariuszy
//    z rownym poziomem na calym S.
// 4. Tama o wysokosci h laczy kawalki A i B: dopoki poziomy sa <= h, kawalki sa niezalezne,
//    wiec f(A+B,h) = f(A,h)*f(B,h). Wynik to f(calosc,H).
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

const int MOD=1000000007;

void solve(){
    int m=rd(),n=rd(),H=rd();
    vector<array<int,3>> e; // wysokosc tamy i dwa pola
    for(int i=0;i<m;i++)
        for(int j=0;j+1<n;j++) e.pb({rd(),i*n+j,i*n+j+1});
    for(int i=0;i+1<m;i++)
        for(int j=0;j<n;j++) e.pb({rd(),i*n+j,i*n+j+n});
    sort(e.begin(),e.end());
    vector<int> p(n*m),t(n*m); // t = poziom, dla ktorego znamy f
    vector<ll> f(n*m,1);
    iota(p.begin(),p.end(),0);
    auto fin=[&](int x){
        while(p[x]!=x) x=p[x]=p[p[x]];
        return x;
    };
    auto raise=[&](int v,int h){ f[v]=(f[v]+h-t[v])%MOD; t[v]=h; };
    for(auto &x:e){
        int a=fin(x[1]),b=fin(x[2]);
        if(a==b) continue;
        raise(a,x[0]);
        raise(b,x[0]);
        p[b]=a;
        f[a]=f[a]*f[b]%MOD;
    }
    int r=fin(0);
    raise(r,H);
    cout<<f[r]<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
