// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciasto (cia) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Kawałki to spójne (także po rogach) grupy jedynek; każda ma być pełnym prostokątem.
    2. Zbiór jedynek składa się z rozłącznych (nawet rogami) prostokątów wtedy i tylko wtedy, gdy
       żaden kwadrat 2x2 nie zawiera dokładnie 3 jedynek (wklęsły róg) ani 2 jedynek po przekątnej.
    Złożoność: O(n^2).
*/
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
    vector<vector<int>> a(n, vector<int>(n));
    for(auto &w : a) for(auto &x : w) cin >> x;
    bool ok = true;
    for(int i = 0; i + 1 < n; i++)
        for(int j = 0; j + 1 < n; j++){
            int s = a[i][j] + a[i][j+1] + a[i+1][j] + a[i+1][j+1];
            bool przekatna = (s == 2 && a[i][j] == a[i+1][j+1]);
            if(s == 3 || przekatna) ok = false;
        }
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
