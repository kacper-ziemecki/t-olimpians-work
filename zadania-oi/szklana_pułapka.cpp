// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Droga promienia jest odwracalna, wiec promien z kazdego rogu konczy sie w innym rogu i rogi lacza sie
//    w pary. Zawsze wykorzystamy wszystkie rogi: n/2 par.
// 2. Promien odbija sie tylko w punktach kratowych scian, a kazdy taki punkt nalezy do jednej drogi.
//    Scian jest najwyzej 300000, wiec mozna po prostu symulowac.
// 3. Punkty scian sortujemy po przekatnych x-y oraz x+y. Nastepne odbicie to sasiad w takim porzadku.
// 4. Trafiony rog konczy droge tylko, gdy promien leci wzdluz jego dwusiecznej; inaczej go mija.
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

void solve(){
    int n;
    cin >> n;
    vector<int> cx(n),cy(n),x,y,t,id;      // t: 0 = rog, 1 = sciana pozioma, 2 = pionowa
    vector<pair<int,int>> dir;             // dla rogow: dwusieczna skierowana do wnetrza
    for(int i=0;i<n;i++) cin >> cx[i] >> cy[i];
    auto sgn=[](int a){ return (a>0)-(a<0); };
    vector<int> at(n);                     // numer punktu, w ktorym jest rog
    for(int i=0;i<n;i++){
        int p=(i+n-1)%n, q=(i+1)%n;
        int ax=sgn(cx[i]-cx[p]), ay=sgn(cy[i]-cy[p]), bx=sgn(cx[q]-cx[i]), by=sgn(cy[q]-cy[i]);
        int s= ax*by-ay*bx<0 ? 1 : -1;     // skret w prawo = kat wypukly
        dir.pb({s*(bx-ax),s*(by-ay)});
        at[i]=x.size();
        x.pb(cx[i]); y.pb(cy[i]); t.pb(0); id.pb(i);
        for(int a=cx[i]+bx,b=cy[i]+by;a!=cx[q] || b!=cy[q];a+=bx,b+=by)
            x.pb(a), y.pb(b), t.pb(bx ? 1 : 2), id.pb(-1);
    }
    int m=x.size();
    vector<int> o[2],pos[2];               // 0: przekatne x-y, 1: przekatne x+y
    for(int k=0;k<2;k++){
        o[k].resize(m); pos[k].resize(m);
        iota(o[k].begin(),o[k].end(),0);
        sort(o[k].begin(),o[k].end(),[&](int a,int b){
            int da= k ? x[a]+y[a] : x[a]-y[a], db= k ? x[b]+y[b] : x[b]-y[b];
            return da!=db ? da<db : x[a]<x[b];
        });
        for(int i=0;i<m;i++) pos[k][o[k][i]]=i;
    }
    vector<bool> used(n);
    cout << n/2 << endl;
    for(int i=0;i<n;i++) if(!used[i]){
        int p=at[i];
        auto [dx,dy]=dir[i];
        while(1){
            int k= dx!=dy;
            p=o[k][pos[k][p]+dx];
            if(t[p]==1) dy=-dy;
            else if(t[p]==2) dx=-dx;
            else if(dir[id[p]].first==-dx && dir[id[p]].second==-dy) break;
        }
        used[i]=used[id[p]]=1;
        cout << i+1 << ' ' << id[p]+1 << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
