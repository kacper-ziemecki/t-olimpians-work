// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy st-numeracji: ustawienia miast w liste (1 pierwsza, sasiad jedynki ostatni), w ktorym
//    kazde inne miasto ma sasiada wczesniej i sasiada pozniej na liscie.
// 2. Pierwszy goniec idzie lista od lewej, drugi: 1, a potem lista od konca. Kazde kolejne miasto ma wtedy
//    juz odwiedzonego sasiada, wiec plany sa wykonalne.
// 3. Gdy Haker siedzi w miescie x, pierwszy odwiedzi wszystko przed x, a drugi wszystko po x.
// 4. Graf jest dwuspojny, wiec taka lista istnieje. Buduje ja algorytm Tarjana: w kolejnosci DFS wstawiamy v
//    tuz przed albo tuz za jego ojcem, zaleznie od znaku wierzcholka low(v).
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

const int N = 505;
vector<int> g[N], kol;              // kol - kolejnosc wejscia w DFS
int pre[N], low[N], oj[N];          // low[v] - najwyzszy wierzcholek osiagalny z poddrzewa v
bool przed[N];                      // znak: czy wstawiac przed ojcem

void dfs(int u){
    kol.pb(u);
    pre[u] = kol.size();
    low[u] = u;
    for(int v : g[u]){
        if(!pre[v]){
            oj[v] = u;
            dfs(v);
            if(pre[low[v]] < pre[low[u]]) low[u] = low[v];
        }
        else if(pre[v] < pre[low[u]]) low[u] = v;
    }
}

void solve(){
    int n, d;
    cin >> n >> d;
    while(d--){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
    }
    dfs(1);

    list<int> l = {kol[0], kol[1]};
    przed[1] = true;
    for(int i = 2; i < n; i++){
        int v = kol[i], p = oj[v];
        auto it = find(l.begin(), l.end(), p);
        if(przed[low[v]]){
            l.insert(it, v);
            przed[p] = false;
        }
        else{
            l.insert(next(it), v);
            przed[p] = true;
        }
    }

    // plan to jedynka i reszta listy: raz od lewej, raz od konca (bez spacji na koncu wiersza)
    l.pop_front();
    for(int i = 0; i < 2; i++){
        cout << 1;
        for(int v : l) cout << ' ' << v;
        cout << endl;
        l.reverse();
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
