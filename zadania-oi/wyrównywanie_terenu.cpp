// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przechodzimy na roznice d_i=h_i-h_{i-1} (n+1 liczb o sumie 0). Operacja dodaje a do jednej roznicy i odejmuje a
//    od innej (to samo z b), wiec kolejnosc pol przestaje miec znaczenie.
// 2. Dla kazdego i szukamy a*x_i+b*y_i=d_i, gdzie suma x_i = 0 (wtedy suma y_i tez = 0). Wynik to suma(|x_i|+|y_i|)/2.
// 3. Po podzieleniu przez nwd(a,b) wszystkie rozwiazania to x_i + t*b, y_i - t*a. Jesli nwd nie dzieli d_i, to -1.
// 4. Koszt jest funkcja wypukla od t. Przy a<=b minimum jest dla jednej z dwoch wartosci x najblizszych zeru.
// 5. Zaczynamy od najtanszych x_i, a potem poprawiamy ich sume do zera: |suma|/b <= n krokow po b,
//    za kazdym razem najtansza zmiana z kolejki priorytetowej (poprawne dzieki wypuklosci).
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
typedef pair<ll,ll> pll;

// szybkie wczytywanie liczb calkowitych
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

ll a,b;

// odwrotnosc x modulo m (rozszerzony algorytm Euklidesa)
ll inverse(ll x,ll m){
    ll r=m,u=1,v=0;
    while(r){
        ll q=x/r;
        x-=q*r, swap(x,r);
        u-=q*v, swap(u,v);
    }
    return (u%m+m)%m;
}
// koszt roznicy d przy wybranym x
ll f(ll x,ll d){ return abs(x)+abs((d-a*x)/b); }

void solve(){
    int n=rd();
    a=rd(), b=rd();
    vector<ll> d(n+1),x(n+1);
    ll prev=0;
    for(int i=0;i<=n;i++){
        ll h=i<n ? rd() : 0;
        d[i]=h-prev;
        prev=h;
    }
    ll g=__gcd(a,b);
    a/=g, b/=g;
    if(a>b) swap(a,b);
    ll inv=inverse(a,b),sum=0,res=0;
    for(int i=0;i<=n;i++){
        if(d[i]%g){ cout<<"-1\n"; return; }
        d[i]/=g;
        x[i]=(d[i]%b+b)%b*inv%b;
        if(f(x[i]-b,d[i])<f(x[i],d[i])) x[i]-=b;
        sum+=x[i];
        res+=f(x[i],d[i]);
    }
    // przesuwamy x-y o krok w strone zmniejszajaca |suma|
    ll step=sum>0 ? -b : b;
    priority_queue<pll,vector<pll>,greater<pll>> q;
    auto add=[&](int i){ q.push({f(x[i]+step,d[i])-f(x[i],d[i]),i}); };
    for(int i=0;i<=n;i++) add(i);
    for(ll k=abs(sum)/b;k;k--){
        auto [c,i]=q.top();
        q.pop();
        res+=c;
        x[i]+=step;
        add(i);
    }
    cout<<res/2<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
