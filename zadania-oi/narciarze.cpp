// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy najwiekszej liczby drog z 1 do n, ktore nie maja wspolnych polan po drodze.
// 2. Graf jest planarny, a przecinki sa podane w kolejnosci ze wschodu na zachod.
// 3. Zachlannie puszczamy kazda droge jak najbardziej na wschod. Zostawia to najwiecej miejsca dla nastepnych.
// 4. Polana raz odwiedzona jest albo na wybranej drodze, albo nie da sie z niej dojsc do celu, wiec nigdy do niej nie wracamy.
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
vector<int> g[5005];
bool byl[5005];

// czy z polany v mozna dojsc do n po wolnych polanach
bool dfs(int v){
    if(v == n) return true;
    if(byl[v]) return false;
    byl[v] = true;
    for(int u : g[v]) if(dfs(u)) return true;
    return false;
}

void solve(){
    cin >> n;
    for(int i = 1; i < n; i++){
        int k;
        cin >> k;
        g[i].resize(k);
        for(int &u : g[i]) cin >> u;
    }
    int wyn = 0;
    for(int u : g[1]) wyn += dfs(u);
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
