// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zawodnik robi zadania jedno po drugim: i-te zadanie konczy w chwili i*r (najwyzej t/r zadan).
// 2. Miejsca (zawodnik, i) skojarzone z zadaniami tworza matroid, wiec wystarczy zachlannie: najpierw wszystkie miejsca
//    i=1, potem i=2 itd. Miejsce dokladamy, gdy istnieje sciezka powiekszajaca. Daje to najwiecej zadan
//    i najmniejsza sume kar.
// 3. Gdy zawodnikowi raz nie uda sie dolozyc zadania, nie uda sie tez pozniej, wiec odpada.
//    Prob jest wiec najwyzej n+m.
// 4. Nieodwiedzone zadania trzymamy w bitsecie, zeby szybko znajdowac kandydatow.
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

const int N=501;
bitset<N> can[N],fresh;                   // fresh - zadania nieodwiedzone w tej probie
int owner[N];

// szuka zadania dla zawodnika a, w razie potrzeby przekladajac zadania innym
bool give(int a){
    while(true){
        int b=(can[a]&fresh)._Find_first();
        if(b==N) return false;
        fresh[b]=0;
        if(!owner[b] || give(owner[b])){ owner[b]=a; return true; }
    }
}

void solve(){
    int n,m,r,t,k;
    cin>>n>>m>>r>>t>>k;
    while(k--){
        int a,b;
        cin>>a>>b;
        can[a][b]=1;
    }
    vector<int> active(n);
    iota(active.begin(),active.end(),1);
    ll cnt=0,pen=0;
    for(int i=1;i<=t/r && !active.empty();i++){
        vector<int> next;
        for(int a:active){
            fresh.set();
            if(give(a)) cnt++, pen+=(ll)i*r, next.pb(a);
        }
        active=next;
    }
    cout<<cnt<<' '<<pen<<'\n';
    vector<int> start(n+1);
    for(int b=1;b<=m;b++) if(int a=owner[b]){
        cout<<a<<' '<<b<<' '<<start[a]<<'\n';
        start[a]+=r;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
