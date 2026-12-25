// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wehikul czasu to cykl o ujemnej sumie. Nie ma go dokladnie wtedy, gdy istnieje potencjal: pi[b] <= pi[a] + c dla kazdego tunelu.
// 2. Dokladajac tunel a->b, obnizamy pi[b] i poprawki propagujemy Dijkstra (najpierw najwieksze obnizki);
//    jesli trzeba by obnizyc pi[a], to powstal ujemny cykl i zmiany cofamy.
// 3. Trzymamy zbior tuneli z dobrym potencjalem oraz kolejke tuneli czekajacych. Odpowiedz TAK <=> kolejka jest niepusta.
// 4. Gdy kolejka jest niepusta, nowy tunel od razu trafia do kolejki. Po zburzeniu tunelu probujemy dolozyc pierwszy z kolejki, az do porazki.
// 5. Kazda udana proba to jeden tunel, a porazka jest najwyzej jedna na zapytanie, wiec prob jest O(q), kazda O(q log q).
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

int n,q;
int a[4005],b[4005],c[4005];
int state[4005];                             // 0 = brak, 1 = w grafie, 2 = czeka
vector<int> out[2005];                       // tunele wychodzace z planety
ll pot[2005];

// proba dolozenia tunelu e
bool add(int e){
    vector<ll> np(pot,pot+n+1);              // nowe potencjaly
    vector<bool> done(n+1,false);
    priority_queue<pll,vector<pll>,greater<pll>> pq;
    auto relax=[&](int i){
        int v=b[i];
        ll x=np[a[i]]+c[i];
        if(!done[v] && x<np[v]){
            np[v]=x;
            pq.push({x-pot[v],v});
        }
    };
    relax(e);
    while(!pq.empty()){
        auto [d,v]=pq.top();
        pq.pop();
        if(done[v] || d!=np[v]-pot[v]) continue;
        if(v==a[e]) return false;            // ujemny cykl
        done[v]=true;
        for(int i:out[v]) relax(i);
    }
    copy(np.begin(),np.end(),pot);
    out[a[e]].pb(e);
    state[e]=1;
    return true;
}

void solve(){
    cin >> n >> q;
    list<int> wait;
    for(int i=1;i<=q;i++){
        char t;
        cin >> t;
        if(t=='B'){
            cin >> a[i] >> b[i] >> c[i];
            if(!wait.empty() || !add(i)) wait.pb(i), state[i]=2;
        }else{
            int j;
            cin >> j;
            if(state[j]==2) wait.remove(j);
            else if(state[j]==1){
                auto &v=out[a[j]];
                v.erase(find(v.begin(),v.end(),j));
            }
            state[j]=0;
            while(!wait.empty() && add(wait.front())) wait.pop_front();
        }
        cout << (wait.empty() ? "NIE\n" : "TAK\n");
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
