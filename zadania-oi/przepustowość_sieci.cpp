// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. N <= 100, a zapytan moze byc N(N-1), wiec liczymy wynik dla wszystkich par naraz.
// 2. Algorytm Floyda-Warshalla, w ktorym zamiast sumy jest minimum, a zamiast minimum - maksimum:
//    d[i][j] = max(d[i][j], min(d[i][k], d[k][j])).
// 3. Brak polaczenia to przepustowosc 0, wiec brak drogi sam da wynik 0.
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

long long d[105][105];

void solve(){
    int n, q;
    cin >> n;
    for(int i = 1; i <= n; i++){
        int l;
        cin >> l;
        while(l--){
            int j;
            cin >> j;
            cin >> d[i][j];
        }
    }
    for(int k = 1; k <= n; k++)
        for(int i = 1; i <= n; i++)
            for(int j = 1; j <= n; j++)
                d[i][j] = max(d[i][j], min(d[i][k], d[k][j]));
    cin >> q;
    while(q--){
        int a, b;
        cin >> a >> b;
        cout << d[a][b] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
