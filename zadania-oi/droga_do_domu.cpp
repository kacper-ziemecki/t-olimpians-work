// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech T[r][v] = najwczesniejszy czas dotarcia do v przy uzyciu co najwyzej r autobusow; szukamy T[k+1][n].
// 2. Rundy liczymy po kolei: w rundzie r przegladamy trase kazdej linii od poczatku do konca.
// 3. Na kazdym przystanku wsiadamy do najwczesniejszego kursu, ktory odjezdza nie wczesniej niz T[r-1][v].
//    Kursy jednej linii sie nie wyprzedzaja, wiec pamietamy tylko najmniejszy numer kursu j.
// 4. Czas przyjazdu to x + j*y + czas przejazdu od poczatku trasy. Razem O(k * suma dlugosci tras).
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

void solve(){
    const ll INF=LLONG_MAX;
    ll n,m,s,k,t;
    cin >> n >> m >> s >> k >> t;
    unordered_map<ll,ll> len;
    for(int i=0;i<m;i++){
        ll a,b,c;
        cin >> a >> b >> c;
        len[min(a,b)*(n+1)+max(a,b)]=c;
    }
    struct line{ ll y; vector<pll> st; };    // okres oraz (przystanek, czas pierwszego kursu)
    vector<line> L(s);
    for(auto &l:L){
        int c;
        ll x,p=0;
        cin >> c >> x >> l.y;
        while(c--){
            ll v;
            cin >> v;
            if(p) x+=len[min(p,v)*(n+1)+max(p,v)];
            l.st.pb({v,x});
            p=v;
        }
    }
    vector<ll> d(n+1,INF);
    d[1]=t;
    for(int r=0;r<=k;r++){
        vector<ll> e=d;
        for(auto &l:L){
            ll j=INF;                        // numer kursu, ktorym jedziemy
            for(auto [v,x]:l.st){
                if(j<INF) e[v]=min(e[v],x+j*l.y);
                if(d[v]<INF) j=min(j,d[v]<=x ? 0 : (d[v]-x+l.y-1)/l.y);
            }
        }
        d=e;
    }
    if(d[n]==INF) cout << "NIE" << endl;
    else cout << d[n] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
