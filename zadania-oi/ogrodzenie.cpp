// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Sortujemy punkty po (x,y). Dla pary i<j liczymy S = suma wartosci punktow lezacych miedzy
//    nimi w tej kolejnosci i ponizej odcinka ij.
// 2. Wartosc wielokata to suma po gornych bokach (S + wartosc prawego konca) minus suma S po
//    dolnych bokach plus wartosc najbardziej lewego wierzcholka.
// 3. Boki wielokata wypuklego obchodzonego przeciwnie do zegara od najbardziej lewego wierzcholka
//    s maja rosnace katy. Sortujemy wszystkie skierowane odcinki po kacie (najpierw idace
//    w prawo, potem w lewo) i dla kazdego s robimy DP: najlepsza droga z s do v.
// 4. Wielokat musi miec co najmniej 3 wierzcholki, wiec osobno pamietamy drogi z jednego boku,
//    ktorych nie wolno od razu zamknac. Czas O(n^3).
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

struct Edge{ int u,v; ll dx,dy,w; };

void solve(){
    int n;
    cin>>n;
    vector<array<ll,3>> p(n);
    for(auto &x:p) cin>>x[0]>>x[1]>>x[2];
    sort(p.begin(),p.end());
    vector<Edge> r,l; // odcinki idace w prawo i w lewo
    for(int i=0;i<n;i++)
        for(int j=i+1;j<n;j++){
            ll dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],s=0;
            for(int k=i+1;k<j;k++)
                if(dx*(p[k][1]-p[i][1])-dy*(p[k][0]-p[i][0])<0) s+=p[k][2];
            r.pb({i,j,dx,dy,-s});
            l.pb({j,i,-dx,-dy,s+p[j][2]});
        }
    auto cmp=[](const Edge &a,const Edge &b){ return a.dx*b.dy-a.dy*b.dx>0; };
    sort(r.begin(),r.end(),cmp);
    sort(l.begin(),l.end(),cmp);
    r.insert(r.end(),l.begin(),l.end());
    const ll INF=1e18;
    ll ans=-INF;
    for(int s=0;s<n;s++){
        vector<ll> one(n,-INF),more(n,-INF); // drogi z s: jeden bok / co najmniej dwa
        for(auto &e:r){
            if(e.u==s) one[e.v]=p[s][2]+e.w;
            else if(e.v==s){ if(more[e.u]>-INF) ans=max(ans,more[e.u]+e.w); }
            else{
                ll x=max(one[e.u],more[e.u]);
                if(x>-INF) more[e.v]=max(more[e.v],x+e.w);
            }
        }
    }
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
