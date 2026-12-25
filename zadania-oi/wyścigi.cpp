// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bonus zwieksza pewien poczatek, a kara zmniejsza pewien koniec listy posortowanej malejaco,
//    wiec kolejnosc zawodnikow nigdy sie nie zmienia.
// 2. Zawodnik i powinien wygrac wyscig, a inni dostac punkty odwrotnie do miejsca na liscie
//    (najlepszy 1, drugi 2, ...). Ma szanse, gdy p_i + n >= max po j<i z (p_j + j), j od 1;
//    dla j>=i warunek zachodzi sam, wiec mozna wziac maksimum M po wszystkich.
// 3. Odpowiedz to liczba zawodnikow z p_i >= M - n.
// 4. Trzymamy p_1 i roznice sasiadow w drzewie przedzialowym: bonus i kara zmieniaja jedna
//    roznice. Wezel pamieta sume i najwieksza sume prefiksowa powiekszona o numer miejsca.
//    Liczbe zawodnikow z p >= x znajdujemy schodzac po drzewie.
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

const int S=1<<19;
ll sum[2*S],mx[2*S],base_;
int len[2*S];

void pull(int v){
    sum[v]=sum[2*v]+sum[2*v+1];
    mx[v]=max(mx[2*v],sum[2*v]+len[2*v]+mx[2*v+1]);
}
void add(int i,ll x){
    sum[S+i]+=x;
    mx[S+i]+=x;
    for(int v=(S+i)/2;v;v/=2) pull(v);
}
int countGeq(ll x){ // ilu zawodnikow ma co najmniej x punktow
    int v=1;
    ll cur=base_;
    while(v<S)
        if(cur+sum[2*v]>=x) cur+=sum[2*v], v=2*v+1;
        else v=2*v;
    return v-S;
}

void solve(){
    int n,q;
    cin>>n>>q;
    vector<ll> p(n);
    for(auto &x:p) cin>>x;
    sort(p.rbegin(),p.rend());
    base_=p[0];
    for(int i=0;i<S;i++){
        if(i && i<n) sum[S+i]=p[i]-p[i-1];
        if(i==n) sum[S+i]=-3e18; // za lista: minus nieskonczonosc
        mx[S+i]=sum[S+i]+1;
        len[S+i]=1;
    }
    for(int v=S-1;v;v--) len[v]=2*len[2*v], pull(v);
    while(q--){
        char t;
        cin>>t;
        if(t=='Z'){ cout<<countGeq(base_+mx[1]-n)<<endl; continue; }
        ll x,y;
        cin>>x>>y;
        if(t=='B') add(countGeq(x),-y), base_+=y;
        else add(countGeq(x+1),-y);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
