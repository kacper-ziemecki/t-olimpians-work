// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Krawedz, pod ktora konczy sie c kursow, przejezdzamy z wlaczonym podgrzewaczem c razy
//    (tylko w dol), a gdy c=0 - dwa razy (jest objazdem przy okazji innego kursu).
// 2. Wzgledem kosztu 2*suma wag oszczedzamy wiec na krawedzi w*(2-c) dla c>=1: pierwszy kurs
//    konczacy sie pod nia daje +w, a kazdy kolejny -w. Zyski sa wklesle, wiec dziala zachlan.
// 3. Dla poddrzewa trzymamy kopiec zyskow z kolejnych koncow kursow. Lisc ma {0}. Przejscie
//    krawedzia w dodaje w do najwiekszego zysku, a od pozostalych odejmuje w.
// 4. Kopce dzieci laczymy metoda mniejszy do wiekszego, odejmowanie robimy leniwie.
//    Odpowiedz = 2*suma wag - suma co najwyzej k najwiekszych dodatnich zyskow w korzeniu.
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

void solve(){
    int n,k;
    cin>>n>>k;
    vector<vector<pii>> g(n+1);
    ll ans=0;
    for(int i=1;i<n;i++){
        int a,b,c;
        cin>>a>>b>>c;
        g[a].pb({b,c});
        g[b].pb({a,c});
        ans+=2*c;
    }
    vector<int> par(n+1),up(n+1),ord={1};
    for(int i=0;i<(int)ord.size();i++)
        for(auto &x:g[ord[i]])
            if(x.first!=par[ord[i]]) par[x.first]=ord[i], up[x.first]=x.second, ord.pb(x.first);

    vector<priority_queue<ll>> h(n+1);
    vector<ll> add(n+1); // prawdziwa wartosc = element + add
    for(int i=n-1;i;i--){
        int v=ord[i],p=par[v];
        if(h[v].empty()) h[v].push(0);
        // przejscie krawedzia do rodzica
        ll top=h[v].top()+add[v]+up[v];
        h[v].pop();
        add[v]-=up[v];
        h[v].push(top-add[v]);
        // dolaczenie do kopca rodzica
        if(h[p].size()<h[v].size()) swap(h[p],h[v]), swap(add[p],add[v]);
        while(!h[v].empty()) h[p].push(h[v].top()+add[v]-add[p]), h[v].pop();
    }
    while(k-- && !h[1].empty() && h[1].top()+add[1]>0) ans-=h[1].top()+add[1], h[1].pop();
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
