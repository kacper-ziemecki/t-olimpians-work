// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po 4n ruchach robocik jest zwrocony tak jak na poczatku, wiec calosc powtarza sie
//    z przesunieciem o wektor (DX,DY) co P = 4(suma d + n) sekund.
// 2. Kazdy z 4n ruchow rozwazamy osobno: pytamy, dla ilu powtorzen k odcinek ruchu (bez
//    poczatku, z koncem) zawiera dany punkt, i to nie pozniej niz w chwili t.
// 3. Wspolrzedna w poprzek ruchu musi sie zgadzac: gdy przesuniecie w tym kierunku jest
//    niezerowe, wyznacza to najwyzej jedno k. W przeciwnym razie warunek jest zawsze spelniony
//    albo nigdy.
// 4. W drugim przypadku wspolrzedna wzdluz ruchu daje przedzial wartosci k, a czas dotarcia
//    rosnie liniowo z k, wiec daje gorne ograniczenie. Zliczamy w O(1).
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
    ll n,t,x,y;
    cin>>n>>t;
    vector<ll> d(n);
    for(auto &v:d) cin>>v;
    cin>>x>>y;
    ll P=4*(accumulate(d.begin(),d.end(),0LL)+n),X=0,Y=0,T=0;
    vector<array<ll,3>> st; // pozycja i czas na poczatku ruchu
    for(int i=0;i<4*n;i++){
        ll l=d[i%n];
        st.pb({X,Y,T});
        if(i%4==0) Y+=l;
        if(i%4==1) X+=l;
        if(i%4==2) Y-=l;
        if(i%4==3) X-=l;
        T+=l+1;
    }
    ll ans=x==0 && y==0;
    for(int i=0;i<4*n;i++){
        ll l=d[i%n],left=t-st[i][2];
        if(left<1) break;
        // u: w poprzek ruchu, v: wzdluz ruchu; du, dv: przesuniecia co okres
        ll u=x-st[i][0],v=y-st[i][1],du=X,dv=Y;
        if(i%2) swap(u,v), swap(du,dv);
        if(i%4>1) v=-v, dv=-dv;
        // w k-tym powtorzeniu punkt jest w odleglosci v-k*dv od poczatku ruchu
        if(du){
            if(u%du || u/du<0 || u/du>left/P) continue;
            ll k=u/du,j=v-k*dv;
            ans+=j>=1 && j<=l && k*P+j<=left;
            continue;
        }
        if(u || left<v) continue;
        ll lo=0,hi=(left-v)/(P-dv);
        if(dv==0 && (v<1 || v>l)) continue;
        if(dv){ // 1 <= v-k*dv <= l
            ll a=v-l,b=v-1,m=dv; // a <= k*dv <= b
            if(m<0) swap(a,b), a=-a, b=-b, m=-m;
            if(b<0) continue;
            hi=min(hi,b/m);
            if(a>0) lo=(a+m-1)/m;
        }
        ans+=max(0LL,hi-lo+1);
    }
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
