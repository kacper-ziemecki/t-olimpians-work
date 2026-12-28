// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zapiszmy stany jako -1, 0, 1 (czyli 0, 1/2, 1). Stan bramki to znak sumy stanow jej wejsc.
// 2. Znak sumy jest monotoniczny: zwiekszenie wejscia nie zmniejsza wyjscia. Startujac z samych -1 i poprawiajac bramki, dojdziemy do najmniejszego poprawnego stanu ukladu. Startujac z samych 1 dojdziemy do najwiekszego.
// 3. Kazdy poprawny stan lezy miedzy nimi, wiec bramka jest zdeterminowana dokladnie wtedy, gdy oba stany sa w niej rowne.
// 4. Kazda bramka zmienia stan najwyzej 2 razy, wiec calosc dziala w czasie liniowym od liczby polaczen.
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

int n;
vector<int> g[10005], we[10005]; // g - dokad idzie wyjscie bramki, we - skad ida wejscia

// skrajny poprawny stan ukladu, gdy zaczynamy z samych s
vector<int> skrajny(int s){
    vector<int> st(n, s), suma(n), q;
    st[0] = -1;
    st[1] = 1;
    for(int i = 2; i < n; i++){
        for(int j : we[i]) suma[i] += st[j];
        q.pb(i);
    }
    while(!q.empty()){
        int v = q.back();
        q.pop_back();
        int nowy = (suma[v] > 0) - (suma[v] < 0), r = nowy - st[v];
        if(!r) continue;
        st[v] = nowy;
        for(int u : g[v]) suma[u] += r, q.pb(u);
    }
    return st;
}

void solve(){
    cin >> n;
    for(int i = 2; i < n; i++){
        int k;
        cin >> k;
        while(k--){
            int j;
            cin >> j;
            we[i].pb(j);
            g[j].pb(i);
        }
    }
    vector<int> a = skrajny(-1), b = skrajny(1);
    const char *opis[] = {"0", "1/2", "1"};
    for(int i = 0; i < n; i++) cout << (a[i] == b[i] ? opis[a[i] + 1] : "?") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
