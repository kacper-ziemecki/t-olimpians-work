// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wierzcholki o parzystej glebokosci wypisujemy przed ich poddrzewami, a o nieparzystej - po ich poddrzewach.
// 2. Wtedy obchod poddrzewa v zaczyna sie w v i konczy w synu v (glebokosc parzysta) albo odwrotnie (nieparzysta),
//    wiec kolejne wypisane wierzcholki sa zawsze odlegle o co najwyzej 3.
// 3. Wystarczy jedno przejscie DFS, O(n).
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

vector<int> g[5005];

void dfs(int v, int ojciec, bool parzysta){
    if(parzysta) cout << v << endl;
    for(int u : g[v]) if(u != ojciec) dfs(u, v, !parzysta);
    if(!parzysta) cout << v << endl;
}

void solve(){
    int n;
    cin >> n;
    for(int i = 1; i < n; i++){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
    }
    dfs(1, 0, true);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
