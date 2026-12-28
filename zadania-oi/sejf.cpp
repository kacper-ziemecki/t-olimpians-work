// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pozycje otwierajace tworza podgrupe Z_n, czyli wszystkie wielokrotnosci pewnego dzielnika d liczby n. Jest ich n/d.
// 2. Musi byc d | m_k, wiec d | g, gdzie g=NWD(n,m_k). Zadne z m_1..m_{k-1} nie moze byc podzielne przez d.
// 3. Dzielnik d | g dzieli m_i dokladnie wtedy, gdy dzieli NWD(m_i,g). Zaznaczamy te NWD jako zle,
//    a potem zlosc przechodzi z d na d/p dla kazdej liczby pierwszej p (dzielniki przegladamy malejaco).
// 4. Dzielnikow g jest najwyzej kilkanascie tysiecy. Odpowiedz to n / (najmniejszy dobry dzielnik).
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

void solve(){
    ll n;
    int k;
    cin>>n>>k;
    vector<ll> m(k);
    for(auto& x:m) cin>>x;
    ll g=__gcd(n,m.back());
    m.pop_back();
    // rozklad g i lista dzielnikow
    vector<ll> pr,d={1};
    ll r=g;
    for(ll p=2;p*p<=r;p+= p==2 ? 1 : 2) if(r%p==0){
        pr.pb(p);
        while(r%p==0) r/=p;
    }
    if(r>1) pr.pb(r);
    for(ll p:pr){
        size_t s=d.size();
        for(ll x=p;g%x==0;x*=p) for(size_t i=0;i<s;i++) d.pb(d[i]*x);
    }
    sort(d.begin(),d.end());
    auto id=[&](ll x){ return lower_bound(d.begin(),d.end(),x)-d.begin(); };
    vector<char> bad(d.size());
    for(ll x:m) bad[id(__gcd(x,g))]=1;
    for(int i=(int)d.size()-1;i>=0;i--) if(bad[i])
        for(ll p:pr) if(d[i]%p==0) bad[id(d[i]/p)]=1;
    cout<<n/d[find(bad.begin(),bad.end(),0)-bad.begin()]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
